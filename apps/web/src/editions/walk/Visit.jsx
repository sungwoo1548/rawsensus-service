import React, { useRef, useState } from "react";
import { MapPin, MapPinPlus, Check, PencilLine } from "lucide-react";
import Button from "../../ui/Button";
import Basemap from "../../features/guide/Basemap";
import "../../features/guide/map-card.css";
import { options } from "../../../shared/sensory";
import "./visit.css";

function PinPicker({ places, draft, change }) {
  const [editing, edit] = useState(false);
  const [point, move] = useState(null);
  const active = places.find(
    (p) => String(p.point) === String(draft.mapInfo?.point),
  );
  const manual =
    draft.mapInfo?.point && !active
      ? { key: "draft", name: "방문 위치", point: draft.mapInfo.point }
      : null;
  const latest = useRef(null);
  latest.current = (id) => {
    const stop = places.find((p) => p.key === id);
    if (stop)
      change({
        place: stop.name,
        mapInfo: stop.post.mapInfo,
        dish: stop.post.dish,
      });
  };
  // Basemap retains the selected marker while form fields change.
  const pick = React.useCallback((id) => latest.current(id), []);
  return (
    <>
      <Basemap
        key={String(editing)}
        places={manual ? [manual] : editing && active ? [active] : places}
        active={manual?.key || active?.key}
        pick={pick}
        editing={editing}
        onMove={move}
      />
      {editing ? (
        <div className="walk-pin-edit">
          <p>지도에서 방문한 위치를 눌러 주세요.</p>
          <Button onClick={() => edit(false)}>취소</Button>
          <Button
            variant="primary"
            disabled={!point}
            onClick={() => {
              change({ mapInfo: { point } });
              edit(false);
            }}
          >
            이 위치 선택
          </Button>
        </div>
      ) : (
        <div className="walk-pins">
          {places.map((p) => (
            <Button
              key={p.key}
              aria-pressed={active === p}
              onClick={() => pick(p.key)}
            >
              {active === p && <Check size={15} />}
              {p.name}
            </Button>
          ))}
        </div>
      )}
      <label>
        식당 이름
        <input
          required
          name="place"
          placeholder="지도에서 고르거나 직접 입력"
          maxLength={70}
          value={draft.place}
          onChange={(e) =>
            change({
              place: e.target.value,
              mapInfo: manual ? draft.mapInfo : undefined,
            })
          }
        />
      </label>
      {!editing && (
        <div className="walk-locator">
          <span>
            {draft.mapInfo?.point ? (
              <>
                <MapPin size={14} />
                {draft.mapInfo.address || "지도에 핀을 찍었어요"}
              </>
            ) : (
              "핀 없이도 남길 수 있어요"
            )}
          </span>
          <Button
            onClick={() => {
              move(null);
              edit(true);
            }}
          >
            <MapPinPlus size={16} />
            {draft.mapInfo?.point ? "핀 수정" : "핀 지정"}
          </Button>
        </div>
      )}
    </>
  );
}

export default function Visit({ places, draft, change, save, photo }) {
  const taste = draft.tasting || {};
  return (
    <form
      className="walk-body walk-visit"
      onSubmit={(event) => {
        event.preventDefault();
        save();
      }}
    >
      <div className="walk-lead">
        <span>발자취 남기기</span>
        <h1>어디서 한 끼 하셨어요?</h1>
      </div>
      <PinPicker {...{ places, draft, change }} />
      <label>
        먹은 메뉴
        <input
          required
          name="dish"
          placeholder="다음에 또 주문할 이름으로"
          maxLength={70}
          value={draft.dish}
          onChange={(e) => change({ dish: e.target.value })}
        />
      </label>
      <div className="walk-field-title">첫입에 느낀 맛</div>
      <div className="walk-pills" role="group" aria-label="첫입에 느낀 맛">
        {options.lead.map((word) => (
          <Button
            key={word}
            aria-pressed={taste.lead === word}
            onClick={() =>
              change({
                tasting: {
                  ...taste,
                  lead: taste.lead === word ? "" : word,
                  nuance: "",
                  support: "",
                  intensity: "",
                },
              })
            }
          >
            {word}
          </Button>
        ))}
      </div>
      <label>
        다음에 올 사람에게
        <textarea
          placeholder="여기선 이렇게 먹어보세요"
          name="note"
          value={draft.note}
          onChange={(e) => change({ note: e.target.value })}
        />
      </label>
      {photo}
      <Button variant="primary" type="submit">
        <PencilLine size={17} />
        방문 기록 저장
      </Button>
    </form>
  );
}
