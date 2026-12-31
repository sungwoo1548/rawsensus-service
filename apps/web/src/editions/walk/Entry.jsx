import React, { useState } from "react";
import { MapPin, Check } from "lucide-react";
import Button from "../../ui/Button";
import Basemap from "../../features/guide/Basemap";
import "../../features/guide/map.css";
import "../../features/guide/map-card.css";
import "./entry.css";

function Pin({ places, change, draft }) {
  const [editing, set] = useState(false);
  const [point, move] = useState(null);
  const coords = draft.mapInfo?.point;
  const current = coords
    ? [{ key: "pin", point: coords, name: "선택한 위치" }]
    : places;
  return (
    <div className="walk-entry-pin">
      <Button
        onClick={() => {
          move(null);
          set(!editing);
        }}
        aria-expanded={editing}
      >
        <MapPin size={15} />
        {editing ? "지도 닫기" : coords ? "위치 변경" : "지도에 핀 추가"}
      </Button>
      {coords && (
        <Button
          onClick={() => {
            set(false);
            change({ mapInfo: undefined });
          }}
        >
          핀 해제
        </Button>
      )}
      {editing && (
        <>
          <small>지도를 누르거나 움직여 식당 위치에 핀을 맞춰주세요.</small>
          <Basemap
            places={current}
            active={null}
            pick={move}
            editing
            onMove={move}
          />
          <Button
            disabled={!point}
            onClick={() => {
              change({ mapInfo: { point } });
              set(false);
            }}
          >
            <Check size={15} />이 위치 선택
          </Button>
        </>
      )}
    </div>
  );
}
export default function Entry({
  places,
  draft,
  change,
  save,
  photo,
  before = null,
  after = null,
  noPhoto = false,
  submit = "기록 저장",
}) {
  const { dish, place, note } = draft;
  return (
    <form
      className="walk-form"
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
    >
      {before}
      <label>
        식당 이름
        <input
          required
          maxLength={70}
          placeholder="어디서 드셨어요?"
          value={place}
          onChange={(e) => {
            const name = e.target.value;
            const found = places.find((p) => p.name === name.trim());
            const linked = places.some(
              (p) =>
                p.name === place.trim() &&
                String(p.point) === String(draft.mapInfo?.point),
            );
            change({
              place: name,
              mapInfo:
                found?.post.mapInfo || (linked ? undefined : draft.mapInfo),
            });
          }}
        />
      </label>
      <Pin {...{ places, draft, change }} />
      <label>
        메뉴 이름
        <input
          required
          maxLength={70}
          placeholder="다시 주문할 메뉴"
          value={dish}
          onChange={(e) => change({ dish: e.target.value })}
        />
      </label>
      <label>
        시식 메모
        <textarea
          maxLength={600}
          rows={3}
          placeholder="친구에게 꼭 알려주고 싶은 먹는 법은요?"
          value={note}
          onChange={(e) => change({ note: e.target.value })}
        />
      </label>
      {!noPhoto && photo}
      {after}
      <Button variant="primary" type="submit">
        <Check size={17} />
        {submit}
      </Button>
    </form>
  );
}
