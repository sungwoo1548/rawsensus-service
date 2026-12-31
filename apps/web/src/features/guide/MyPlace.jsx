import React, { useState } from "react";
import { ArrowUpRight, ChevronDown, MapPin, Utensils } from "lucide-react";
import Button from "../../ui/Button";
import Photo from "../../ui/Photo";
import { PlaceLink } from "../meals/PlaceCard";
import PlaceNotes, { sourceLabels } from "./PlaceNotes";
import "./my-guide.css";

function Location({ group }) {
  if (group.records.every((r) => r.kind === "example")) return null;
  if (group.info) return <PlaceLink info={group.info} />;
  const place = [group.name, group.address].filter(Boolean).join(" ");
  return (
    <a
      className="meal-location"
      href={"https://map.naver.com/p/search/" + encodeURIComponent(place)}
      target="_blank"
      rel="noreferrer"
    >
      <MapPin size={15} />
      <span>{group.address || "네이버 지도에서 찾기"}</span>
      <ArrowUpRight size={14} />
    </a>
  );
}

export function MyPlace({
  group,
  open,
  record,
  toggle,
  locate = null,
  mapMode = false,
}) {
  const [expanded, expand] = useState(false);
  const { name, address, records, picture } = group;
  const sources = new Set(
    records.map((item) =>
      item.meal.localOnly ? "내 식사 · 로컬" : sourceLabels[item.kind],
    ),
  );
  const dishes = [...new Set(records.map((item) => item.meal.dish))];
  const { tasting } = records[0].meal;
  const title =
    tasting?.signature || (tasting?.lead && "첫입 · " + tasting.lead);
  const subtitle = title || (!mapMode && !expanded && address);
  return (
    <div className="tile my-place">
      <div className="my-place-head">
        <div className="my-place-photo">
          {picture ? (
            <Photo key={picture.photoKey || picture.img} meal={picture} />
          ) : (
            <Utensils size={25} />
          )}
        </div>
        <Button aria-expanded={expanded} onClick={() => expand(!expanded)}>
          <span>
            <small>
              {[...sources].join(" · ")}
              {records.length > 1 && "　" + records.length + "건"}
            </small>
            <b>{name}</b>
            <span>
              {dishes.slice(0, 2).join(" · ")}
              {dishes.length > 2 && " 외 " + (dishes.length - 2) + "개"}
            </span>
            {subtitle && <em>{subtitle}</em>}
          </span>
          <ChevronDown size={17} />
        </Button>
      </div>
      {(mapMode || expanded) && (
        <div className="place-links">
          <Location group={group} />
          {locate && (
            <Button onClick={locate}>
              <MapPin size={15} />내 지도에서 보기
            </Button>
          )}
        </div>
      )}
      {expanded && <PlaceNotes {...{ group, open, record, toggle }} />}
    </div>
  );
}
