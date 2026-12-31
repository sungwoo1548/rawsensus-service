import finishText from "../finishText";
import React, { useId, useState } from "react";
import { X } from "lucide-react";
import Button from "../../../ui/Button";
import { families, limits } from "../../../../shared/sensory";
import Choices from "./Choices";

const names = Object.keys(families);

function IngredientHints({ items, text = "", update }) {
  const words = text
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
  return (
    <div role="group" className="ingredient-hints" aria-label="재료 추가">
      <div className="taste-label">
        어떤 재료가 떠올랐나요?
        <small>
          {text.length} / {limits.ingredient}자
        </small>
      </div>
      {items.map((item) => {
        const picked = words.includes(item);
        const next = picked
          ? words.filter((word) => word !== item).join(", ")
          : [text.trim().replace(/,$/, ""), item].filter(Boolean).join(", ");
        return (
          <Button
            key={item}
            aria-label={item}
            aria-pressed={picked}
            disabled={next.length > limits.ingredient}
            onClick={() => update({ ingredient: next })}
          >
            {picked ? "✓" : "+"} {item}
          </Button>
        );
      })}
    </div>
  );
}

function AromaTabs({ id, family, pick }) {
  const navigate = (event, index) => {
    const { key, currentTarget } = event;
    const positions = {
      ArrowRight: index + 1,
      ArrowLeft: index - 1,
      ArrowUp: index - 3,
      ArrowDown: index + 3,
      Home: 0,
      End: names.length - 1,
    };
    if (!Object.hasOwn(positions, key)) return;
    event.preventDefault();
    const next = (positions[key] + names.length) % names.length;
    pick(names[next]);
    currentTarget.parentElement.children[next].focus();
  };
  return (
    <div role="tablist" className="aroma-tabs" aria-label="향의 계열">
      {names.map((name, i) => (
        <Button
          key={name}
          id={id + "-tab-" + i}
          role="tab"
          aria-selected={name === family}
          aria-controls={id + "-panel-" + i}
          tabIndex={name === family ? 0 : -1}
          onKeyDown={(e) => navigate(e, i)}
          onClick={() => pick(name)}
        >
          {name}
        </Button>
      ))}
    </div>
  );
}

export default function Aromas({ value, update, cues }) {
  const selected = value.aromas || [];
  const id = useId();
  const [family, pick] = useState(
    () =>
      names.find((k) => families[k].includes(selected.at(-1))) ||
      cues.aroma ||
      names[0],
  );
  return (
    <>
      <div className="taste-label">씹을 때 코로 올라온 향은?</div>
      <AromaTabs {...{ id, family, pick }} />
      {names.map((name, i) => (
        <div
          key={name}
          role="tabpanel"
          id={id + "-panel-" + i}
          aria-labelledby={id + "-tab-" + i}
          hidden={name !== family}
        >
          {family === name && (
            <Choices
              name="aromas"
              label="가까운 향을 세 가지까지 골라보세요"
              items={families[name]}
              {...{ value, update }}
            />
          )}
        </div>
      ))}
      {selected.length > 0 && (
        <div className="aroma-selection" role="group" aria-label="고른 향">
          {selected.map((item) => (
            <Button
              key={item}
              aria-label={item + " 삭제"}
              onClick={() =>
                update({ aromas: selected.filter((v) => v !== item) })
              }
            >
              {item} <X size={14} />
            </Button>
          ))}
        </div>
      )}
      {cues.ingredients && (
        <IngredientHints
          items={cues.ingredients}
          text={value.ingredient}
          update={update}
        />
      )}
      <input
        name="ingredient"
        aria-label="떠오른 재료"
        enterKeyHint="done"
        placeholder="그 밖에 떠오른 재료나 향"
        maxLength={limits.ingredient}
        onKeyDown={finishText}
        value={value.ingredient || ""}
        onChange={(e) => update({ ingredient: e.target.value })}
      />
    </>
  );
}
