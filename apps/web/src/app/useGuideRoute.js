import {
  useCallback,
  useState,
  useEffect,
  useRef,
  useLayoutEffect,
} from "react";

import { mapNavigation } from "./guideMap";

const clean = {
  results: false,
  fromSearch: false,
  origin: null,
  single: false,
  searching: false,
  query: "",
  filter: "전체",
  map: false,
};
const home = {
  ...clean,
  page: "discover",
  author: "해솔",
  id: "",
  source: null,
  choices: {},
};
function getRoute() {
  return history.state?.guide || home;
}

export function useGuideRoute(showAccount) {
  const [route, display] = useState(getRoute);
  const viewport = useRef(null);
  const positions = useRef(new Map());
  const pending = useRef(0);
  const top = () => viewport.current?.scrollTo(0, 0);
  const scrollKey = ({ page, query, filter, map, id, single }) =>
    JSON.stringify([page, query, filter, map, id, single]);
  useLayoutEffect(() => {
    if (pending.current === null) return;
    viewport.current.scrollTop = pending.current;
    pending.current = null;
  });
  const [dialog, modal] = useState(showAccount ? "account" : "");
  const [message, tell] = useState("");
  useEffect(() => {
    const pop = () => {
      pending.current = history.state?.position || 0;
      display(getRoute());
      modal("");
      tell("");
    };
    window.addEventListener("popstate", pop);
    return () => window.removeEventListener("popstate", pop);
  }, []);
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => tell(""), 2100);
    return () => clearTimeout(timer);
  }, [message]);
  const change = useCallback((patch) => {
    const guide = { ...getRoute(), ...patch };
    history.replaceState({ ...history.state, guide }, "");
    display(guide);
  }, []);
  const select = useCallback((id) => change({ id }), [change]);
  function move(patch, replace = false, restore = false) {
    const guide = { ...getRoute(), source: null, repeat: false, ...patch };
    const position = viewport.current.scrollTop;
    if (!route.single)
      positions.current.set(route.page, {
        key: scrollKey(route),
        position,
        route,
      });
    const prior = positions.current.get(guide.page);
    pending.current =
      restore && prior?.key === scrollKey(guide) ? prior.position : 0;
    if (replace)
      history.replaceState({ ...history.state, guide, position: 0 }, "");
    else {
      history.replaceState({ ...history.state, position }, "");
      history.pushState({ guide, previous: true }, "");
    }
    tell("");
    modal("");
    display(guide);
  }
  function back() {
    if (history.state?.previous) history.back();
    else move(home, true);
  }
  const setMap = mapNavigation(route, viewport, move, clean);
  function go(page) {
    if (page === "trail") return move({ page, author: "해솔" });
    const same = page === route.page && !route.single;
    if (
      page === "compare" &&
      route.page === "map" &&
      (route.fromSearch || route.query)
    )
      return setMap(false);
    if (page === "compare" && ["mine", "trail"].includes(route.page))
      return move({ ...clean, page, results: true });
    const previous = positions.current.get(page)?.route;
    const next = !same && previous && !previous.single ? previous : clean;
    move({ ...next, page }, same, !same);
  }
  function openDish(id, replace = false) {
    const withinResults = ["compare", "discover"].includes(route.page);
    move(
      {
        ...(withinResults ? {} : clean),
        page: "discover",
        single: true,
        origin: route.single
          ? route.origin
          : route.page === "mine"
            ? "profile"
            : ["bites", "compare", "profile"].includes(route.page)
              ? route.page
              : "discover",
        searching: false,
        map: false,
        id,
      },
      replace,
    );
  }
  return {
    ...route,
    map: route.page === "map" || (route.page === "discover" && route.map),
    viewport,
    top,
    showVenues: (searching) => {
      top();
      change({ searching: !!searching, results: searching !== null });
    },
    pickFeed: (filter) => move({ ...clean, filter, page: "discover" }, true),
    openCollection: (collection) =>
      move({ ...clean, page: "profile", collection }),
    dialog,
    modal,
    message,
    toast: tell,
    select,
    go,
    back,
    openDish,
    home: () => move(home, route.page === "discover"),
    edit: (item = null, repeat = false) =>
      move(
        { page: "edit", source: item?.noteId ?? item?.id ?? null, repeat },
        route.page === "edit" && !!route.repeat,
      ),
    visit: (item) => move({ page: "visit", id: item.id }),
    openAuthor: (author) => move({ page: "trail", author }),
    myMap: () => move({ ...clean, page: "map", map: true, filter: "내 기록" }),
    trailMap: (author) =>
      move({ ...clean, page: "map", map: true, author, filter: "발자취" }),
    slide: (place, id) =>
      change({ id, choices: { ...route.choices, [place]: id } }),
    setMap,
    setQuery: (query) => {
      top();
      change({ query, results: !!query || route.searching });
    },
    setFilter: (filter) => change({ filter }),
    pickCollection: (collection) => change({ collection }),
    settings: () => modal("settings"),
    recommend: () =>
      move({ ...clean, page: "compare", results: true, filter: "내 기준" }),
    manage: () => modal("manage"),
    practice: () => modal("practice"),
    remove: (id) => modal("delete:" + id),
    close: () => modal(""),
  };
}
