import React from "react";
import { Check, Cherry, Citrus, Waves, Soup, Coffee } from "lucide-react";
import Button from "../../../ui/Button";
import { limits, options } from "../../../../shared/sensory";
import "./choices.css";

const icons = {
  단맛: Cherry,
  산미: Citrus,
  짠맛: Waves,
  감칠맛: Soup,
  쓴맛: Coffee,
};

export default function Choices({
  name,
  label,
  value,
  update,
  items = options[name],
  layout = "",
}) {
  const limit = limits[name];
  const selection = value[name] || [];
  const multi = !!limit;
  const choose = (item, pressed) => {
    const next = multi
      ? pressed
        ? selection.filter((v) => v !== item)
        : [...selection, item]
      : pressed
        ? undefined
        : item;
    update({
      [name]: next,
      ...(name === "lead" && {
        nuance: undefined,
        support: undefined,
        intensity: undefined,
      }),
    });
  };
  return (
    <div className={"taste-options " + layout} role="group" aria-label={label}>
      <div className="taste-label">
        {label}
        {multi && (
          <small>
            {selection.length} / {limit}
          </small>
        )}
      </div>
      <div className="taste-items">
        {items.map((item) => {
          const pressed = multi
            ? selection.includes(item)
            : value[name] === item;
          const Icon = name === "lead" && icons[item];
          return (
            <Button
              key={item}
              aria-label={item}
              aria-pressed={pressed}
              disabled={multi && !pressed && selection.length >= limit}
              onClick={() => choose(item, pressed)}
            >
              {Icon && <Icon size={23} strokeWidth={1.7} />}
              {pressed &&
                (name === "textures" ? (
                  <span>{selection.indexOf(item) + 1}</span>
                ) : (
                  <Check size={13} strokeWidth={2.5} />
                ))}
              {item}
            </Button>
          );
        })}
      </div>
    </div>
  );
}
