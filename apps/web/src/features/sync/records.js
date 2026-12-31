import { addActivities, restoreActivities } from "./activities.js";

function tasteOf(journal) {
  const {
    answers = {},
    history = [],
    polls = [],
    tastePreferences = {},
    tasteProgress = null,
  } = journal;
  return { answers, history, polls, tastePreferences, tasteProgress };
}

export function same(a, b) {
  if (a === b) return true;
  if (!a || !b || typeof a !== "object" || typeof b !== "object") return false;
  return (
    Object.keys(a).length === Object.keys(b).length &&
    Object.keys(a).every((k) => Object.hasOwn(b, k) && same(a[k], b[k]))
  );
}

function records(journal) {
  const map = new Map();
  const taste = tasteOf(journal);
  if (journal.cloud?.taste || !same(taste, tasteOf({})))
    map.set("taste", taste);
  for (const meal of journal.meals)
    map.set("meal:" + meal.id, { ...meal, photoKey: meal.photoKey ?? null });
  addActivities(map, journal);
  return map;
}

function revision(entry, dirty = false) {
  return {
    version: entry.version,
    ...(entry.postId && { postId: entry.postId }),
    ...(entry.localTasting && { localTasting: true }),
    photoKey: entry.data.photoKey ?? null,
    dirty,
  };
}

export function applyPatch(current, patch) {
  const next = { ...current, ...patch };
  const previous = records(current);
  const updated = records(next);
  let cloud;
  for (const key of new Set([...previous.keys(), ...updated.keys()])) {
    if (same(previous.get(key), updated.get(key))) continue;
    cloud ??= { ...current.cloud };
    cloud[key] = { ...cloud[key], dirty: true };
  }
  return cloud ? { ...next, cloud } : next;
}

export function pending(journal) {
  const queue = [];
  for (const [key, data] of records(journal)) {
    const status = journal.cloud?.[key];
    if (!status?.version || status.dirty)
      queue.push({
        key,
        data,
        version: status?.version ?? 0,
        previousPhoto: status?.photoKey,
      });
  }
  return queue;
}

// Never mark a subsequent edit as uploaded when a slow PUT returns.
export function acknowledged(
  journal,
  sent,
  version,
  postId = undefined,
  localTasting = false,
) {
  const current = records(journal).get(sent.key);
  if (!current || (journal.cloud?.[sent.key]?.version ?? 0) >= version)
    return journal;
  return {
    ...journal,
    cloud: {
      ...journal.cloud,
      [sent.key]: revision(
        { data: sent.data, version, postId, localTasting },
        !same(sent.data, current),
      ),
    },
  };
}

export function mergeRemote(journal, remote, decision = null) {
  const local = records(journal);
  const cloud = { ...journal.cloud };
  const conflicts = [];
  const rows = remote.meals.map((row) => {
    const key = "meal:" + row.data.id;
    const previous = local.get(key);
    const status = cloud[key];
    const unchanged = !status?.dirty && status?.version === row.version;
    // An old Worker stored only the name. Keep local details for that
    // revision across upgrades, but respect subsequent remote removals.
    const keep =
      !row.data.mapInfo &&
      (!remote.supportsMealMap || unchanged) &&
      previous?.mapInfo &&
      previous.place === row.data.place;
    const link = row.data.mapInfo;
    const keepPoint =
      link &&
      !link.point &&
      (!remote.supportsMealPoint || unchanged) &&
      previous?.mapInfo?.point &&
      previous.mapInfo.url === link.url &&
      previous.mapInfo.address === link.address;
    // An unsupported Worker omits tasting even after saving the rest of a
    // meal. After an upgrade, keep that local copy through the same version.
    // Never hide an outstanding edit by copying it into a capable response.
    const localTasting =
      !!previous?.tasting &&
      !row.data.tasting &&
      (!remote.supportsMealTasting || unchanged);
    const data = {
      ...row.data,
      ...(keep && { mapInfo: previous.mapInfo }),
      ...(keepPoint && { mapInfo: { ...link, point: previous.mapInfo.point } }),
      ...(localTasting && { tasting: previous.tasting }),
    };
    return { ...row, key, data, localTasting };
  });
  if (remote.taste)
    rows.push({
      ...remote.taste,
      key: "taste",
      data: tasteOf(remote.taste.data),
    });
  rows.push(...(remote.activities ?? []));
  if (!rows.length) return { next: journal, conflicts };
  for (const row of rows) {
    const { key, data, version } = row;
    const status = cloud[key];
    const existing = local.get(key);
    if (status?.version > version) continue;
    if (
      existing &&
      (!status?.version || status.dirty) &&
      !same(existing, data)
    ) {
      if (status?.version === version) continue;
      if (
        decision?.key !== key ||
        decision.version !== version ||
        !same(existing, decision.local)
      ) {
        conflicts.push({ key, version, local: existing, remote: data });
        continue;
      }
      if (decision.keepLocal) {
        cloud[key] = revision(row, true);
        continue;
      }
    }
    local.set(key, data);
    cloud[key] = revision(row);
  }
  const meals = [];
  for (const [key, data] of local)
    if (key.startsWith("meal:")) meals.push(data);
  meals.sort((a, b) => b.time - a.time);
  const activities = remote.activities?.length
    ? restoreActivities(local, journal)
    : null;
  const next = {
    ...journal,
    ...local.get("taste"),
    ...activities,
    meals,
    cloud,
  };
  return { next, conflicts };
}
