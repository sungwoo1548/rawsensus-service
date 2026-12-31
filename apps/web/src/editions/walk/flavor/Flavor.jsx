import React, { useState } from "react";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  MapPin,
  PenLine,
  Utensils,
} from "lucide-react";
import { validPoint } from "../../../../shared/mapPoint";
import { palateGroups } from "../../../features/feed/views/palateGroups";
import { storyText } from "../../../features/feed/discovery";
import Button from "../../../ui/Button";
import WalkMap from "../WalkMap";
import { useWords, Words, Empty } from "./Words";
import Journal from "./Journal";
import Write from "./Write";
import "./flavor.css";

function Highlight({ post, openPost, bookmark }) {
  return (
    <div className="flavor-highlight">
      <Button
        onClick={() => openPost(post)}
        aria-label={post.dish + " 시식 노트 보기"}
      >
        {post.img ? (
          <img alt={post.dish} src={post.img} />
        ) : (
          <Utensils size={32} />
        )}
        {post.sample && post.img && <small>AI 예시 사진</small>}
        <span>
          <span>
            <MapPin size={14} />
            {post.place} · {post.dish}
          </span>
          <b>
            {post.tasting?.signature || storyText(post) || post.dish}{" "}
            <ArrowUpRight size={19} />
          </b>
        </span>
      </Button>
      {bookmark(post)}
    </div>
  );
}

function MapView({
  places,
  meals,
  selected,
  pick,
  bookmark,
  openPost,
  revisit,
  go,
}) {
  const pinned = meals.filter((p) => validPoint(p.mapInfo?.point));
  const words = useWords(pinned, false, { selected });
  const { group, word, matches } = words;
  const filtered = word
    ? matches.map((post) => ({
        name: post.place,
        key: post.id,
        point: post.mapInfo.point,
        label: word,
        post,
      }))
    : places.map((p) => ({
        ...p,
        label:
          palateGroups([p.post]).find((g) => g.axis === group?.axis)
            ?.words[0] || p.post.dish,
      }));
  const index = Math.max(
    0,
    filtered.findIndex((p) => p.key === selected),
  );
  const current = filtered[index];
  const step = (delta) =>
    pick(filtered[(index + delta + filtered.length) % filtered.length].key);
  return (
    <div className="flavor-map">
      <WalkMap
        key={group?.axis + word}
        places={filtered}
        active={current?.key}
        pick={pick}
        mode="word"
      />
      <section>
        <Words title="입맛 지도" {...words} />
        {current ? (
          <>
            <Highlight post={current.post} {...{ bookmark, openPost }} />
            <div className="flavor-actions">
              <Button
                aria-label="이전 식당"
                disabled={filtered.length === 1}
                onClick={() => step(-1)}
              >
                <ChevronLeft size={19} />
              </Button>
              <span aria-live="polite">
                {index + 1} / {filtered.length}
              </span>
              <Button
                aria-label="다음 식당"
                disabled={filtered.length === 1}
                onClick={() => step(1)}
              >
                <ChevronRight size={19} />
              </Button>
              <Button onClick={() => revisit(current.post)}>
                <PenLine size={16} />
                여기서 먹었어요
              </Button>
            </div>
          </>
        ) : (
          <Empty go={go} />
        )}
      </section>
    </div>
  );
}

export default function Flavor(props) {
  const [wanted, choose] = useState(false);
  if (props.screen === "home") return <MapView {...props} />;
  if (props.screen === "write")
    return (
      <Write
        {...props}
        save={() => {
          choose(false);
          props.save();
        }}
      />
    );
  return (
    <Journal {...props} key={props.screen} wanted={wanted} choose={choose} />
  );
}
