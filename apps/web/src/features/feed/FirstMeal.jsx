import React from "react";
import { ArrowRight, ChevronRight, PenLine } from "lucide-react";
import Button from "../../ui/Button";
import "./first-meal.css";

export default function FirstMeal({
  compose,
  practiceLink,
  data,
  view,
  hasDraft,
}) {
  const resume = !!data.tasteProgress;
  const ready = !resume && data.history.length > 0;
  return (
    <div className="first-meal" aria-label="첫 식사 시작">
      <div className="first-invite">
        <span>TASTING NOTE　/　No. 001</span>
        <h1>
          오늘의 한 끼는
          <br />
          어떤 맛이었나요?
        </h1>
        <Button variant="primary" onClick={() => compose()}>
          <PenLine size={16} />
          {hasDraft ? "이어서 기록하기" : "오늘 먹은 음식 기록하기"}
          <ArrowRight size={16} />
        </Button>
      </div>
      <div className="first-links">
        {practiceLink}
        <Button
          className="profile-entry"
          onClick={() => view(ready ? "note" : "taste")}
        >
          <img src="/ramyun/bowl.webp" alt="" />
          <span>
            <small>{ready ? "나의 취향" : "맵기 · 단맛 · 짠맛"}</small>
            <b>
              {ready
                ? "내 입맛 보기"
                : resume
                  ? "입맛 찾기 이어하기"
                  : "내 입맛 알아보기"}
            </b>
          </span>
          <ChevronRight size={18} />
        </Button>
      </div>
    </div>
  );
}
