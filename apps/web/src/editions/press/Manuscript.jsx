import React from "react";
import Button from "../../ui/Button";
import { Feather, ArrowRight } from "lucide-react";
import "./manuscript.css";

export default function Manuscript({ draft, change, save, photo, meals }) {
  const { place, dish, note, tasting } = draft;
  const update = (value) => change({ tasting: { ...tasting, ...value } });
  return (
    <form
      className="manuscript"
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
    >
      <div className="imprint">
        <span>나의 단골집</span>
        <span>
          원고 {String(meals.length + (draft.id ? 0 : 1)).padStart(2, "0")}
        </span>
      </div>
      <textarea
        rows={2}
        className="press-headline"
        aria-label="기사 제목"
        value={tasting.signature || ""}
        onChange={(e) => update({ signature: e.target.value })}
        placeholder="이 집을 한 문장으로 소개한다면?"
        maxLength={40}
      />
      <div className="press-address">
        <label>
          식당 이름
          <input
            required
            value={place}
            onChange={(e) => change({ place: e.target.value })}
            placeholder="어디에서"
            maxLength={60}
          />
        </label>
        <label>
          메뉴 이름
          <input
            required
            value={dish}
            onChange={(e) => change({ dish: e.target.value })}
            placeholder="무엇을"
            maxLength={60}
          />
        </label>
      </div>
      {photo}
      <label>
        <Feather size={16} /> 단골만 아는 먹는 법
        <textarea
          rows={5}
          value={note}
          onChange={(e) => change({ note: e.target.value })}
          placeholder="처음 온 친구에겐 이 한 점부터 권해요."
          maxLength={600}
        />
      </label>
      <div className="press-submit">
        <span>{note.length} / 600자</span>
        <Button type="submit" variant="primary">
          내 서재에 저장 <ArrowRight size={17} />
        </Button>
      </div>
    </form>
  );
}
