import React, { useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import Button from "../../ui/Button";
import TasteDrawing from "./TasteDrawing";
import { ReferenceButton, ReferencePicker } from "./ReferencePicker";
import IntensityChoices from "./IntensityChoices";
import { dimensions } from "./flavour";

export function TasteSteps({ products, data, save, view, practice }) {
  const draft = data.tasteProgress;
  const step = draft?.step ?? 0;
  const answers = draft?.preferences ?? data.tastePreferences ?? {};
  const dimension = dimensions[step];
  const { id, label, category, question, hint, references, choices } =
    dimension;
  const response = answers[id];
  const anchor = response?.anchor ?? references[0];
  const index = references.indexOf(anchor);
  const product = products[step][index];
  const selection = response?.direction;
  const [changing, changeReference] = useState(false);
  const update = (next, preferences = answers) => {
    if (save({ tasteProgress: { step: next, preferences } }) && next !== step)
      window.scrollTo(0, 0);
  };
  const choose = (direction) =>
    update(step, {
      ...answers,
      [id]: { anchor, direction: direction === selection ? null : direction },
    });

  const chooseAnchor = (nextAnchor) => {
    if (anchor !== nextAnchor)
      update(step, {
        ...answers,
        [id]: { anchor: nextAnchor, direction: null },
      });
    changeReference(false);
  };
  const advance = () => {
    if (step < dimensions.length - 1) return update(step + 1);
    const preferences = Object.fromEntries(
      Object.entries(answers).filter(([, r]) => r.direction),
    );
    if (
      save({
        tasteProgress: null,
        tastePreferences: preferences,
        history: [
          ...data.history,
          { time: Date.now(), variant: "reference-v1", preferences },
        ],
      })
    )
      view("note");
  };
  return (
    <section className="tasting">
      <div className="taste-top">
        {step ? (
          <Button onClick={() => update(step - 1)}>
            <ArrowLeft size={19} />
            이전
          </Button>
        ) : (
          <Button className="practice-entry" onClick={practice}>
            평가 연습하기
          </Button>
        )}
        <b>입맛 찾기</b>
        <Button onClick={() => view("note")}>나중에</Button>
      </div>
      <div
        className="taste-meter"
        aria-label={`${dimensions.length}단계 중 ${step + 1}단계`}
      >
        {dimensions.map((d, i) => (
          <span key={d.id} className={i <= step ? "lit" : ""} />
        ))}
      </div>
      <div className="taste-stage" key={id} data-id={id}>
        <div className="taste-hero">
          <div aria-live="polite">
            <b>
              {String(step + 1).padStart(2, "0")} /{" "}
              {String(dimensions.length).padStart(2, "0")}　{category} · {label}
            </b>
            <h1 id="flavour-question">{question}</h1>
            <p>
              {product[0]} {hint} 떠올려 보세요.
            </p>
          </div>
          <div className="drawing">
            <TasteDrawing
              group={step}
              anchor={anchor}
              references={references}
            />
          </div>
        </div>

        <ReferenceButton
          label={label}
          name={product[0]}
          anchor={anchor}
          open={() => changeReference(true)}
        />
        <IntensityChoices
          step={step}
          choices={choices}
          selection={selection}
          choose={choose}
        />
      </div>
      <div className="taste-next">
        <Button
          variant="primary"
          className={selection ? "" : "quiet"}
          onClick={advance}
        >
          {step === dimensions.length - 1
            ? "내 입맛 보기"
            : !selection
              ? "건너뛰기"
              : "다음 · " + dimensions[step + 1].label}{" "}
          <ArrowRight size={18} />
        </Button>
      </div>
      {changing && (
        <ReferencePicker
          dimension={dimension}
          products={products[step]}
          anchor={anchor}
          choose={chooseAnchor}
          close={() => changeReference(false)}
        />
      )}
    </section>
  );
}
