import React from "react";
import { Bookmark } from "lucide-react";
import Button from "./Button";

export default function BookmarkButton({
  label,
  saved,
  onToggle,
  className = "mark",
  size = 19,
}) {
  return (
    <Button
      className={className}
      aria-label={label + " 저장"}
      aria-pressed={!!saved}
      onClick={onToggle}
    >
      <Bookmark
        size={size}
        strokeWidth={1.8}
        fill={saved ? "currentColor" : "none"}
      />
    </Button>
  );
}
