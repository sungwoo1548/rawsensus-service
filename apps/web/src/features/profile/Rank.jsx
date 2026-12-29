import React from "react";
import { Medal } from "lucide-react";
import { firstPracticePoints } from "../practice/practiceCatalog";
export default function Rank({ data, level, points, training }) {
  return (
    <section className="info">
      <Medal />
      <h3>
        {level} · {points} P
      </h3>
      <p>
        식사 기록 {data.meals.length}회 · {data.meals.length * 10} P
        <br />
        평가 연습 {training.completed}종 / {training.count}회 ·{" "}
        {training.points} P
      </p>
      <p>
        한 끼를 기록할 때마다 10P, 평가 연습은 제품별 첫 완료에만{" "}
        {firstPracticePoints}P를 받아요. 50P부터 미식 기록가 배지를 받아요.
      </p>
      <p>
        댓글과 구독은 점수에 포함되지 않아요. 명성은 식당 선정에 영향을 주지
        않아요.
      </p>
    </section>
  );
}
