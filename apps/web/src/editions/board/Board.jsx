import React, { useState, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import { ArrowUpRight, Columns2, LayoutGrid } from "lucide-react";
import "@fontsource-variable/noto-sans-kr";
import "@fontsource-variable/fraunces";
import { BrandLogo } from "../../ui/BrandMark";
import Button from "../../ui/Button";
import {
  editions as original,
  walks,
  screens,
  titles,
  activeScreen,
} from "../catalog";
import "../../styles/tokens.css";
import "../../styles/base.css";
import "../../styles/controls.css";
import "./board.css";
import "./compact.css";

const walking = new URLSearchParams(location.search).has("walk");
const editions = walking ? walks : original;
const options = walking ? [...walks, original[1]] : original;
const heading = walking ? "동네 산책 변형 5가지" : "앱 시안 비교";
document.title = "Rawsensus · " + heading;
const tab = () => Math.max(0, screens.indexOf(activeScreen()));
function Phone({ index, stage, update = null, other = null }) {
  const ref = useRef(null);
  const { name, labels } = options[index];
  const path =
    (index === 5 ? "/?app=2" : (walking ? "/?walk=" : "/?app=") + (index + 1)) +
    "#" +
    screens[stage];
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      ref.current?.style.setProperty(
        "--scale",
        String(entry.contentRect.width / 390),
      );
    });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return (
    <section className="phone">
      {update ? (
        <select
          aria-label="비교할 앱"
          value={index}
          onChange={(e) => update(Number(e.target.value))}
        >
          {options.map((edition, i) => (
            <option key={edition.path} value={i} disabled={i === other}>
              {i === 5 ? "원본" : "0" + (i + 1)}　{edition.name}
            </option>
          ))}
        </select>
      ) : (
        <a href={path} className="phone-name">
          <i>0{index + 1}</i> {name}
          <ArrowUpRight size={17} />
        </a>
      )}
      <div className="phone-screen" ref={ref}>
        <iframe
          key={path}
          title={name + " " + titles[stage]}
          tabIndex={-1}
          aria-hidden="true"
          src={path}
        />
        <a href={path} aria-label={name + " " + titles[stage] + " 열기"} />
      </div>
      <a className="phone-caption" href={path}>
        {labels[stage]}
        <ArrowUpRight size={16} />
      </a>
    </section>
  );
}
function Board() {
  const [stage, select] = useState(tab);
  const [pair, choose] = useState(walking ? [5, 0] : [0, 3]);
  const [dual, toggle] = useState(false);
  useEffect(() => {
    const route = () => select(tab());
    window.addEventListener("hashchange", route);
    return () => window.removeEventListener("hashchange", route);
  }, []);
  return (
    <div className="app-board">
      <div className="board-head">
        <div>
          <BrandLogo />
          <h1>{heading}</h1>
        </div>
        <div className="board-mode">
          <Button aria-pressed={!dual} onClick={() => toggle(false)}>
            <LayoutGrid size={16} />
            전체
          </Button>
          <Button aria-pressed={dual} onClick={() => toggle(true)}>
            <Columns2 size={16} />두 개씩
          </Button>
        </div>
      </div>
      <div className="board-tabs" role="group" aria-label="비교할 화면">
        {titles.map((name, index) => (
          <Button
            key={name}
            aria-pressed={stage === index}
            onClick={() => {
              location.hash = screens[index];
              select(index);
            }}
          >
            {name}
          </Button>
        ))}
      </div>
      <div className={"board-grid" + (dual ? " dual" : "")}>
        {dual
          ? pair.map((index, i) => (
              <Phone
                key={i}
                index={index}
                stage={stage}
                other={pair[1 - i]}
                update={(next) =>
                  choose(pair.map((v, j) => (i === j ? next : v)))
                }
              />
            ))
          : editions.map((item, index) => (
              <Phone key={item.path} index={index} stage={stage} />
            ))}
      </div>
      <div className="board-links">
        {walking && (
          <a href={"/?app=2#" + screens[stage]}>원본 동네 산책 열기</a>
        )}
        <a
          href={
            (walking ? "/looks.html#" : "/looks.html?walk#") + screens[stage]
          }
        >
          {walking ? "기존 다섯 앱 비교" : "동네 산책 변형 5가지"}
        </a>
      </div>
      <p>
        화면을 누르면 해당 시안이 열려요. 기록은 이 브라우저의 시안끼리만
        공유해요.
      </p>
    </div>
  );
}
createRoot(document.getElementById("root")).render(<Board />);
