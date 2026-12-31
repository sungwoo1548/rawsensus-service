import { useEffect, useRef, useState } from "react";
import { isPracticeRoute } from "../features/practice/Practice";

function startingPage() {
  if (location.hash === "#map") return "map";
  if (location.hash === "#guide") return "guide";
  if (location.hash === "#journal") return "journal";
  if (location.hash === "#taste") return "taste";
  if (/^#[abc]$/.test(location.hash)) return "comparison";
  return "feed";
}

export function useNavigation(showAccount) {
  const [page, setPage] = useState(startingPage);
  const [variant, setVariant] = useState(() =>
    Math.max(0, "abc".indexOf(location.hash.slice(1))),
  );
  const [modal, openModal] = useState(
    showAccount ? "account" : isPracticeRoute(location.hash) ? "practice" : "",
  );
  const [guideId, selectGuide] = useState(null);
  const [mapFocus, focus] = useState(null);
  const from = useRef({ page: "feed", offset: 0 });
  const [message, setMessage] = useState("");
  const timer = useRef(null);
  function toast(text) {
    clearTimeout(timer.current);
    setMessage(text);
    timer.current = setTimeout(() => setMessage(""), 2300);
  }

  function view(page, place = null) {
    focus(page === "map" ? place : null);
    if (location.hash)
      history.replaceState(null, "", location.pathname + location.search);
    setMessage("");
    selectGuide(null);
    setPage(page);
    openModal("");
    window.scrollTo(0, 0);
  }

  useEffect(() => {
    function route(event) {
      if (isPracticeRoute(location.hash)) return openModal("practice");
      if (isPracticeRoute(new URL(event.oldURL).hash)) openModal("");
      if (!["#map", "#taste", "#guide", "#journal"].includes(location.hash))
        return;
      openModal("");
      setMessage("");
      selectGuide(null);
      focus(null);
      setPage(startingPage());
      window.scrollTo(0, 0);
    }
    window.addEventListener("hashchange", route);
    return () => {
      window.removeEventListener("hashchange", route);
      clearTimeout(timer.current);
    };
  }, []);
  function openGuide(id) {
    from.current = { page, offset: window.scrollY };
    view("example");
    selectGuide(id);
  }
  function back() {
    view(from.current.page);
    requestAnimationFrame(() => window.scrollTo(0, from.current.offset));
  }
  function close() {
    if (modal === "practice" && isPracticeRoute(location.hash))
      history.replaceState(null, "", location.pathname + location.search);
    openModal("");
  }
  return {
    page,
    view,
    variant,
    setVariant,
    modal,
    openModal,
    close,
    toast,
    message,
    mapFocus,
    guideId,
    openGuide,
    back,
    fromTaste: from.current.page === "note",
  };
}
