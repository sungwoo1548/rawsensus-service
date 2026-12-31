import React, { useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  ArrowUpRight,
  MapPin,
  Footprints,
  PencilLine,
  Utensils,
} from "lucide-react";
import Button from "../../ui/Button";
import Basemap from "../../features/guide/Basemap";
import "../../features/guide/map.css";
import { neighborhood, storyText } from "../../features/feed/discovery";
import "./explore.css";

function Stop({ post, revisit, bookmark, openPost }) {
  const [reading, expand] = useState(false);
  const hint = storyText(post);
  return (
    <>
      <div className="walk-stop">
        <Button
          className="walk-preview"
          aria-label={post.dish + " 상세 보기"}
          onClick={() => openPost(post)}
        >
          {post.img ? (
            <img src={post.img} alt={post.dish} />
          ) : (
            <Utensils size={32} />
          )}
          {post.sample && post.img && <span>AI 예시 사진</span>}
          <ArrowUpRight size={24} />
        </Button>
        <div>
          <div className="walk-place">
            <MapPin size={14} />
            {post.place}
            {bookmark(post)}
          </div>
          <Button className="walk-dish" onClick={() => openPost(post)}>
            {post.dish}
          </Button>
          <p>{post.tasting?.signature || hint}</p>
        </div>
      </div>
      {reading && (
        <div className="walk-info">
          {post.mapInfo?.address && <small>{post.mapInfo.address}</small>}
          {hint && <p>{hint}</p>}
          <Button onClick={() => openPost(post)}>
            시식 노트와 댓글 <ArrowUpRight size={16} />
          </Button>
        </div>
      )}
      <div className="walk-actions">
        <Button aria-expanded={reading} onClick={() => expand(!reading)}>
          {reading ? "접기" : "이 집의 팁"}
        </Button>
        <Button variant="primary" onClick={() => revisit(post)}>
          <PencilLine size={16} />
          여기서 먹었어요
        </Button>
      </div>
    </>
  );
}

export default function Explore({
  places,
  selected,
  pick,
  savedOnly,
  filter,
  pins,
  bookmark,
  openPost,
  revisit,
  go,
}) {
  const list = savedOnly ? pins : places;
  const showAll = React.useCallback(
    (id) => {
      filter(false);
      pick(id);
    },
    [filter, pick],
  );
  const i = Math.max(
    0,
    list.findIndex((item) => item.key === selected),
  );
  const active = list[i];
  const touch = useRef(null);
  function step(amount) {
    pick(list[(i + list.length + amount) % list.length].key);
  }
  function swipe(e) {
    const origin = touch.current;
    if (!origin || !list.length) return;
    const dx = e.changedTouches[0].clientX - origin.clientX;
    const dy = e.changedTouches[0].clientY - origin.clientY;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) step(dx < 0 ? 1 : -1);
  }
  return (
    <div className="walk-canvas">
      <Basemap
        places={list.length ? list : places}
        active={active?.key}
        pick={savedOnly && !list.length ? showAll : pick}
      />
      <div
        className="walk-drawer"
        onTouchStart={(e) => {
          touch.current = e.touches[0];
        }}
        onTouchEnd={swipe}
      >
        <div className="walk-region">
          <Footprints size={20} />
          <b>{(active && neighborhood(active.post)) || "동네"} 산책</b>
          <Button aria-pressed={savedOnly} onClick={() => filter(!savedOnly)}>
            저장한 핀
          </Button>
          {list.length > 1 && (
            <div>
              <Button aria-label="이전 식당" onClick={() => step(-1)}>
                <ChevronLeft size={18} />
              </Button>
              <span aria-live="polite">
                {i + 1}/{list.length}
              </span>
              <Button aria-label="다음 식당" onClick={() => step(1)}>
                <ChevronRight size={18} />
              </Button>
            </div>
          )}
        </div>
        {active ? (
          <Stop
            key={active.key}
            post={active.post}
            {...{ revisit, bookmark, openPost }}
          />
        ) : (
          <div className="walk-empty">
            <p>
              {savedOnly
                ? "저장한 핀이 없어요. 식당 이름 옆의 책갈피로 다음에 갈 곳을 모아보세요."
                : "위치를 기록한 식당이 없어요."}
            </p>
            <Button
              variant="primary"
              onClick={() => (savedOnly ? filter(false) : go("write"))}
            >
              {savedOnly ? "전체 식당 보기" : "첫 방문 기록"}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
