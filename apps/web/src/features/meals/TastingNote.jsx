import React, { useState } from "react";
import { ChevronDown, History } from "lucide-react";
import Button from "../../ui/Button";
import ScoreSummary from "./ScoreSummary";
import "./tasting-note.css";

const cues = [
  [
    "첫 향",
    "코끝에 가장 먼저 닿은 향은 무엇인가요?",
    "구운 파의 달큰한 향 뒤로 불향이 올라왔다.",
  ],
  [
    "첫맛",
    "첫입에 가장 또렷했던 맛은 무엇인가요?",
    "산미가 먼저 느껴지고 뒤이어 단맛이 퍼졌다.",
  ],
  [
    "식감",
    "처음 깨물었을 때와 씹을 때, 어떻게 달랐나요?",
    "얇은 껍질이 바삭하게 깨지고 속은 촉촉했다.",
  ],
  [
    "여운",
    "삼킨 뒤 어떤 맛과 향이 오래 남았나요?",
    "짠맛은 금세 가시고 고소한 참깨 향이 남았다.",
  ],
];

function LastVisit({ meal }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="last-visit">
      <Button aria-expanded={open} onClick={() => setOpen(!open)}>
        <History size={16} />
        지난 방문과 비교하기
        <small>{new Date(meal.time).toLocaleDateString("ko-KR")}</small>
        <ChevronDown size={15} />
      </Button>
      {open && (
        <div>
          <b>{meal.dish}</b>
          {meal.note && <p>{meal.note}</p>}
          {meal.scores.some(Boolean) && <ScoreSummary scores={meal.scores} />}
        </div>
      )}
    </div>
  );
}

export default function TastingNote({ form, change, meals, preset }) {
  const [cue, setCue] = useState(0);
  const place = form.place.trim();
  const last =
    place &&
    meals.find(
      (meal) =>
        meal.place === place && (!preset?.time || meal.time < preset.time),
    );
  const [, question, example] = cues[cue];
  return (
    <>
      {last && <LastVisit key={last.id} meal={last} />}
      <section className="tasting-note" aria-label="시식평 작성">
        <div className="note-line">
          <label htmlFor="meal-note">시식평</label>
          <div role="group" aria-label="관찰 포인트">
            {cues.map(([label], i) => (
              <Button
                key={label}
                aria-pressed={cue === i}
                onClick={() => setCue(i)}
              >
                {label}
              </Button>
            ))}
          </div>
        </div>
        <p id="tasting-question" aria-live="polite">
          {question}
        </p>
        <textarea
          id="meal-note"
          aria-label="시식평 · 한 줄 기록"
          aria-describedby="tasting-question"
          rows={3}
          maxLength={1500}
          value={form.note}
          onChange={(e) => change({ note: e.target.value })}
          name="note"
          placeholder={"예) " + example}
        />
      </section>
    </>
  );
}
