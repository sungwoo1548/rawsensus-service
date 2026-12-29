import { isTasting } from "../shared/sensory.js";
import { encodeMealMap } from "./mealMap.ts";
import { fields, integer, reject, timestamp, validKey } from "./validation.ts";

export function mealFields(id: string, data: unknown) {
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
      "tasting",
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
  const { tasting } = data;
  if (tasting != null && !isTasting(tasting)) reject();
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
    tasting: tasting == null ? tasting : JSON.stringify(tasting),
  };
}
