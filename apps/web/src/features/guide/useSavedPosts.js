import { useCallback, useEffect, useRef, useState } from "react";
import { feedPage } from "../feed/feedPage";

// A removed post can never be found. Limit each search to five feed pages
// and let the reader continue from the cursor for older bookmarks.
const batchSize = 5;
const empty = { posts: [], next: null, loading: false, error: false };

export default function useSavedPosts(data, enabled = true) {
  const ids = new Set(
    enabled
      ? data.saved?.filter(
          (id) => typeof id === "string" && id.startsWith("post-"),
        )
      : [],
  );
  const key = JSON.stringify([...ids].sort());
  // A saved post may be edited or made private on the owner's other device
  // without the bookmark list itself changing.
  const revision = JSON.stringify(
    ids.size && data.cloud
      ? data.meals.flatMap((meal) => {
          const status = data.cloud["meal:" + meal.id];
          return ids.has(status?.postId)
            ? [[status.postId, status.version]]
            : [];
        })
      : [],
  );
  const previous = useRef(revision);
  const wanted = useRef(new Set());
  const active = useRef(null);
  const [page, setPage] = useState(() => ({ ...empty, loading: !!ids.size }));

  const load = useCallback(async (start = empty) => {
    active.current?.abort();
    if (!wanted.current.size) return;
    const request = new AbortController();
    active.current = request;
    const timer = setTimeout(() => request.abort(), 15000);
    const seen = new Set();
    const missing = new Set(wanted.current);
    const posts = start.posts.filter((post) => missing.delete(post.id));
    let cursor = start.next;
    setPage({ ...empty, posts: posts.slice(), loading: true });
    try {
      for (let i = 0; i < batchSize; i++) {
        seen.add(cursor);
        const result = await feedPage(cursor, request.signal);
        if (active.current !== request) return;
        for (const id of missing)
          if (!wanted.current.has(id)) missing.delete(id);
        const count = posts.length;
        for (const post of result.posts) {
          if (missing.delete(post.id)) posts.push(post);
        }
        cursor = missing.size ? result.next : null;
        if (!cursor) break;
        if (seen.has(cursor)) throw Error();
        if (posts.length !== count)
          setPage({ ...empty, posts: posts.slice(), loading: true });
      }
      setPage({ ...empty, posts, next: cursor });
    } catch {
      if (active.current === request) setPage({ ...empty, posts, error: true });
    } finally {
      clearTimeout(timer);
      if (active.current === request) active.current = null;
    }
  }, []);

  useEffect(() => {
    const next = new Set(JSON.parse(key));
    const added = [...next].some((id) => !wanted.current.has(id));
    const updated = previous.current !== revision;
    previous.current = revision;
    wanted.current = next;
    if (!next.size) {
      active.current?.abort();
      active.current = null;
      setPage(empty);
    } else if (added || updated) load();
  }, [key, load, revision]);

  useEffect(() => {
    const resume = () => {
      if (document.hidden) {
        active.current?.abort();
        active.current = null;
      } else if (!active.current) load();
    };
    document.addEventListener("visibilitychange", resume);
    window.addEventListener("focus", resume);
    window.addEventListener("online", resume);
    return () => {
      active.current?.abort();
      active.current = null;
      wanted.current = new Set();
      document.removeEventListener("visibilitychange", resume);
      window.removeEventListener("focus", resume);
      window.removeEventListener("online", resume);
    };
  }, [load]);

  const posts = page.posts.filter((post) => ids.has(post.id));
  return {
    posts,
    loading: !!ids.size && page.loading,
    error: !!ids.size && page.error,
    retry: () => load(),
    more: page.next && posts.length < ids.size ? () => load(page) : null,
  };
}
