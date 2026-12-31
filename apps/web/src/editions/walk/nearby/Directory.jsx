import React, { useState } from "react";
import { MapPin, ArrowUpRight, Search } from "lucide-react";
import Button from "../../../ui/Button";
import { matches } from "../../../features/feed/discovery";
import "./directory.css";

function groupByShop(meals) {
  const groups = new Map();
  for (const m of meals) {
    const key = m.place + String(m.mapInfo?.point || "");
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(m);
  }
  return Array.from(groups.values());
}

export default function Directory({
  screen,
  meals,
  ranked,
  meters,
  locate,
  openPost,
  revisit,
}) {
  const taste = screen === "taste";
  const [term, type] = useState("");
  const [chosen, set] = useState("");
  const tastes = Array.from(
    new Set(meals.map((m) => m.tasting?.lead).filter(Boolean)),
  );
  const list = meals.filter(
    (m) => matches(m, term) && (!chosen || m.tasting?.lead === chosen),
  );
  const groups = groupByShop(list).map((visits) => {
    const distance = ranked.find(
      (p) => String(p.point) === String(visits[0].mapInfo?.point),
    )?.distance;
    return { visits, distance };
  });
  if (taste)
    groups.sort((a, b) => (a.distance ?? Infinity) - (b.distance ?? Infinity));
  return (
    <div className="walk-body near-directory">
      <div className="walk-lead">
        <span>
          {taste ? "가까운 한 끼 · 첫맛" : "가까운 한 끼 · 식당별 기록"}
        </span>
        <h1>{taste ? "지금 끌리는 맛은요?" : "다시 갈 집을 찾아보세요"}</h1>
      </div>
      {taste ? (
        <div className="walk-pills">
          {["", ...tastes].map((t) => (
            <Button key={t} aria-pressed={t === chosen} onClick={() => set(t)}>
              {t || "전체"}{" "}
              {meals.filter((m) => !t || m.tasting?.lead === t).length}
            </Button>
          ))}
        </div>
      ) : (
        <div className="near-search">
          <Search size={18} />
          <input
            type="search"
            placeholder="식당이나 메뉴 검색"
            value={term}
            onChange={(e) => type(e.target.value)}
            aria-label="내 식사 검색"
          />
        </div>
      )}
      <p className="near-prompt">
        {groups.length}곳 · {taste ? "지도 중심에서 직선거리순" : "최근 방문순"}
      </p>
      {groups.map(({ visits, distance }) => {
        const first = visits[0];
        return (
          <article key={first.id}>
            <div>
              <strong>{first.place}</strong>
              {distance !== undefined && (
                <Button onClick={() => locate(first)}>
                  <MapPin size={15} />
                  {meters(distance)}
                </Button>
              )}
            </div>
            {visits.map((post) => (
              <Button key={post.id} onClick={() => openPost(post)}>
                {post.img && (
                  <img src={post.img} alt={post.sample ? "AI 예시 사진" : ""} />
                )}
                <span>
                  <b>{post.dish}</b>
                  <small>
                    {post.tasting?.lead || "첫맛 미기록"} ·{" "}
                    {post.tasting?.signature || post.note || "노트 열기"}
                  </small>
                </span>
                <ArrowUpRight size={17} />
              </Button>
            ))}
            <Button onClick={() => revisit(first)}>이 식당 다시 기록</Button>
          </article>
        );
      })}
      {!groups.length && (
        <p>기록을 찾지 못했어요. 다른 검색어를 입력해 보세요.</p>
      )}
    </div>
  );
}
