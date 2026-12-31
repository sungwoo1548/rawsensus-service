import React, { useState } from "react";
import { ChevronDown, ChevronUp, Store } from "lucide-react";
import Button from "../../../ui/Button";
import Sheet from "../../../ui/Sheet";
import { shortDate } from "../history/visits";
import { VenueHistory } from "../history/VenueHistory";
import { personalVisits } from "../history/venueVisits";
import { samePlace, venueId } from "../venue";
import { DishRow } from "./Parts";

export default function VisitedList({
  list,
  mine,
  places,
  records,
  openDish,
  edit,
  close,
}) {
  const [expanded, expand] = useState(null);
  function menuRow(item) {
    const rating = records[item.id];
    const visits = rating
      ? (rating.past?.length ?? 0) + 1
      : item.history.length;
    const latest = rating || item.history.at(-1);
    return (
      <DishRow
        key={item.id}
        item={item}
        caption={list === "메뉴" ? item.place : ""}
        onClick={() => openDish(item.id)}
      >
        {visits}회 방문 · {shortDate(latest)}
      </DishRow>
    );
  }
  function placeRow(place) {
    const id = venueId(place);
    const menus = samePlace(mine, place);
    const visits = personalVisits(menus, records);
    const open = expanded === id;
    const Arrow = open ? ChevronUp : ChevronDown;
    return (
      <div className="gp-place" key={id}>
        <Button
          className="rs-option"
          aria-expanded={open}
          onClick={() => expand(open ? null : id)}
        >
          <Store size={24} />
          <span>
            {place.place}
            <small>
              총 {visits.length}회 방문 · 메뉴 {menus.length}개
              {place.address && " · " + place.address}
            </small>
          </span>
          <Arrow size={18} />
        </Button>
        {open && visits.length > 1 && (
          <VenueHistory visits={visits} place={place.place} />
        )}
        {open && menus.map(menuRow)}
      </div>
    );
  }
  return (
    <Sheet title={list} close={close}>
      <div className="rs-info rs-profile-menu gp-visits">
        {!mine.length ? (
          <>
            <p>
              {list === "메뉴"
                ? "아직 기록한 메뉴가 없어요."
                : "아직 기록한 매장이 없어요."}
            </p>
            <Button variant="primary" onClick={() => edit()}>
              첫 식사 기록하기
            </Button>
          </>
        ) : list === "메뉴" ? (
          mine.map(menuRow)
        ) : (
          places.map(placeRow)
        )}
      </div>
    </Sheet>
  );
}
