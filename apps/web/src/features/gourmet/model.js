import { previousRating, seriesOf } from "./history/visits";

export const criteria = [
  "재료 상태",
  "조리 완성도",
  "맛의 균형",
  "이 집의 개성",
  "일관성",
];
export const reactions = [
  "도움이 됐어요",
  "맛 설명이 정확해요",
  "덕분에 새로운 메뉴를 먹었어요",
];

const anchors = [
  {
    anchor: "신라면",
    axis: "맵기",
    words: ["덜 맵게", "비슷하게", "더 맵게"],
    answer: ["덜 매워요", "비슷해요", "더 매워요"],
  },
  {
    anchor: "포카칩 오리지널",
    axis: "짠맛",
    words: ["덜 짜게", "비슷하게", "더 짜게"],
    answer: ["덜 짜요", "비슷해요", "더 짜요"],
  },
];
export function anchorFields(index) {
  return anchors[index];
}

export const initialGuide = {
  entries: [],
  comments: {},
  hearts: {},
  records: {},
  saved: [],
  following: [],
  responses: {},
  prefs: [1, 0],
  practices: {},
  adjusted: false,
};

export const toggle = (array, value) =>
  array.includes(value) ? array.filter((x) => x !== value) : [value, ...array];

function omit(object, id) {
  const result = { ...object };
  delete result[id];
  return result;
}

export function withoutEntry(state, id) {
  const previous = previousRating(state.records[id]);
  if (previous) return { records: { ...state.records, [id]: previous } };
  const target = state.entries.find((entry) => entry.id === id);
  const entries = state.entries.filter((entry) => entry.id !== id);
  const removeBookmark =
    target && !entries.some((entry) => seriesOf(entry) === seriesOf(target));
  return {
    entries,
    saved: removeBookmark
      ? state.saved.filter((key) => key !== seriesOf(target))
      : state.saved,
    hearts: removeBookmark
      ? omit(state.hearts, seriesOf(target))
      : state.hearts,
    responses: omit(state.responses, id),
    records: omit(state.records, id),
  };
}
