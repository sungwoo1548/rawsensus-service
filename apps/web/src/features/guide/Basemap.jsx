import Button from "../../ui/Button";
import React, { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Maximize, Minus, Plus } from "lucide-react";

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
export default function Basemap({
  places,
  active,
  pick,
  editing = false,
  onMove = null,
  skin = null,
  visible = null,
  autoPan = true,
  label = "저장한 식당 지도",
}) {
  const node = useRef(null),
    state = useRef(null);
  const [offline, setOffline] = useState(false);
  const ids = JSON.stringify(
    places.map((p) => [p.key, p.point, p.name, p.label]),
  );
  useEffect(() => {
    const map = L.map(node.current, {
      zoomControl: false,
      attributionControl: false,
      minZoom: 2,
      maxZoom: 19,
      zoomSnap: 0.25,
      zoomDelta: 1,
      worldCopyJump: true,
    });
    const fit = () => {
      if (places.length === 1)
        map.setView(places[0].point, 17, { animate: false });
      else if (places.length)
        map.fitBounds(
          places.map((p) => p.point),
          {
            maxZoom: 17,
            paddingTopLeft: skin?.top || [68, 113],
            paddingBottomRight: skin?.bottom || [68, 42],
            animate: false,
          },
        );
      else map.setView([37.5665, 126.978], 12, { animate: false });
    };
    fit();
    skin?.draw?.(map, places);
    if (editing) {
      map.on("moveend", () => {
        const { lat, lng } = map.getCenter().wrap();
        onMove([+lat.toFixed(7), +lng.toFixed(7)]);
      });
      map.on("click", ({ latlng }) => map.panTo(latlng, { animate: false }));
    }
    const layers = L.tileLayer(tileUrl, {
      maxZoom: 19,
      updateWhenIdle: true,
      referrerPolicy: "strict-origin-when-cross-origin",
    })
      .on("tileerror", () => setOffline(true))
      .addTo(map);
    const markers = new Map();
    for (const p of editing ? [] : places) {
      const label = document.createElement("span");
      const text = document.createElement("b");
      text.textContent = p.name;
      label.append(text);
      skin?.marker(label, p, markers.size);
      const pin = L.marker(p.point, {
        icon: L.divIcon({
          className: "wse-pin",
          html: label,
          iconSize: [40, 44],
          iconAnchor: [20, skin?.anchor ?? 44],
        }),
        title: p.name,
      })
        .on("click", () => pick(p.key))
        .addTo(map);
      const el = pin.getElement();
      el.setAttribute("aria-label", p.name + " 선택");
      el.addEventListener("keydown", (ev) => {
        if (ev.key === " " || ev.key === "Enter") {
          ev.preventDefault();
          ev.stopPropagation();
          pick(p.key);
        }
      });
      markers.set(p.key, pin);
    }
    state.current = { map, fit, markers, layers };
    const watch = new ResizeObserver(() => {
      if (!node.current?.clientWidth) return;
      map.invalidateSize({ pan: false });
      if (!editing) fit();
    });
    watch.observe(node.current);
    return () => {
      watch.disconnect();
      layers.off("tileerror");
      map.remove();
      state.current = null;
    };
  }, [ids, pick, editing, onMove, skin]);
  useEffect(() => {
    if (!visible) return;
    state.current.markers.forEach((marker, key) => {
      marker.getElement().style.display = visible.has(key) ? "" : "none";
    });
  }, [visible, ids, skin, pick, editing, onMove]);
  useEffect(() => {
    const { map, markers } = state.current;
    markers.forEach((pin, id) => {
      const chosen = id === active;
      pin.getElement().setAttribute("aria-pressed", String(chosen));
      pin.setZIndexOffset(chosen ? 1000 : 0);
    });
    const loc = markers.get(active)?.getLatLng();
    if (autoPan && loc) {
      map.panInside(loc, {
        paddingTopLeft: skin?.top || [64, 106],
        paddingBottomRight: skin?.bottom || [64, 36],
        animate: false,
      });
    }
  }, [active, ids, skin, pick, editing, onMove, autoPan]);
  return (
    <div className="wse-chart">
      <div
        ref={node}
        className="wse-canvas"
        role="region"
        aria-label={editing ? "핀 위치 선택 지도" : label}
      />
      {editing && <span className="pin-centre" aria-hidden="true" />}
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
