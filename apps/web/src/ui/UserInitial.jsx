import React from "react";
export default function UserInitial({ name }) {
  return (
    <span className="initial" aria-hidden="true">
      {Array.from(name?.trim() || "나")[0]}
    </span>
  );
}
