import React from "react";
import { ArrowRight, X, Check } from "lucide-react";
import { options } from "../../../shared/sensory";
import Button from "../../ui/Button";
import "./develop.css";

export default function Develop({ draft, change, save, photo, go }) {
  const { place, dish, note, tasting } = draft;
  function taste(value) {
    const lead = tasting?.lead === value ? undefined : value;
    change({
      tasting: {
        ...tasting,
        lead,
        nuance: undefined,
        support: undefined,
        intensity: undefined,
      },
    });
  }
  return (
    <form
      className="film-develop"
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
    >
      <div className="film-heading">
        <h1>{draft.id ? "사진 수첩 수정" : "한 장 남기기"}</h1>
        <Button aria-label="작성 닫기" onClick={() => go("home")}>
          <X size={21} />
        </Button>
      </div>
      <div className="film-paper">
        {photo}
        <textarea
          aria-label="사진 한마디"
          placeholder="이 사진에 담긴 나만의 먹는 법"
          maxLength={500}
          value={note}
          onChange={(e) => change({ note: e.target.value })}
        />
      </div>
      <div className="film-fields">
        <label>
          어디서
          <input
            placeholder="식당 이름"
            aria-label="식당 이름"
            value={place}
            required
            maxLength={80}
            onChange={(e) =>
              change({ place: e.target.value, mapInfo: undefined })
            }
          />
        </label>
        <label>
          무엇을
          <input
            placeholder="메뉴 이름"
            aria-label="메뉴 이름"
            value={dish}
            required
            maxLength={80}
            onChange={(e) => change({ dish: e.target.value })}
          />
        </label>
        <div className="film-taste-pick" role="group" aria-label="첫입의 맛">
          {options.lead.map((value) => (
            <Button
              key={value}
              onClick={() => taste(value)}
              aria-pressed={value === tasting?.lead}
            >
              {value === tasting?.lead && <Check size={13} />}
              {value}
            </Button>
          ))}
        </div>
      </div>
      <Button
        type="submit"
        className="film-save"
        disabled={!place.trim() || !dish.trim()}
      >
        내 앨범에 저장 <ArrowRight size={18} />
      </Button>
    </form>
  );
}
