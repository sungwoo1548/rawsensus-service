import React, { lazy, Suspense, useState } from "react";
import { ChevronDown, Link2, MapPin, Minus, Plus } from "lucide-react";
import Button from "../../../ui/Button";
import MealPhoto from "../../meals/MealPhoto";
import KnownPlaces from "./KnownPlaces";
import "../../guide/map.css";
import "../../guide/map-card.css";
import "./identity.css";
const PinEditor = lazy(() => import("../../guide/PinEditor"));

function nextField(event) {
  if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
  event.preventDefault();
  const { name, form } = event.currentTarget;
  if (name === "place") form.elements.dish.focus();
  else form.querySelector(".ge-tip textarea").focus();
}

export default function Identity({
  form,
  items,
  change,
  map,
  point,
  pin,
  setPin,
  process,
}) {
  const [showAddress, expand] = useState(false);
  const samplePhoto =
    form.img && items.some((item) => item.sample && item.img === form.img);
  const recent = items.filter((item) => !item.sample);
  const places = [...new Set(items.map((item) => item.place))].slice(0, 9);
  const dishes = [
    ...new Set(
      items
        .filter((item) => item.place === form.place.trim())
        .map((item) => item.name),
    ),
  ].slice(0, 3);
  return (
    <>
      <div className="ge-row ge-heading">
        <h2>오늘의 한 끼</h2>
        <Button onClick={map.pending ? map.cancel : map.paste} disabled={pin}>
          <Link2 size={16} />
          {map.pending ? "조회 취소" : "지도 링크 붙여넣기"}
        </Button>
      </div>
      <div className="ge-identity">
        <div>
          <label>
            식당
            <input
              name="place"
              aria-label="식당 이름"
              required
              maxLength={80}
              list="ge-places"
              placeholder="이름 또는 지도 링크"
              value={form.place}
              enterKeyHint="next"
              onKeyDown={nextField}
              autoComplete="off"
              {...map.input}
              disabled={pin}
            />
          </label>
          <label>
            메뉴
            <input
              name="dish"
              aria-label="먹은 메뉴"
              required
              maxLength={80}
              list="ge-dishes"
              placeholder="무엇을 드셨나요?"
              value={form.name}
              enterKeyHint="next"
              onKeyDown={nextField}
              autoComplete="off"
              onChange={(e) => change({ name: e.target.value })}
            />
          </label>
          <datalist id="ge-places">
            {places.map((place) => (
              <option key={place} value={place} />
            ))}
          </datalist>
          <datalist id="ge-dishes">
            {dishes.map((dish) => (
              <option key={dish} value={dish} />
            ))}
          </datalist>
        </div>
        <div>
          <MealPhoto
            value={form.img}
            onBusy={process}
            onChange={(img) => change({ img })}
          />
          {samplePhoto && <small className="ge-sample">AI 예시 사진</small>}
        </div>
      </div>
      {map.message && <p role="status">{map.message}</p>}
      {!point && !pin && !map.pending && !form.mapInfo && (
        <KnownPlaces items={items} form={form} change={change} />
      )}
      <div className="ge-row ge-meta">
        <Button
          aria-expanded={showAddress}
          onClick={() => {
            expand(!showAddress);
            setPin(false);
          }}
          disabled={map.pending}
        >
          <MapPin size={15} />
          <span>{form.address || (point ? "위치 확인" : "위치 추가")}</span>
          <ChevronDown size={15} />
        </Button>
        <div role="group" aria-label="방문 횟수">
          <Button
            aria-label="방문 횟수 줄이기"
            onClick={() => change({ visits: form.visits - 1 })}
            disabled={form.visits <= 1}
          >
            <Minus size={15} />
          </Button>
          {form.visits}회 방문
          <Button
            aria-label="방문 횟수 늘리기"
            onClick={() => change({ visits: form.visits + 1 })}
          >
            <Plus size={15} />
          </Button>
        </div>
      </div>
      {showAddress && (
        <div
          className="ge-pin"
          onKeyDown={(e) => {
            if (e.key === "Enter" && e.target instanceof HTMLInputElement)
              e.preventDefault();
          }}
        >
          <div className="ge-row ge-address">
            <label>
              주소
              <input
                value={form.address}
                maxLength={160}
                placeholder="식당 주소 (선택)"
                onChange={(e) => change({ address: e.target.value })}
              />
            </label>
            <Button aria-expanded={pin} onClick={() => setPin(!pin)}>
              {pin ? "지도 닫기" : point ? "핀 수정" : "핀 지정"}
            </Button>
          </div>
          {pin && (
            <Suspense fallback={<p>지도를 불러오고 있어요.</p>}>
              <PinEditor
                place={{
                  name: form.place || "식당 위치",
                  point,
                  manual: !!point,
                }}
                nearby={(recent.length ? recent : items).filter(
                  (item) => item.point,
                )}
                assign={(_, value) => {
                  change({ point: value, mapInfo: null });
                  return true;
                }}
                close={() => setPin(false)}
              />
            </Suspense>
          )}
        </div>
      )}
    </>
  );
}
