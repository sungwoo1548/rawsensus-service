// Local illustrations of one author's visits, separate from the crowd's votes.
import { day } from "./visits";
const visits = {
  땀땀: [
    ["1단계 · 기본", 4, 3, "첫술은 묵직하고 끝에 매운 기운이 남았어요."],
    [
      "2단계 · 기본",
      5,
      3,
      "두 숟갈 만에 혀가 얼얼해서 구운 곱창 향이 잘 안 났어요.",
    ],
    [
      "1단계 · 숙주 추가",
      3,
      2,
      "숙주를 전부 넣으니 국물이 순해졌지만 고소한 맛도 옅어졌어요.",
    ],
    [
      "1단계 · 숙주 따로",
      4,
      3,
      "숙주는 반만 넣고 나머지는 곱창에 곁들였어요. 국물의 진한 맛이 끝까지 남아요.",
    ],
  ],
  "정돈 강남점": [
    ["소스에 찍어서", 3, 4, "소스의 새콤한 끝맛이 먼저 남았어요."],
    [
      "소금만 살짝",
      2,
      5,
      "끝 조각에 소금을 조금 찍으니 지방의 단맛이 살아나요.",
    ],
    [
      "첫 조각은 그대로",
      2,
      5,
      "첫 조각은 그대로, 끝 조각엔 소금만. 이번에도 마지막까지 바삭했어요.",
    ],
  ],
  "강남교자 본점": [
    ["간장 한 번", 4, 3, "간장 맛이 진해서 만두소의 향이 금방 사라졌어요."],
    [
      "간장 없이",
      3,
      5,
      "간장을 빼니 부추 향이 더 또렷했고 속의 간만으로도 충분했어요.",
    ],
  ],
};
export function sampleHistory(place) {
  const other =
    place === "땀땀"
      ? "기름기"
      : place === "정돈 강남점"
        ? "바삭함"
        : "부추 향";
  const history = visits[place];
  // Fictional amounts for the local tasting examples, not restaurant prices.
  const prices = {
    땀땀: [
      [15000, 15000],
      [15000, 12000],
      [15000, 16500],
      [15000, 18000],
    ],
    "정돈 강남점": [
      [20000, 18000],
      [20000, 21000],
      [20000, 23000],
    ],
    "강남교자 본점": [
      [10000, 10000],
      [10000, 11000],
    ],
  }[place];
  return history.map(([type, first, second, tip], index) => ({
    date: day(
      Date.now() - [3, 36, 95, 400][history.length - 1 - index] * 86400000,
    ),
    paidPrice: prices[index][0],
    fairPrice: prices[index][1],
    consistency:
      index === 0 ? null : history.length === 4 && index === 1 ? 2 : 1,
    type,
    tip,
    visits: index + 1,
    stats: [
      [place === "땀땀" ? "매운맛" : "짠맛", first],
      [other, second],
    ],
  }));
}
