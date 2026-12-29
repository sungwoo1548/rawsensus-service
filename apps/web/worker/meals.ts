import { encodeMealMap } from "./mealMap.ts";
import {
  maxPhotoBytes,
  removePhoto,
  uploadPhoto,
  type PhotoRef,
} from "./photos.ts";
import {
  fields,
  integer,
  json,
  payload,
  readBody,
  reject,
  timestamp,
  validKey,
  type JournalEnv,
} from "./validation.ts";

function mealFields(id: string, data: unknown) {
  if (
    !fields(data, [
      "id",
      "place",
      "dish",
      "note",
      "time",
      "scores",
      "likes",
      "photoKey",
      "publicAuthor",
      "mapInfo",
    ])
  )
    reject();
  const { place, dish, note, time, scores, likes, photoKey = null } = data;
  if (
    id !== data.id ||
    !timestamp(time) ||
    typeof place !== "string" ||
    !place.trim() ||
    place.length > 80 ||
    typeof dish !== "string" ||
    !dish.trim() ||
    dish.length > 80 ||
    typeof note !== "string" ||
    note.length > 1500 ||
    typeof likes !== "boolean" ||
    !Array.isArray(scores) ||
    scores.length !== 5 ||
    !scores.every((value) => value === null || integer(value, 1, 5)) ||
    (photoKey !== null && !validKey(photoKey))
  )
    reject();
  const author = data.publicAuthor;
  if (
    author !== undefined &&
    (typeof author !== "string" ||
      !author.trim() ||
      author.trim().length > 24 ||
      author
        .trim()
        .split("")
        .some((c) => c.charCodeAt(0) < 32))
  )
    reject();
  const publicAuthor = author?.trim() ?? null;
  const mapInfo = encodeMealMap(data.mapInfo);
  return {
    place,
    dish,
    note,
    time,
    scores,
    likes,
    photoKey,
    publicAuthor,
    mapInfo,
  };
}

async function parseMeal(request: Request, id: string) {
  const body = await readBody(
    request,
    "multipart/form-data",
    maxPhotoBytes + 32 * 1024,
  );
  const form = await body.formData().catch(() => reject());
  const raw = form.get("payload"),
    photo = form.get("photo");
  if (
    typeof raw !== "string" ||
    raw.length > 16_384 ||
    form.getAll("payload").length !== 1 ||
    form.getAll("photo").length > 1 ||
    typeof photo === "string"
  )
    reject();
  for (const field of form.keys()) {
    if (field !== "payload" && field !== "photo") reject();
  }
  const { version, data } = payload(raw);
  const meal = mealFields(id, data);
  if (photo && !meal.photoKey) reject();
  return { version, meal, photo };
}

async function current(db: D1Database, uid: string, id: string) {
  return db
    .prepare(
      `SELECT version, photo_key, photo_object, post_id, published_at
       FROM journal_meals WHERE uid = ? AND id = ?`,
    )
    .bind(uid, id)
    .first<
      PhotoRef & {
        version: number;
        post_id: string | null;
        published_at: number | null;
      }
    >();
}

export async function putMeal(
  request: Request,
  env: JournalEnv,
  uid: string,
  id: string,
) {
  const { version, meal, photo } = await parseMeal(request, id);
  const { DB, PHOTOS } = env;
  const prior = version ? await current(DB, uid, id) : null;
  if ((prior?.version ?? 0) !== version) reject(409, "version_conflict");
  if (!photo && meal.photoKey && meal.photoKey !== prior?.photo_key)
    reject(400, "photo_required");

  const uploaded = photo ? await uploadPhoto(PHOTOS, uid, photo) : null;
  const object = uploaded ?? (meal.photoKey ? prior?.photo_object : null);
  // Do not infer consent from older clients, a profile name, or a previous revision.
  const postId = meal.publicAuthor
    ? (prior?.post_id ?? "post-" + crypto.randomUUID())
    : null;
  const fields = [
    meal.time,
    meal.place,
    meal.dish,
    meal.note,
    Number(meal.likes),
    JSON.stringify(meal.scores),
    meal.photoKey,
    object ?? null,
    meal.mapInfo,
    postId,
    meal.publicAuthor,
    postId ? (prior?.published_at ?? Date.now()) : null,
    uid,
    id,
  ];
  const statement =
    version === 0
      ? DB.prepare(
          `INSERT INTO journal_meals
        (meal_time, place, dish, note, likes, scores, photo_key, photo_object,
         map_info, post_id, public_author, published_at, uid, id)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT (uid, id) DO NOTHING`,
        ).bind(...fields)
      : DB.prepare(
          `UPDATE journal_meals SET meal_time = ?, place = ?, dish = ?, note = ?,
       likes = ?, scores = ?, photo_key = ?, photo_object = ?, map_info = ?,
       post_id = ?, public_author = ?, published_at = ?, version = version + 1,
       updated_at = unixepoch() WHERE uid = ? AND id = ? AND version = ?`,
        ).bind(...fields, version);

  // The compare-and-swap is the ownership handoff. On a database timeout the
  // commit status is unknown, so never delete a potentially referenced object.
  const result = await statement.run();
  if (result.meta.changes !== 1) {
    if (uploaded) await removePhoto(PHOTOS, uploaded);
    reject(409, "version_conflict");
  }
  if (prior?.photo_object && prior.photo_object !== object) {
    await removePhoto(PHOTOS, prior.photo_object);
  }
  return json({ version: version + 1, ...(postId && { postId }) });
}
