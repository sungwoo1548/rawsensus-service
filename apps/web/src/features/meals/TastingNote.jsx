import finishText from "./finishText";
import React, { useState } from "react";
import { ChevronDown, History } from "lucide-react";
import Button from "../../ui/Button";
import ScoreSummary from "./ScoreSummary";
import TastingSummary from "./tasting/TastingSummary";
import SensoryPanel from "./tasting/SensoryPanel";
import { limits } from "../../../shared/sensory";
import "./tasting-note.css";

function LastVisit({ meal }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="last-visit">
      <Button aria-expanded={open} onClick={() => setOpen(!open)}>
        <History size={16} />
        지난 방문과 비교하기
        <small>{new Date(meal.time).toLocaleDateString("ko-KR")}</small>
        <ChevronDown size={15} />
      </Button>
      {open && (
        <div>
          <b>{meal.dish}</b>
          <TastingSummary value={meal.tasting} />
          {meal.note && <p>{meal.note}</p>}
          {meal.scores.some(Boolean) && <ScoreSummary scores={meal.scores} />}
        </div>
      )}
    </div>
  );
}

export default function TastingNote({ form, change, meals, preset }) {
  const value = form.tasting;
  const update = (patch) => change({ tasting: { ...value, ...patch } });
  const place = form.place.trim();
  const last =
    place &&
    meals.find(
      (meal) =>
        meal.place === place && (!preset?.time || meal.time < preset.time),
    );
  return (
    <>
      {last && <LastVisit key={last.id} meal={last} />}
      <section className="tasting-note" aria-label="시식평 작성">
        <div className="signature-title">
          <label htmlFor="meal-signature">이 집을 기억할 한마디</label>
          <span>
            {value.signature?.length || 0} / {limits.signature}
          </span>
        </div>
        <div className="signature-line">
          <span aria-hidden="true">“</span>
          <input
            id="meal-signature"
            name="signature"
            enterKeyHint="done"
            autoComplete="off"
            maxLength={limits.signature}
            value={value.signature || ""}
            onChange={(e) => update({ signature: e.target.value })}
            onKeyDown={finishText}
            placeholder="예) 불향 끝에 배 한 조각"
          />
        </div>
        <SensoryPanel {...{ value, update }} />
        <label htmlFor="meal-note">추가 메모</label>
        <textarea
          id="meal-note"
          rows={2}
          maxLength={1500}
          value={form.note}
          onChange={(e) => change({ note: e.target.value })}
          name="note"
          placeholder="예) 식으면서 배의 단맛이 더 선명해졌다."
        />
      </section>
    </>
  );
}
