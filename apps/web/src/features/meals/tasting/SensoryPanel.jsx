import React, { useLayoutEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import Button from "../../../ui/Button";
import { nuances, options } from "../../../../shared/sensory";
import { tastingRows } from "./TastingSummary";
import Aromas from "./Aromas";
import Choices from "./Choices";
import "./sensory-panel.css";

function FirstBite({ value, update }) {
  const props = { value, update };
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
        label="씹으면서 느낀 순서대로 두 가지까지"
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
        label="혀와 입천장에 느껴진 자극은?"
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
        label="삼키고 나서 가장 오래 남은 건?"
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

export default function SensoryPanel({ value, update }) {
  const [active, open] = useState(0);
  const panel = useRef(null);
  const reveal = useRef(false);
  const rows = tastingRows(value);
  useLayoutEffect(() => {
    if (!reveal.current) return;
    reveal.current = false;
    const el = panel.current;
    if (!el) return;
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
        const heading = shown && i === 0 ? "첫입에 가장 도드라진 맛은?" : title;
        return (
          <div key={title} ref={shown ? panel : null} className="sense-section">
            <Button
              className="sense-heading"
              aria-expanded={shown}
              aria-label={heading}
              onClick={() => {
                reveal.current = !shown;
                open(shown ? -1 : i);
              }}
            >
              <span aria-hidden="true">0{i + 1}</span>
              {heading}
              {!shown && (
                <span className={rows[i] ? "sense-result" : "sense-hint"}>
                  {rows[i] || hint}
                </span>
              )}
              <ChevronDown size={16} />
            </Button>
            {shown && (
              <div className="sense-content">
                <Section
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
