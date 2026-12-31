import React, { useRef, useState } from "react";
import { ChevronLeft, ChevronRight, MapPin } from "lucide-react";
import Button from "../../../ui/Button";
import BrandMark from "../../../ui/BrandMark";
import { venueId } from "../venue";
import BookmarkButton from "../../../ui/BookmarkButton";
import "./hero.css";

export function source(item) {
  return [item.private && "나만 보기", item.sponsored && "후원"]
    .filter(Boolean)
    .join(" · ");
}

export function Photo({ item }) {
  const [broken, setBroken] = useState("");
  return item.img && broken !== item.img ? (
    <img src={item.img} alt={item.name} onError={() => setBroken(item.img)} />
  ) : (
    <span className="gd-placeholder">
      <BrandMark />
    </span>
  );
}

export default function Hero({
  item,
  items,
  select,
  saved,
  toggleSave,
  cover,
  coverPhoto,
}) {
  const start = useRef(null);
  const index = items.findIndex((d) => venueId(d) === venueId(item));
  const move = (step) =>
    select(items[(index + step + items.length) % items.length].id);
  const photo = item.img ? item : coverPhoto || item;
  const tag = [source(item), photo.img && "사진 · " + photo.name]
    .filter(Boolean)
    .join(" · ");
  return (
    <figure
      className="gd-hero"
      onTouchStart={(e) => {
        start.current =
          e.touches.length === 1 &&
          e.target instanceof Element &&
          !e.target.closest("button")
            ? e.touches[0]
            : null;
      }}
      onTouchEnd={(e) => {
        const origin = start.current;
        start.current = null;
        if (!origin || items.length < 2 || e.touches.length) return;
        const dx = e.changedTouches[0].clientX - origin.clientX;
        const dy = e.changedTouches[0].clientY - origin.clientY;
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5)
          move(dx < 0 ? 1 : -1);
      }}
    >
      <Photo key={photo.id} item={photo} />
      {tag && <span className="gd-tag">{tag}</span>}
      <BookmarkButton
        className="gd-bookmark"
        size={20}
        label="메뉴"
        saved={saved.includes(item.id)}
        onToggle={() => toggleSave(item.id)}
      />
      <figcaption aria-live="polite">
        <span>
          {cover && <MapPin size={14} />}
          {[item.sample && "강남역", item.vibe].filter(Boolean).join(" · ")}
        </span>
        <h2>{item.place}</h2>
      </figcaption>
      {items.length > 1 && (
        <div className="gd-flip">
          <Button aria-label="이전 매장" onClick={() => move(-1)}>
            <ChevronLeft size={18} />
          </Button>
          {cover && items.length <= 8 ? (
            <span
              className="gd-progress"
              aria-label={index + 1 + " / " + items.length}
            >
              {items.map((m, i) => (
                <i key={m.id} className={index === i ? "current" : ""} />
              ))}
            </span>
          ) : (
            <span>
              {index + 1} / {items.length}
            </span>
          )}
          <Button aria-label="다음 매장" onClick={() => move(1)}>
            <ChevronRight size={18} />
          </Button>
        </div>
      )}
    </figure>
  );
}
