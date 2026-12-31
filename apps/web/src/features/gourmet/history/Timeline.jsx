import React, { useState } from "react";
import { ChevronRight, History, PenLine, Trash2 } from "lucide-react";
import Button from "../../../ui/Button";
import Sheet from "../../../ui/Sheet";
import { criteria } from "../model";
import VisitSummary from "./VisitSummary";
import { valueLabel, won } from "./value";
import { shortDate } from "./visits";
import { descriptors, summary, consistencyLabels } from "./insights";
import "./timeline.css";

function Moment({ visit, edit, remove }) {
  const metrics = descriptors(visit);
  const label = valueLabel(visit);
  return (
    <li>
      <div>
        <b>{visit.visits === 1 ? "첫 방문" : visit.visits + "번째 방문"}</b>
        <time>{shortDate(visit)}</time>
        {edit && (
          <>
            <Button
              aria-label={visit.visits + "번째 방문 수정"}
              onClick={() => edit(visit)}
            >
              <PenLine size={15} />
            </Button>
            <Button
              aria-label={visit.visits + "번째 방문 삭제"}
              onClick={() => remove(visit.id)}
            >
              <Trash2 size={15} />
            </Button>
          </>
        )}
      </div>
      {visit.img && <img src={visit.img} alt={visit.name} loading="lazy" />}
      {(visit.type || visit.vibe) && (
        <strong>{[visit.type, visit.vibe].filter(Boolean).join(" · ")}</strong>
      )}
      {(label || visit.consistency) && (
        <p className="rh-ratings">
          {label && <span>{label}</span>}
          {!!visit.consistency && (
            <span>맛 {consistencyLabels[visit.consistency - 1]}</span>
          )}
        </p>
      )}
      {visit.paidPrice != null && (
        <small>
          낸 가격 {won(visit.paidPrice)}
          {visit.fairPrice != null &&
            " · 다시 사 먹을 가격 " + won(visit.fairPrice)}
        </small>
      )}
      {visit.notes?.[4] && <p>{visit.notes[4]}</p>}
      {visit.tip && <p>{visit.tip}</p>}
      {metrics && <small>{metrics}</small>}
      {visit.notes?.slice(0, 4).some(Boolean) && (
        <details>
          <summary>시식평 더 보기</summary>
          {visit.notes.slice(0, 4).map(
            (note, i) =>
              note && (
                <p key={i}>
                  <b>{criteria[i]}</b>　{note}
                </p>
              ),
          )}
        </details>
      )}
      {edit && (
        <small>
          {visit.private ? "나만 보기" : "공개 미리보기"}
          {visit.sponsored && " · 후원"}
        </small>
      )}
    </li>
  );
}

export default function Timeline({
  item,
  history,
  edit = null,
  remove = null,
  quick = false,
  compact = false,
}) {
  const [open, show] = useState(false);
  if (history.length < 2) return null;

  const label =
    (item.sample && !quick ? item.author + "의 " : "내 ") +
    "방문 기록 " +
    history.length +
    "회";
  return (
    <>
      <Button
        className="rh-preview"
        aria-label={label}
        onClick={() => show(true)}
      >
        {!compact && <History size={21} />}
        <span>
          <small>
            {compact
              ? "이 메뉴 " + history.length + "회 · " + summary(history)
              : "이 메뉴 · " + label}
            {item.sample && !quick && !compact && " · 예시"}
          </small>
          {!compact && <strong>{summary(history)}</strong>}
        </span>
        <ChevronRight size={17} />
      </Button>
      {open && (
        <Sheet title="방문별 변화" close={() => show(false)}>
          <section className="rh-body">
            <small>
              {item.place} · {label}
              {item.sample && !quick && " · 예시"}
            </small>
            <h3>{item.name}</h3>
            {history.some((v) => v.sponsored) && (
              <small>후원 기록은 방문 비교에서 제외해요.</small>
            )}
            <VisitSummary history={history} />
            <ol>
              {history
                .slice()
                .reverse()
                .map((visit, i) => (
                  <Moment
                    key={visit.id || i}
                    visit={visit}
                    edit={edit}
                    remove={
                      remove &&
                      ((id) => {
                        show(false);
                        remove(id);
                      })
                    }
                  />
                ))}
            </ol>
          </section>
        </Sheet>
      )}
    </>
  );
}
