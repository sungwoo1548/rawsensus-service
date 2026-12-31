import { useState, useEffect } from "react";
import { localRecordId } from "../features/meals/recordId";
import { menus } from "../features/menuPreview/restaurants";
import { createLocalMeals } from "../features/menuPreview/localMeals";
import { tastingFields } from "../features/meals/mealDraft";
import { activeScreen } from "./catalog";

// A comparison always has its own storage. No session or cloud journal is opened.
const key = "rawsensus:app-studio:v1";
function initial() {
  return {
    meals: createLocalMeals().map((m) => ({ ...m, sample: true })),
    saved: [],
    hearts: {},
    comments: {},
    history: [],
    answers: {},
  };
}
function read() {
  try {
    return JSON.parse(localStorage.getItem(key)) || initial();
  } catch {
    return initial();
  }
}
const empty = () => ({
  id: undefined,
  mapInfo: undefined,
  place: "",
  dish: "",
  note: "",
  img: "",
  tasting: {},
  scores: [],
  likes: false,
});
export default function useTrial() {
  const [data, refresh] = useState(read);
  const [screen, show] = useState(activeScreen);
  const [draft, setDraft] = useState(empty);
  const [busy, processing] = useState(false);
  const [message, tell] = useState("");
  const [panel, open] = useState("");
  const [detail, setDetail] = useState(null);
  useEffect(() => {
    const route = () => {
      show(activeScreen());
      open("");
      window.scrollTo(0, 0);
    };
    const sync = (e) => {
      if (e.key === key) refresh(read());
    };
    window.addEventListener("hashchange", route);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("hashchange", route);
      window.removeEventListener("storage", sync);
    };
  }, []);
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => tell(""), 2300);
    return () => clearTimeout(timer);
  }, [message]);
  function go(next) {
    open("");
    if (activeScreen() !== next) location.hash = next;
    show(next);
    window.scrollTo(0, 0);
  }
  function patch(update) {
    try {
      const current = localStorage.getItem(key) ? read() : data;
      const next = {
        ...current,
        ...(typeof update === "function" ? update(current) : update),
      };
      localStorage.setItem(key, JSON.stringify(next));
      refresh(next);
      return true;
    } catch {
      tell("브라우저 저장 공간이 부족해요. 사진을 줄여 보세요.");
      return false;
    }
  }
  const change = (fields) => setDraft((prev) => ({ ...prev, ...fields }));
  function save(fields = {}) {
    if (busy) {
      tell("사진을 준비하고 있어요.");
      return false;
    }
    const value = { ...draft, ...fields };
    const place = value.place.trim(),
      dish = value.dish.trim();
    if (!place || !dish) {
      tell("식당 이름과 메뉴를 채워 주세요.");
      return false;
    }
    const base = data.meals.find((m) => m.id === draft.id);
    const item = {
      id: base?.id || localRecordId(),
      time: base?.time || Date.now(),
      place,
      dish,
      note: value.note.trim(),
      img: value.img || "",
      sample: false,
      mapInfo: undefined,
      likes: value.likes,
      scores: value.scores,
      ...tastingFields(value.tasting),
    };
    if (
      value.mapInfo &&
      (!base || place === base.place || base.mapInfo !== value.mapInfo)
    )
      item.mapInfo = value.mapInfo;
    if (
      base?.sample &&
      item.img === menus.find((m) => "local-" + m.id === base.id)?.img
    ) {
      item.sample = true;
      delete item.img;
    }
    const ok = patch(({ meals }) => ({
      meals: base
        ? meals.map((m) => (m.id === base.id ? item : m))
        : [item, ...meals],
    }));
    if (!ok) return false;
    setDraft(empty());
    go("library");
    tell("이 브라우저에 기록했어요.");
    return true;
  }
  const meals = data.meals.map((m) => ({
    ...m,
    author: "나",
    localOnly: true,
    sample: !!m.sample,
    img: m.sample ? menus.find((p) => "local-" + p.id === m.id)?.img : m.img,
  }));
  const saved = data.saved
    .map((id) => meals.find((m) => m.id === id))
    .filter(Boolean);
  const openPost = (post) => {
    setDetail(post.id);
    open("post");
  };
  const edit = (post) => {
    setDraft({ ...empty(), ...post });
    go("write");
  };
  return {
    screen,
    go,
    posts: meals,
    meals,
    saved,
    draft,
    change,
    processing,
    save,
    patch,
    data,
    open,
    panel,
    openPost,
    edit,
    post: meals.find((m) => m.id === detail),
    message,
  };
}
