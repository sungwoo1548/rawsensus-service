import React, { useCallback, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Compass, Utensils } from "lucide-react";
import { validPoint } from "../../../../shared/mapPoint";
import Button from "../../../ui/Button";
import Photo from "../../../ui/Photo";
import Basemap from "../../guide/Basemap";
import "../../guide/map.css";
import { neighborhood, storyText } from "../discovery";
import "./atlas.css";

function AtlasCard({ post, openPost, bookmark }) {
  return (
    <div className="atlas-card" data-key={post.id}>
      <div className="atlas-photo">
        {post.img || post.photoKey ? (
          <Photo meal={post} />
        ) : (
          <Utensils size={26} />
        )}
        {post.localOnly && post.img && <small>AI 예시 사진</small>}
      </div>
      <Button className="atlas-read" onClick={() => openPost(post)}>
        <span>{post.place}</span>
        <b>{post.dish}</b>
        <strong>{post.tasting?.signature || storyText(post)}</strong>
      </Button>
      {bookmark(post)}
    </div>
  );
}

function PinExplorer({ posts, openPost, bookmark }) {
  const [selected, setSelected] = useState(posts[0].id);
  const rail = useRef(null);
  const index = Math.max(
    0,
    posts.findIndex((post) => post.id === selected),
  );
  const active = posts[index];
  const places = posts.map((post) => ({
    key: post.id,
    name: post.place,
    point: post.mapInfo.point,
  }));

  const pick = useCallback((key) => {
    const row = rail.current;
    const card = [...row.children].find((c) => c.dataset.key === String(key));
    if (!card) return;
    setSelected(key);
    row.scrollLeft = card.offsetLeft - row.firstElementChild.offsetLeft;
  }, []);

  function syncPin({ currentTarget: row }) {
    const [first, next] = row.children;
    if (!next) return;
    const step = next.offsetLeft - first.offsetLeft;
    const post = posts[Math.round(row.scrollLeft / step)];
    if (post) setSelected(post.id);
  }

  function step(delta) {
    pick(posts[(index + delta + posts.length) % posts.length].id);
  }

  return (
    <>
      <Basemap places={places} active={active.id} pick={pick} />
      <div className="atlas-heading">
        <Compass size={22} />
        <h2>{neighborhood(active) || "동네"} 한 끼</h2>
        {posts.length > 1 && (
          <>
            <Button aria-label="이전 식당" onClick={() => step(-1)}>
              <ChevronLeft size={19} />
            </Button>
            <span aria-live="polite" aria-atomic="true">
              <b>{index + 1}</b> / {posts.length}
            </span>
            <Button aria-label="다음 식당" onClick={() => step(1)}>
              <ChevronRight size={19} />
            </Button>
          </>
        )}
      </div>
      <div ref={rail} className="atlas-rail" onScroll={syncPin}>
        {posts.map((post) => (
          <AtlasCard
            key={post.id}
            post={post}
            openPost={openPost}
            bookmark={bookmark}
          />
        ))}
      </div>
    </>
  );
}

export default function Atlas({ posts, openPost, bookmark }) {
  // Public meal data has no map consent. Only the local preview supplies pins.
  const mapped = [],
    other = [];
  for (const post of posts) {
    const hasPin = post.localOnly && validPoint(post.mapInfo?.point);
    (hasPin ? mapped : other).push(post);
  }
  return (
    <section className="atlas" aria-label="동네 지도">
      {mapped.length > 0 && (
        <PinExplorer
          key={JSON.stringify(mapped.map((post) => post.id))}
          posts={mapped}
          openPost={openPost}
          bookmark={bookmark}
        />
      )}
      {other.length > 0 && (
        <>
          <div className="atlas-heading">
            <Compass size={22} />
            <h2>위치 없이 공유한 한 끼</h2>
          </div>
          <div className="atlas-list">
            {other.map((post) => (
              <AtlasCard
                key={post.id}
                post={post}
                openPost={openPost}
                bookmark={bookmark}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
