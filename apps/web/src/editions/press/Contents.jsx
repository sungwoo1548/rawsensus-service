import React, { useState } from "react";
import { Bookmark, ArrowUpRight, BookOpen } from "lucide-react";
import Button from "../../ui/Button";
import { ingredientWords } from "../../features/feed/discovery";
import "./contents.css";

function groupsFor(meals, index) {
  const groups = new Map();
  for (const m of meals) {
    const date = new Date(m.time);
    const words = index
      ? [
          ...ingredientWords(m),
          ...(m.tasting?.textures || []),
          m.tasting?.lead,
        ].filter(Boolean)
      : [date.getFullYear() + "년 " + (date.getMonth() + 1) + "월"];
    for (const word of new Set(words.length ? words : ["분류 전"])) {
      if (!groups.has(word)) groups.set(word, []);
      groups.get(word).push(m);
    }
  }
  return groups;
}

export default function Contents({ meals, saved, screen, read, go, open }) {
  const [marked, mark] = useState(false);
  const [entry, lookup] = useState("");
  const index = screen === "taste";
  const groups = groupsFor(marked ? saved : meals, index);
  const selected = groups.has(entry) ? entry : groups.keys().next().value;
  return (
    <div className="contents">
      <div className="imprint">
        <span>{index ? "재료와 식감으로 찾는 글" : "내가 모은 이야기"}</span>
        <span>{index ? groups.size + "개 단어" : meals.length + "편"}</span>
      </div>
      <h1>{index ? "나의 입맛 사전" : "작은 서재"}</h1>
      {index ? (
        <div className="words">
          {[...groups.keys()].map((word) => (
            <Button
              key={word}
              aria-pressed={word === selected}
              onClick={() => lookup(word)}
            >
              {word}
            </Button>
          ))}
        </div>
      ) : (
        <div className="press-switch">
          <Button aria-pressed={!marked} onClick={() => mark(false)}>
            <BookOpen size={16} />내 원고 {meals.length}
          </Button>
          <Button aria-pressed={marked} onClick={() => mark(true)}>
            <Bookmark size={16} />
            책갈피 {saved.length}
          </Button>
        </div>
      )}
      {!groups.size && (
        <Button onClick={() => go("home")}>
          특집에서 읽을 글 고르기 <ArrowUpRight size={18} />
        </Button>
      )}
      {[...groups]
        .filter(([key]) => !index || key === selected)
        .map(([label, list]) => (
          <section key={label}>
            <h2>{label}</h2>
            {list.map((m) => (
              <Button
                className="press-entry"
                key={m.id}
                onClick={() => read(m)}
              >
                <span>{new Date(m.time).getDate()}일</span>
                <span>
                  <b>{m.tasting?.signature || m.dish}</b>
                  <small>
                    {m.place} · {m.dish}
                  </small>
                </span>
                {m.img ? <img alt="" src={m.img} /> : <ArrowUpRight />}
              </Button>
            ))}
          </section>
        ))}
      {index && (
        <Button onClick={() => open("quiz")}>
          익숙한 음식으로 입맛 찾기 <ArrowUpRight size={18} />
        </Button>
      )}
    </div>
  );
}
