import React, { useState } from "react";
import Portrait from "../../ui/Portrait";
import Button from "../../ui/Button";
import PracticeHeading from "./PracticeHeading";

export default function Comparison({
  mine,
  previous,
  exercise: {
    examples,
    group: { traits },
  },
}) {
  const [index, pick] = useState(0);
  const others = previous
    ? [...examples, { ...previous, name: "지난번 나", avatar: 0 }]
    : examples;
  const other = others[index];
  const gap = mine.values.map((v, i) => v - other.values[i]);
  const widest = gap.reduce(
    (a, b, i) => (Math.abs(b) > Math.abs(gap[a]) ? i : a),
    0,
  );
  const delta = gap[widest];
  return (
    <section className="comparison">
      <PracticeHeading title="다른 사람의 평가" detail="가상 예시 3명" />
      <div className="sample-people">
        {others.map((person, i) => (
          <Button
            key={person.name}
            type="button"
            aria-pressed={index === i}
            onClick={() => pick(i)}
          >
            <Portrait size={29} index={person.avatar} />
            {person.name}
          </Button>
        ))}
      </div>
      <div className="sample-review" aria-live="polite">
        <b>{other.name}</b>
        <small>{other.condition || "시식 조건 미기록"}</small>
        <p>{other.note}</p>
        <div className="compare-scores">
          <div>
            <b>나</b>
            <span>강도 1–5</span>
            <b>{other.name}</b>
          </div>
          {traits.map(([label], i) => (
            <div key={label}>
              <b>{mine.values[i]}</b>
              <i style={{ "--level": mine.values[i] }} />
              <span>{label}</span>
              <i style={{ "--level": other.values[i] }} />
              <b>{other.values[i]}</b>
            </div>
          ))}
        </div>
        <p className="practice-insight">
          {delta ? (
            <>
              <strong>
                {traits[widest][0]}에서 {Math.abs(delta)}칸 차이가 났어요.
              </strong>{" "}
              {traits[widest][3]}
            </>
          ) : (
            "다섯 항목의 강도가 같아요. 같은 감각을 어떤 말로 표현했는지 비교해 보세요."
          )}
        </p>
      </div>
    </section>
  );
}
