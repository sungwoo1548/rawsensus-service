import { useCallback, useEffect, useRef, useState } from "react";
import { feedPage } from "./feedPage";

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
      const { posts, next } = await feedPage(cursor, request.signal);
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

  // Only the development sampler supplies this account-scoped overlay.
  const local = data.localPosts ?? [];
  for (const post of local) mine.set(post.id, post);
  const posts = local.length
    ? [...local, ...feed.posts].sort((a, b) => b.time - a.time)
    : feed.posts;
  return { ...feed, posts, mine, load };
}
