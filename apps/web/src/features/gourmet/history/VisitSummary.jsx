import React from "react";
import { results } from "./insights";
import "./ratings.css";

export default function VisitSummary({ history }) {
  const { total, same, consistent, value } = results(history);
  return (
    <div className="rh-summary">
      <div>
        <small>맛 일관성</small>
        <strong>{consistent}</strong>
        <small>
          {total
            ? total + "회 비교 중 " + same + "회 거의 같음"
            : "비교 가능한 기록이 없어요"}
        </small>
      </div>
      <div>
        <small>가심비 · 기준 100</small>
        <strong>{value || "미입력"}</strong>
        <small>
          {value ? "최근 최대 3회 · 방문 순" : "두 가격을 입력해 주세요"}
        </small>
      </div>
    </div>
  );
}
