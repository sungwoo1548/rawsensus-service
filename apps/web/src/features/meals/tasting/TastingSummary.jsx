import React from "react";
import "./tasting-summary.css";

const labels = ["첫입", "향", "질감", "끝맛"];
const list = (...parts) => parts.flat().filter(Boolean).join(" · ");

export function tastingRows(t) {
  return [
    list(
      t.nuance ? t.nuance + " 같은 " + t.lead : t.lead,
      t.intensity,
      t.support && "받쳐준 " + t.support,
    ),
    list(t.aromas, t.ingredient?.trim()),
    list(t.textures?.join(" → "), t.body, t.sensation),
    list(t.finish, t.duration),
  ];
}

export default function TastingSummary({ value }) {
  if (!value) return null;
  const signature = value.signature?.trim();
  const rows = tastingRows(value);
  if (!signature && !rows.some(Boolean)) return null;
  return (
    <div className="tasting-summary">
      {signature && <blockquote>{signature}</blockquote>}
      {rows.some(Boolean) && (
        <dl>
          {rows.map(
            (row, index) =>
              row && (
                <div key={labels[index]}>
                  <dt>{labels[index]}</dt>
                  <dd>{row}</dd>
                </div>
              ),
          )}
        </dl>
      )}
    </div>
  );
}
