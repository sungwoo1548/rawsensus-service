export const won = (amount) => amount.toLocaleString("ko-KR") + "원";
export const valueGuide =
  "낸 가격에 다시 사 먹겠다면 가심비 100, 더 내도 좋다면 100을 넘어요.";
export const recognitionRule =
  "최근 두 번 모두 낸 가격 이상에도 다시 사 먹겠다고 답했고, 재방문 때 맛이 거의 같았던 메뉴예요. 두 기록 모두 공개한 직접 결제 기록이어야 해요.";

export function valueOfMeal(
  { paidPrice, fairPrice } = { paidPrice: null, fairPrice: null },
) {
  if (
    !Number.isSafeInteger(paidPrice) ||
    paidPrice <= 0 ||
    !Number.isSafeInteger(fairPrice) ||
    fairPrice < 0
  )
    return null;
  const difference = fairPrice - paidPrice;
  const index = Math.round((fairPrice * 100) / paidPrice);
  const gap =
    difference === 0
      ? "딱 맞아요"
      : (difference > 0 ? "+" : "−") + won(Math.abs(difference));
  return { index, difference, gap };
}

export function valueLabel(visit) {
  const value = valueOfMeal(visit);
  return value ? "가심비 " + value.index : "";
}

export function valueTrend(rows) {
  const values = rows
    .map(valueOfMeal)
    .filter(Boolean)
    .map((v) => v.index);
  if (!values.length) return "";
  if (values.length === 1) return String(values[0]);
  if (values.every((v) => v === values[0])) return values[0] + " 유지";
  return (values.length > 3 ? "… " : "") + values.slice(-3).join(" → ");
}
