import React, { useLayoutEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Heart } from "lucide-react";
import Button from "../../../ui/Button";
import { Photo } from "../discovery/Hero";
import "./gallery.css";

export default function Gallery({ menus, item, choose, like }) {
  const rail = useRef(null);
  const lastTap = useRef(0);
  const [pulse, show] = useState(0);
  const index = menus.findIndex((m) => m.id === item.id);
  const selected = useRef(index);
  useLayoutEffect(() => {
    const el = rail.current;
    selected.current = index;
    const align = () => {
      el.scrollLeft = el.clientWidth * selected.current;
    };
    align();
    const observer = new ResizeObserver(align);
    observer.observe(el);
    return () => observer.disconnect();
  }, [index]);
  function tap() {
    const now = Date.now();
    if (now - lastTap.current < 340) {
      lastTap.current = 0;
      if (like()) show(now);
    } else lastTap.current = now;
  }
  return (
    <div className="sf-gallery">
      <div
        className="sf-rail"
        ref={rail}
        onClick={tap}
        onScroll={(e) => {
          const el = e.currentTarget;
          const next = Math.round(el.scrollLeft / el.clientWidth);
          if (
            next !== selected.current &&
            menus[next] &&
            Math.abs(el.scrollLeft - next * el.clientWidth) < 2
          ) {
            selected.current = next;
            choose(menus[next].id);
          }
        }}
      >
        {menus.map((m) => (
          <div key={m.id} aria-hidden={m !== item}>
            <Photo item={m} />
          </div>
        ))}
      </div>
      {!!pulse && (
        <Heart
          key={pulse}
          className="sf-pulse"
          size={90}
          fill="white"
          aria-hidden="true"
          onAnimationEnd={() => show(0)}
        />
      )}
      {menus.length > 1 && (
        <>
          <span className="sf-counter">
            {index + 1}/{menus.length}
          </span>
          {index > 0 && (
            <Button
              className="sf-prev"
              aria-label="이전 메뉴"
              onClick={() => choose(menus[index - 1].id)}
            >
              <ChevronLeft />
            </Button>
          )}
          {index < menus.length - 1 && (
            <Button
              className="sf-next"
              aria-label="다음 메뉴"
              onClick={() => choose(menus[index + 1].id)}
            >
              <ChevronRight />
            </Button>
          )}
          <div className="sf-dots" role="group" aria-label="매장 메뉴">
            {menus.map((m) => (
              <Button
                key={m.id}
                aria-label={m.name}
                aria-pressed={m === item}
                onClick={() => choose(m.id)}
              >
                <span />
              </Button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
