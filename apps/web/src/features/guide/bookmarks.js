export function toggleBookmark(data, save, id) {
  const ids = data.saved ?? [];
  return save({
    saved: ids.includes(id)
      ? ids.filter((value) => value !== id)
      : [...ids, id],
  });
}
