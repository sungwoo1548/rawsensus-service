import { useCallback, useEffect, useRef, useState } from "react";

const initial = { posts: [], next: null, loading: true, error: false };

// A public card must always come from the server, never an unpublished
// draft, a private journal entry or a previously cached guide example.
export default function usePublicFeed(data) {
  const [feed, setFeed] = useState(initial);
  const active = useRef(null);
  const mine = new Map();
  const revisions = [];
  for (const meal of data.meals) {
    const status = data.cloud?.["meal:" + meal.id];
    if (!status?.postId) continue;
    mine.set(status.postId, meal);
    revisions.push([status.postId, status.version]);
  }
  const revision = JSON.stringify(revisions);

  const load = useCallback(async (cursor = null) => {
    active.current?.abort();
    const request = new AbortController();
    active.current = request;
    const timer = setTimeout(() => request.abort(), 15000);
    setFeed((last) => ({ ...last, loading: true, error: false }));
    try {
      const query = cursor ? "?cursor=" + encodeURIComponent(cursor) : "";
      const response = await fetch("/api/feed" + query, {
        signal: request.signal,
        credentials: "omit",
        cache: "no-store",
        redirect: "error",
      });
      if (!response.ok) throw Error();
      const { posts, next } = await response.json();
      if (!Array.isArray(posts)) throw Error();
      if (active.current !== request) return;
      setFeed((last) => ({
        posts: cursor ? [...last.posts, ...posts] : posts,
        next,
        loading: false,
        error: false,
      }));
    } catch {
      if (active.current === request)
        setFeed((last) => ({
          ...(cursor ? last : initial),
          loading: false,
          error: true,
        }));
    } finally {
      clearTimeout(timer);
    }
  }, []);

  useEffect(() => {
    const refresh = () => load();
    const resume = () => {
      if (!document.hidden) refresh();
    };
    refresh();
    document.addEventListener("visibilitychange", resume);
    window.addEventListener("online", refresh);
    return () => {
      active.current?.abort();
      active.current = null;
      document.removeEventListener("visibilitychange", resume);
      window.removeEventListener("online", refresh);
    };
  }, [load, revision]);

  return { ...feed, mine, load };
}
