import { practiceRecords } from "../practice/practiceCatalog.js";

// Old browser journals have timestamps but no IDs. Number ties within the
// same post/product so a retry after a lost response reuses the same key.
function addEntries(map, prefix, entries, project) {
  const occurrences = new Map();
  for (const entry of entries ?? []) {
    const { time } = entry;
    if (!time) continue;
    const count = occurrences.get(time) ?? 0;
    if (!entry.id) occurrences.set(time, count + 1);
    const id = entry.id ?? "legacy-" + time + "-" + count;
    map.set(prefix + ":" + id, { ...project(entry), time });
  }
}

function tasting({ values, condition, note }) {
  return { values, condition, note };
}

export function addActivities(map, journal) {
  for (const [target, active] of Object.entries(journal.hearts ?? {}))
    map.set("heart:" + target, { active });
  for (const target of journal.saved ?? [])
    map.set("bookmark:" + target, { active: true });
  for (const [target, comments] of Object.entries(journal.comments ?? {}))
    addEntries(map, "comment:" + target, comments, ({ author, text }) => ({
      author,
      text,
    }));
  for (const [product, { attempts, draft }] of Object.entries(
    practiceRecords(journal),
  )) {
    addEntries(map, "attempt:" + product, attempts, tasting);
    if (draft)
      map.set("draft:" + product, {
        draft: { ...tasting(draft), step: draft.step },
      });
  }
  // Keep explicit removals across reloads, including during a slow first PUT.
  for (const key of Object.keys(journal.cloud ?? {})) {
    if (map.has(key)) continue;
    if (key.startsWith("bookmark:")) map.set(key, { active: false });
    if (key.startsWith("draft:")) map.set(key, { draft: null });
  }
}

export function restoreActivities(map, journal) {
  const hearts = {};
  const saved = [];
  const practices = {};
  const comments = {};
  // Keep the untimed example and any old display-only comments local.
  for (const [target, list] of Object.entries(journal.comments ?? {}))
    comments[target] = list.filter((item) => !item.time);
  for (const [key, data] of map) {
    const [kind, target, id] = key.split(":");
    if (kind === "heart") hearts[target] = data.active;
    if (kind === "bookmark" && data.active) saved.push(target);
    if (kind === "comment") (comments[target] ??= []).push({ ...data, id });
    if (kind === "attempt" || kind === "draft") {
      const record = (practices[target] ??= { attempts: [], draft: null });
      if (kind === "attempt") record.attempts.push({ ...data, id });
      else record.draft = data.draft;
    }
  }
  for (const list of Object.values(comments))
    list.sort((a, b) => (a.time ?? 0) - (b.time ?? 0));
  for (const { attempts } of Object.values(practices))
    attempts.sort((a, b) => b.time - a.time);
  return { hearts, saved, comments, practices };
}

// A completion clears the draft in the same D1 statement. Never pair a
// conflicting draft or a new draft started after the completed attempt.
export function pairCompletions(entries) {
  const byKey = new Map(entries.map((entry) => [entry.key, entry]));
  for (const entry of entries) {
    const [kind, product] = entry.key.split(":");
    if (kind !== "attempt" || entry.version) continue;
    const clear = byKey.get("draft:" + product);
    if (clear?.data.draft === null) {
      byKey.set(entry.key, { ...entry, clear });
      byKey.delete(clear.key);
    }
  }
  return byKey.values();
}
