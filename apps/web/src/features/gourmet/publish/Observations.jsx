import React from "react";
import {
  ChefHat,
  ChevronDown,
  NotebookPen,
  Scale,
  SlidersHorizontal,
} from "lucide-react";
import { options } from "../../../../shared/sensory";
import Button from "../../../ui/Button";
import { dishPrompts } from "../../meals/dishPrompts";
import Choices from "../../meals/tasting/Choices";
import { anchorFields, criteria } from "../model";

const strength = ["아주 약함", "약함", "중간", "강함", "아주 강함"];
const tastes = ["매운맛", "고소함", ...options.lead];

function Strength({ form, change }) {
  const names = [...new Set([...tastes, ...form.stats.map(([name]) => name)])];
  return (
    <>
      <p>한입에 느껴지는 강도를 골라 주세요. 다시 누르면 지워져요.</p>
      {names.map((name) => {
        const current = form.stats.find((row) => row[0] === name)?.[1];
        return (
          <div className="ge-scale" key={name}>
            <b>{name}</b>
            <div role="group" aria-label={name} className="ge-options">
              {strength.map((word, i) => {
                const value = i + 1;
                const selected = current === value;
                return (
                  <Button
                    key={word}
                    aria-label={name + " " + value + "단계 " + word}
                    aria-pressed={selected}
                    onClick={() => {
                      const stats = form.stats.filter((row) => row[0] !== name);
                      if (!selected) stats.push([name, value, word]);
                      change({ stats });
                    }}
                  >
                    {value}
                  </Button>
                );
              })}
            </div>
            <span>{strength[current - 1] || "—"}</span>
          </div>
        );
      })}
      <Choices
        label="가장 기억에 남는 식감"
        name="texture"
        items={options.textures}
        value={form}
        update={({ texture }) => change({ texture: texture || "" })}
      />
    </>
  );
}

function Compare({ form, change }) {
  const { anchor, axis, answer } = anchorFields(form.axis);
  return (
    <>
      <div role="group" aria-label="비교 기준" className="ge-options">
        {["맵기", "짠맛"].map((label, i) => (
          <Button
            key={label}
            aria-pressed={form.axis === i}
            onClick={() => {
              if (i !== form.axis) change({ axis: i, mode: null });
            }}
          >
            {label}
          </Button>
        ))}
      </div>
      <div className="ge-question">
        {anchor}보다 {axis === "맵기" ? "맵기가" : "짠맛이"} 어땠어요?
      </div>
      <div role="group" aria-label={anchor + " 비교"} className="ge-options">
        {answer.map((text, i) => (
          <Button
            key={text}
            aria-pressed={form.mode === i}
            onClick={() => change({ mode: form.mode === i ? null : i })}
          >
            {text}
          </Button>
        ))}
      </div>
    </>
  );
}

function Notes({ form, change, repeat }) {
  const { questions } = dishPrompts(form.name);
  const prompts = [
    questions?.재료 || "재료에서 어떤 향이 났나요?",
    questions?.조리 || "익힘과 식감은 어땠나요?",
    questions?.조화 || "어떤 맛이 다른 맛을 살렸나요?",
    "다른 집과 달랐던 한 가지는요?",
    form.visits > 1
      ? "지난번과 같은 점이나 달라진 점은요?"
      : "첫 방문이라면 비워 두세요.",
  ];
  return criteria.slice(0, repeat ? 4 : 5).map((name, i) => (
    <label key={name}>
      {name}
      <textarea
        aria-label={name}
        placeholder={prompts[i]}
        maxLength={240}
        value={form.notes[i]}
        onChange={(event) => {
          const notes = [...form.notes];
          notes[i] = event.target.value;
          change({ notes });
        }}
      />
    </label>
  ));
}

function Setting({ form, change, repeat }) {
  return (
    <>
      {!repeat && (
        <label>
          주문 옵션
          <input
            placeholder="예) 곁들임 · 소스 따로"
            value={form.type}
            maxLength={40}
            onChange={(e) => change({ type: e.target.value })}
          />
        </label>
      )}
      <label>
        식당 분위기
        <input
          placeholder="예) 차분한 편 · 혼밥"
          value={form.vibe}
          maxLength={40}
          onChange={(e) => change({ vibe: e.target.value })}
        />
      </label>
    </>
  );
}

const sections = /** @type {const} */ ([
  ["주문과 분위기", ChefHat, Setting],
  ["맛과 식감", SlidersHorizontal, Strength],
  ["익숙한 맛과 비교", Scale, Compare],
  ["다섯 가지 평가 기준", NotebookPen, Notes],
]);

export default function Observations({ form, change, repeat }) {
  const count = form.notes.filter((text) => text.trim()).length;
  const summaries = [
    [form.type, form.vibe].filter(Boolean).join(" · "),
    [...form.stats.map(([name]) => name), form.texture]
      .filter(Boolean)
      .join(" · "),
    form.mode == null ? "" : anchorFields(form.axis).answer[form.mode],
    count ? count + " / 5" : "",
  ];
  return (
    <div className="ge-observations">
      {sections.map(([title, Icon, Fields], i) => (
        <details key={title}>
          <summary aria-label={title}>
            <Icon size={17} />
            {title}
            <small>{summaries[i] || "선택"}</small>
            <ChevronDown size={16} />
          </summary>
          <div className="ge-detail">
            <Fields form={form} change={change} repeat={repeat} />
          </div>
        </details>
      ))}
    </div>
  );
}
