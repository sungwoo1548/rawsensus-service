import { seriesOf } from "./history/visits";

export const normalize = (s) =>
  s.normalize("NFC").toLowerCase().replace(/\s/g, "");

// Never combine branches just because they share a display name.
export function venueId(item) {
  if (item.venue) return item.venue;
  const location =
    item.point?.join(",") || (item.address && normalize(item.address));
  return location
    ? JSON.stringify([normalize(item.place), location])
    : "note:" + seriesOf(item);
}

export function samePlace(items, item) {
  const id = venueId(item);
  return items.filter((m) => venueId(m) === id);
}

export function venues(items) {
  const map = new Map();
  for (const m of items) {
    const id = venueId(m);
    if (!map.has(id)) map.set(id, m);
  }
  return Array.from(map.values());
}
