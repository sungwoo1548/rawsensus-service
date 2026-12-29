export interface JournalEnv {
  DB: D1Database;
  PHOTOS: R2Bucket;
}

export const privateHeaders = { "Cache-Control": "private, no-store" };

export function json(value: unknown, status = 200) {
  return Response.json(value, { status, headers: privateHeaders });
}

export function reject(status = 400, error = "invalid_data"): never {
  throw json({ error }, status);
}

export function validKey(value: unknown): value is string {
  return (
    typeof value === "string" &&
    /^[A-Za-z0-9_-]{1,128}$/.test(value) &&
    !Object.hasOwn(Object.prototype, value)
  );
}

export function fields(
  value: unknown,
  allowed: string[],
): value is Record<string, unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    Object.keys(value).every((key) => allowed.includes(key))
  );
}

export function integer(
  value: unknown,
  min: number,
  max: number,
): value is number {
  return (
    typeof value === "number" &&
    Number.isInteger(value) &&
    value >= min &&
    value <= max
  );
}

export function timestamp(value: unknown): value is number {
  return integer(value, 1, 8_640_000_000_000_000);
}

export function payload(source: string, keyed = false) {
  let parsed: unknown;
  try {
    parsed = JSON.parse(source);
  } catch {
    reject();
  }
  if (
    !fields(
      parsed,
      keyed
        ? ["key", "version", "data", "clearDraftVersion"]
        : ["version", "data"],
    ) ||
    !integer(parsed.version, 0, Number.MAX_SAFE_INTEGER - 1)
  )
    reject();
  return {
    key: parsed.key,
    version: parsed.version,
    data: parsed.data,
    clearDraftVersion: parsed.clearDraftVersion,
  };
}

// Bound the stream even when the client has not supplied a length.
export async function readBody(
  request: Request,
  type: string,
  maxBytes: number,
) {
  const contentType = request.headers.get("content-type") ?? "";
  if (contentType.split(";")[0].trim().toLowerCase() !== type)
    reject(415, "unsupported_media_type");
  if (Number(request.headers.get("content-length")) > maxBytes)
    reject(413, "too_large");
  if (!request.body) reject();

  const body = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const part = await body.read();
    if (part.done) break;
    size += part.value.byteLength;
    if (size > maxBytes) {
      await body.cancel();
      reject(413, "too_large");
    }
    chunks.push(part.value);
  }
  return new Response(new Blob(chunks, { type: contentType }), {
    headers: { "Content-Type": contentType },
  });
}
