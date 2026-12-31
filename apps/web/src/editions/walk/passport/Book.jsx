import React, { useState } from "react";
import {
  BookOpen,
  Fingerprint,
  Stamp,
  MapPin,
  Check,
  ArrowUpRight,
} from "lucide-react";
import Button from "../../../ui/Button";
import { collect, Photograph, Seal } from "./Stamps";
import "./book.css";

function Leaves(props) {
  const { list, groups, bookmark, revisit, openPost, locate } = props;
  return Array.from(list, ([key, visits]) => {
    const all = groups.get(key);
    const latest = all[0];
    return (
      <div className="passport-leaf" key={key}>
        <div className="passport-owner">
          <Seal count={all.length} time={latest.time} />
          <div>
            <h2>{latest.place}</h2>
            {latest.mapInfo?.point && (
              <Button onClick={() => locate(latest)}>
                <MapPin size={14} />
                지도에서 보기
              </Button>
            )}
          </div>
          <Button className="passport-return" onClick={() => revisit(latest)}>
            <Stamp size={16} />
            재방문
          </Button>
        </div>
        {visits.map((post) => (
          <div key={post.id} className="passport-row">
            <Button onClick={() => openPost(post)}>
              <Photograph post={post} />
              <span>
                <time>{new Date(post.time).toLocaleDateString("ko-KR")}</time>
                <b>
                  {post.dish} <ArrowUpRight size={14} />
                </b>
                {post.likes && (
                  <span>
                    <Check size={14} />또 먹을 메뉴
                  </span>
                )}
              </span>
            </Button>
            {bookmark(post)}
          </div>
        ))}
      </div>
    );
  });
}

function Tags({ meals, groups, go, ...props }) {
  const [tag, choose] = useState("");
  const stamps = new Map();
  for (const meal of meals) {
    const t = meal.tasting;
    for (const key of new Set(
      [t?.lead, ...(t?.textures || []), t?.finish].filter(Boolean),
    )) {
      if (!stamps.has(key)) stamps.set(key, []);
      stamps.get(key).push(meal);
    }
  }
  const items = Array.from(stamps).sort((a, b) => b[1].length - a[1].length);
  const current = stamps.has(tag) ? tag : items[0]?.[0];
  return (
    <>
      <div className="passport-jacket">
        <Fingerprint size={46} />
        <span>TASTE · {stamps.size}종</span>
        <h1>나의 입맛 도장</h1>
      </div>
      {!current ? (
        <div className="walk-empty">
          <p>첫입에 남은 맛을 기록하면 도장이 생겨요.</p>
          <Button variant="primary" onClick={() => go("write")}>
            첫맛 기록
          </Button>
        </div>
      ) : (
        <>
          <div className="passport-ink">
            {items.map(([word, visits]) => (
              <Button
                key={word}
                aria-pressed={word === current}
                onClick={() => choose(word)}
              >
                {word}
                <span>
                  {word === current && <Check size={13} />}
                  {visits.length}회
                </span>
              </Button>
            ))}
          </div>
          <h2 className="passport-caption">메뉴 모아보기 · {current}</h2>
          <Leaves
            list={collect(stamps.get(current))}
            groups={groups}
            {...props}
          />
        </>
      )}
    </>
  );
}

function Gallery({ groups, saved, meals, go, ...props }) {
  const [tab, select] = useState("다녀온 곳");
  const tabs = new Map([
    ["다녀온 곳", groups],
    [
      "두 번 이상",
      new Map([...groups].filter(([, visits]) => visits.length > 1)),
    ],
    ["저장", collect(saved)],
  ]);
  const list = tabs.get(tab);
  const wanted = tab === "저장";
  return (
    <>
      <div className="passport-jacket">
        <BookOpen size={44} />
        <span>RAWSENSUS · PASSPORT</span>
        <h1>단골 여권</h1>
        <div>
          식당 {groups.size}곳 · 방문 도장 {meals.length}개
        </div>
      </div>
      <div className="walk-pills passport-tabs">
        {Array.from(tabs, ([key, value]) => (
          <Button
            key={key}
            aria-pressed={key === tab}
            onClick={() => select(key)}
          >
            {key} {value.size}
          </Button>
        ))}
      </div>
      {list.size ? (
        <Leaves {...props} groups={groups} list={list} />
      ) : (
        <div className="walk-empty">
          <p>
            {wanted
              ? "식사 옆 책갈피를 눌러 저장하세요."
              : tab === "두 번 이상"
                ? "두 번 이상 방문한 식당을 모아 드려요."
                : "다녀온 식당을 기록해 보세요."}
          </p>
          <Button
            variant="primary"
            onClick={() => go(wanted ? "home" : "write")}
          >
            {wanted ? "지도 열기" : "방문 기록"}
          </Button>
        </div>
      )}
    </>
  );
}

export default function Book(props) {
  const Page = props.screen === "taste" ? Tags : Gallery;
  return (
    <div className="walk-body">
      <Page {...props} />
    </div>
  );
}
