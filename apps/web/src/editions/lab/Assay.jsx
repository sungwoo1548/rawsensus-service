import React, { useState } from "react";
import Button from "../../ui/Button";
import { options } from "../../../shared/sensory";
import { ArrowRight, Check, ArrowLeft } from "lucide-react";
import "./assay.css";

const stages = ["첫입", "식감과 여운", "식사 정보"];
function Pick({ field, title, tasting, update }) {
  const multi = field === "textures";
  const current = tasting[field];
  function select(word) {
    if (multi) {
      const list = current || [];
      update({
        textures: list.includes(word)
          ? list.filter((x) => x !== word)
          : [...list, word].slice(-2),
      });
    } else if (field === "lead")
      update({ lead: word, nuance: null, support: null, intensity: null });
    else update({ [field]: current === word ? null : word });
  }
  return (
    <section className={"assay-choices assay-" + field}>
      <h3>{title}</h3>
      <div>
        {options[field].map((word, i) => (
          <Button
            key={word}
            aria-pressed={multi ? !!current?.includes(word) : current === word}
            onClick={() => select(word)}
          >
            {field === "lead" && <span>0{i + 1}</span>}
            {word}
          </Button>
        ))}
      </div>
    </section>
  );
}
export default function Assay({ draft, change, save, photo }) {
  const [step, move] = useState(0);
  const { tasting } = draft;
  const update = (patch) => change({ tasting: { ...tasting, ...patch } });
  const pick = (field, title) => (
    <Pick {...{ field, title, tasting, update }} />
  );
  function next(n) {
    move(n);
    window.scrollTo(0, 0);
  }
  return (
    <form
      className="assay"
      onSubmit={(e) => {
        e.preventDefault();
        if (step < 2) next(step + 1);
        else save();
      }}
    >
      <div className="lab-kicker">시식 기록　/　0{step + 1} — 03</div>
      <h1>{stages[step]}</h1>
      <div className="assay-progress">
        {stages.map((name, i) => (
          <Button
            key={name}
            aria-label={name + " 단계"}
            aria-pressed={i === step}
            onClick={() => next(i)}
          >
            {name}
          </Button>
        ))}
      </div>
      {step === 0 && (
        <>
          {pick("lead", "가장 먼저 느낀 맛은?")}
          {tasting.lead && pick("intensity", tasting.lead + "의 강도")}
          <label>
            떠오른 재료
            <input
              placeholder="구운 양파, 표고"
              value={tasting.ingredient || ""}
              maxLength={24}
              onChange={(e) => update({ ingredient: e.target.value })}
            />
          </label>
        </>
      )}
      {step === 1 && (
        <>
          {pick("textures", "씹을 때의 변화 · 최대 두 가지")}
          {pick("finish", "입안에 남는 맛")}
          {pick("duration", "얼마나 오래 남나요?")}
        </>
      )}
      {step === 2 && (
        <>
          <p>
            {[tasting.lead, ...(tasting.textures || []), tasting.finish]
              .filter(Boolean)
              .join(" · ")}
          </p>
          <label>
            식당 이름
            <input
              required
              value={draft.place}
              placeholder="식당 이름"
              onChange={(e) => change({ place: e.target.value })}
            />
          </label>
          <label>
            메뉴 이름
            <input
              required
              value={draft.dish}
              placeholder="먹은 메뉴"
              onChange={(e) => change({ dish: e.target.value })}
            />
          </label>
          <label>
            시식 메모
            <textarea
              rows={3}
              value={draft.note}
              placeholder="어떻게 먹을 때 맛이 달라졌나요?"
              onChange={(e) => change({ note: e.target.value })}
            />
          </label>
          {photo}
        </>
      )}
      <div className="assay-submit">
        {step > 0 && (
          <Button aria-label="이전 단계" onClick={() => next(step - 1)}>
            <ArrowLeft size={18} />
          </Button>
        )}
        <Button variant="primary" type="submit">
          {step < 2 ? (
            <>
              {stages[step + 1]} <ArrowRight size={17} />
            </>
          ) : (
            <>
              평가 저장 <Check size={17} />
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
