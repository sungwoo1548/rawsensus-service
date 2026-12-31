// Open the map on the menu currently in view, including a horizontally swiped dish.
function currentDish(main) {
  const middle = main.getBoundingClientRect().top + main.clientHeight * 0.45;
  const rows = Array.from(main.querySelectorAll("[data-dish]"));
  return rows
    .find((el) => el.getBoundingClientRect().bottom > middle)
    ?.getAttribute("data-dish");
}

export function mapNavigation(route, viewport, move, clean) {
  return (map, target = null) => {
    if (map) {
      if (route.map) return move({ ...clean, page: "map", map: true }, true);
      const carry = ["compare", "discover"].includes(route.page);
      const id = target || currentDish(viewport.current) || route.id;
      move({
        ...clean,
        page: "map",
        map: true,
        id,
        filter: carry ? route.filter : "전체",
        query: carry ? route.query : "",
        searching: route.page === "compare" && route.searching,
        fromSearch: route.page === "compare",
      });
      return;
    }
    const { filter, query, id, searching, fromSearch } = route;
    const toSearch =
      fromSearch || !!query || !["전체", "팔로잉"].includes(filter);
    move(
      {
        ...clean,
        page: toSearch ? "compare" : "discover",
        filter,
        query,
        id,
        searching,
        results: true,
      },
      true,
    );
    if (!toSearch)
      requestAnimationFrame(() => {
        const main = viewport.current;
        if (!main) return;
        const rows = Array.from(main.querySelectorAll("[data-dish]"));
        const row = rows.find((el) => el.getAttribute("data-dish") === id);
        if (row && row !== rows[0])
          main.scrollTop =
            row.getBoundingClientRect().top - main.getBoundingClientRect().top;
      });
  };
}
