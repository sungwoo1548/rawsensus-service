import React from "react";
import { ChevronRight } from "lucide-react";
import Button from "../../../ui/Button";
import { Photo, source } from "./Hero";
import { venueId } from "../venue";
import { preference, count } from "./taste";
import "./next-dish.css";

export default function NextDish({ items, item, prefs, records, select, top }) {
  const matches = (m) => count(m) > 0 && m.mode === preference(m, prefs);
  function rank(m) {
    if (m.author === "나" || m.sponsored || m.private) return 0;
    return (records[m.id] ? 0 : 2) + Number(matches(m));
  }
  function reason(m) {
    if (m.author === "나") return source(m) || "내 기록";
    if (records[m.id]) return "먹어본 메뉴";
    if (matches(m)) return "내 " + m.axis + " 기준과 비슷해요";
    return m.texture || m.type;
  }
  function open(id) {
    select(id);
    top();
  }
  const others = items
    .filter((m) => venueId(m) !== venueId(item))
    .sort((a, b) => rank(b) - rank(a));
  return (
    <div className="gd-more">
      {others.map((m) => (
        <Button className="gd-next" key={m.id} onClick={() => open(m.id)}>
          <Photo item={m} />
          <span>
            <small>{reason(m)}</small>
            <b>{m.place}</b>
            <span>{[m.name, m.vibe].filter(Boolean).join(" · ")}</span>
          </span>
          <ChevronRight size={17} />
        </Button>
      ))}
    </div>
  );
}
