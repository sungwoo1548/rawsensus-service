import { dateOf, quickHistory } from "./visits";

// Each saved visit is distinct, even when two meals share a calendar day.
// Use the chosen visit date first. An older meal can be written up later.
function ordered(menus, rowsFor) {
  return menus
    .flatMap((menu) =>
      rowsFor(menu).map((row) => ({
        date: dateOf(row),
        time: row.time ?? 0,
        name: row.name || menu.name,
        paidPrice: row.paidPrice,
        fairPrice: row.fairPrice,
      })),
    )
    .sort((a, b) => b.date.localeCompare(a.date) || b.time - a.time);
}

export function personalVisits(menus, records) {
  return ordered(menus, (menu) => {
    if (!menu.sample) return menu.history;
    const rating = records[menu.id];
    return rating ? quickHistory(menu, rating) : [];
  });
}

export function publishedVisits(menus, author) {
  return ordered(menus, (menu) =>
    menu.author === author
      ? menu.history.filter((row) => !row.private && !row.sponsored)
      : [],
  );
}
