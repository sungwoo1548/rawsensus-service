// A menu has a stable bookmark and pin. Each tasting keeps its own id and photo.
export const seriesOf = (entry) => entry.series || entry.id;

export function menusFor(entries) {
  const groups = new Map();
  for (const entry of entries) {
    const key = seriesOf(entry);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(entry);
  }
  return Array.from(groups, ([id, visits]) => {
    const latest = visits[0];
    return {
      ...latest,
      id,
      noteId: latest.id,
      history: visits.reverse(),
    };
  });
}

export function day(time = Date.now()) {
  const date = new Date(time);
  return new Date(time - date.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
}

export const dateOf = (visit) => visit.date || day(visit.time);
export function shortDate(visit, today = day()) {
  const elapsed = Math.floor(
    (Date.parse(today) - Date.parse(dateOf(visit))) / 86400000,
  );
  if (elapsed <= 7) return "1주 이내";
  if (elapsed < 30) return "1개월 이내";
  return elapsed < 365
    ? Math.floor(elapsed / 30) + "개월 전"
    : Math.floor(elapsed / 365) + "년 전";
}

export const againOptions = ["네", "고민돼요", "아니요"];

export function quickHistory(item, saved) {
  return [...(saved.past || []), saved].map((record, i) => ({
    time: record.time,
    tip: record.note,
    paidPrice: record.paidPrice,
    fairPrice: record.fairPrice,
    consistency: record.consistency,
    type: "다시 주문 · " + againOptions[record.again],
    visits: i + 1,
    anchor: item.anchor,
    axis: item.axis,
    mode: record.sense,
    answer: item.answer,
    private: true,
  }));
}

export function saveRating(previous, value, repeat) {
  if (!previous) return { ...value, time: Date.now() };
  if (!repeat) return { ...previous, ...value };
  const { past = [], ...last } = previous;
  return { ...value, time: Date.now(), past: [...past, last] };
}

export function previousRating(saved) {
  if (!saved?.past?.length) return null;
  return { ...saved.past.at(-1), past: saved.past.slice(0, -1) };
}
