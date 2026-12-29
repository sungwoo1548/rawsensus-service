import Button from "../../ui/Button";
import React, { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Maximize, Minus, Plus } from "lucide-react";

// Approximate neighbourhood centres for the fictional guide, never geocoded user input.
export const centres = {
  서촌: [37.5795, 126.9697],
  연남: [37.5632, 126.9249],
  한남: [37.5341, 127.0016],
  성수: [37.5449, 127.0545],
  망원: [37.554, 126.9025],
};
// Stadia's unauthenticated development tiles only support loopback hosts.
const useStadia =
  import.meta.env.DEV && ["localhost", "127.0.0.1"].includes(location.hostname);
const tileUrl = useStadia
  ? "https://tiles.stadiamaps.com/tiles/alidade_smooth/{z}/{x}/{y}{r}.png"
  : "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
const osmCopyright = "https://www.openstreetmap.org/copyright";
const credits = useStadia
  ? [
      ["Stadia Maps", "https://stadiamaps.com/attribution/"],
      ["OpenMapTiles", "https://openmaptiles.org/"],
      ["OpenStreetMap", osmCopyright],
    ]
  : [["OpenStreetMap contributors", osmCopyright]];
export default function Basemap({ places, active, pick }) {
  const node = useRef(null),
    state = useRef(null);
  const [offline, setOffline] = useState(false);
  const ids = places.map((p) => p.id).join(",");
  useEffect(() => {
    const map = L.map(node.current, {
      zoomControl: false,
      attributionControl: false,
      minZoom: 10,
      maxZoom: 16,
      zoomSnap: 0.25,
      zoomDelta: 1,
      maxBounds: [
        [37.32, 126.55],
        [37.83, 127.43],
      ],
      maxBoundsViscosity: 0.8,
    });
    const fit = () =>
      map.fitBounds(
        places.map((p) => centres[p.area]),
        {
          maxZoom: 13,
          paddingTopLeft: [32, 70],
          paddingBottomRight: [32, 63],
          animate: false,
        },
      );
    fit();
    const layers = L.tileLayer(tileUrl, {
      maxZoom: 16,
      updateWhenIdle: true,
      referrerPolicy: "strict-origin-when-cross-origin",
    })
      .on("tileerror", () => setOffline(true))
      .addTo(map);
    const markers = new Map();
    for (const p of places) {
      const label = document.createElement("span");
      label.textContent = p.area;
      const pin = L.marker(centres[p.area], {
        icon: L.divIcon({
          className: "wse-pin" + (p.area === "망원" ? " below" : ""),
          html: label,
          iconSize: [48, 46],
          iconAnchor: [24, p.area === "망원" ? 5 : 41],
        }),
        title: p.area + " · " + p.name,
      })
        .on("click", () => pick(p.id))
        .addTo(map);
      const el = pin.getElement();
      el.setAttribute("aria-label", p.area + " " + p.name + " 선택");
      el.addEventListener("keydown", (ev) => {
        if (ev.key === " " || ev.key === "Enter") {
          ev.preventDefault();
          ev.stopPropagation();
          pick(p.id);
        }
      });
      markers.set(p.id, pin);
    }
    state.current = { map, fit, markers, layers };
    const watch = new ResizeObserver(() => {
      if (!node.current?.clientWidth) return;
      map.invalidateSize({ pan: false });
      fit();
    });
    watch.observe(node.current);
    return () => {
      watch.disconnect();
      layers.off("tileerror");
      map.remove();
      state.current = null;
    };
  }, [ids, pick]);
  useEffect(() => {
    const { map, markers } = state.current;
    markers.forEach((pin, id) => {
      const chosen = id === active;
      pin.getElement().setAttribute("aria-pressed", String(chosen));
      pin.setZIndexOffset(chosen ? 1000 : 0);
    });
    const loc = markers.get(active)?.getLatLng();
    if (loc) map.panInside(loc, { padding: [35, 55], animate: false });
  }, [active, ids]);
  return (
    <div className="wse-chart">
      <div
        ref={node}
        className="wse-canvas"
        role="region"
        aria-label="서울 가이드 식당 지도"
      />
      <Button className="wse-fit" onClick={() => state.current.fit()}>
        <Maximize size={15} />
        지도 맞춤
      </Button>
      <div className="wse-zoom">
        <Button
          aria-label="지도 확대"
          onClick={() => state.current.map.zoomIn()}
        >
          <Plus size={19} />
        </Button>
        <Button
          aria-label="지도 축소"
          onClick={() => state.current.map.zoomOut()}
        >
          <Minus size={19} />
        </Button>
      </div>
      {offline && (
        <Button
          className="wse-retry"
          onClick={() => {
            setOffline(false);
            state.current.layers.redraw();
          }}
        >
          배경 지도 다시 불러오기
        </Button>
      )}
      <div className="wse-credit">
        {credits.map(([name, url]) => (
          <a key={name} href={url} target="_blank" rel="noreferrer">
            © {name}
          </a>
        ))}
      </div>
    </div>
  );
}
