import React, { useRef } from "react";
import {
  ChevronLeft,
  ChevronRight,
  ArrowUpRight,
  Utensils,
} from "lucide-react";
import Button from "../../ui/Button";
import { neighborhood, storyText } from "../../features/feed/discovery";
import "./film.css";

export function PrintImage({ item }) {
  return item.img ? (
    <img alt="" src={item.img} />
  ) : (
    <span className="film-icon">
      <Utensils />
    </span>
  );
}
const number = (n) => String(n).padStart(2, "0");

function FilmStrip({ items, index, choose }) {
  const step = (offset) =>
    choose(items[(index + offset + items.length) % items.length].id);
  const strip = useRef(null);
  React.useEffect(() => {
    const row = strip.current;
    const tile = row.children[index];
    row.scrollLeft = tile.offsetLeft + (tile.offsetWidth - row.clientWidth) / 2;
  }, [index]);
  return (
    <div className="film-strip">
      <Button aria-label="이전 사진" onClick={() => step(-1)}>
        <ChevronLeft />
      </Button>
      <div className="film-thumbs" ref={strip}>
        {items.map((item, i) => (
          <Button
            key={item.id}
            aria-label={item.dish + " 사진 선택"}
            onClick={() => choose(item.id)}
            aria-pressed={i === index}
          >
            <PrintImage item={item} />
          </Button>
        ))}
      </div>
      <Button aria-label="다음 사진" onClick={() => step(1)}>
        <ChevronRight />
      </Button>
    </div>
  );
}

export default function Film({ items, selected, choose, bookmark, openPost }) {
  const touch = useRef(null);
  if (!items.length)
    return <div className="film-empty">아직 공개된 사진이 없어요.</div>;
  const index = Math.max(
    0,
    items.findIndex((item) => item.id === selected),
  );
  const post = items[index];
  const area = neighborhood(post);
  const tip = post.tasting?.signature || storyText(post);
  function swipe(e) {
    if (!touch.current) return;
    const x = e.changedTouches[0].clientX - touch.current.clientX;
    const y = e.changedTouches[0].clientY - touch.current.clientY;
    touch.current = null;
    if (Math.abs(x) > 45 && Math.abs(x) > Math.abs(y) * 1.3)
      choose(items[(index + items.length - Math.sign(x)) % items.length].id);
  }
  return (
    <div className="film-stage">
      <div className="film-count">
        <span>{area ? area + " · " : ""}사진 수첩</span>
        <span>
          {number(index + 1)} / {number(items.length)}
        </span>
      </div>
      <div
        className="film-pack"
        onTouchStart={(e) => (touch.current = e.touches[0])}
        onTouchEnd={swipe}
      >
        <div className="film-paper" key={post.id}>
          <Button
            className="film-primary"
            onClick={() => openPost(post)}
            aria-label={post.dish + " 자세히 보기"}
          >
            <span className="film-print">
              <PrintImage item={post} />
              {post.sample && post.img && <span>AI 예시 사진</span>}
            </span>
            <span aria-live="polite" className="film-label">
              <b>{tip || post.dish}</b>
              <span>
                {post.place}
                {tip && " · " + post.dish}
                <ArrowUpRight size={16} />
              </span>
            </span>
          </Button>
          {bookmark(post)}
        </div>
      </div>
      {items.length > 1 && <FilmStrip {...{ items, index, choose }} />}
    </div>
  );
}
