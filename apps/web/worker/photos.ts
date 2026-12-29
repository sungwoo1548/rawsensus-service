import {
  privateHeaders,
  reject,
  validKey,
  type JournalEnv,
} from "./validation.ts";

export const maxPhotoBytes = 3 * 1024 * 1024;
export type PhotoRef = {
  photo_key: string | null;
  photo_object: string | null;
};

// Generated photos are JPEGs. Check the frame dimensions and scan header as
// well as the two boundary markers before accepting a browser upload.
function jpeg(bytes: Uint8Array) {
  const end = bytes.length - 2;
  if (
    bytes[0] !== 0xff ||
    bytes[1] !== 0xd8 ||
    bytes[end] !== 0xff ||
    bytes[end + 1] !== 0xd9
  )
    return false;
  const word = (at: number) => bytes[at] * 256 + bytes[at + 1];
  let frame = false;
  for (let at = 2; at + 4 < end;) {
    if (bytes[at] !== 0xff) return false;
    while (at < end && bytes[at] === 0xff) at++;
    const marker = bytes[at++];
    const size = word(at);
    if (size < 2 || at + size >= end) return false;
    if (marker === 0xda) return frame && size >= 8;
    if (marker === 0xc0 || marker === 0xc1 || marker === 0xc2) {
      if (size < 11) return false;
      const height = word(at + 3),
        width = word(at + 5);
      if (!height || !width || height > 4096 || width > 4096) return false;
      frame = true;
    }
    at += size;
  }
  return false;
}

export async function uploadPhoto(bucket: R2Bucket, uid: string, file: File) {
  if (file.size > maxPhotoBytes) reject(413, "too_large");
  if (file.type !== "image/jpeg") reject(415, "invalid_photo");
  const bytes = await file.arrayBuffer();
  if (!jpeg(new Uint8Array(bytes))) reject(415, "invalid_photo");

  // Every competing upload has a unique object, even if its client key repeats.
  const object = "meals/" + encodeURIComponent(uid) + "/" + crypto.randomUUID();
  await bucket.put(object, bytes, {
    httpMetadata: {
      contentType: "image/jpeg",
      cacheControl: privateHeaders["Cache-Control"],
    },
  });
  return object;
}

export async function removePhoto(bucket: R2Bucket, object: string) {
  try {
    await bucket.delete(object);
  } catch {
    // The meal change is already committed. Never expose the object name.
    console.warn("journal_photo_cleanup_failed");
  }
}

export async function getPhoto(
  env: JournalEnv,
  uid: string,
  id: string,
  key: string | null,
) {
  if (!validKey(key)) reject();
  const row = await env.DB.prepare(
    "SELECT photo_object FROM journal_meals WHERE uid = ? AND id = ? AND photo_key = ?",
  )
    .bind(uid, id, key)
    .first<PhotoRef>();
  if (!row?.photo_object) reject(404, "not_found");
  return servePhoto(env.PHOTOS, row.photo_object);
}

export async function servePhoto(bucket: R2Bucket, object: string) {
  const photo = await bucket.get(object);
  if (!photo) reject(404, "not_found");
  return new Response(photo.body, {
    headers: {
      ...privateHeaders,
      "Content-Type": "image/jpeg",
      "X-Content-Type-Options": "nosniff",
      "Cross-Origin-Resource-Policy": "same-origin",
    },
  });
}
