import React from "react";

export default function BrandMark() {
  return <span className="brand-mark" aria-hidden="true" />;
}

export function BrandLogo() {
  return (
    <span className="brand-logo" role="img" aria-label="Rawsensus">
      <BrandMark />
      <span className="brand-wordmark" />
    </span>
  );
}
