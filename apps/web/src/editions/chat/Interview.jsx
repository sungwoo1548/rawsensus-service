import React, { useState } from "react";
import { Check, ChevronRight } from "lucide-react";
import Button from "../../ui/Button";
import { options } from "../../../shared/sensory";
import { dishPrompts } from "../../features/meals/dishPrompts";
import { Bubble, Messages, Reply, Sender, MealReply } from "./Messages";

export default function Interview({ meals, draft, change, photo, save }) {
  const [step, move] = useState(0);
  const [review, revisit] = useState(null);
  const { place, dish, tasting = {} } = draft;
  const prompts = [
    ["place", "식당 이름", "오늘은 어디에서 드셨어요?"],
    ["dish", "메뉴 이름", "그 집에서 어떤 메뉴를 고르셨어요?"],
    ["note", "먹는 팁", dishPrompts(dish || "").memo],
  ];
  const last = step === prompts.length;
  const [field, label] = prompts[step] || [];
  const recent = meals
    .filter((m, i) => meals.findIndex((item) => item.place === m.place) === i)
    .slice(0, 3);
  const suggestions =
    step === 1 ? meals.filter((m) => m.place === place).map((m) => m.dish) : [];
  function answer(value) {
    change({ [field]: value.trim() });
    move(review ?? step + 1);
    revisit(null);
  }
  function chooseTaste(lead) {
    const next = { ...tasting };
    delete next.nuance;
    delete next.support;
    delete next.intensity;
    if (tasting.lead === lead) delete next.lead;
    else next.lead = lead;
    change({ tasting: next });
  }
  function edit(index) {
    revisit(step);
    move(index);
  }
  return (
    <>
      <Messages anchor={step}>
        <Bubble mine>
          {draft.id ? "식사 기록 수정하기" : "오늘 먹은 한 끼를 남길게요."}
        </Bubble>
        <Sender>식사 인터뷰 · {last ? "마무리" : step + 1 + " / 3"}</Sender>
        {prompts.slice(0, step + 1).map(([key, , prompt], i) => (
          <React.Fragment key={key}>
            <Bubble>{prompt}</Bubble>
            {i < step && (
              <Bubble mine edit={() => edit(i)}>
                {draft[key] || "건너뛰기"}
              </Bubble>
            )}
          </React.Fragment>
        ))}
        {step === 0 && recent.length > 0 && (
          <>
            <div className="chat-recent">최근에 다녀온 곳</div>
            {recent.map((post) => (
              <MealReply
                placeFirst
                post={post}
                key={post.id}
                onClick={() => answer(post.place)}
              />
            ))}
          </>
        )}
        {last && (
          <>
            <Bubble>첫입에 가장 먼저 느낀 맛은요?</Bubble>
            <div className="chat-actions">
              {options.lead.map((lead) => (
                <Button
                  key={lead}
                  aria-pressed={lead === tasting.lead}
                  onClick={() => chooseTaste(lead)}
                >
                  {lead}
                </Button>
              ))}
            </div>
            {photo}
          </>
        )}
      </Messages>
      <div className="chat-dock">
        {last ? (
          <Button variant="primary" onClick={() => save()}>
            <Check size={18} />
            식사 저장
          </Button>
        ) : (
          <>
            <div className="chat-actions">
              {[...new Set(suggestions)].slice(0, 3).map((word) => (
                <Button onClick={() => answer(word)} key={word}>
                  {word}
                </Button>
              ))}
              {step === 2 && (
                <Button onClick={() => answer("")}>
                  건너뛰기
                  <ChevronRight size={15} />
                </Button>
              )}
            </div>
            <Reply
              label={label}
              hint={label + " 입력"}
              limit={step === 2 ? 400 : 65}
              value={draft[field] || ""}
              onChange={(value) => change({ [field]: value })}
              onSend={() => answer(draft[field])}
            />
          </>
        )}
      </div>
    </>
  );
}
