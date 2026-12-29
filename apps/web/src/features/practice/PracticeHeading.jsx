import React from "react";

export default function PracticeHeading({
  title,
  detail = null,
  children = null,
}) {
  return (
    <div className="practice-row">
      <h3>{title}</h3>
      {children ?? <small>{detail}</small>}
    </div>
  );
}
