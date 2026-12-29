// Only these fields travel between devices. Practice, comments, Plus and
// reactions stay in the browser, outside both API request types.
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
  return map;
}

function revision(entry, dirty = false) {
  return {
    version: entry.version,
    photoKey: entry.data.photoKey ?? null,
    dirty,
  };
}

export function applyPatch(current, patch) {
  const next = { ...current, ...patch };
  if (
    !patch.meals &&
    !Object.keys(tasteOf({})).some((field) => Object.hasOwn(patch, field))
  )
    return next;
  const cloud = { ...current.cloud };
  const previous = records(current);
  for (const [key, value] of records(next)) {
    if (!same(value, previous.get(key)))
      cloud[key] = { ...cloud[key], dirty: true };
  }
  return { ...next, cloud };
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
export function acknowledged(journal, sent, version) {
  const current = records(journal).get(sent.key);
  if (!current || (journal.cloud?.[sent.key]?.version ?? 0) >= version)
    return journal;
  return {
    ...journal,
    cloud: {
      ...journal.cloud,
      [sent.key]: revision(
        { data: sent.data, version },
        !same(sent.data, current),
      ),
    },
  };
}

export function mergeRemote(journal, remote, decision = null) {
  const local = records(journal);
  const cloud = { ...journal.cloud };
  const conflicts = [];
  const rows = remote.meals.map((row) => ({
    ...row,
    key: "meal:" + row.data.id,
  }));
  if (remote.taste)
    rows.push({
      ...remote.taste,
      key: "taste",
      data: tasteOf(remote.taste.data),
    });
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
  const taste = local.get("taste");
  local.delete("taste");
  const meals = Array.from(local.values()).sort((a, b) => b.time - a.time);
  const next = rows.length ? { ...journal, ...taste, meals, cloud } : journal;
  return { next, conflicts };
}
