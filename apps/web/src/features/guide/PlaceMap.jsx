import Button from "../../ui/Button";
import React, { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Basemap, { centres } from "./Basemap";
import BookmarkButton from "../../ui/BookmarkButton";
import "./map.css";
import "./map-card.css";
export default function PlaceMap({
  initialSelection = null,
  places,
  onOpen,
  onSave,
  savedIds = [],
}) {
  const [selected, pick] = useState(initialSelection);
  const mapped = places.filter((p) => Object.hasOwn(centres, p.area));
  if (!mapped.length)
    return (
      <div className="wse-empty-map">
        표시할 식당이 없어요.
        <br />
        전체 식당에서 책갈피를 눌러보세요.
      </div>
    );
  const i = Math.max(
      0,
      mapped.findIndex((x) => x.id === selected),
    ),
    current = mapped[i];
  const change = (offset) =>
    pick(mapped[(i + offset + mapped.length) % mapped.length].id);
  const saved = savedIds.includes(current.id);
  return (
    <section className="wse-places" aria-label="식당 위치">
      <Basemap places={mapped} active={current.id} pick={pick} />
      <div className="wse-strip">
        <span>가상 식당 · 동네 기준 예시 위치</span>
        {mapped.length > 1 && (
          <>
            <Button aria-label="이전 식당" onClick={() => change(-1)}>
              <ChevronLeft size={18} />
            </Button>
            <b>
              {i + 1} / {mapped.length}
            </b>
            <Button aria-label="다음 식당" onClick={() => change(1)}>
              <ChevronRight size={18} />
            </Button>
          </>
        )}
      </div>
      <div className="wse-place" aria-live="polite">
        <Button className="wse-link" onClick={() => onOpen(current)}>
          <img alt="" src={current.img} />
          <span>
            <small>
              {current.area} · {current.kind}
            </small>
            <b>
              {current.name}
              <ChevronRight size={15} />
            </b>
            <span>{current.dish}</span>
          </span>
        </Button>
        <BookmarkButton
          className="wse-save"
          label={current.name}
          saved={saved}
          onToggle={() => onSave(current)}
          size={21}
        />{" "}
      </div>
    </section>
  );
}
