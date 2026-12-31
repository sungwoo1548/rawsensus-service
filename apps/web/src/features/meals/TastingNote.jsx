import { dishPrompts } from "./dishPrompts";
import finishText from "./finishText";
import React, { useState } from "react";
import { ChevronDown, History, RefreshCw } from "lucide-react";
import Button from "../../ui/Button";
import ScoreSummary from "./ScoreSummary";
import TastingSummary from "./tasting/TastingSummary";
import SensoryPanel from "./tasting/SensoryPanel";
import { limits } from "../../../shared/sensory";
import "./tasting-note.css";

function LastVisit({ meal, sameDish }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="last-visit">
      <Button aria-expanded={open} onClick={() => setOpen(!open)}>
        <History size={16} />
        {sameDish ? "같은 메뉴와 비교하기" : "지난 방문과 비교하기"}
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

const normalized = (value) => value.replace(/\s/g, "").toLowerCase();

function PreviousMeals({ form, meals, change, preset }) {
  const place = form.place.trim();
  if (!place) return null;
  const history = meals.filter((meal) => {
    if (preset?.time && meal.time >= preset.time) return false;
    if (form.mapInfo?.url && form.mapInfo.url === meal.mapInfo?.url)
      return true;
    const address = form.mapInfo?.address;
    if (address && meal.mapInfo?.address && address !== meal.mapInfo.address)
      return false;
    return meal.place === place;
  });
  if (!history.length) return null;
  const dish = normalized(form.dish);
  const same = dish && history.find((meal) => normalized(meal.dish) === dish);
  const last = same || history[0];
  const recent = new Map();
  if (!dish) {
    for (const meal of history) {
      const id = normalized(meal.dish);
      if (!recent.has(id)) recent.set(id, meal.dish);
      if (recent.size === 3) break;
    }
  }
  return (
    <>
      {recent.size > 0 && (
        <div
          className="recent-dishes"
          role="group"
          aria-label="이 식당의 최근 메뉴"
        >
          {[...recent].map(([id, name]) => (
            <Button key={id} onClick={() => change({ dish: name })}>
              <span>{name}</span>
            </Button>
          ))}
        </div>
      )}
      <LastVisit key={last.id} meal={last} sameDish={!!same} />
    </>
  );
}

function DiningTip({ form, change, cues }) {
  const [prompt, choose] = useState(0);
  const questions = [
    cues.memo,
    cues.discovery,
    "다음에 또 간다면 뭘 같이 시킬 거예요? 둘이 왜 잘 어울리나요?",
  ];
  return (
    <div className="dining-tip">
      <div>
        <label htmlFor="meal-note">친구에게 알려줄 팁</label>
        {!form.note && (
          <Button onClick={() => choose((prompt + 1) % questions.length)}>
            <RefreshCw size={13} />
            다른 질문
          </Button>
        )}
      </div>
      <textarea
        id="meal-note"
        aria-label="친구에게 알려줄 팁 · 추가 메모"
        aria-describedby={form.publish ? "meal-note-area" : undefined}
        rows={2}
        maxLength={1500}
        value={form.note}
        onChange={(e) => change({ note: e.target.value })}
        name="note"
        placeholder={questions[prompt]}
      />
      {form.publish && (
        <small id="meal-note-area">
          #강남역처럼 동네를 적으면 피드에서 검색돼요.
        </small>
      )}
    </div>
  );
}

export default function TastingNote({ form, change, meals, preset }) {
  const value = form.tasting;
  const cues = dishPrompts(form.dish);
  const update = (patch) => {
    if (!Object.hasOwn(patch, "lead")) {
      change({ tasting: { ...value, ...patch } });
      return;
    }
    // Cache only within this draft. Only the current tasting is previewed and saved.
    const { lead, nuance, intensity, support, ...rest } = value;
    const byTaste = { ...form.byTaste };
    if (lead) byTaste[lead] = { nuance, intensity, support };
    change({
      byTaste,
      tasting: { ...rest, lead: patch.lead, ...byTaste[patch.lead] },
    });
  };
  return (
    <>
      {meals.length > 0 && (
        <PreviousMeals {...{ form, meals, change, preset }} />
      )}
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
            placeholder={cues.signature}
          />
        </div>
        <DiningTip {...{ form, change, cues }} />
        <SensoryPanel {...{ value, update, cues }} />
      </section>
    </>
  );
}
