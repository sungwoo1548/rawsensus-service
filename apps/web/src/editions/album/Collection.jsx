import React, { useState } from "react";
import {
  Images,
  Bookmark,
  LayoutGrid,
  ArrowRight,
  Grid3X3,
} from "lucide-react";
import Button from "../../ui/Button";
import Film, { PrintImage } from "./Film";
import { ingredientWords } from "../../features/feed/discovery";
import "./collection.css";

const month = new Intl.DateTimeFormat("ko-KR", {
  year: "numeric",
  month: "long",
});
const readTaste = {
  첫맛: (meal) => [meal.tasting?.lead],
  식감: (meal) => meal.tasting?.textures || [],
  재료: ingredientWords,
};
function groups(items, axis) {
  const roll = new Map();
  for (const item of items) {
    const values = axis
      ? readTaste[axis](item).filter(Boolean)
      : [month.format(item.time)];
    for (const tag of values.length ? values : ["미분류"]) {
      if (!roll.has(tag)) roll.set(tag, []);
      roll.get(tag).push(item);
    }
  }
  return [...roll];
}

function ContactSheet({ items, select, compact }) {
  return (
    <div className={"film-sheets" + (compact ? " is-compact" : "")}>
      {groups(items, null).map(([title, photos]) => (
        <div key={title} className="film-sheet">
          <div className="film-count">
            <span>{title}</span>
            <span>{photos.length}장</span>
          </div>
          <div className="film-grid">
            {photos.map((item) => (
              <Button
                key={item.id}
                onClick={() => select({ id: item.id, title })}
              >
                <PrintImage item={item} />
                <span>{item.dish}</span>
                {!compact && <small>{item.place}</small>}
              </Button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function TasteRolls({ items, axis, select }) {
  return (
    <div className="film-rolls">
      {groups(items, axis)
        .sort((a, b) => b[1].length - a[1].length)
        .map(([title, photos]) => (
          <Button
            key={title}
            onClick={() => select({ id: photos[0].id, title })}
          >
            <span className="film-count">
              <span>{title}</span>
              <span>{photos.length}장</span>
            </span>
            <span className="film-samples">
              {photos.slice(0, 3).map((item) => (
                <PrintImage key={item.id} item={item} />
              ))}
            </span>
            <ArrowRight size={18} />
          </Button>
        ))}
    </div>
  );
}

export default function Collection({
  meals,
  saved,
  screen,
  bookmark,
  openPost,
  go,
}) {
  const taste = screen === "taste";
  const [filter, setFilter] = useState(taste ? "첫맛" : "내 식사");
  const [focus, select] = useState(null);
  const [compact, resize] = useState(false);
  const items = filter === "저장" ? saved : meals;
  const axis = taste ? filter : null;
  const photos =
    focus && groups(items, axis).find(([key]) => key === focus.title)?.[1];
  if (photos)
    return (
      <>
        <Button className="film-return" onClick={() => select(null)}>
          <LayoutGrid size={15} /> {focus.title} 모아보기
        </Button>
        <Film
          items={photos}
          selected={focus.id}
          choose={(id) => select({ ...focus, id })}
          {...{ bookmark, openPost }}
        />
      </>
    );
  return (
    <div className="film-library">
      <div className="film-heading">
        <h1>{taste ? "입맛별 사진첩" : "내 앨범"}</h1>
        {!taste && (
          <Button
            aria-label={compact ? "사진 크게 보기" : "사진 작게 보기"}
            onClick={() => resize(!compact)}
          >
            {compact ? <LayoutGrid /> : <Grid3X3 />}
          </Button>
        )}
      </div>
      <div className="film-picks">
        {(taste ? Object.keys(readTaste) : ["내 식사", "저장"]).map((name) => (
          <Button
            key={name}
            aria-label={name}
            aria-pressed={filter === name}
            onClick={() => setFilter(name)}
          >
            {!taste &&
              (name === "저장" ? <Bookmark size={16} /> : <Images size={16} />)}
            {name}
            {!taste && <b>{name === "저장" ? saved.length : meals.length}</b>}
          </Button>
        ))}
      </div>
      {items.length ? (
        taste ? (
          <TasteRolls {...{ items, axis, select }} />
        ) : (
          <ContactSheet {...{ items, compact, select }} />
        )
      ) : (
        <div className="film-empty">
          {filter === "저장"
            ? "사진에서 북마크를 누르면 이곳에 모여요."
            : "첫 식사 사진을 남겨 보세요."}
          <Button onClick={() => go(filter === "저장" ? "home" : "write")}>
            {filter === "저장" ? "사진 발견" : "식사 기록"}
            <ArrowRight size={16} />
          </Button>
        </div>
      )}
    </div>
  );
}
