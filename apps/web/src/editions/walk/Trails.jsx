import React, { useState } from "react";
import { MapPin, ArrowUpRight, Route, Utensils } from "lucide-react";
import Button from "../../ui/Button";
import { validPoint } from "../../../shared/mapPoint";
import "./trails.css";

function Log({ posts, locate, openPost, bookmark }) {
  return (
    <ol className="walk-log">
      {posts.map((post) => (
        <li key={post.id}>
          <div className="walk-day">
            <time>
              {new Date(post.time).toLocaleDateString("ko-KR", {
                year: "numeric",
                month: "short",
                day: "numeric",
              })}
            </time>
            {validPoint(post.mapInfo?.point) ? (
              <Button onClick={() => locate(post)}>
                <MapPin size={14} />
                지도에서 보기
              </Button>
            ) : (
              <span>핀 미지정</span>
            )}
          </div>
          <div className="walk-entry">
            <Button onClick={() => openPost(post)}>
              {post.img ? (
                <img src={post.img} alt="" />
              ) : (
                <Utensils size={25} />
              )}
              <span>
                {post.place}
                <b>
                  {post.dish} <ArrowUpRight size={14} />
                </b>
              </span>
            </Button>
            {bookmark(post)}
          </div>
        </li>
      ))}
    </ol>
  );
}
function Passport({ meals, go, locate, bookmark, openPost }) {
  const [word, setWord] = useState("");
  const tags = new Map();
  for (const meal of meals) {
    const t = meal.tasting;
    for (const key of new Set(
      [t?.lead, ...(t?.textures || []), t?.finish].filter(Boolean),
    )) {
      if (!tags.has(key)) tags.set(key, []);
      tags.get(key).push(meal);
    }
  }
  const sorted = Array.from(tags.keys()).sort(
    (a, b) => tags.get(b).length - tags.get(a).length,
  );
  const current = tags.has(word) ? word : sorted[0];
  return (
    <>
      <div className="walk-lead">
        <span>나의 입맛 여권</span>
        <h1>산책하며 만난 맛</h1>
      </div>
      {!current ? (
        <div className="walk-empty">
          <p>방문 기록에 첫맛을 남겨보세요.</p>
          <Button variant="primary" onClick={() => go("write")}>
            방문 기록
          </Button>
        </div>
      ) : (
        <>
          <div className="walk-stamps">
            {sorted.map((key) => (
              <Button
                key={key}
                onClick={() => setWord(key)}
                aria-pressed={current === key}
              >
                {key}
                <span>{tags.get(key).length}번</span>
              </Button>
            ))}
          </div>
          <h2>{current} · 나의 식당</h2>
          <Log posts={tags.get(current)} {...{ locate, bookmark, openPost }} />
        </>
      )}
    </>
  );
}

export default function Trails({
  screen,
  meals,
  saved,
  go,
  locate,
  bookmark,
  openPost,
}) {
  const [wanted, choose] = useState(false);
  if (screen === "taste")
    return (
      <div className="walk-body">
        <Passport {...{ meals, go }} {...{ locate, bookmark, openPost }} />
      </div>
    );
  const rows = wanted ? saved : meals;
  return (
    <div className="walk-body">
      <div className="walk-lead">
        <span>나의 발자취</span>
        <h1>한 끼씩, 길이 된 기록</h1>
      </div>
      <div className="walk-pills">
        <Button aria-pressed={!wanted} onClick={() => choose(false)}>
          <Route size={16} />
          다녀온 곳 {meals.length}
        </Button>
        <Button aria-pressed={wanted} onClick={() => choose(true)}>
          저장한 곳 {saved.length}
        </Button>
      </div>
      {rows.length ? (
        <Log posts={rows} {...{ locate, bookmark, openPost }} />
      ) : (
        <div className="walk-empty">
          <p>
            {wanted
              ? "식당의 책갈피를 누르면 여기에 모여요."
              : "산책하며 먹은 음식을 아직 기록하지 않았어요."}
          </p>
          <Button
            variant="primary"
            onClick={() => go(wanted ? "home" : "write")}
          >
            {wanted ? "지도에서 찾기" : "첫 방문 기록"}
          </Button>
        </div>
      )}
    </div>
  );
}
