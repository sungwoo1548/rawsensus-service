import React from "react";
import { BadgeCheck, Grid3X3, LockKeyhole } from "lucide-react";
import Button from "../../../ui/Button";
import { recognized } from "../history/insights";
import { Photo } from "./Hero";
import "./explore.css";

export function SearchMode({ gallery, searching, showVenues }) {
  return (
    <div className="gd-mode" role="group" aria-label="검색 결과">
      <Button aria-pressed={gallery} onClick={() => showVenues(null)}>
        <Grid3X3 size={17} />
        사진
      </Button>
      <Button
        aria-pressed={!gallery && !searching}
        onClick={() => showVenues(false)}
      >
        메뉴 비교
      </Button>
      <Button aria-pressed={!!searching} onClick={() => showVenues(true)}>
        매장
      </Button>
    </div>
  );
}

export function Explore({ items, openDish }) {
  return (
    <div className="gx-tiles" aria-label="메뉴 사진">
      {items.map((item) => (
        <Button
          key={item.id}
          onClick={() => openDish(item.id)}
          aria-label={item.place + " " + item.name}
        >
          <Photo item={item} />
          <span className="gx-info">
            <span>{item.place}</span>
            <b>{item.shortName || item.name}</b>
          </span>
          {item.private ? (
            <LockKeyhole size={16} aria-label="나만 보기" />
          ) : (
            recognized(item) && <BadgeCheck size={20} aria-label="인정메뉴" />
          )}
        </Button>
      ))}
    </div>
  );
}
