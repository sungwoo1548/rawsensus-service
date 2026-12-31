import { useEffect, useState } from "react";
import { layoutNumber } from "../feed/views/layout";
import { journalKey } from "../meals/storage";
import { useAccount } from "../sync/AccountContext";
import { createLocalMeals, displayLocalMeal } from "./localMeals";
import { menus } from "./restaurants";

const pictures = new Map(menus.map((menu) => ["local-" + menu.id, menu.img]));
const owns = (id) => pictures.has(id);
function read(key) {
  try {
    const data = JSON.parse(localStorage.getItem(key));
    const ids = new Set(data?.meals?.map((m) => m.id));
    if (
      data?.meals?.length === pictures.size &&
      ids.size === pictures.size &&
      [...ids].every(owns)
    )
      return data;
  } catch {
    // A missing or unreadable preview must not affect the real journal.
  }
  return null;
}

// Merge for display only. The journal, sync queue and guest transfer always
// read their original storage key, which never contains these records.
function withPosts(data, local, author) {
  const localPosts = local.meals.map((meal) => ({
    ...displayLocalMeal(meal),
    localOnly: true,
    author,
    img:
      !meal.photoKey && meal.originalImage !== false
        ? pictures.get(meal.id)
        : undefined,
  }));
  return {
    ...data,
    localPosts,
    meals: [...data.meals, ...localPosts].sort((a, b) => b.time - a.time),
    saved: [...(data.saved || []), ...local.saved],
    hearts: { ...data.hearts, ...local.hearts },
    comments: { ...data.comments, ...local.comments },
  };
}

function sample(notes) {
  return {
    meals: createLocalMeals(notes),
    hearts: {},
    comments: {},
    saved: [],
    enabled: true,
  };
}

export default function useLocalPosts({ notes, onPreview, showFeed, toast }) {
  const { user } = useAccount();
  const accountKey = "rawsensus:local-posts:v1:" + journalKey(user);
  const [key] = useState(() =>
    layoutNumber() && !read(accountKey)?.enabled
      ? accountKey + ":looks"
      : accountKey,
  );
  const author = user?.displayName || "나";
  const [local, change] = useState(() => {
    const current = read(key);
    if (!layoutNumber()) return current;
    return { ...(current || sample(notes)), enabled: true };
  });
  useEffect(() => {
    const refresh = (e) => {
      if (e.key === key || !e.key) change(read(key));
    };
    window.addEventListener("storage", refresh);
    return () => window.removeEventListener("storage", refresh);
  }, [key]);

  function store(next) {
    try {
      localStorage.setItem(key, JSON.stringify(next));
      change(next);
      return true;
    } catch {
      toast("로컬 게시물을 저장할 공간이 부족해요.");
      return false;
    }
  }
  useEffect(() => {
    if (!local?.enabled) return onPreview(null);
    function save(patch) {
      const current = key === accountKey ? read(key) : local;
      if (!current?.enabled) return false;
      return store({ ...current, ...patch(current) });
    }
    onPreview({
      merge: (data) => withPosts(data, local, author),
      owns,
      save,
      edit: (meal) =>
        owns(meal.id) &&
        save(({ meals }) => ({
          meals: meals.map((m) =>
            m.id === meal.id ? { ...meal, publicAuthor: "나" } : m,
          ),
        })),
    });
  }, [key, accountKey, local, author, onPreview]);

  function toggle() {
    const current = read(key) || local || sample(notes);
    const enabled = !local?.enabled;
    if (!store({ ...current, enabled })) return;
    if (enabled) showFeed();
    else {
      const url = new URL(location.href);
      url.searchParams.delete("look");
      history.replaceState(history.state, "", url);
      toast("로컬 게시물 3건을 숨겼어요.");
    }
  }
  return { enabled: !!local?.enabled, toggle };
}
