import React from "react";
import { ChevronRight } from "lucide-react";
import Button from "../../../ui/Button";
import Choices from "../../meals/tasting/Choices";
import { Photo } from "../discovery/Hero";
import "./social.css";

export function Scale({ label, options, index, change }) {
  return (
    <Choices
      name="relative"
      layout="scale"
      label={label}
      items={options}
      value={{ relative: options[index] }}
      update={({ relative }) => change(options.indexOf(relative))}
    />
  );
}

export function Thumbnail({ item }) {
  return (
    <span className="gs-thumb" aria-hidden="true">
      <Photo item={item} />
    </span>
  );
}

export function DishRow({
  item,
  onClick,
  children,
  action = null,
  caption = null,
}) {
  return (
    <div className="gs-row">
      <Button className="gs-dish" onClick={onClick}>
        <Thumbnail item={item} />
        <span>
          {caption !== "" && (
            <small>
              {caption ?? [item.place, item.vibe].filter(Boolean).join(" · ")}
            </small>
          )}
          <b>{item.name}</b>
          <em>{children}</em>
        </span>
        {!action && <ChevronRight size={16} />}
      </Button>
      {action}
    </div>
  );
}
