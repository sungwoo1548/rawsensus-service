import Button from "../../ui/Button";
import React, { useState } from "react";
import { ArrowRight, ArrowLeft } from "lucide-react";
import { products } from "../taste/products";
import ProductPicker, { groups } from "./ProductPicker";
const variants = ["제품 카드", "둘 중 하나", "취향 노트"];

export default function Comparison({ variant, setVariant, data, save, view }) {
  const [step, setStep] = useState(0);
  const [pair, setPair] = useState(0);
  const answers = data.answers;
  const picker = (group) => (
    <ProductPicker key={group} {...{ group, variant, pair, data, save }} />
  );
  const chosen = products.flatMap((list, g) =>
    list.filter((_, i) => answers[g]?.includes(i)),
  );
  const finish = () => {
    if (
      !save({
        history: [
          ...data.history,
          { time: Date.now(), answers: answers, variant: variant },
        ],
      })
    )
      return;
    view("note");
  };
  const next = () => {
    window.scrollTo(0, 0);
    if (variant === 2 || step === 2) finish();
    else {
      setStep(step + 1);
      setPair(0);
    }
  };
  return (
    <>
      <div className="switch">
        {variants.map((x, i) => (
          <Button
            key={x}
            aria-pressed={variant === i}
            className={variant === i ? "current" : ""}
            onClick={() => {
              setVariant(i);
              location.hash = "abc"[i];
              setPair(0);
            }}
          >
            {x}
          </Button>
        ))}
      </div>
      <div className="intro">
        <div className="kicker">
          {variant === 2
            ? "TASTE JOURNAL"
            : (variant === 1 ? "TASTE MATCH" : "TASTE CHECK") +
              "　0" +
              (step + 1) +
              " / 03"}
        </div>
        <h1>
          {variant === 2 ? (
            "내 입맛을 한 장에"
          ) : variant === 1 ? (
            "둘 중 더 끌리는 건?"
          ) : (
            <>
              좋아하는 <em>{groups[step]}</em>
              {step === 0 ? "은?" : "는?"}
            </>
          )}
        </h1>
        <p>
          {variant === 1
            ? "한 쌍에서 하나씩 골라보세요. 모르면 건너뛰어도 좋아요."
            : "좋아하는 제품을 모두 골라주세요."}
        </p>
        {variant !== 2 && (
          <div className="progress">
            {groups.map((x, i) => (
              <Button
                key={i}
                aria-label={x}
                className={i <= step ? "filled" : ""}
                onClick={() => {
                  setStep(i);
                  setPair(0);
                }}
              />
            ))}
          </div>
        )}
      </div>
      {variant === 2 ? groups.map((_, g) => picker(g)) : picker(step)}
      <div className="actions">
        <Button
          disabled={(!step && !pair) || variant === 2}
          onClick={() => {
            if (pair) setPair(0);
            else {
              setStep(step - 1);
              if (variant === 1) setPair(1);
            }
          }}
        >
          <ArrowLeft size={18} /> 이전
        </Button>
        <span>
          {variant === 2
            ? chosen.length
            : (answers[step] || []).filter((i) => i >= 0).length}
          개 선택
        </span>
        <Button
          variant="primary"
          onClick={() => (variant === 1 && !pair ? setPair(1) : next())}
        >
          {variant === 1 && !pair
            ? "다음 비교"
            : step === 2 || variant === 2
              ? "내 취향 보기"
              : "다음"}{" "}
          <ArrowRight size={19} />
        </Button>
      </div>
    </>
  );
}
