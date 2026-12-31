import { valueOfMeal, valueTrend } from "./value";

export const consistencyLabels = [
  "거의 같음",
  "조금 다름",
  "많이 다름",
  "비교 어려움",
];
export function descriptors(visit) {
  const values = (visit.stats || []).map(
    ([name, value]) => name + " " + value + "단계",
  );
  if (visit.anchor && !visit.unanswered && visit.mode != null)
    values.push(visit.anchor + " 기준 " + visit.answer[visit.mode]);
  return [...values, visit.texture].filter(Boolean).join(" · ");
}

export function results(history) {
  const rows = history.filter((v) => !v.sponsored);
  const value = valueTrend(rows);
  const comparisons = rows.filter(
    (v) => v.consistency >= 1 && v.consistency <= 3,
  );
  const same = comparisons.filter((v) => v.consistency === 1).length;
  const total = comparisons.length;
  const consistent = !total
    ? "비교 전"
    : same === total
      ? total === 1
        ? "거의 같음"
        : "매번 거의 같음"
      : same === 0
        ? total === 1
          ? consistencyLabels[comparisons[0].consistency - 1]
          : "매번 달랐음"
        : same > total / 2
          ? "대체로 비슷함"
          : "차이가 잦음";
  return { same, total, value, consistent };
}

export function summary(history) {
  const { value, consistent, total, same } = results(history);
  return (
    [
      total &&
        (total > 1
          ? total + "번 중 " + same + "번 같은 맛"
          : "맛 " + consistent),
      value && "가심비 " + value,
    ]
      .filter(Boolean)
      .join(" · ") || "방문별 주문과 시식평 보기"
  );
}

// A reader's badge only uses consecutive public, self-paid ratings of this dish.
export function recognized(item) {
  const [last, before] = item.history.slice(-2).reverse();
  return (
    !!before &&
    [last, before].every(
      (v) => !v.private && !v.sponsored && valueOfMeal(v)?.difference >= 0,
    ) &&
    last.consistency === 1
  );
}
