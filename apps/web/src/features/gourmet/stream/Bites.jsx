import React, { useState } from "react";
import { ChevronRight, ChevronDown, MapPin, BadgeCheck } from "lucide-react";
import Button from "../../../ui/Button";
import { samePlace } from "../venue";
import { recognized } from "../history/insights";
import { count, fit } from "../discovery/taste";
import PostMedia from "./PostMedia";
import PostSheets from "./PostSheets";
import "./bites.css";

function Bite(props) {
  const { item, items, openDish, openAuthor, go, setMap, prefs, index, total } =
    props;
  const [sheet, setSheet] = useState("");
  const menus = samePlace(items, item);
  const name = item.author;
  const tip = item.tip || item.notes?.[4] || item.type || item.texture;
  return (
    <article className="sb-bite" aria-label={item.name} data-dish={item.id}>
      <PostMedia {...props} menus={menus} setSheet={setSheet} vertical />
      <div className="sb-caption">
        <Button className="sb-place" onClick={() => setMap(true, item.id)}>
          <MapPin size={15} />
          {item.place}
          <ChevronRight size={14} />
        </Button>
        <Button className="sb-name" onClick={() => openDish(item.id)}>
          {item.name}
          <ChevronRight size={22} />
        </Button>
        <div className="sb-author">
          <Button onClick={() => (item.sample ? openAuthor(name) : go("mine"))}>
            <span>{name.slice(0, 1)}</span>
            {name}
          </Button>
          {recognized(item) && (
            <Button onClick={() => setSheet("badge")}>
              <BadgeCheck size={15} /> 인정메뉴
            </Button>
          )}
        </div>
        {tip && <p>{tip}</p>}
        <Button className="sb-fit" onClick={() => setSheet("evidence")}>
          {count(item) ? fit(item, prefs) : "평가 근거"}
          <ChevronRight size={15} />
        </Button>
        <small>
          {index + 1} / {total} ·{" "}
          {item.sample
            ? "체험용 예시"
            : item.private
              ? "나만 보기"
              : "공개 미리보기"}
          {item.sponsored && " · 후원"}
        </small>
      </div>
      {index < total - 1 && (
        <Button
          className="sb-next"
          aria-label="다음 한입"
          onClick={(e) =>
            e.currentTarget.parentElement.nextElementSibling?.scrollIntoView({
              block: "start",
            })
          }
        >
          <ChevronDown />
        </Button>
      )}
      <PostSheets {...props} sheet={sheet} close={() => setSheet("")} />
    </article>
  );
}

export default function Bites(props) {
  const photos = props.items.filter((item) => item.img);
  return (
    <section className="sb-list" aria-label="한입 메뉴">
      {photos.map((item, index) => (
        <Bite
          {...props}
          key={item.id}
          item={item}
          index={index}
          total={photos.length}
        />
      ))}
    </section>
  );
}
