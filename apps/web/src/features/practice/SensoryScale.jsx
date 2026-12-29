import React, { useState } from "react";
import { BookOpen, ChevronDown } from "lucide-react";
import Button from "../../ui/Button";
import PracticeHeading from "./PracticeHeading";

const scale = ["거의 없음", "약함", "보통", "강함", "매우 강함"];

export default function SensoryScale({
  draft,
  change,
  group: { traits, guide, conditions },
}) {
  const [help, setHelp] = useState(false);
  return (
    <>
      <PracticeHeading title="관능 평가표">
        <Button
          type="button"
          aria-expanded={help}
          onClick={() => setHelp(!help)}
        >
          <BookOpen size={16} />
          평가 방법
          <ChevronDown size={14} />
        </Button>
      </PracticeHeading>
      {help && (
        <div className="practice-help">
          <b>한 가지 감각에 집중해 보세요.</b>
          <p>
            {guide} 좋아하는 정도는 잠시 내려두고 각 감각의 세기를 따로
            표시해요.
          </p>
          {traits.map(([title, , tip]) => (
            <p key={title}>
              <strong>{title}</strong> {tip}
            </p>
          ))}
          <small>
            관능 묘사분석을 참고해 Rawsensus에서 만든 연습지예요. 각자 느낀
            차이를 기록하면 돼요.
          </small>
        </div>
      )}
      <p className="practice-guide">
        느껴지는 강도를 1부터 5까지 표시해 주세요.
      </p>
      <div className="practice-axis">
        <span>1　거의 없음</span>
        <span>3　보통</span>
        <span>5　매우 강함</span>
      </div>
      {traits.map(([title, cue], i) => (
        <div
          className="practice-scale"
          role="group"
          aria-label={title}
          key={title}
        >
          <div>
            <b>{title}</b>
            <small>{cue}</small>
          </div>
          {scale.map((word, index) => {
            const value = index + 1;
            return (
              <Button
                key={value}
                type="button"
                aria-label={title + " " + value}
                title={word}
                aria-pressed={draft.values[i] === value}
                onClick={() =>
                  change({
                    values: draft.values.map((v, j) =>
                      i === j ? (v === value ? null : value) : v,
                    ),
                  })
                }
              >
                <span>{value}</span>
              </Button>
            );
          })}
        </div>
      ))}
      <div className="practice-conditions" role="group" aria-label="시식 조건">
        <b>
          시식 조건 <small>선택</small>
        </b>
        <div>
          {conditions.map((c) => (
            <Button
              key={c}
              type="button"
              aria-pressed={c === draft.condition}
              onClick={() =>
                change({ condition: draft.condition === c ? "" : c })
              }
            >
              {c}
            </Button>
          ))}
        </div>
      </div>
    </>
  );
}
