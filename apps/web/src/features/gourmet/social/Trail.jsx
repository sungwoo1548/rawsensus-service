import React from "react";
import { Check, ChevronRight, Utensils, MapPin } from "lucide-react";
import Button from "../../../ui/Button";
import { DishRow } from "./Parts";
import Timeline from "../history/Timeline";
import { reactions } from "../model.js";
import "./trail.css";

function Reputation({ dishes, records, responses }) {
  const eligible = dishes.filter((m) => !m.sponsored && records[m.id]);
  const labels = ["도움이 됨", "설명이 정확함", "새 메뉴 시도"];
  return (
    <>
      <div className="gs-stats" aria-label="내가 남긴 반응">
        {reactions.map((reaction, i) => (
          <span key={reaction}>
            <b>{eligible.filter((m) => responses[m.id]?.includes(i)).length}</b>
            {labels[i]}
          </span>
        ))}
      </div>
      <p className="gs-muted">
        방문 후 내가 팁에 남긴 반응만 집계해요. 맛의 호불호와 후원 글은 평판에
        반영하지 않아요.
      </p>
    </>
  );
}

export default function Trail({
  items,
  author,
  following,
  follow,
  records,
  responses,
  openDish,
  trailMap,
  go,
}) {
  const dishes = items.filter((m) => m.author === author && !m.private);
  const mine = author === "나";
  const active = following.includes(author);
  const visited = dishes.filter((m) => records[m.id]).length;
  const next = dishes.find((m) => !records[m.id]);
  return (
    <section className="gs-screen">
      <div className="gs-line">
        <span className="gs-initial" aria-hidden="true">
          {author.slice(0, 1)}
        </span>
        <div>
          <h2>{author}</h2>
          <small>
            {author === "해솔" ? "식감과 먹는 순서를 기록해요" : "공개한 메뉴"}
          </small>
        </div>
        {mine ? (
          <Button className="gs-link" onClick={() => go("mine")}>
            내 기록 보기
          </Button>
        ) : (
          <Button
            className="gs-link"
            aria-pressed={active}
            onClick={() => follow(author)}
          >
            {active && <Check size={15} />}
            {active ? "팔로잉" : "팔로우"}
          </Button>
        )}
      </div>
      {!mine && <Reputation {...{ dishes, records, responses }} />}
      <div className="gs-heading">
        <div className="gs-line">
          <h3>
            {author === "해솔" ? "해솔의 강남역 단골 메뉴" : "공개한 메뉴"}
          </h3>
          {dishes.some((m) => m.point) && (
            <Button className="gs-link" onClick={() => trailMap(author)}>
              <MapPin size={15} /> 지도 보기
            </Button>
          )}
        </div>
        <small>
          직접 먹어본 메뉴 {visited} / {dishes.length}
        </small>
        {active && (
          <small>프로필의 팔로우 숫자를 누르면 다시 볼 수 있어요.</small>
        )}
      </div>
      {dishes.map((m) => (
        <div key={m.id}>
          <DishRow item={m} onClick={() => openDish(m.id)}>
            {records[m.id] && "✓ 먹어봄 · "}
            {m.visits}회 방문
            {m.sponsored && " · 후원"}
            {m.tip && " · " + m.tip.split(/(?<=\.)\s/)[0]}
          </DishRow>
          <Timeline
            item={m}
            history={m.history.filter((v) => !v.private && !v.sponsored)}
          />
        </div>
      ))}
      <Button
        className="gs-soft"
        onClick={() => (next ? openDish(next.id) : go("compare"))}
      >
        <Utensils size={16} />
        {next ? "다음 메뉴 보기 · " + next.name : "다른 메뉴 비교하기"}
        <ChevronRight size={16} />
      </Button>
    </section>
  );
}
