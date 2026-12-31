import { putActivity } from "./activity.ts";
import { handleGuide } from "./guide.ts";
import { putMeal } from "./meals.ts";
import { getPhoto } from "./photos.ts";
import { putTaste } from "./taste.ts";
import { json, reject, validKey, type JournalEnv } from "./validation.ts";

type MealRow = {
  id: string;
  meal_time: number;
  place: string;
  dish: string;
  note: string;
  likes: number;
  scores: string;
  photo_key: string | null;
  map_info: string | null;
  tasting: string | null;
  public_author: string | null;
  post_id: string | null;
  version: number;
};
type ActivityRow = { activity_key: string; version: number; data: string };

async function snapshot(db: D1Database, uid: string) {
  const [meals, profile, activities] = await db.batch([
    db
      .prepare(
        `SELECT id, meal_time, place, dish, note, likes, scores, photo_key, version,
        public_author, post_id, map_info, tasting
      FROM journal_meals WHERE uid = ? ORDER BY meal_time DESC, id`,
      )
      .bind(uid),
    db
      .prepare("SELECT data, version FROM taste_profiles WHERE uid = ?")
      .bind(uid),
    db
      .prepare(
        "SELECT activity_key, data, version FROM journal_activities WHERE uid = ? ORDER BY activity_key",
      )
      .bind(uid),
  ]);
  const taste = profile.results[0] as
    { data: string; version: number } | undefined;
  const response = json({
    meals: (meals.results as MealRow[]).map(
      ({
        version,
        meal_time,
        photo_key,
        map_info,
        tasting,
        likes,
        scores,
        public_author,
        post_id,
        ...record
      }) => ({
        version,
        ...(post_id && { postId: post_id }),
        data: {
          ...record,
          ...(map_info && { mapInfo: JSON.parse(map_info) }),
          ...(tasting && { tasting: JSON.parse(tasting) }),
          ...(public_author && { publicAuthor: public_author }),
          time: meal_time,
          photoKey: photo_key,
          likes: Boolean(likes),
          scores: JSON.parse(scores),
        },
      }),
    ),
    taste: taste
      ? { data: JSON.parse(taste.data), version: taste.version }
      : null,
    activities: (activities.results as ActivityRow[]).map(
      ({ activity_key, version, data }) => ({
        key: activity_key,
        version,
        data: JSON.parse(data),
      }),
    ),
  });
  response.headers.set("X-Meal-Map", "1");
  response.headers.set("X-Meal-Point", "1");
  response.headers.set("X-Meal-Tasting", "1");
  return response;
}

// The caller supplies only the UID obtained from a verified Firebase token.
export async function handleJournal(
  request: Request,
  env: JournalEnv,
  uid: string,
): Promise<Response> {
  const { pathname, searchParams } = new URL(request.url);
  try {
    if (pathname === "/api/guide" || pathname.startsWith("/api/guide/"))
      return await handleGuide(request, env, uid);
    if (pathname === "/api/journal") {
      if (request.method !== "GET") reject(405, "method_not_allowed");
      return await snapshot(env.DB, uid);
    }
    if (pathname === "/api/taste") {
      if (request.method !== "PUT") reject(405, "method_not_allowed");
      return await putTaste(request, env.DB, uid);
    }
    if (pathname === "/api/activity") {
      if (request.method !== "PUT") reject(405, "method_not_allowed");
      return await putActivity(request, env.DB, uid);
    }
    const path = /^\/api\/meals\/([^/]+)(\/photo)?$/.exec(pathname);
    if (!path || !validKey(path[1])) reject(404, "not_found");
    if (path[2]) {
      if (request.method !== "GET") reject(405, "method_not_allowed");
      return await getPhoto(env, uid, path[1], searchParams.get("key"));
    }
    if (request.method !== "PUT") reject(405, "method_not_allowed");
    return await putMeal(request, env, uid, path[1]);
  } catch (error) {
    if (error instanceof Response) return error;
    throw error;
  }
}
