import React, { useLayoutEffect, useRef, useState } from "react";
import { ArrowRight, Check, ChevronDown } from "lucide-react";
import Button from "../../../ui/Button";
import { nuances, options } from "../../../../shared/sensory";
import { tastingRows } from "./TastingSummary";
import Aromas from "./Aromas";
import Choices from "./Choices";
import "./sensory-panel.css";

function FirstBite(props) {
  const { value } = props;
  const { lead } = value;
  return (
    <>
      <Choices name="lead" label="첫입의 맛" layout="taste-wheel" {...props} />
      {lead && (
        <>
          <Choices
            name="nuance"
            label={"어떤 " + lead + "에 가까웠나요?"}
            items={nuances[lead]}
            {...props}
          />
          <Choices
            name="intensity"
            label="얼마나 강하게 느껴졌나요?"
            layout="scale"
            {...props}
          />
          <Choices
            name="support"
            label="뒤에서 받쳐준 맛은?"
            items={options.support.filter((v) => v !== lead)}
            {...props}
          />
        </>
      )}
    </>
  );
}

function Texture(props) {
  return (
    <>
      <Choices
        name="textures"
        label={props.cues.texture || "씹으면서 느낀 순서대로 두 가지까지"}
        {...props}
      />
      <Choices
        name="body"
        label="입안을 채우는 무게는?"
        layout="scale"
        {...props}
      />
      <Choices
        name="sensation"
        label={
          props.cues.spicy
            ? "매운 기운이 입안에 어떻게 퍼졌나요?"
            : "혀와 입천장에 느껴진 자극은?"
        }
        {...props}
      />
    </>
  );
}

function Finish(props) {
  return (
    <>
      <Choices
        name="finish"
        label={props.cues.finish || "삼키고 나서 가장 오래 남은 건?"}
        {...props}
      />
      <Choices
        name="duration"
        label="얼마나 오래 이어졌나요?"
        layout="scale"
        {...props}
      />
    </>
  );
}

const sections = [
  { title: "첫입의 맛", hint: "맛의 강도와 균형", Section: FirstBite },
  { title: "향과 재료", hint: "코로 느낀 향", Section: Aromas },
  { title: "질감과 무게", hint: "씹을 때의 변화", Section: Texture },
  { title: "끝맛과 길이", hint: "삼킨 뒤의 풍미", Section: Finish },
];

export default function SensoryPanel({ value, update, cues }) {
  const [active, open] = useState(0);
  const panel = useRef(null);
  const reveal = useRef(false);
  const moveFocus = useRef(false);
  const show = (index, next = false) => {
    moveFocus.current = next;
    reveal.current = true;
    open(index);
  };
  const rows = tastingRows(value);
  useLayoutEffect(() => {
    if (!reveal.current) return;
    reveal.current = false;
    const el = panel.current;
    if (!el) return;
    if (moveFocus.current)
      el.querySelector(".sense-heading").focus({ preventScroll: true });
    const scroller = el.closest(".compose-scroll");
    const top =
      el.getBoundingClientRect().top - scroller.getBoundingClientRect().top;
    if (top < 0 || top + el.offsetHeight > scroller.clientHeight)
      scroller.scrollTop += top;
  }, [active, value.lead]);
  return (
    <div className="sensory-panel">
      {sections.map(({ title, hint, Section }, i) => {
        const shown = i === active;
        const next = sections[i + 1];
        const heading = shown && i === 0 ? "첫입에 가장 도드라진 맛은?" : title;
        return (
          <div
            key={title}
            ref={shown || (active === -1 && !next) ? panel : null}
            className="sense-section"
          >
            <div className="sense-bar">
              <Button
                className="sense-heading"
                aria-expanded={shown}
                aria-label={heading}
                onClick={() => (shown ? open(-1) : show(i))}
              >
                <span aria-hidden="true">0{i + 1}</span>
                {heading}
                {!shown && (
                  <span className={rows[i] ? "sense-result" : "sense-hint"}>
                    {rows[i] ||
                      (i === 2 && cues.spicy ? "맵기 · 식감 · 무게" : hint)}
                  </span>
                )}
                <ChevronDown size={16} />
              </Button>
              {shown && (
                <Button
                  className="sense-next"
                  aria-label={next ? "다음 · " + next.title : "감각 기록 완료"}
                  onClick={() => show(next ? i + 1 : -1, true)}
                >
                  {next ? (
                    <>
                      다음 <ArrowRight size={15} />
                    </>
                  ) : (
                    <>
                      완료 <Check size={15} />
                    </>
                  )}
                </Button>
              )}
            </div>
            {shown && (
              <div className="sense-content">
                <Section
                  cues={cues}
                  value={value}
                  update={(patch) => {
                    if (patch.lead) reveal.current = true;
                    update(patch);
                  }}
                />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
