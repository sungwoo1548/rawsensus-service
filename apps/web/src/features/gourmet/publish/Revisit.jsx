import React from "react";
import { History, RotateCcw } from "lucide-react";
import { PreviousPrice } from "../history/MealValue";
import Button from "../../../ui/Button";
import MealPhoto from "../../meals/MealPhoto";
import { day, shortDate } from "../history/visits";
import { descriptors } from "../history/insights";
import "./revisit.css";

export function PickVisit({ items, form, edit, disabled }) {
  const matches = items.filter(
    (m) =>
      !m.sample &&
      m.place.includes(form.place.trim()) &&
      m.name.includes(form.name.trim()),
  );
  if (!matches.length) return null;
  return (
    <div className="rh-pick">
      <b>
        <History size={15} />
        다시 방문하셨나요?
      </b>
      <div>
        {matches.map((m) => (
          <Button key={m.id} disabled={disabled} onClick={() => edit(m, true)}>
            <small>
              {shortDate(m)} · {m.place}
            </small>
            <strong>{m.name}</strong>
            {m.address && <small>{m.address}</small>}
          </Button>
        ))}
      </div>
    </div>
  );
}

export function VisitDate({ form, change, min, max }) {
  return (
    <label className="rh-date">
      방문일
      <input
        type="date"
        value={form.date}
        min={min}
        max={max || day()}
        onChange={(e) => change({ date: e.target.value })}
      />
    </label>
  );
}

export function Returning({ form, change, source, process, repeat, other }) {
  const copied =
    form.mode === (source.unanswered ? null : source.mode) &&
    form.axis === (source.axis === "짠맛" ? 1 : 0) &&
    form.texture === source.texture &&
    JSON.stringify(form.stats) === JSON.stringify(source.stats);
  return (
    <>
      <div className="ge-identity rh-title">
        <div>
          <small>
            {form.place} ·{" "}
            {other ? "새 메뉴" : "이 메뉴 " + form.visits + "회째"}
          </small>
          {!other && <h2>{form.name}</h2>}
          <small>{form.address}</small>
        </div>
        <MealPhoto
          value={form.img}
          onChange={(img) => change({ img })}
          onBusy={process}
        />
      </div>
      {repeat && (
        <div className="rh-before">
          <b>지난 방문 · {shortDate(source)}</b>
          {source.type && <p>{source.type}</p>}
          <p>{source.tip || source.notes?.[4]}</p>
          <p>{descriptors(source)}</p>
          <PreviousPrice visit={source} />
          {!!(source.stats.length || source.texture || !source.unanswered) && (
            <Button
              disabled={copied}
              onClick={() =>
                change({
                  stats: source.stats,
                  texture: source.texture,
                  axis: source.axis === "짠맛" ? 1 : 0,
                  mode: source.unanswered ? null : source.mode,
                })
              }
            >
              <RotateCcw size={14} />
              {copied
                ? "지난 맛과 식감을 불러왔어요"
                : "지난 맛과 식감 불러오기"}
            </Button>
          )}
        </div>
      )}
    </>
  );
}

export function ComparisonNote({ form, change }) {
  return (
    <>
      <label>
        이번 주문
        <input
          placeholder="예) 1단계, 숙주는 따로"
          maxLength={40}
          value={form.type}
          onChange={(e) => change({ type: e.target.value })}
        />
      </label>
      <label>
        지난번과 비교하면 어땠나요?
        <textarea
          maxLength={240}
          placeholder="예) 숙주를 반만 넣으니 국물의 고소함이 끝까지 남았어요."
          value={form.notes[4]}
          onChange={(e) =>
            change({ notes: [...form.notes.slice(0, 4), e.target.value] })
          }
        />
      </label>
    </>
  );
}
