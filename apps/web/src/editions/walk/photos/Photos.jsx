import React, { useState, useLayoutEffect, useRef } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Camera,
  ArrowUpRight,
  Utensils,
} from "lucide-react";
import Button from "../../../ui/Button";
import WalkMap from "../WalkMap";
import PhotoBook from "./PhotoBook";
import Caption from "./Caption";
import "./photos.css";

function Frame({ post, openPost, revisit, bookmark }) {
  return (
    <article className="bite-frame">
      <Button className="bite-view" onClick={() => openPost(post)}>
        {post.img ? (
          <img src={post.img} alt={post.dish} />
        ) : (
          <Utensils size={48} />
        )}
        <span>
          <small>
            {post.sample && post.img ? "AI 예시 · " : ""}
            {post.place} · {post.dish}
          </small>
          <strong>{post.tasting?.signature || post.note || post.dish}</strong>
        </span>
        <ArrowUpRight size={21} />
      </Button>
      {bookmark(post)}
      <Button className="bite-camera" onClick={() => revisit(post)}>
        <Camera size={16} />
        여기서 기록
      </Button>
    </article>
  );
}

function Reel(props) {
  const { places, selected, pick, go } = props;
  const [savedOnly, filter] = useState(false);
  const stops = savedOnly ? props.pins : places;
  const index = Math.max(
    0,
    stops.findIndex((p) => p.key === selected),
  );
  const active = stops[index]?.key;
  const rail = useRef(null);
  const stride = () => rail.current?.firstElementChild?.offsetWidth + 10;
  // Pick the closest card during a swipe. Only reposition the strip on external selection.
  useLayoutEffect(() => {
    const el = rail.current;
    if (el && Math.round(el.scrollLeft / stride()) !== index)
      el.scrollLeft = stride() * index;
  }, [index, active]);
  function sync() {
    const station = stops[Math.round(rail.current.scrollLeft / stride())];
    if (station && station.key !== active) pick(station.key);
  }
  function step(n) {
    pick(stops[(index + n + stops.length) % stops.length].key);
  }
  return (
    <div className="bite-reel">
      <WalkMap
        mode="photo"
        places={stops.length ? stops : places}
        active={active}
        pick={(key) => {
          if (!stops.length) filter(false);
          pick(key);
        }}
      />
      <div className="bite-bar">
        <div>
          {["모든 한입", "저장한 곳"].map((name, i) => (
            <Button
              key={name}
              aria-pressed={savedOnly === !!i}
              onClick={() => filter(!!i)}
            >
              {name}
            </Button>
          ))}
        </div>
        {stops.length > 0 && (
          <div>
            <Button
              disabled={stops.length === 1}
              aria-label="이전 사진"
              onClick={() => step(-1)}
            >
              <ChevronLeft size={19} />
            </Button>
            <span>
              {index + 1} / {stops.length}
            </span>
            <Button
              disabled={stops.length === 1}
              aria-label="다음 사진"
              onClick={() => step(1)}
            >
              <ChevronRight size={19} />
            </Button>
          </div>
        )}
      </div>
      {stops.length ? (
        <div className="bite-rail" ref={rail} onScroll={sync}>
          {stops.map(({ post }) => (
            <Frame key={post.id} {...props} post={post} />
          ))}
        </div>
      ) : (
        <div className="walk-empty">
          <p>
            {savedOnly
              ? "사진 위의 책갈피를 눌러 가고 싶은 곳을 모아보세요."
              : "먹은 곳에 첫 사진 핀을 남겨보세요."}
          </p>
          <Button
            variant="primary"
            onClick={() => (savedOnly ? filter(false) : go("write"))}
          >
            {savedOnly ? "사진 고르기" : "사진 기록"}
          </Button>
        </div>
      )}
    </div>
  );
}
export default function Photos(props) {
  if (props.screen === "home") return <Reel {...props} />;
  if (props.screen === "write") return <Caption {...props} />;
  return <PhotoBook key={props.screen} {...props} />;
}
