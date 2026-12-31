export function count({ votes }) {
  return votes.reduce((sum, n) => sum + n, 0);
}

export function preference(item, prefs) {
  return prefs[item.axis === "맵기" ? 0 : 1];
}

export function reference({ anchor, mode, words }) {
  if (mode === 1) return anchor + "과 비슷하게";
  return anchor + "보다 " + words[mode];
}

export function fit(item, prefs) {
  const pref = preference(item, prefs);
  const spicy = item.axis === "맵기";
  if (pref < 0)
    return spicy ? "좋아하는 맵기를 알려주세요" : "좋아하는 짠맛을 알려주세요";
  if (item.mode === pref)
    return (spicy ? "맵기가" : "짠맛이") + " 내 기준과 비슷해요";
  if (item.mode > pref)
    return spicy ? "내 입맛엔 매울 수 있어요" : "내 입맛엔 짤 수 있어요";
  return spicy ? "내 기준보다 덜 매워요" : "내 기준보다 싱거워요";
}

export function visibleItems({
  items,
  filter,
  query,
  prefs,
  saved,
  author,
  records,
  following = [],
}) {
  const terms = query.toLowerCase().trim().split(/\s+/);
  return items.filter((item) => {
    if (
      filter === "팔로잉" &&
      (item.private || !following.includes(item.author))
    )
      return false;
    if (
      filter === "내 기록" &&
      item.author !== "나" &&
      !saved.includes(item.id) &&
      !records[item.id]
    )
      return false;
    if (filter === "발자취" && (item.author !== author || item.private))
      return false;
    if (filter === "혼밥" && !item.vibe?.includes("혼밥")) return false;
    if (filter === "저장" && !saved.includes(item.id)) return false;
    if (
      filter === "내 기준" &&
      (!count(item) || item.mode !== preference(item, prefs))
    )
      return false;
    const text = [
      item.place,
      item.name,
      item.address,
      item.sample ? "강남역" : "",
      item.vibe,
      item.author,
      item.texture,
      item.axis,
      item.tip,
    ]
      .join(" ")
      .toLowerCase();
    return terms.every((word) => text.includes(word));
  });
}
