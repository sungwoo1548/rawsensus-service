import React, { useState, useEffect, useRef } from "react";
import { X, BookOpen, ChevronRight } from "lucide-react";
import BrandMark from "../../../ui/BrandMark";
import Button from "../../../ui/Button";
import { Photo } from "../discovery/Hero";
import "./stories.css";

function Story({ items, index, pick, openDish }) {
  const ref = useRef(null);
  const item = items[index];
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  function move(step) {
    const target = index + step;
    pick(items[target] ? target : -1);
  }
  return (
    <dialog
      ref={ref}
      className="sf-story"
      aria-label="메뉴 스토리"
      onCancel={() => pick(-1)}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") move(1);
        if (e.key === "ArrowLeft") move(-1);
      }}
    >
      <Photo item={item} />
      <div className="sf-steps">
        {items.map((m, i) => (
          <i key={m.id} data-on={i <= index || undefined} />
        ))}
      </div>
      <div className="sf-bar">
        <b>{item.place}</b>
        <span>{item.author}</span>
        <Button aria-label="스토리 닫기" onClick={() => pick(-1)}>
          <X />
        </Button>
      </div>
      <Button aria-label="이전 스토리" onClick={() => move(-1)} />
      <Button aria-label="다음 스토리" onClick={() => move(1)} />
      <div className="sf-story-copy">
        <h2>{item.name}</h2>
        <p>{item.tip || item.notes?.[4] || item.type}</p>
        <Button onClick={() => openDish(item.id)}>
          메뉴 평가 보기
          <ChevronRight size={17} />
        </Button>
      </div>
    </dialog>
  );
}

export default function Stories({ items, go, openDish }) {
  const [index, pick] = useState(-1);
  const slides = items.filter((m) => m.img);
  return (
    <div className="sf-stories" role="group" aria-label="메뉴 스토리">
      <Button onClick={() => go("mine")} aria-label="내 기록">
        <span className="sf-add">
          <BrandMark />
          <BookOpen size={18} />
        </span>
        내 기록
      </Button>
      {slides.map((m, i) => (
        <Button
          aria-label={m.name + " 스토리"}
          key={m.id}
          onClick={() => pick(i)}
        >
          <span className="sf-ring">
            <Photo item={m} />
          </span>
          <span>{m.shortName || m.name}</span>
        </Button>
      ))}
      {slides[index] && (
        <Story items={slides} index={index} pick={pick} openDish={openDish} />
      )}
    </div>
  );
}
