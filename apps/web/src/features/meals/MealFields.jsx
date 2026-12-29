import React from "react";
import Button from "../../ui/Button";
import { MapPin, Utensils, Heart } from "lucide-react";
import MealPhoto from "./MealPhoto";
export default function MealFields({
  form,
  change,
  recent,
  loading,
  photo,
  failed,
  process,
}) {
  return (
    <>
      {" "}
      <div className="write-fields">
        {["place", "dish"].map((field, i) => (
          <label key={field}>
            {i ? <Utensils size={19} /> : <MapPin size={19} />}
            <input
              required
              maxLength={80}
              enterKeyHint="next"
              onKeyDown={(e) => {
                if (e.key !== "Enter" || e.nativeEvent.isComposing) return;
                e.preventDefault();
                e.currentTarget.form.elements[i ? "note" : "dish"].focus();
              }}
              name={field}
              value={form[field]}
              onChange={(e) => change({ [field]: e.target.value })}
              placeholder={i ? "먹은 메뉴" : "식당 이름"}
              aria-label={i ? "먹은 메뉴" : "식당 이름"}
              list={i ? undefined : "recent-restaurants"}
              autoComplete="off"
            />
          </label>
        ))}
        <datalist id="recent-restaurants">
          {recent.map((p) => (
            <option key={p} value={p} />
          ))}
        </datalist>
      </div>
      <textarea
        aria-label="한 줄 기록"
        rows={2}
        maxLength={1500}
        value={form.note}
        onChange={(e) => change({ note: e.target.value })}
        name="note"
        placeholder="어떤 맛이 기억에 남았나요? (선택)"
      />
      {loading ? (
        <p>사진 불러오는 중</p>
      ) : (
        <MealPhoto
          value={form.photo ?? photo}
          onChange={(value) => change({ photo: value })}
          onBusy={process}
        />
      )}
      {failed && form.photo === undefined && (
        <p>
          기존 사진을 불러올 수 없어요. 새 사진을 추가하거나{" "}
          <Button onClick={() => change({ photo: "" })}>기존 사진 빼기</Button>
          를 선택하세요.
        </p>
      )}
      <label className="repeat">
        <Heart size={19} fill={form.likes ? "currentColor" : "none"} /> 또 먹고
        싶어요
        <input
          role="switch"
          type="checkbox"
          checked={form.likes}
          onChange={(e) => change({ likes: e.target.checked })}
        />
      </label>
    </>
  );
}
