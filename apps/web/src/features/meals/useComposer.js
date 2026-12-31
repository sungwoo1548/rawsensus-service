import { useState, useRef } from "react";

const allPosts = { tab: 0, query: "", search: false };

export function useComposer(
  { page, view, modal, openModal, toast, close },
  { data, saveMeal, sync },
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
  function onSave(updated, editing, base) {
    if (!saveMeal(updated, base)) return false;
    findMeal("");
    if (base?.localOnly) {
      close();
      toast("이 브라우저의 게시물을 수정했어요.");
      return true;
    }
    if (updated.publicAuthor) {
      setFilters(allPosts);
      view("feed");
      toast("서버에 저장되면 피드에 반영돼요.");
      return true;
    }
    if (editing && page === "journal") close();
    else view("journal");
    toast(
      sync.state === "guest"
        ? editing
          ? "수정한 내용을 저장했어요."
          : "한 끼를 기록했어요.  +10 P"
        : base?.publicAuthor
          ? "서버에 저장되면 피드에서 내려가요."
          : "기기에 기록했어요. 서버에 저장 중이에요.",
    );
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
