import React, { lazy, Suspense } from "react";

const Sampler =
  import.meta.env.DEV && import.meta.env.MODE === "development"
    ? lazy(() => import("./MenuSampler"))
    : null;

export default function LocalMenus(props) {
  if (!Sampler) return null;
  return (
    <Suspense fallback={null}>
      <Sampler {...props} />
    </Suspense>
  );
}
