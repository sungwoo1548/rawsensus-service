import React, { useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import Sheet from "../../ui/Sheet";
import { ProductPack } from "../../ui/ProductPack";
import Button from "../../ui/Button";
import {
  exercises,
  practiceGroups,
  practiceRecords,
  practiceStats,
} from "./practiceCatalog";
import Exercise from "./Exercise";
import ProductPicker from "./ProductPicker";
import "./styles/entry.css";
import "./styles/practice.css";
import "./styles/sensory.css";
import "./styles/writing.css";
import "./styles/result.css";
import "./styles/compact.css";
import "./styles/picker.css";

export function PracticeLink({ data, open }) {
  const { completed, drafts } = practiceStats(data);
  return (
    <Button
      type="button"
      className="practice-link"
      aria-label="평가 연습하기"
      onClick={open}
    >
      <span className="practice-stack" aria-hidden="true">
        {practiceGroups.map((group) => (
          <ProductPack
            key={group.id}
            id={exercises.find((x) => x.group === group).id}
          />
        ))}
      </span>
      <span>
        <small>
          {completed || drafts
            ? [completed + "종 완료", drafts ? "작성 중 " + drafts + "개" : ""]
                .filter(Boolean)
                .join(" · ")
            : "라면 · 과자 · 음료"}
        </small>
        <b>평가 연습하기</b>
      </span>
      <ChevronRight size={18} />
    </Button>
  );
}

export function isPracticeRoute(hash) {
  return hash === "#practice" || hash.startsWith("#practice/");
}

export default function Practice({ data, save, close }) {
  const initial = exercises.find((x) => "#practice/" + x.id === location.hash);
  const [exercise, setExercise] = useState(initial);
  const records = practiceRecords(data);
  const [group, setGroup] = useState(
    () =>
      initial?.group ||
      exercises.find((x) => records[x.id]?.draft)?.group ||
      practiceGroups[0],
  );
  const select = (next) => {
    if (isPracticeRoute(location.hash))
      history.replaceState(
        null,
        "",
        next ? "#practice/" + next.id : "#practice",
      );
    setExercise(next);
  };
  return (
    <Sheet
      title="평가 연습하기"
      close={close}
      action={
        exercise && (
          <Button
            type="button"
            className="switch-product"
            onClick={() => select(null)}
          >
            제품 바꾸기
            <ChevronDown size={14} />
          </Button>
        )
      }
    >
      {exercise ? (
        <Exercise key={exercise.id} {...{ records, exercise, save, close }} />
      ) : (
        <div className="practice">
          <ProductPicker
            data={data}
            group={group}
            onGroup={setGroup}
            select={select}
          />
        </div>
      )}
    </Sheet>
  );
}
