import { same } from "../../sync/records";
import { samples } from "../examples";

export const prefix = "guide-picture:";

function asEntry({ photoKey, samplePhoto, time, ...entry }) {
  const sample = samplePhoto && samples.find((m) => m.id === entry.origin);
  return {
    ...entry,
    time,
    picture: photoKey ? prefix + photoKey : "",
    img: sample?.img || "",
  };
}

// Only the two user-written record types can cross the account boundary.
// Never serialize a browser URL, example post, comment or draft.
export function rowsOf(state) {
  const rows = new Map();
  for (const {
    picture,
    img,
    loadingPhoto: _loading,
    missingPhoto: _missing,
    version: _version,
    ...entry
  } of state.entries) {
    if (entry.sample) continue;
    const photoKey = picture?.startsWith(prefix)
      ? picture.slice(prefix.length)
      : null;
    rows.set("entry:" + entry.id, {
      ...entry,
      photoKey,
      ...(img && entry.origin && !photoKey && { samplePhoto: true }),
    });
  }
  for (const [id, rating] of Object.entries(state.records))
    rows.set("rating:" + id, rating);
  return rows;
}

export function markChanges(state, next, stale = "") {
  const old = rowsOf(state);
  const rows = rowsOf(next);
  const cloud = { ...state.cloud };
  for (const key of new Set([...old.keys(), ...rows.keys()])) {
    if (same(old.get(key), rows.get(key))) continue;
    cloud[key] = {
      ...cloud[key],
      dirty: true,
      ...(key === stale && { version: 0 }),
    };
  }
  return { ...next, cloud };
}

export function pendingRows(state) {
  const rows = rowsOf(state);
  return Object.keys(state.cloud || {})
    .filter((key) => state.cloud[key].dirty)
    .map((key) => ({
      key,
      data: rows.get(key) ?? null,
      version: state.cloud[key].version || 0,
      previousPhoto: state.cloud[key].photoKey,
    }));
}

function revision({ version, data }, dirty = false) {
  return { version, photoKey: data?.photoKey ?? null, dirty };
}

export function acknowledge(state, sent, version) {
  const current = state.cloud?.[sent.key];
  if (!current?.dirty || (current.version || 0) !== sent.version) return state;
  const cloud = { ...state.cloud };
  const changed = !same(rowsOf(state).get(sent.key) ?? null, sent.data);
  if (!version && !changed) delete cloud[sent.key];
  else cloud[sent.key] = revision({ version, data: sent.data }, changed);
  return { ...state, cloud };
}

export function reconcile(state, incoming, choice = null) {
  const rows = new Map(incoming.map((row) => [row.key, row]));
  const cloud = {};
  const conflicts = [];
  const entries = [];
  const records = {};
  const local = rowsOf(state);
  const keys = new Set([...rows.keys(), ...Object.keys(state.cloud || {})]);
  for (const key of keys) {
    const server = rows.get(key) || { version: 0, data: null };
    const status = state.cloud?.[key];
    const mine = local.get(key) ?? null;
    let dirty = status?.dirty && !same(mine, server.data);
    let conflict = false;
    if (dirty && (status.version || 0) !== server.version) {
      if (
        choice?.key === key &&
        choice.version === server.version &&
        same(choice.local, mine)
      )
        dirty = choice.keepLocal;
      else {
        conflicts.push({
          key,
          local: mine,
          remote: server.data,
          version: server.version,
        });
        conflict = true;
      }
    }
    if (dirty || server.data)
      cloud[key] = conflict ? status : revision(server, !!dirty);
    const selected = dirty ? mine : server.data;
    if (!selected) continue;
    if (key.startsWith("entry:")) entries.push(asEntry(selected));
    else records[key.slice(7)] = selected;
  }
  entries.sort((a, b) => b.time - a.time);
  return { next: { ...state, entries, records, cloud }, conflicts };
}
