import finishText from "../finishText";
import React, { useState } from "react";
import { X } from "lucide-react";
import Button from "../../../ui/Button";
import { families, limits } from "../../../../shared/sensory";
import Choices from "./Choices";

export default function Aromas({ value, update }) {
  const selected = value.aromas || [];
  const names = Object.keys(families);
  const [family, pick] = useState(
    () => names.find((k) => families[k].includes(selected.at(-1))) || names[0],
  );
  return (
    <>
      <Choices
        name="family"
        label="씹을 때 코로 올라온 향은?"
        layout="families"
        value={{ family }}
        items={names}
        update={({ family }) => family && pick(family)}
      />
      <Choices
        name="aromas"
        label="가까운 향을 세 가지까지 골라보세요"
        items={families[family]}
        {...{ value, update }}
      />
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
