import React, { lazy, Suspense } from "react";
import { LayoutGrid } from "lucide-react";
import Button from "../../../ui/Button";
import { layoutNumber } from "./layout";
import "./layouts.css";

const names = ["한입", "동네", "사진첩", "입맛", "문답"];
const views = [
  null,
  lazy(() => import("./Atlas")),
  lazy(() => import("./Album")),
  lazy(() => import("./Palate.jsx")),
  lazy(() => import("./Talk")),
];

export default function Layouts({
  look,
  setLook,
  posts,
  openPost,
  bookmark,
  children,
}) {
  const View = views[look - 1];
  if (!layoutNumber())
    return (
      <>
        <div className="version-bar">
          <a href="/looks.html" style={{ gridColumn: "1 / -1" }}>
            <LayoutGrid size={16} />앱 5개 한눈에 비교
          </a>
        </div>
        {children}
      </>
    );
  return (
    <>
      <div role="group" className="version-bar" aria-label="피드 시안">
        {names.map((name, i) => (
          <Button
            key={name}
            aria-pressed={look === i + 1}
            onClick={() => setLook(i + 1)}
          >
            <span>0{i + 1}</span>
            {name}
          </Button>
        ))}
        <a href="/looks.html" aria-label="시안 한눈에 비교">
          <LayoutGrid size={15} aria-hidden="true" />
          비교
        </a>
      </div>
      {View ? (
        <Suspense fallback={<p role="status">시안을 열고 있어요…</p>}>
          <View {...{ posts, openPost, bookmark }} />
        </Suspense>
      ) : (
        children
      )}
    </>
  );
}
