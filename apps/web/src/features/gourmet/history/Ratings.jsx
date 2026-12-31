import React from "react";
import Button from "../../../ui/Button";
import { consistencyLabels } from "./insights";
import MealValue from "./MealValue";

export default function Ratings({ form, change, compare }) {
  return (
    <div className="ratings">
      <MealValue form={form} change={change} />
      {compare && (
        <>
          <div className="rr-line">지난번과 맛이 같았나요?</div>
          <div className="rr-options" role="group" aria-label="맛 일관성">
            {consistencyLabels.map((label, i) => (
              <Button
                key={label}
                aria-pressed={form.consistency === i + 1}
                onClick={() =>
                  change({
                    consistency: form.consistency === i + 1 ? null : i + 1,
                  })
                }
              >
                {label}
              </Button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
