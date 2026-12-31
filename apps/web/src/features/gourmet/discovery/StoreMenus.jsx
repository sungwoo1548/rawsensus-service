import React, { useRef, useLayoutEffect, useState } from "react";
import { BadgeCheck, ChevronDown } from "lucide-react";
import Button from "../../../ui/Button";
import { valueLabel, recognitionRule, won } from "../history/value";
import { recognized } from "../history/insights";
import VenueComments from "./VenueComments";
import "./store.css";

export default function StoreMenus({
  item,
  menus,
  select,
  allMenus,
  comments,
  save,
  records,
}) {
  const strip = useRef(null);
  const [help, toggle] = useState(false);
  useLayoutEffect(() => {
    const selected = strip.current?.querySelector('[aria-pressed="true"]');
    if (selected) strip.current.scrollLeft = selected.offsetLeft - 10;
  }, [item.id]);
  const badge = recognized(item);
  const latest = item.history.at(-1);
  return (
    <div className="rv-head">
      <div className="rv-line">
        <h3>메뉴별 평가</h3>
        <VenueComments {...{ item, allMenus, comments, save, records }} />
      </div>
      <div className="rv-menus" role="group" aria-label="매장 메뉴" ref={strip}>
        {menus.map((m) => (
          <Button
            key={m.id}
            aria-pressed={m.id === item.id}
            onClick={() => select(m.id)}
          >
            {recognized(m) && <BadgeCheck size={16} />}
            {m.name}
            {menus.some(
              (other) => other.id !== m.id && other.name === m.name,
            ) && " · " + m.author}
          </Button>
        ))}
      </div>
      <div className="rv-status">
        {badge && (
          <Button aria-expanded={help} onClick={() => toggle(!help)}>
            {" "}
            <BadgeCheck size={15} />
            인정메뉴
            <ChevronDown size={13} />
          </Button>
        )}
        <span>{item.type || "기본 주문"}</span>
        {latest?.paidPrice != null && (
          <b>
            {item.sample ? "예시 " : ""}
            {won(latest.paidPrice)}
            {valueLabel(latest) && " · " + valueLabel(latest)}
          </b>
        )}
      </div>
      {badge && help && <p>{recognitionRule}</p>}
    </div>
  );
}
