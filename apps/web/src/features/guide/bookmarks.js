export function toggleBookmark(data, save, id) {
  const remove = data.saved?.includes(id);
  return save(({ saved = [] }) => ({
    saved: remove
      ? saved.filter((value) => value !== id)
      : [...new Set([...saved, id])],
  }));
}
