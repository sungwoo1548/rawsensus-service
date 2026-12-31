import React, { useState } from "react";
import { BadgeCheck, Ellipsis, ChevronRight } from "lucide-react";
import Button from "../../../ui/Button";
import { venueId } from "../venue";
import { recognized } from "../history/insights";
import { valueLabel } from "../history/value";
import { shortDate } from "../history/visits";
import Timeline from "../history/Timeline";
import { VenueLink } from "../history/VenueHistory";
import { fit, count } from "../discovery/taste";
import { GuideAccess } from "../account/GuideAccount";
import Stories from "./Stories";
import PostSheets from "./PostSheets";
import PostMedia from "./PostMedia";
import "./stream.css";

function Post(props) {
  const { item, openDish, openAuthor, go, visit, edit, records, prefs } = props;
  const [sheet, setSheet] = useState("");
  const own = !item.sample;
  const close = () => setSheet("");
  const rate = own
    ? "기록 수정"
    : records[item.id]
      ? "내 평가 비교"
      : "먹어봤어요";
  const history = item.history.filter(
    (row) => !row.sponsored && (item.private || !row.private),
  );
  const value =
    !item.sponsored && history.length === 1 && valueLabel(history[0]);
  return (
    <article className="sf-post" data-dish={item.id} aria-label={item.place}>
      <div className="sf-byline">
        <Button className="sf-venue" onClick={() => openDish(item.id)}>
          <span className="sf-avatar" aria-hidden="true">
            {item.place.slice(0, 1)}
          </span>
          <span>
            <b>{item.place}</b>
            <small>
              {[item.sample ? "강남역" : item.address, item.vibe]
                .filter(Boolean)
                .join(" · ") || "내 시식 기록"}
            </small>
          </span>
        </Button>
        <Button aria-label="더 보기" onClick={() => setSheet("options")}>
          <Ellipsis size={22} />
        </Button>
      </div>
      <PostMedia {...props} setSheet={setSheet} />
      <div className="sf-copy">
        <div className="sf-name">
          <Button
            aria-label={item.name + " 상세 보기"}
            onClick={() => openDish(item.id)}
          >
            {item.name}
            <ChevronRight size={15} />
          </Button>
          {recognized(item) && (
            <Button onClick={() => setSheet("badge")}>
              <BadgeCheck size={14} />
              인정메뉴
            </Button>
          )}
        </div>
        <p>
          <Button onClick={() => (own ? go("mine") : openAuthor(item.author))}>
            {item.author}
          </Button>{" "}
          {item.tip ||
            item.notes?.[4] ||
            item.type ||
            item.texture ||
            "시식 기록"}
        </p>
        <div className="sf-eval">
          <Button aria-label="평가 근거" onClick={() => setSheet("evidence")}>
            {count(item) ? fit(item, prefs) : "평가 근거"}{" "}
            <ChevronRight size={14} />
          </Button>
          <Button onClick={() => (own ? edit(item) : visit(item))}>
            {rate}
          </Button>
        </div>
        <VenueLink key={"venue:" + item.id} item={item} menus={props.menus} />
        <Timeline key={item.id} item={item} history={history} compact />
        <small>
          {value && value + " · "}
          {shortDate(item.history.at(-1))} ·{" "}
          {item.sample
            ? "체험용 예시"
            : item.private
              ? "나만 보기"
              : "공개 미리보기"}
          {item.sponsored && " · 후원"}
        </small>
      </div>
      <PostSheets {...props} sheet={sheet} close={close} />
    </article>
  );
}

export default function Stream(props) {
  const groups = new Map();
  for (const item of props.items) {
    const place = venueId(item);
    if (!groups.has(place)) groups.set(place, []);
    groups.get(place).push(item);
  }
  return (
    <section className="sf-stream" aria-label="매장 피드">
      <GuideAccess {...props} />
      <div className="guide-notice">
        {props.user
          ? "내 기록은 비공개로 동기화돼요"
          : "비회원 기록은 이 브라우저에만 저장돼요"}{" "}
        · 해솔의 글은 예시예요
      </div>
      <Stories {...props} />
      {Array.from(groups, ([place, menus]) => {
        const current =
          menus.find((m) => m.id === props.id) ||
          menus.find((m) => m.id === props.choices?.[place]) ||
          menus[0];
        return (
          <Post
            {...props}
            key={place}
            menus={menus}
            item={current}
            choose={(id) => props.slide(place, id)}
          />
        );
      })}
    </section>
  );
}
