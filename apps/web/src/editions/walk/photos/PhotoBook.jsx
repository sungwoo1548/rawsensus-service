import React, { useState } from "react";
import { MapPin, Utensils } from "lucide-react";
import Button from "../../../ui/Button";
import "./book.css";

export default function PhotoBook({
  screen,
  meals,
  saved,
  openPost,
  locate,
  go,
}) {
  const taste = screen === "taste";
  const [tab, choose] = useState("전체");
  const counts = new Map();
  for (const post of meals) {
    for (const t of post.tasting?.textures || [])
      counts.set(t, (counts.get(t) || 0) + 1);
  }
  const ordered = Array.from(counts).sort((a, b) => b[1] - a[1]);
  const tabs = taste
    ? ["전체", ...ordered.map(([t]) => t)]
    : ["전체", "사진만", "저장한 곳"];
  const shown = taste
    ? meals.filter((m) =>
        tab === "전체"
          ? m.tasting?.textures?.length
          : m.tasting?.textures?.includes(tab),
      )
    : tab === "전체"
      ? meals
      : tab === "사진만"
        ? meals.filter((m) => m.img)
        : saved;
  const lead = ordered[0];
  return (
    <div className="walk-body">
      <div className="walk-lead">
        <span>{taste ? "한입 핀 · 식감별로 보기" : "한입 핀 · 내 사진첩"}</span>
        <h1>
          {!taste
            ? "내가 남긴 한입 " + meals.length + "장"
            : lead
              ? lead[0] + "을 " + lead[1] + "번 기록했어요"
              : "첫 식감을 남겨보세요"}
        </h1>
      </div>
      <div className="walk-pills">
        {tabs.map((t) => (
          <Button key={t} aria-pressed={tab === t} onClick={() => choose(t)}>
            {t}
            {counts.has(t) && " " + counts.get(t)}
          </Button>
        ))}
      </div>
      <div className="bite-grid">
        {shown.map((post) => (
          <article key={post.id}>
            <Button onClick={() => openPost(post)}>
              {post.img ? <img src={post.img} alt={post.dish} /> : <Utensils />}
              <span>
                <small>
                  {post.sample && post.img ? "AI 예시 · " : ""}
                  {taste ? post.tasting.textures.join(" · ") : post.place}
                </small>
                {post.dish}
              </span>
            </Button>
            {post.mapInfo?.point && (
              <Button
                aria-label={post.place + " 지도에서 보기"}
                onClick={() => locate(post)}
              >
                <MapPin size={17} />
              </Button>
            )}
          </article>
        ))}
      </div>
      {!shown.length && (
        <div className="walk-empty">
          <p>
            {taste
              ? "식사 기록에서 기억에 남은 식감을 골라주세요."
              : tab === "저장한 곳"
                ? "마음에 드는 사진의 책갈피를 눌러보세요."
                : "사진과 함께 한입을 남겨보세요."}
          </p>
          <Button
            variant="primary"
            onClick={() => go(tab === "저장한 곳" ? "home" : "write")}
          >
            {tab === "저장한 곳" ? "사진 고르기" : "사진 기록"}
          </Button>
        </div>
      )}
    </div>
  );
}
