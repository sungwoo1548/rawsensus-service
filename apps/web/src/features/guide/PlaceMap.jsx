import Button from "../../ui/Button";
import React, { useState } from "react";
import { ChevronLeft, ChevronRight, MapPin, MapPinPlus } from "lucide-react";
import Basemap from "./Basemap";
import { MyPlace } from "./MyPlace";
import usePlacePins from "./usePlacePins";
import PinEditor from "./PinEditor";
import "./map.css";
import "./map-card.css";

export default function PlaceMap({ initial, locations, actions, standalone }) {
  const { places, assign } = usePlacePins(locations);
  const [selection, pick] = useState(initial);
  const [edit, setEdit] = useState(() =>
    places.some((p) => p.key === initial && !p.point) ? initial : null,
  );
  const mapped = places.filter((p) => p.point);
  const missing = places.filter((p) => !p.point);
  const index = Math.max(
    0,
    mapped.findIndex((place) => place.key === selection),
  );
  const current = mapped[index];
  const chosen = places.find((p) => p.key === edit);
  const change = (offset) =>
    pick(mapped[(index + offset + mapped.length) % mapped.length].key);
  const select = (key) => {
    pick(key);
    setEdit(null);
  };
  if (chosen)
    return (
      <PinEditor
        place={chosen}
        nearby={mapped}
        assign={assign}
        close={() => select(chosen.key)}
      />
    );
  return (
    <section
      className={"wse-places" + (standalone ? "" : " inline-places")}
      aria-label="식당 위치"
    >
      {current && (
        <>
          <Basemap places={mapped} active={current.key} pick={pick} />
          <div className="wse-strip">
            <span>
              <MapPin size={15} /> 지도에 표시된 식당 {mapped.length}곳
            </span>
            {mapped.length > 1 && (
              <>
                <Button aria-label="이전 식당" onClick={() => change(-1)}>
                  <ChevronLeft size={18} />
                </Button>
                <b>
                  {index + 1} / {mapped.length}
                </b>
                <Button aria-label="다음 식당" onClick={() => change(1)}>
                  <ChevronRight size={18} />
                </Button>
              </>
            )}
          </div>
          <div className="map-selection" aria-live="polite">
            <MyPlace key={current.key} group={current} mapMode {...actions} />
            <Button className="pin-action" onClick={() => setEdit(current.key)}>
              <MapPin size={15} />
              위치 수정
            </Button>
          </div>
        </>
      )}
      {missing.length > 0 && (
        <section className="missing-pins">
          <h3>위치 확인이 필요한 식당 {missing.length}곳</h3>
          <p>지도 링크를 붙여넣거나 직접 위치를 지정해 주세요.</p>
          {missing.map((p) => (
            <Button key={p.key} onClick={() => setEdit(p.key)}>
              <span>
                <b>{p.name}</b>
                {p.address && <small>{p.address}</small>}
              </span>
              <MapPinPlus size={16} />핀 지정
            </Button>
          ))}
        </section>
      )}
    </section>
  );
}
