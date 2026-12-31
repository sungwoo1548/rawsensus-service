// Both feed and guide must resolve public content against the current feed.
export async function feedPage(cursor, signal) {
  const query = cursor ? "?cursor=" + encodeURIComponent(cursor) : "";
  const response = await fetch("/api/feed" + query, {
    signal,
    credentials: "omit",
    cache: "no-store",
    redirect: "error",
  });
  if (!response.ok) throw Error();
  const { posts, next } = await response.json();
  if (!Array.isArray(posts)) throw Error();
  return { posts, next };
}
