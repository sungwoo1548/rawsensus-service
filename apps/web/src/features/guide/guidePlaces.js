import { mapPoint, validPoint } from "../../../shared/mapPoint";
import { entries } from "./catalog";

const normalized = (name) => name.trim().replace(/\s+/g, " ").toLowerCase();

function pointOf(meal) {
  const point = meal.mapInfo?.point || meal.point;
  return validPoint(point) ? point : mapPoint(meal.mapInfo?.url);
}

// A name alone cannot distinguish branches. Prefer a shared address, then
// explicit venue coordinates, and finally a canonical provider link.
function branchKeys(records) {
  const addresses = new Map();
  const points = new Map();
  for (const { meal } of records) {
    const address = meal.mapInfo?.address || meal.address;
    const url = meal.mapInfo?.url;
    const point = pointOf(meal);
    if (address && url) addresses.set(url, normalized(address));
    if (point && address) addresses.set(String(point), normalized(address));
    if (point && url) points.set(url, String(point));
  }
  const branches = new Map();
  const location = new Map();
  for (const { meal } of records) {
    const url = meal.mapInfo?.url;
    const point = String(pointOf(meal) || points.get(url) || "");
    const address = normalized(meal.mapInfo?.address || meal.address || "");
    const branch =
      address || addresses.get(point) || point || addresses.get(url) || url;
    if (!branch) continue;
    const name = normalized(meal.place);
    if (!branches.has(name)) branches.set(name, new Set());
    branches.get(name).add(branch);
    location.set(meal, branch);
  }
  return ({ meal, kind }) => {
    if (kind === "example") return "example:" + meal.id;
    const name = normalized(meal.place);
    return JSON.stringify([
      name,
      branches.get(name)?.size > 1 ? location.get(meal) : "",
    ]);
  };
}

// Keep the source record for edits and bookmarks. Never put this view in the journal.
export function guidePlaces(data, posts, samples) {
  const bookmarks = new Set(data.saved);
  const own = new Set();
  const records = data.meals.map((meal) => {
    const postId = meal.localOnly
      ? meal.id
      : data.cloud?.["meal:" + meal.id]?.postId;
    if (postId) own.add(postId);
    return {
      kind: "meal",
      meal,
      bookmark: bookmarks.has(postId) ? postId : null,
    };
  });
  for (const post of posts)
    if (!own.has(post.id))
      records.push({ kind: "post", meal: post, bookmark: post.id });
  for (const sample of samples)
    if (sample.saved)
      records.push({ kind: "practice", meal: sample.saved, sample });
  for (const entry of entries)
    if (bookmarks.has(entry.id))
      records.push({
        kind: "example",
        meal: { ...entry, place: entry.name },
        bookmark: entry.id,
      });
  records.sort((a, b) => (b.meal.time || 0) - (a.meal.time || 0));

  const keyFor = branchKeys(records);
  const groups = new Map();
  for (const record of records) {
    const { meal } = record;
    const key = keyFor(record);
    if (!groups.has(key))
      groups.set(key, { key, name: meal.place, records: [] });
    const group = groups.get(key);
    group.records.push(record);
    group.info ||= meal.mapInfo;
    group.point ||= pointOf(meal);
    group.address ||= meal.mapInfo?.address || meal.address;
    if (!group.picture && (meal.img || meal.photoKey)) group.picture = meal;
  }
  return [...groups.values()];
}
