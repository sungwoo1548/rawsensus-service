import React from "react";
import {
  ChevronDown,
  ExternalLink,
  Lightbulb,
  Medal,
  NotebookPen,
} from "lucide-react";
import Button from "../../ui/Button";
import { firstPracticePoints } from "./practiceCatalog";
import Comparison from "./Comparison";
import PracticeHeading from "./PracticeHeading";

export default function PracticeResult({
  attempts,
  restart,
  earned,
  close,
  exercise,
}) {
  const { name, group, fact, factTitle, source, sourceLabel } = exercise;
  const { traits } = group;
  const mine = attempts[0];
  return (
    <div className="practice-scroll practice-result">
      <div className="practice-reward" role="status">
        <Medal size={22} />
        <b>{earned ? "첫 연습 완료" : attempts.length + "회 완료"}</b>
        <span>
          {earned
            ? "활동 명성 +" + firstPracticePoints + " P"
            : "첫 완료 " + firstPracticePoints + " P 적립됨"}
        </span>
      </div>
      <PracticeHeading title={name} detail={mine.condition} />
      <p className="my-review" aria-label="나의 시식 노트">
        {mine.note}
      </p>
      <Comparison mine={mine} previous={attempts[1]} exercise={exercise} />
      <section className="ingredient-story">
        <b>
          <Lightbulb size={16} />
          {exercise.id === "fanta-orange"
            ? "제품 이야기"
            : "재료와 제조 이야기"}
        </b>
        <h3>{factTitle}</h3>
        <p>{fact}</p>
        <a href={source} target="_blank" rel="noreferrer">
          {sourceLabel} <ExternalLink size={13} />
        </a>
      </section>
      {attempts.length > 1 && (
        <details className="past-notes">
          <summary>
            지난 시식 노트 {attempts.length - 1}개 <ChevronDown size={16} />
          </summary>
          {attempts.slice(1).map((attempt) => (
            <div key={attempt.id ?? attempt.time}>
              <b>
                {new Date(attempt.time).toLocaleDateString("ko-KR")}　
                {attempt.condition}
              </b>
              <p>{attempt.note}</p>
              <small>
                {traits
                  .map(([t], i) => t + " " + attempt.values[i])
                  .join(" · ")}
              </small>
            </div>
          ))}
        </details>
      )}
      <div className="practice-finish">
        <Button type="button" onClick={restart}>
          <NotebookPen size={17} />
          다시 연습하기
        </Button>
        <Button variant="primary" type="button" onClick={close}>
          완료
        </Button>
      </div>
    </div>
  );
}
