import { guideFields } from "./guideFields.ts";
import {
  maxPhotoBytes,
  removePhoto,
  servePhoto,
  uploadPhoto,
  type PhotoRef,
} from "./photos.ts";
import {
  json,
  payload,
  readBody,
  reject,
  validKey,
  type JournalEnv,
} from "./validation.ts";

type Revision = { version: number };
type Stored = Revision & { key: string; data: string };

async function list(db: D1Database, uid: string) {
  const { results } = await db
    .prepare(
      "SELECT record_key AS key, version, data FROM guide_records WHERE uid=? ORDER BY record_time DESC, record_key",
    )
    .bind(uid)
    .all<Stored>();
  return json({
    rows: results.map(({ key, version, data }) => ({
      key,
      version,
      data: JSON.parse(data),
    })),
  });
}

async function parse(request: Request) {
  const response = await readBody(
    request,
    "multipart/form-data",
    maxPhotoBytes + 128 * 1024,
  );
  const form = await response.formData().catch(() => reject());
  const raw = form.get("payload");
  const photo = form.get("photo");
  if (
    typeof raw !== "string" ||
    raw.length > 65536 ||
    typeof photo === "string" ||
    form.getAll("payload").length !== 1 ||
    form.getAll("photo").length > 1
  )
    reject();
  for (const field of form.keys()) {
    if (field !== "payload" && field !== "photo") reject();
  }
  const { key, version, data, clearDraftVersion } = payload(raw, true);
  if (clearDraftVersion !== undefined) reject();
  const record = guideFields(key, data);
  if (photo && !record.photoKey) reject();
  return { ...record, version, data, photo };
}

async function put(request: Request, { DB, PHOTOS }: JournalEnv, uid: string) {
  const { key, version, time, data, photo, photoKey } = await parse(request);
  const prior = await DB.prepare(
    "SELECT version,photo_key,photo_object FROM guide_records WHERE uid=? AND record_key=?",
  )
    .bind(uid, key)
    .first<Revision & PhotoRef>();
  if ((prior?.version ?? 0) !== version) reject(409, "version_conflict");
  if (data === null) {
    if (prior) {
      const deleted = await DB.prepare(
        "DELETE FROM guide_records WHERE uid=? AND record_key=? AND version=?",
      )
        .bind(uid, key, version)
        .run();
      if (deleted.meta.changes !== 1) reject(409, "version_conflict");
      if (prior.photo_object) await removePhoto(PHOTOS, prior.photo_object);
    }
    return json({ version: 0 });
  }
  if (!photo && photoKey && photoKey !== prior?.photo_key)
    reject(400, "photo_required");
  if (photo && photoKey === prior?.photo_key)
    reject(400, "new_photo_key_required");

  const uploaded = photo ? await uploadPhoto(PHOTOS, uid, photo) : null;
  const object = uploaded ?? (photoKey ? prior?.photo_object : null);
  const args = [uid, key, time, JSON.stringify(data), photoKey, object ?? null];
  // Compare and write in one statement. Replacing only the matched row
  // allocates a new revision even when a deleted key is later recreated.
  const cols = "(uid,record_key,record_time,data,photo_key,photo_object)";
  const write = prior
    ? DB.prepare(
        `INSERT OR REPLACE INTO guide_records ${cols}
          SELECT ?,?,?,?,?,? WHERE EXISTS (
            SELECT 1 FROM guide_records WHERE uid=? AND record_key=? AND version=?
          ) RETURNING version`,
      ).bind(...args, uid, key, version)
    : DB.prepare(
        `INSERT INTO guide_records ${cols}
          VALUES (?,?,?,?,?,?) ON CONFLICT(uid,record_key) DO NOTHING RETURNING version`,
      ).bind(...args);

  // A DB timeout can leave a committed write. Only reclaim a new object
  // after a definite conflict, never when the outcome is unknown.
  const updated = await write.first<Revision>();
  if (!updated) {
    if (uploaded) await removePhoto(PHOTOS, uploaded);
    reject(409, "version_conflict");
  }
  if (prior?.photo_object && prior.photo_object !== object)
    await removePhoto(PHOTOS, prior.photo_object);
  return json(updated);
}

export async function handleGuide(
  request: Request,
  env: JournalEnv,
  uid: string,
) {
  const { pathname, searchParams } = new URL(request.url);
  if (pathname === "/api/guide") {
    if (request.method === "GET") return list(env.DB, uid);
    if (request.method === "PUT") return put(request, env, uid);
    reject(405, "method_not_allowed");
  }
  const id = /^\/api\/guide\/([^/]+)\/photo$/.exec(pathname)?.[1];
  if (!validKey(id)) reject(404, "not_found");
  if (request.method !== "GET") reject(405, "method_not_allowed");
  const key = searchParams.get("key");
  if (!validKey(key)) reject();
  const row = await env.DB.prepare(
    "SELECT photo_object FROM guide_records WHERE uid=? AND record_key=? AND photo_key=?",
  )
    .bind(uid, "entry:" + id, key)
    .first<PhotoRef>();
  if (!row?.photo_object) reject(404, "not_found");
  return servePhoto(env.PHOTOS, row.photo_object);
}
