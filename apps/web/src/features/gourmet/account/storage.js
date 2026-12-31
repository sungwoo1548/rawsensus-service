import { get, set } from "idb-keyval";
import { photoId } from "../../sync/api";
import { initialGuide } from "../model";
import { same } from "../../sync/records";
import { markChanges, prefix } from "./rows";
import { dropPhoto } from "./photos";

export const guestKey = "rawsensus:local-guide:v1";
export const guideKey = (user) =>
  user ? "rawsensus:guide:v1:" + user.uid : guestKey;

export function readGuide(key) {
  return { ...initialGuide, ...JSON.parse(localStorage.getItem(key)) };
}
export function initialState(key) {
  try {
    return readGuide(key);
  } catch {
    return initialGuide;
  }
}

export function guestNotes() {
  const { entries, records } = initialState(guestKey);
  if (!entries.length && !Object.keys(records).length) return null;
  return { entries, records };
}

function timeline(record) {
  const { past = [], ...last } = record;
  return [...past, last];
}

function mergeRating(old, guest) {
  if (!old) return guest;
  const previous = timeline(old);
  const merged = [
    ...previous,
    ...timeline(guest).filter((v) => !previous.some((p) => same(p, v))),
  ];
  merged.sort((a, b) => a.time - b.time);
  return { ...merged.at(-1), past: merged.slice(0, -1) };
}

// Stage all pictures in the account cache before moving the journal and its
// pending writes. A failed IndexedDB copy leaves the guest journal intact.
export async function moveGuest(user, expected, commit) {
  for (const { picture } of expected.entries) {
    if (!picture?.startsWith(prefix)) continue;
    const image = await get(picture);
    if (!image)
      throw new Error("사진을 찾지 못했어요. 비회원 기록을 확인해 주세요.");
    await set(photoId(user, picture), image);
  }
  if (!same(expected, guestNotes()))
    throw new Error("비회원 기록이 바뀌었어요. 다시 열어 주세요.");
  const current = readGuide(guideKey(user));
  const entries = [...current.entries];
  for (const entry of expected.entries) {
    const prior = entries.find((e) => e.id === entry.id);
    if (prior && !same(prior, entry))
      throw new Error("같은 방문의 기록이 달라서 옮기지 않았어요.");
    if (!prior) entries.push(entry);
  }
  const records = { ...current.records };
  for (const [id, value] of Object.entries(expected.records))
    records[id] = mergeRating(records[id], value);
  entries.sort((a, b) => b.time - a.time);
  const next = markChanges(current, { ...current, entries, records });
  commit(next);
  const guest = { ...readGuide(guestKey), entries: [], records: {} };
  localStorage.setItem(guestKey, JSON.stringify(guest));
  for (const { picture } of expected.entries) dropPhoto(null, picture);
}
