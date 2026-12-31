import React, { useState } from "react";
import { Route } from "lucide-react";
import Button from "../../../ui/Button";
import WalkMap from "../WalkMap";
import { Photo } from "./Itinerary";

function flavors(meals) {
  const tags = new Map();
  for (const post of meals) {
    const t = post.tasting;
    const words = [...(t?.textures || []), t?.lead, t?.support, t?.finish];
    for (const word of new Set(words.filter(Boolean))) {
      if (!tags.has(word)) tags.set(word, []);
      tags.get(word).push(post);
    }
  }
  return [...tags].sort((a, b) => b[1].length - a[1].length);
}

export default function TasteRoute({ meals, places, openPost, apply, go }) {
  const [word, choose] = useState("");
  const [selected, pick] = useState(null);
  const tags = flavors(meals);
  const [current, entries] = tags.find(([key]) => key === word) ||
    tags[0] || ["", []];
  const points = places.map((p) => String(p.point));
  const ids = Array.from(
    new Set(
      entries
        .map((post) => String(post.mapInfo?.point))
        .filter((id) => points.includes(id)),
    ),
  );
  const matches = ids.map((id) => places[points.indexOf(id)]);
  const active = matches.find((p) => p.key === selected) || matches[0];
  const target = entries.find(
    (post) => String(post.mapInfo?.point) === String(active?.point),
  );
  return (
    <div className="walk-body course-taste">
      <div className="walk-lead">
        <span>나의 입맛 · {tags.length}가지 맛과 식감</span>
        <h1>오늘은 어떤 맛을 따라갈까요?</h1>
      </div>
      {!current ? (
        <div className="walk-empty">
          <p>첫입에 느낀 맛을 기록하면 같은 맛을 따라 코스를 만들 수 있어요.</p>
          <Button variant="primary" onClick={() => go("write")}>
            방문 기록
          </Button>
        </div>
      ) : (
        <>
          <div className="walk-pills course-flavors">
            {tags.map(([key, items]) => (
              <Button
                key={key}
                aria-pressed={key === current}
                onClick={() => {
                  choose(key);
                  pick(null);
                }}
              >
                {key} {items.length}
              </Button>
            ))}
          </div>
          <h2 className="course-sub">
            {current} · 내 기록 {entries.length}개
          </h2>
          {active && (
            <WalkMap
              places={matches}
              active={active.key}
              pick={pick}
              mode="number"
              route
            />
          )}
          {entries.map((post) => {
            const index = ids.indexOf(String(post.mapInfo?.point));
            return (
              <div
                className="course-row"
                key={post.id}
                aria-current={
                  index >= 0 && active.key === matches[index].key
                    ? "step"
                    : undefined
                }
              >
                <Button className="course-stop" onClick={() => openPost(post)}>
                  <span className="course-step">
                    {index < 0 ? "–" : index + 1}
                  </span>
                  <Photo post={post} />
                  <span className="course-caption">
                    <small>{post.place}</small>
                    <strong>{post.dish}</strong>
                  </span>
                </Button>
              </div>
            );
          })}
          {active ? (
            <Button variant="primary" onClick={() => apply(ids, target?.id)}>
              <Route size={17} />내 코스를 이 {ids.length}곳으로 변경
            </Button>
          ) : (
            <p>기록에 핀을 추가하면 코스로 엮을 수 있어요.</p>
          )}
        </>
      )}
    </div>
  );
}
