import React from "react";
import { ScanLine, NotepadText, Fingerprint, Microscope } from "lucide-react";
import Button from "../../ui/Button";
import { BrandLogo } from "../../ui/BrandMark";
import Palate from "../../features/feed/views/Palate.jsx";
import Assay from "./Assay";
import Results from "./Results";
import "./lab.css";

const pages = /** @type {const} */ ([
  ["home", "탐색", ScanLine],
  ["write", "평가", Microscope],
  ["library", "표본", NotepadText],
  ["taste", "분석", Fingerprint],
]);

export default function Lab(props) {
  const { compare, tools, screen, go } = props;
  return (
    <div className="lab-app">
      <div className="lab-header">
        <Button aria-label="입맛 연구실 홈" onClick={() => go("home")}>
          <BrandLogo />
        </Button>
        <span>입맛 연구실</span>
        {compare}
        {tools}
      </div>
      <div className="lab-frame">
        <div className="lab-rail" role="navigation" aria-label="연구실">
          {pages.map(([id, title, Icon]) => (
            <Button
              key={id}
              aria-current={screen === id ? "page" : undefined}
              onClick={() => go(id)}
            >
              <Icon size={19} />
              {title}
            </Button>
          ))}
        </div>
        <div className="lab-page">
          {screen === "write" ? (
            <Assay {...props} />
          ) : screen === "taste" || screen === "library" ? (
            <Results key={screen} {...props} />
          ) : (
            <Palate {...props} />
          )}
        </div>
      </div>
    </div>
  );
}
