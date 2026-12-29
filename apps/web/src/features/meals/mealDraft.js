export const clean = (m) => ({
  base: m?.time ? m : null,
  place: m?.place || m?.name || "",
  mapInfo: m?.mapInfo,
  dish: m?.dish || "",
  tasting: m?.tasting || {},
  note: m?.note || "",
  scores: m?.scores || [],
  likes: m?.likes || false,
  publish: !!m?.publicAuthor,
  nickname: m?.publicAuthor || "",
});

// An unobserved characteristic is absent, including for older meals.
export function tastingFields(draft) {
  const tasting = {};
  for (const [key, raw] of Object.entries(draft || {})) {
    const item = typeof raw === "string" ? raw.trim() : raw;
    if (item?.length) tasting[key] = item;
  }
  return Object.keys(tasting).length ? { tasting } : {};
}
