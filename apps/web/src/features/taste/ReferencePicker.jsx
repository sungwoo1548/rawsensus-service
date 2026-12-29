import Button from "../../ui/Button";
import React from "react";
import { ChevronDown, Check } from "lucide-react";
import Sheet from "../../ui/Sheet";
import { AnchorArt } from "./TasteDrawing";

export function ReferenceButton({ name, label, anchor, open }) {
  return (
    <Button
      className="standard"
      aria-label={`기준 제품 바꾸기, 현재 ${name}`}
      aria-haspopup="dialog"
      onClick={open}
    >
      <AnchorArt id={anchor} />
      <span>
        <small>{label} 기준</small>
        <b>{name}</b>
      </span>
      <span>
        바꾸기 <ChevronDown size={16} />
      </span>
    </Button>
  );
}

export function ReferencePicker({
  dimension,
  products,
  anchor,
  choose,
  close,
}) {
  return (
    <Sheet title={dimension.label + " 기준 바꾸기"} close={close}>
      <div className="info ref-pick">
        <p>
          익숙한 제품을 골라주세요. 기준을 바꾸면 이 질문의 답만 초기화돼요.
        </p>
        {dimension.references.map((key, i) => (
          <Button
            className="taste-choice"
            key={key}
            aria-pressed={key === anchor}
            onClick={() => choose(key)}
          >
            <AnchorArt id={key} />
            <span>{products[i][0]}</span>
            <i>{key === anchor && <Check size={16} />}</i>
          </Button>
        ))}
      </div>
    </Sheet>
  );
}
