import React from "react";
import { MapPin, MapPinOff } from "lucide-react";
import Button from "../../../ui/Button";
import { venues } from "../venue";
import MapDrawer from "./MapDrawer";
import Basemap from "../../guide/Basemap";
import "../../guide/map.css";
import "./map.css";

export default function DishMap({ items, item, select, children }) {
  // A single pin can represent both a restaurant's menu and my visit there.
  const groups = new Map();
  for (const dish of items) {
    const key = dish.point?.join(",");
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(dish);
  }
  const current = venues(groups.get(item.point?.join(",")));
  const missing = groups.get(undefined) || [];
  groups.delete(undefined);
  const places = Array.from(groups.values(), ([dish]) => ({
    key: dish.id,
    point: dish.point,
    name: dish.place,
  }));
  return (
    <div className="gd-map">
      {places.length > 0 && (
        <Basemap
          label="메뉴 지도"
          places={places}
          active={current[0].id}
          pick={select}
        />
      )}
      <MapDrawer item={item} hasMap={places.length > 0}>
        <div className="gd-location" aria-live="polite">
          {item.point ? <MapPin size={15} /> : <MapPinOff size={15} />}
          <span>
            {item.point
              ? item.address || item.place
              : item.place + " · 위치 미등록"}
          </span>
          {item.point && missing.length > 0 && (
            <Button onClick={() => select(missing[0].id)}>
              위치 미등록 {missing.length}개
            </Button>
          )}
        </div>
        {current.length > 1 && (
          <div
            className="gd-neighbors"
            role="group"
            aria-label={item.point ? "같은 위치의 메뉴" : "위치 미등록 메뉴"}
          >
            {current.map((dish) => (
              <Button
                key={dish.id}
                aria-pressed={dish.id === item.id}
                onClick={() => select(dish.id)}
              >
                <span>{dish.place}</span>
              </Button>
            ))}
          </div>
        )}
        {children}
      </MapDrawer>
    </div>
  );
}
