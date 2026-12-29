import { useState, useRef } from "react";

const allPosts = { tab: 0, query: "", search: false };

export function useComposer(
  { page, view, modal, openModal, toast, close },
  { data, save },
) {
  const [preset, setPreset] = useState(null);
  const [filters, setFilters] = useState(allPosts);
  const [term, findMeal] = useState("");
  const drafts = useRef(new Map());
  const lock = useRef(false);

  function compose(meal = null) {
    toast("");
    setPreset(meal);
    openModal("new");
  }
  function onSave(updated, editing) {
    const meals = editing
      ? data.meals.map((m) => (m.id === updated.id ? updated : m))
      : [updated, ...data.meals];
    if (!save({ meals })) return false;
    findMeal("");
    if (editing) close();
    else {
      setFilters(allPosts);
      view(page === "journal" ? "journal" : "feed");
    }
    toast(editing ? "수정한 내용을 저장했어요." : "한 끼를 기록했어요.  +10 P");
    return true;
  }
  function dismiss() {
    if (lock.current) return;
    if (modal === "new" && drafts.current.has(preset?.id || "new"))
      toast("이 탭에서 이어 쓸 수 있어요.");
    close();
  }
  return {
    compose,
    dismiss,
    filters,
    setFilters,
    term,
    findMeal,
    form: { preset, drafts, lock, meals: data.meals, onSave },
  };
}
