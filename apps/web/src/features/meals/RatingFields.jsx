import { dishPrompts } from "./dishPrompts";
import React from "react";
import { ChevronDown, ClipboardList } from "lucide-react";
import Button from "../../ui/Button";
import { axes } from "../guide/catalog";
import "./rating-fields.css";

const questions = {
  재료: "재료 고유의 향과 맛이 또렷한가요?",
  조리: "익힘과 식감이 재료에 어울리나요?",
  조화: "양념이 주재료의 맛을 살리나요?",
  개성: "이 집만의 풍미가 느껴지나요?",
  일관성: "지난번처럼 맛이 한결같나요?",
};
const scale = ["미흡", "아쉬움", "무난", "우수", "탁월"];

function Criterion({ axis, score, select, question }) {
  return (
    <div className="rubric-row" role="group" aria-label={axis}>
      <div className="rubric-question">
        <b>{axis}</b>
        <span>{question}</span>
        {score && <strong>{scale[score - 1]}</strong>}
      </div>
      <div className="rubric-scale">
        {scale.map((word, index) => {
          const value = index + 1;
          const chosen = score === value;
          return (
            <Button
              key={value}
              aria-label={axis + value}
              aria-description={word}
              aria-pressed={chosen}
              onClick={() => select(chosen ? null : value)}
            >
              {value}
            </Button>
          );
        })}
      </div>
    </div>
  );
}

export default function RatingFields({
  form,
  change,
  details,
  scoreOpen,
  expand,
  sample = false,
}) {
  const cues = dishPrompts(form.dish);
  const ratingCount = form.scores.filter(Boolean).length;
  return (
    <details
      className="meal-rubric"
      open={scoreOpen}
      ref={details}
      onToggle={(e) => {
        expand(e.currentTarget.open);
        if (e.currentTarget.open && !scoreOpen)
          details.current.parentElement.scrollTop = details.current.offsetTop;
      }}
    >
      <summary>
        <ClipboardList size={18} />
        다섯 가지 평가 기준
        <small aria-live="polite">
          {ratingCount ? ratingCount + " / " + axes.length : "선택"}
        </small>
        <ChevronDown size={18} />
      </summary>
      <p>
        {sample
          ? "연습 점수는 내 식사에 함께 저장돼요."
          : "첫 방문에는 일관성을 비워 두세요."}
      </p>
      <div className="rubric-scale rubric-key">
        {scale.map((word, i) => (
          <span key={word}>
            {i + 1} {word}
          </span>
        ))}
      </div>
      {axes.map((axis, index) => (
        <Criterion
          key={axis}
          axis={axis}
          question={cues.questions?.[axis] || questions[axis]}
          score={form.scores[index]}
          select={(value) => {
            const scores = [...form.scores];
            scores[index] = value;
            change({ scores });
          }}
        />
      ))}
      <p className="rubric-hint">
        선택한 점수를 다시 누르면 평가를 보류합니다.
      </p>
    </details>
  );
}
