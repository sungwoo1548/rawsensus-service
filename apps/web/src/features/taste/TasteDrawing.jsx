import React from "react";
import { ProductPack } from "../../ui/ProductPack";

export default function TasteDrawing({ group, anchor, references }) {
  if (group === 0)
    return (
      <img
        className="ramyun-bowl"
        src="/ramyun/bowl.webp"
        alt=""
        width="480"
        height="480"
      />
    );
  const others = references.filter((id) => id !== anchor).slice(0, 2);
  return (
    <div className="taste-packs" aria-hidden="true">
      {[...others, anchor].map((id) => (
        <ProductPack key={id} id={id} />
      ))}
    </div>
  );
}

export function AnchorArt({ id }) {
  return (
    <span className="anchor-art">
      <ProductPack id={id} />
    </span>
  );
}
