import { servePhoto } from "./photos.ts";
import { json, reject, timestamp, type JournalEnv } from "./validation.ts";

const pageSize = 30;
const postIdPattern =
  /^post-[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/;
type Post = {
  post_id: string;
  public_author: string;
  published_at: number;
  place: string;
  dish: string;
  note: string;
  scores: string;
  tasting: string | null;
  photo_version: number | null;
};

function cursorValues(params: URLSearchParams) {
  if (!params.has("cursor")) return [];
  const [cursor, ...extra] = params.getAll("cursor");
  const [time, id, ...rest] = cursor.split(":");
  if (
    extra.length ||
    rest.length ||
    !/^\d{1,16}$/.test(time) ||
    !timestamp(Number(time)) ||
    !postIdPattern.test(id)
  )
    reject(400, "invalid_cursor");
  return [Number(time), id];
}

async function listPosts(db: D1Database, params: URLSearchParams) {
  const cursor = cursorValues(params);
  const { results } = await db
    .prepare(
      `SELECT post_id, public_author, published_at, place, dish, note, scores, tasting,
        CASE WHEN photo_object IS NOT NULL THEN version END AS photo_version
     FROM journal_meals
     WHERE published_at IS NOT NULL AND post_id IS NOT NULL AND public_author IS NOT NULL
       ${cursor.length ? "AND (published_at, post_id) < (?, ?)" : ""}
     ORDER BY published_at DESC, post_id DESC LIMIT ?`,
    )
    .bind(...cursor, pageSize + 1)
    .all<Post>();
  const posts = results.slice(0, pageSize).map((row) => ({
    id: row.post_id,
    author: row.public_author,
    time: row.published_at,
    place: row.place,
    dish: row.dish,
    note: row.note,
    scores: JSON.parse(row.scores),
    ...(row.tasting && { tasting: JSON.parse(row.tasting) }),
    img: row.photo_version
      ? `/api/feed/${row.post_id}/photo?v=${row.photo_version}`
      : null,
  }));
  const last = posts[pageSize - 1];
  const next = results.length > pageSize ? last.time + ":" + last.id : null;
  return json({ posts, next });
}

export async function handleFeed(request: Request, env: JournalEnv, url: URL) {
  if (request.method !== "GET") reject(405, "method_not_allowed");
  if (url.pathname === "/api/feed") return listPosts(env.DB, url.searchParams);

  const id = /^\/api\/feed\/([^/]+)\/photo$/.exec(url.pathname)?.[1];
  const [version, ...extra] = url.searchParams.getAll("v");
  if (
    !id ||
    !postIdPattern.test(id) ||
    extra.length ||
    !/^[1-9]\d{0,15}$/.test(version) ||
    !Number.isSafeInteger(Number(version))
  ) {
    reject(404, "not_found");
  }
  // Old photo links must stop working on edits, unpublish, and republication.
  const row = await env.DB.prepare(
    `SELECT photo_object FROM journal_meals
     WHERE post_id = ? AND version = ? AND published_at IS NOT NULL
       AND public_author IS NOT NULL`,
  )
    .bind(id, Number(version))
    .first<{ photo_object: string | null }>();
  if (!row?.photo_object) reject(404, "not_found");
  return servePhoto(env.PHOTOS, row.photo_object);
}
