import React, { useMemo, useRef, useCallback } from "react";
import L from "leaflet";
import Basemap from "../../features/guide/Basemap";
import "../../features/guide/map.css";
import "./walk-map.css";

function line(map, places) {
  if (places.length < 2) return;
  const points = places.map((p) => p.point);
  const accent = getComputedStyle(map.getContainer())
    .getPropertyValue("--accent")
    .trim();
  const canvas = getComputedStyle(map.getContainer())
    .getPropertyValue("--canvas")
    .trim();
  L.polyline(points, { color: canvas, weight: 8, interactive: false }).addTo(
    map,
  );
  L.polyline(points, {
    color: accent,
    weight: 4,
    dashArray: "7 8",
    interactive: false,
  }).addTo(map);
}
function skinFor(mode, route, center) {
  const number = mode === "number",
    photo = mode === "photo",
    stamp = mode === "stamp";
  return {
    get top() {
      if (number) return [45, 99];
      if (stamp || photo) return [62, window.innerHeight <= 690 ? 137 : 164];
      return [62, mode === "range" ? 110 : 121];
    },
    bottom: [number ? 45 : 62, number ? 49 : 42],
    anchor: number ? 22 : 44,
    draw(map, places) {
      if (route) line(map, places);
      if (center) {
        const report = () => center(map.getCenter().wrap());
        report();
        map.on("moveend", report);
      }
    },
    marker(label, place, index) {
      const name = label.firstChild;
      if (number) name.textContent = String(index + 1);
      if (mode === "word" || mode === "range")
        name.textContent = place.label || place.name;
      if (stamp) {
        const amount = document.createElement("i");
        amount.textContent = place.label || "1회";
        label.append(amount);
      }
      if (photo && place.post.img) {
        const image = document.createElement("img");
        image.alt = "";
        image.src = place.post.img;
        label.prepend(image);
      }
    },
  };
}

export default function WalkMap({
  places,
  active,
  pick,
  mode = "text",
  route = false,
  center = null,
  visible = null,
  autoPan = true,
}) {
  const skin = useMemo(
    () => skinFor(mode, route, center),
    [mode, route, center],
  );
  const current = useRef(pick);
  current.current = pick;
  const choose = useCallback((id) => current.current(id), []);
  return (
    <div className={"walk-map pin-" + mode}>
      <Basemap
        skin={skin}
        places={places}
        active={active}
        pick={choose}
        visible={visible}
        autoPan={autoPan}
      />
    </div>
  );
}
