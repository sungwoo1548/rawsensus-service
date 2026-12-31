import TastingSummary from "./tasting/TastingSummary";
import { tastingText } from "../../../shared/sensory";
import BrandMark from "../../ui/BrandMark";
import Button from "../../ui/Button";
import React from "react";
import {
  ChevronRight,
  Heart,
  Medal,
  MessageCircle,
  PenLine,
  Search,
} from "lucide-react";
import Photo from "../../ui/Photo";
import ScoreSummary from "./ScoreSummary";
import { Visibility } from "./Publication";
import { PlaceLink } from "./PlaceCard";
export default function Journal({
  data,
  places,
  level,
  points,
  practiceLink,
  comments,
  compose,
  view,
  openModal,
  term,
  findMeal,
  children,
}) {
  const matches = data.meals.filter((m) =>
    [m.dish, m.place, m.note, tastingText(m.tasting), m.mapInfo?.address]
      .join(" ")
      .toLowerCase()
      .includes(term.trim().toLowerCase()),
  );
  return (
    <>
      <div className="line">
        <h1>내 식사</h1>
        <Button onClick={() => view("taste")}>
          입맛 찾기 <ChevronRight />
        </Button>
      </div>

      <Button className="stats" onClick={() => openModal("rank")}>
        <Medal size={20} />
        {level} · {points} P <span>식사 {data.meals.length}회</span>
        <ChevronRight size={16} />
      </Button>
      {places}
      <div className="journal">
        <section>
          {practiceLink}
          {!data.meals.length ? (
            <article className="first">
              <BrandMark />
              <h2>첫 한 끼를 남겨보세요</h2>
              <p>
                식당과 메뉴만으로 시작해요.
                <br />
                사진과 맛 평가는 천천히 더해도 돼요.
              </p>
              <Button variant="primary" onClick={() => compose()}>
                <PenLine size={18} />첫 식사 기록하기
              </Button>
            </article>
          ) : (
            <>
              <label className="lookup">
                <Search size={18} />
                <input
                  type="search"
                  aria-label="내 식사 검색"
                  placeholder="식당, 메뉴, 맛, 메모 검색"
                  value={term}
                  onChange={(e) => findMeal(e.target.value)}
                />
              </label>
              {!matches.length && <p>일치하는 기록이 없어요.</p>}
              {matches.map((m) => (
                <article className="log" key={m.id}>
                  <div className="line">
                    <small>
                      {new Date(m.time).toLocaleDateString("ko-KR")}
                      <Visibility meal={m} />
                    </small>
                    <Button onClick={() => compose(m)}>
                      <PenLine size={15} />
                      기록 수정
                    </Button>
                  </div>
                  <Photo key={m.photoKey || m.id} meal={m} />
                  <h2>
                    {m.dish}{" "}
                    {m.likes && <Heart size={17} fill="currentColor" />}
                  </h2>
                  <small>{m.place}</small>
                  <PlaceLink info={m.mapInfo} />
                  <TastingSummary value={m.tasting} />
                  {m.note && <p>{m.note}</p>}
                  {m.scores.some(Boolean) ? (
                    <ScoreSummary scores={m.scores} showPending />
                  ) : (
                    <Button
                      onClick={() => compose({ ...m, focusRating: true })}
                    >
                      맛 평가 추가 <ChevronRight size={14} />
                    </Button>
                  )}
                  <h4>
                    <MessageCircle size={17} /> 댓글{" "}
                    {data.comments[m.id]?.length || 0}
                  </h4>
                  {comments(m)}
                </article>
              ))}
            </>
          )}
        </section>
        <section>{children} </section>
      </div>
    </>
  );
}
