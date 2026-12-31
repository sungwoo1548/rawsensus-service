import React, { useState, useRef, useEffect } from "react";
import L from "leaflet";
import {
  Search,
  LocateFixed,
  PencilLine,
  ArrowUpRight,
  Utensils,
} from "lucide-react";
import Button from "../../../ui/Button";
import { matches } from "../../../features/feed/discovery";
import WalkMap from "../WalkMap";
import Quick from "./Quick";
import Directory from "./Directory";
import "./nearby.css";

function meters(distance) {
  if (distance < 10) return "10m 이내";
  if (distance < 995) return Math.round(distance / 10) * 10 + "m";
  return (distance / 1000).toFixed(1) + "km";
}
function Result({ station, active, openPost, pick, revisit, bookmark }) {
  const row = useRef(null);
  const { post, distance } = station;
  useEffect(() => {
    if (!active) return;
    const list = row.current.parentElement;
    const y = row.current.offsetTop;
    if (
      y < list.scrollTop ||
      y + row.current.offsetHeight > list.scrollTop + list.clientHeight
    )
      list.scrollTop = y;
  }, [active, distance]);
  return (
    <div
      ref={row}
      className="near-row"
      aria-current={active ? "location" : undefined}
    >
      <Button
        className="near-place"
        onClick={() => (active ? openPost(post) : pick(station.key))}
      >
        <span className="near-image">
          {post.img ? <img alt="" src={post.img} /> : <Utensils size={22} />}
          {post.img && post.sample && <small>AI 예시</small>}
        </span>
        <span className="near-info">
          <small>
            {meters(distance)} · {post.place}
          </small>
          <strong>
            {post.dish}
            {active && <ArrowUpRight size={15} />}
          </strong>
          <span>
            {post.tasting?.signature || post.note || "시식 노트 열기"}
          </span>
        </span>
      </Button>
      {active ? (
        <Button
          className="near-add"
          aria-label={post.place + " 방문 기록"}
          onClick={() => revisit(post)}
        >
          <PencilLine size={18} />
        </Button>
      ) : (
        bookmark(post)
      )}
    </div>
  );
}

// Keep the map anchored to the same places when an earlier visit matches.
function searchVisits(meals, ranked, term) {
  if (!term.trim()) return ranked;
  const byPoint = new Map();
  for (const meal of meals) {
    if (!meal.mapInfo?.point || !matches(meal, term)) continue;
    const key = String(meal.mapInfo.point);
    if (!byPoint.has(key)) byPoint.set(key, meal);
  }
  return ranked.flatMap((place) => {
    const post = byPoint.get(String(place.point));
    return post ? [{ ...place, post }] : [];
  });
}
function SearchArea(props) {
  const { places, ranked, pick, selected, center } = props;
  const [term, type] = useState("");
  const [max, limit] = useState(0);
  const visible = searchVisits(props.meals, ranked, term).filter(
    (p) => !max || p.distance <= max,
  );
  const current = visible.find((p) => p.key === selected) || visible[0];
  return (
    <div className="near-page">
      <div className="near-map">
        <WalkMap
          mode="range"
          center={center}
          places={places}
          visible={new Set(visible.map((p) => p.key))}
          active={current?.key}
          autoPan={current?.key === selected}
          pick={pick}
        />
        <LocateFixed size={28} aria-hidden="true" />
      </div>
      <div className="near-sheet">
        <div className="near-head">
          <b>지도 중심에서</b>
          <small>직선거리</small>
          <div>
            {[0, 200, 500].map((r) => (
              <Button key={r} aria-pressed={max === r} onClick={() => limit(r)}>
                {r ? r + "m" : "전체"}
              </Button>
            ))}
          </div>
        </div>
        <div className="near-search">
          <Search size={18} />
          <input
            type="search"
            value={term}
            onChange={(e) => type(e.target.value)}
            aria-label="주변 검색"
            placeholder="식당, 메뉴, 재료로 찾기"
          />
        </div>
        <div className="near-list">
          {visible.map((station) => (
            <Result
              key={station.key}
              station={station}
              active={station === current}
              {...props}
            />
          ))}
          {!visible.length && (
            <div className="walk-empty">
              <p>조건에 맞는 가게가 없어요.</p>
              <Button
                onClick={() => {
                  type("");
                  limit(0);
                }}
              >
                검색 조건 초기화
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
export default function Nearby(props) {
  const { places, screen } = props;
  const [origin, center] = useState(() =>
    places.length
      ? L.latLngBounds(places.map((p) => p.point)).getCenter()
      : null,
  );
  const ranked = places
    .map((p) => ({ ...p, distance: origin?.distanceTo(p.point) || 0 }))
    .sort((a, b) => a.distance - b.distance);
  if (screen === "home")
    return <SearchArea {...props} {...{ ranked, center }} />;
  if (screen === "write") return <Quick {...props} ranked={ranked} />;
  return <Directory key={screen} {...props} {...{ ranked, meters }} />;
}
