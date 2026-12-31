import React, { useState } from "react";
import { palateGroups } from "../../../features/feed/views/palateGroups";
import Button from "../../../ui/Button";

// On a map, count restaurants once even when several visits share a word.
function groupByLocation(group, selected) {
  const options = new Map();
  for (const [word, posts] of group.options) {
    const visits = new Map();
    for (const post of posts) {
      const point = String(post.mapInfo.point);
      if (!visits.has(point) || post.id === selected) visits.set(point, post);
    }
    options.set(word, Array.from(visits.values()));
  }
  const words = [...group.words].sort(
    (a, b) => options.get(b).length - options.get(a).length,
  );
  return { ...group, options, words };
}
export function useWords(posts, ranked = false, map = null) {
  const raw = palateGroups(posts);
  const groups = map ? raw.map((g) => groupByLocation(g, map.selected)) : raw;
  const [axis, setAxis] = useState("");
  const [selection, select] = useState("");
  const group = groups.find((g) => g.axis === axis) || groups[0];
  const word = group?.options.has(selection)
    ? selection
    : ranked
      ? group?.words[0]
      : "";
  function switchAxis(next) {
    if (group?.axis === next) return;
    setAxis(next);
    select("");
  }
  return {
    groups,
    group,
    word,
    matches: group?.options.get(word) || posts,
    select,
    switchAxis,
    ranked,
  };
}

export function Words({
  title,
  groups,
  group,
  word,
  matches,
  select,
  switchAxis,
  ranked,
}) {
  return (
    <>
      <div className="flavor-axis">
        <h1>{title}</h1>
        {groups.length > 1 && (
          <div role="group" aria-label="분류">
            {groups.map((g) => (
              <Button
                key={g.axis}
                aria-pressed={group === g}
                onClick={() => switchAxis(g.axis)}
              >
                {g.axis}
              </Button>
            ))}
          </div>
        )}
      </div>
      {group && (
        <div
          key={group.axis}
          className="walk-pills flavor-strip"
          role="group"
          aria-label={group.axis + " 고르기"}
        >
          {!ranked && (
            <Button aria-pressed={!word} onClick={() => select("")}>
              전체
            </Button>
          )}
          {group.words.map((w) => (
            <Button
              key={w}
              aria-pressed={w === word}
              onClick={() => select(w === word && !ranked ? "" : w)}
            >
              {w}
              <span>
                {w === word ? matches.length : group.options.get(w).length}
              </span>
            </Button>
          ))}
        </div>
      )}
    </>
  );
}

export function Empty({ go, wanted = false }) {
  return (
    <div className="walk-empty">
      <p>
        {wanted
          ? "다음에 가고 싶은 곳에 책갈피를 꽂아보세요."
          : "기억에 남은 한 끼를 기록해 보세요."}
      </p>
      <Button variant="primary" onClick={() => go(wanted ? "home" : "write")}>
        {wanted ? "입맛 지도 보기" : "방문 기록"}
      </Button>
    </div>
  );
}
