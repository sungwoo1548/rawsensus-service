import React, { useLayoutEffect, useRef, useState } from "react";
import { Check, X } from "lucide-react";
import Button from "../../ui/Button";
import Basemap from "./Basemap";
import { coordinatePair, mapPoint, validPoint } from "../../../shared/mapPoint";
import { parseShare, mapPreview } from "../meals/mapPaste";

export default function PinEditor({ place, nearby, assign, close }) {
  const [target, aim] = useState(place.point || null);
  const [point, move] = useState(place.point || null);
  const [message, warn] = useState("");
  const [query, type] = useState("");
  const [loading, wait] = useState(false);
  const [search, reset] = useState(0);
  const editor = useRef(null);
  useLayoutEffect(() => {
    editor.current.scrollIntoView({ block: "start" });
  }, []);
  const center = target ? [{ ...place, point: target }] : nearby;
  async function find() {
    const [lat, lng, extra] = query.trim().split(/\s*,\s*|\s+/);
    const link = parseShare(query);
    let value = (!extra && coordinatePair(lat, lng)) || link?.point;
    if (!value && link) {
      wait(true);
      try {
        const { data, resolved } = await mapPreview(
          link,
          AbortSignal.timeout(6000),
        );
        value = data.point || mapPoint(resolved.url);
      } catch {
        value = null;
      } finally {
        wait(false);
      }
    }
    if (!validPoint(value))
      return warn("좌표를 찾지 못했어요. 지도에서 식당을 직접 눌러 주세요.");
    warn("");
    reset((id) => id + 1);
    aim(value);
    move(value);
  }
  function commit(value) {
    if (assign(place, value)) close();
    else
      warn("핀을 저장할 수 없어요. 이 브라우저의 저장 공간을 확인해 주세요.");
  }
  return (
    <div className="pin-editor" ref={editor}>
      <div className="line">
        <b>{place.name}</b>
        <Button aria-label="위치 수정 취소" onClick={close}>
          <X size={18} />
        </Button>
      </div>
      <div className="point-input">
        <input
          value={query}
          aria-label="지도 링크 또는 좌표"
          placeholder="지도 링크 또는 위도, 경도"
          readOnly={loading}
          onChange={(e) => {
            type(e.target.value);
            warn("");
            move(null);
          }}
          onKeyDown={(e) => {
            if (
              e.key === "Enter" &&
              !e.nativeEvent.isComposing &&
              !loading &&
              query.trim()
            )
              find();
          }}
        />
        <Button onClick={find} disabled={loading || !query.trim()}>
          {loading ? "확인 중" : "찾기"}
        </Button>
      </div>
      <Basemap
        key={search}
        places={center}
        active={null}
        pick={null}
        editing
        onMove={move}
      />
      {message && <p role="alert">{message}</p>}
      <p>
        식당을 누르거나 지도를 움직여 핀을 맞춰 주세요.
        <br />
        직접 지정한 위치는 이 브라우저에만 저장돼요.
      </p>
      <div className="line">
        {place.manual && (
          <Button onClick={() => commit(null)}>직접 지정 해제</Button>
        )}
        <Button
          variant="primary"
          onClick={() => commit(point)}
          disabled={!validPoint(point) || loading}
        >
          <Check size={17} />핀 저장
        </Button>
      </div>
    </div>
  );
}
