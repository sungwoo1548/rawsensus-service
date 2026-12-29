import Button from "../../ui/Button";
import React from "react";
import { Check, Diamond, Droplet, Flame } from "lucide-react";
import { directions, exceptions } from "./flavour";

export default function IntensityChoices({ step, choices, selection, choose }) {
  const Icon = [Flame, Droplet, Diamond][step];

  return (
    <div role="group" aria-labelledby="flavour-question">
      <div className="taste-rows">
        {directions.map((direction, i) => (
          <Button
            className="intensity"
            key={direction}
            aria-pressed={selection === direction}
            onClick={() => choose(direction)}
          >
            <span className="units" aria-hidden="true">
              {directions.map((k, j) => (
                <Icon
                  key={k}
                  size={18}
                  fill={j <= i ? "currentColor" : "none"}
                  className={j <= i ? "lit" : ""}
                />
              ))}
            </span>
            <b>{choices[i]}</b>
            <i>
              {selection === direction && <Check size={16} strokeWidth={3} />}
            </i>
          </Button>
        ))}
      </div>
      <div className="taste-none">
        {Object.entries(exceptions).map(([k, t]) => (
          <Button
            key={k}
            aria-pressed={selection === k}
            onClick={() => choose(k)}
          >
            {selection === k && <Check size={14} />}
            {t}
          </Button>
        ))}
      </div>
    </div>
  );
}
