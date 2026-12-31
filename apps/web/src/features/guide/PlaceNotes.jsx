import React from "react";
import { ArrowRight, PenLine } from "lucide-react";
import Button from "../../ui/Button";
import Photo from "../../ui/Photo";
import BookmarkButton from "../../ui/BookmarkButton";
import { Visibility } from "../meals/Publication";
import ScoreSummary from "../meals/ScoreSummary";
import TastingSummary from "../meals/tasting/TastingSummary";

export const sourceLabels = {
  meal: "내 식사",
  post: "피드 저장",
  example: "예시 식당",
  practice: "연습 · 로컬 저장",
};

export default function PlaceNotes({ group, record, open, toggle }) {
  return (
    <div className="place-notes">
      {group.records.map(({ kind, meal, bookmark, sample }) => (
        <section key={kind + meal.id}>
          <div className="line">
            <small>
              {kind === "post" ? meal.author + " · 피드" : sourceLabels[kind]}
              {meal.time &&
                " · " + new Date(meal.time).toLocaleDateString("ko-KR")}
              {kind === "meal" && <Visibility meal={meal} />}
            </small>
            {bookmark && (
              <BookmarkButton
                label={meal.dish}
                saved
                onToggle={() => toggle({ id: bookmark })}
              />
            )}
          </div>
          <h3>{meal.dish}</h3>
          <Photo key={meal.photoKey || meal.img || meal.id} meal={meal} />
          {sample && <small>{sample.label}</small>}
          <TastingSummary value={meal.tasting} />
          {meal.note && <p>{meal.note}</p>}
          {meal.scores?.some(Boolean) && <ScoreSummary scores={meal.scores} />}
          {kind === "meal" && (
            <Button onClick={() => record(meal)}>
              <PenLine size={15} /> 기록 수정
            </Button>
          )}
          {sample && (
            <Button onClick={sample.edit}>
              <PenLine size={15} />
              연습 기록 수정
            </Button>
          )}
          {kind === "example" && (
            <Button onClick={() => open(meal)}>
              예시 평가 읽기 <ArrowRight size={15} />
            </Button>
          )}
        </section>
      ))}
    </div>
  );
}
