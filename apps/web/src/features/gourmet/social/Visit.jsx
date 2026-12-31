import React, { useState } from "react";
import { LockKeyhole, NotebookPen } from "lucide-react";
import { PreviousPrice } from "../history/MealValue";
import Button from "../../../ui/Button";
import { Scale, Thumbnail } from "./Parts";
import { useDraft } from "../useDraft";
import { againOptions, quickHistory, shortDate } from "../history/visits";
import Ratings from "../history/Ratings";
import Timeline from "../history/Timeline";
import Feedback from "./Feedback";
import "./visit.css";

function VisitForm({ item, saved, save, cancel, drafts, repeat }) {
  const [form, change] = useDraft(
    drafts,
    (repeat ? "rate:" : "visit:") + item.id,
    () => (!repeat && saved) || { sense: -1, again: -1, note: "" },
  );
  const { sense, again, note, paidPrice, fairPrice, consistency } = form;
  const axis = item.axis === "맵기" ? "맵기가" : "짠맛이";
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (sense >= 0 && again >= 0)
          save({
            sense,
            again,
            note: note.trim(),
            paidPrice,
            fairPrice,
            consistency,
          });
      }}
    >
      <h3>
        {repeat
          ? (saved.past?.length || 0) + 2 + "번째 방문"
          : "내가 느낀 한입"}
      </h3>
      {repeat && (
        <div className="gs-comparison">
          <strong>지난 방문 · {shortDate(saved)}</strong>
          <p>
            {item.anchor} 기준 · {item.answer[saved.sense]} · 다시 주문{" "}
            {againOptions[saved.again]}
          </p>
          <PreviousPrice visit={saved} />
          {saved.note && <p>{saved.note}</p>}
        </div>
      )}
      <Scale
        label={item.anchor + "보다 " + axis + " 어땠어요?"}
        options={item.answer}
        index={sense}
        change={(sense) => change({ sense })}
      />
      <Scale
        label="이 메뉴를 또 주문할까요?"
        options={againOptions}
        index={again}
        change={(again) => change({ again })}
      />
      <Ratings
        form={form}
        change={change}
        compare={repeat || !!saved?.past?.length}
      />
      <label>
        {repeat ? "지난번과 달랐던 점" : "그렇게 느낀 이유"}{" "}
        <small>선택 · {note.length} / 140</small>
        <textarea
          placeholder="먹는 순서, 조합, 예상과 달랐던 점"
          maxLength={140}
          value={note}
          onChange={(event) => change({ note: event.target.value })}
        />
      </label>
      <p className="gs-muted gs-privacy">
        <LockKeyhole size={14} /> 나만 보기 · 두 가지를 고르면 비교할 수 있어요.
      </p>
      <div className="gs-actions">
        {saved && (
          <Button className="gs-link" onClick={cancel}>
            {repeat ? "재방문 취소" : "수정 취소"}
          </Button>
        )}
        <Button
          type="submit"
          variant="primary"
          disabled={sense < 0 || again < 0}
        >
          {repeat ? "재방문 평가 저장" : "내 평가 저장하고 비교"}
        </Button>
      </div>
    </form>
  );
}

function Entry(props) {
  const { item, records, record, edit, top } = props;
  const saved = records[item.id];
  const key = "visit:" + item.id;
  const nextKey = "rate:" + item.id;
  const [mode, setMode] = useState(() =>
    saved && props.drafts.has(nextKey)
      ? "repeat"
      : props.drafts.has(key)
        ? "edit"
        : "",
  );
  const repeat = !!saved && mode === "repeat";
  function showForm(next) {
    if (!next) props.drafts.delete(repeat ? nextKey : key);
    setMode(next);
    top();
  }
  return (
    <section className="gs-screen gs-visit">
      <div className="gs-summary">
        <Thumbnail item={item} />
        <div>
          <strong>{item.place}</strong>
          <h2>{item.name}</h2>
        </div>
      </div>
      {!saved || mode ? (
        <VisitForm
          repeat={repeat}
          drafts={props.drafts}
          item={item}
          saved={saved}
          cancel={() => showForm("")}
          save={(data) => {
            if (record(item.id, data, repeat) !== false) showForm("");
          }}
        />
      ) : (
        <>
          <Timeline item={item} history={quickHistory(item, saved)} quick />
          <Button className="gs-soft" onClick={() => showForm("repeat")}>
            재방문 평가하기
          </Button>
          <Button className="gs-link" onClick={() => edit(item, "other")}>
            이 매장에서 다른 메뉴 기록
          </Button>
          <Feedback
            {...props}
            item={item}
            saved={saved}
            again={againOptions[saved.again]}
            revise={() => showForm("edit")}
          />
          <Button className="gs-link" onClick={() => edit(item)}>
            <NotebookPen size={16} /> 자세한 시식 노트 쓰기
          </Button>
        </>
      )}
    </section>
  );
}

export default function Visit(props) {
  return <Entry key={props.item.id} {...props} />;
}
