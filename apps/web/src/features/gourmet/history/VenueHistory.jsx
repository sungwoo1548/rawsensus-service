import React, { useState } from "react";
import { ChevronRight, Store } from "lucide-react";
import Button from "../../../ui/Button";
import Sheet from "../../../ui/Sheet";
import { valueOfMeal, won, valueGuide } from "./value";
import { shortDate } from "./visits";
import { publishedVisits } from "./venueVisits";
import "./venue-history.css";

export function VenueHistory({ visits, place }) {
  const [expanded, expand] = useState(false);
  const visible = expanded ? visits : visits.slice(0, 5);
  return (
    <div className="vh-history">
      <table aria-label={place + " 방문별 메뉴와 가심비"}>
        <thead>
          <tr>
            <th scope="col">방문</th>
            <th scope="col">먹은 메뉴</th>
            <th scope="col">가심비</th>
          </tr>
        </thead>
        <tbody>
          {visible.map((visit, index) => {
            const number = visits.length - index;
            const value = valueOfMeal(visit);
            return (
              <tr key={number}>
                <th scope="row">
                  <span>{number === 1 ? "첫 방문" : number + "번째"}</span>
                  <time>{shortDate(visit)}</time>
                </th>
                <td>
                  {visit.name}
                  {visit.paidPrice != null && (
                    <span>낸 가격 {won(visit.paidPrice)}</span>
                  )}
                </td>
                <td>
                  {value ? (
                    <>
                      <strong>{value.index}</strong>
                      <span>{value.gap}</span>
                    </>
                  ) : (
                    <span>{visit.paidPrice === 0 ? "무료" : "미입력"}</span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <small className="vh-help">{valueGuide}</small>
      {visits.length > 5 && (
        <Button aria-expanded={expanded} onClick={() => expand(!expanded)}>
          {expanded
            ? "최근 5회만 보기"
            : "이전 방문 " + (visits.length - 5) + "회 더 보기"}
        </Button>
      )}
    </div>
  );
}

export function VenueLink({ menus, item }) {
  const [open, show] = useState(false);
  if (item.private || item.sponsored) return null;
  const visits = publishedVisits(menus, item.author);
  const count = new Set(visits.map((visit) => visit.name)).size;
  if (count < 2) return null;
  return (
    <>
      <Button
        className="vh-link"
        aria-haspopup="dialog"
        onClick={() => show(true)}
      >
        <Store size={16} />이 매장 총 {visits.length}회 방문 · 메뉴 {count}개
        <ChevronRight size={16} />
      </Button>
      {open && (
        <Sheet title={item.place} close={() => show(false)}>
          <div className="vh-sheet">
            <b>
              {item.sample
                ? item.author + "의 공개 기록 · 예시"
                : "내 공개 기록"}{" "}
              · 총 {visits.length}회 방문
            </b>
            <VenueHistory visits={visits} place={item.place} />
          </div>
        </Sheet>
      )}
    </>
  );
}
