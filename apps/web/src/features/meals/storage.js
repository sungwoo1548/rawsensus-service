import { guestSummary } from "./guestSummary.js";

export const guestKey = "wse1";
export function journalKey(user) {
  return user ? "rawsensus:v1:" + user.uid : guestKey;
}

const seed = {
  answers: {},
  meals: [],
  pro: false,
  comments: {},
  history: [],
};

export function readJournal(key) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? seed;
  } catch {
    return seed;
  }
}

export function guestJournal(destination) {
  try {
    if (destination === guestKey || localStorage.getItem(destination) !== null)
      return null;
    const record = JSON.parse(localStorage.getItem(guestKey));
    if (
      !Array.isArray(record?.meals) ||
      !record.answers ||
      !Array.isArray(record.history)
    )
      return null;
    const summary = guestSummary(record);
    return summary ? { record, summary } : null;
  } catch {
    return null;
  }
}

export function moveGuestJournal(destination, expected) {
  const latest = guestJournal(destination)?.record;
  if (!latest || JSON.stringify(latest) !== JSON.stringify(expected?.record))
    return null;
  // A guest transfer never constitutes permission to publish.
  for (const meal of latest.meals) delete meal.publicAuthor;
  // IndexedDB photo keys stay valid because the journal moves within this browser.
  localStorage.setItem(destination, JSON.stringify(latest));
  localStorage.removeItem(guestKey);
  return latest;
}
