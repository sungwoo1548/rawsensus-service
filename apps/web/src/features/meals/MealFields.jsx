import React from "react";
import Button from "../../ui/Button";
import MealPhoto from "./MealPhoto";
import MapImport from "./MapImport";

function nextField(e) {
  if (e.key !== "Enter" || e.nativeEvent.isComposing) return;
  e.preventDefault();
  const { name, form } = e.currentTarget;
  form.elements[name === "place" ? "dish" : "signature"].focus();
}

export default function MealFields({
  form,
  change,
  meals,
  loading,
  photo,
  failed,
  process,
  map,
}) {
  const recent = [...new Set(meals.map((m) => m.place))].slice(0, 6);
  const place = (
    <label>
      식당
      <input
        required
        maxLength={80}
        enterKeyHint="next"
        onKeyDown={nextField}
        name="place"
        value={form.place}
        {...map.input}
        placeholder={form.mapInfo ? "식당 이름" : "식당 이름 / 지도 링크"}
        aria-label="식당 이름"
        list="recent-restaurants"
        autoComplete="off"
      />
    </label>
  );
  return (
    <>
      <MapImport {...{ map, form, change }}>{place}</MapImport>
      <div className={form.mapInfo ? "meal-identity linked" : "meal-identity"}>
        <div className="write-fields">
          {!form.mapInfo && place}
          <label>
            메뉴
            <input
              required
              maxLength={80}
              enterKeyHint="next"
              onKeyDown={nextField}
              name="dish"
              value={form.dish}
              onChange={(e) => change({ dish: e.target.value })}
              placeholder="먹은 메뉴"
              aria-label="먹은 메뉴"
              autoComplete="off"
            />
          </label>
          <datalist id="recent-restaurants">
            {recent.map((p) => (
              <option key={p} value={p} />
            ))}
          </datalist>
        </div>
        {loading ? (
          <p>사진 불러오는 중</p>
        ) : (
          <MealPhoto
            value={form.photo ?? photo}
            onChange={(value) => change({ photo: value })}
            onBusy={process}
          />
        )}
      </div>
      {failed && form.photo === undefined && (
        <p>
          기존 사진을 불러올 수 없어요. 새 사진을 추가하거나{" "}
          <Button onClick={() => change({ photo: "" })}>기존 사진 빼기</Button>
          를 선택하세요.
        </p>
      )}
    </>
  );
}
