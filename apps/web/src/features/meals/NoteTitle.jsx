import React from "react";
import BrandMark from "../../ui/BrandMark";

export default function NoteTitle({ preset, meals }) {
  const editing = !!preset?.time;
  const number =
    meals.length - meals.findIndex((meal) => meal.id === preset?.id);
  const day = new Date(preset?.time ?? Date.now());
  return (
    <span className="note-title">
      <BrandMark />
      {editing ? "시식 노트 수정" : "시식 노트"}
      <span className="note-number">No. {String(number).padStart(3, "0")}</span>
      <time>
        {day.toLocaleDateString("ko-KR", {
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
        })}
      </time>
    </span>
  );
}
