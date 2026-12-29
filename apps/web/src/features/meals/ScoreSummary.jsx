import React from "react";
import { axes } from "../guide/catalog";

export default function ScoreSummary({ scores, showPending = false }) {
  return (
    <div className="scores">
      {axes.map((label, i) =>
        scores[i] || showPending ? (
          <span key={label}>
            {label} {scores[i] ?? "보류"}
          </span>
        ) : null,
      )}
    </div>
  );
}
