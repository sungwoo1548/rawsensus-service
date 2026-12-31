import React, { useState } from "react";
import Button from "../../ui/Button";
import { ingredientWords } from "../../features/feed/discovery";
import { Bubble, Messages, Sender, MealReply } from "./Messages";

const topics = /** @type {const} */ ([
  [
    "식감",
    "어떤 식감을 자주 기록했어?",
    (meal) => meal.tasting?.textures || [],
  ],
  [
    "첫맛",
    "어떤 첫맛이 기억에 남았지?",
    (meal) => [meal.tasting?.lead].filter(Boolean),
  ],
  ["재료", "먹으면서 떠올린 재료는?", ingredientWords],
]);

function group(meals, read) {
  const groups = new Map();
  for (const meal of meals)
    for (const word of new Set(read(meal))) {
      if (!groups.has(word)) groups.set(word, []);
      groups.get(word).push(meal);
    }
  return [...groups].sort((a, b) => b[1].length - a[1].length);
}

export default function TasteChat({ meals, openPost, go }) {
  const [topic, choose] = useState(0);
  const [selected, select] = useState("");
  const [label, question, read] = topics[topic];
  const groups = group(meals, read);
  const [word, related] =
    groups.find(([w]) => w === selected) || groups[0] || [];
  return (
    <>
      <Messages anchor={0}>
        <Bubble mine>{question}</Bubble>
        <Sender>
          내 식사 {meals.length}건에서 찾은 {label}
        </Sender>
        {!word ? (
          <Bubble>아직 {label} 기록이 없어요.</Bubble>
        ) : (
          <>
            <Bubble>
              ‘{word}’ 이야기가 {related.length}번 나왔어요.
            </Bubble>
            <div className="chat-actions">
              {groups.map(([key, items]) => (
                <Button
                  key={key}
                  aria-pressed={word === key}
                  onClick={() => select(key)}
                >
                  {key} {items.length}
                </Button>
              ))}
            </div>
            <Bubble mine>어느 집에서 먹은 거야?</Bubble>
            {related.map((post) => (
              <MealReply
                key={post.id}
                post={post}
                onClick={() => openPost(post)}
              />
            ))}
          </>
        )}
      </Messages>
      <div className="chat-dock">
        <div className="chat-actions">
          {topics.map(([name], i) => (
            <Button
              key={name}
              aria-pressed={topic === i}
              onClick={() => {
                choose(i);
                select("");
              }}
            >
              {name}
            </Button>
          ))}
          <Button onClick={() => go("write")}>새 기록</Button>
        </div>
      </div>
    </>
  );
}
