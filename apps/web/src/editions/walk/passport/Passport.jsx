import React from "react";
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Stamp,
  ArrowUpRight,
} from "lucide-react";
import { storyText } from "../../../features/feed/discovery";
import Button from "../../../ui/Button";
import WalkMap from "../WalkMap";
import { house, collect, Photograph, Seal } from "./Stamps";
import Register from "./Register";
import Book from "./Book";
import "./passport.css";

function VisitTicket({ visits, openPost, revisit, bookmark }) {
  const post = visits[0];
  return (
    <>
      <div className="passport-ticket">
        <Button className="passport-detail" onClick={() => openPost(post)}>
          <Photograph post={post} />
          <span>
            <span>
              {post.place} <ArrowUpRight size={15} />
            </span>
            <b>{post.dish}</b>
            <span>
              {post.tasting?.signature || storyText(post) || "시식 노트 보기"}
            </span>
          </span>
        </Button>
        {bookmark(post)}
        <Seal count={visits.length} time={post.time} />
      </div>
      <div className="passport-foot">
        <Button onClick={() => openPost(post)}>
          최근 방문 노트 <ArrowUpRight size={16} />
        </Button>
        <Button variant="primary" onClick={() => revisit(post)}>
          <Stamp size={17} />
          재방문 기록
        </Button>
      </div>
    </>
  );
}

function Cover(props) {
  const { places, selected, pick, groups, go, meals } = props;
  const pins = places.map((p) => ({
    ...p,
    label: (groups.get(house(p.post))?.length || 0) + "회",
  }));
  const i = Math.max(
    0,
    pins.findIndex((p) => p.key === selected),
  );
  const active = pins[i];
  const step = (offset) =>
    pick(pins[(i + offset + pins.length) % pins.length].key);
  return (
    <div className="passport-cover">
      <WalkMap places={pins} active={active?.key} pick={pick} mode="stamp" />
      <div className="passport-paper">
        <div className="passport-spine">
          <Button onClick={() => go("library")}>
            <BookOpen size={20} />
            단골 여권
            <span>
              {groups.size}곳 · {meals.length}회
            </span>
          </Button>
          {pins.length > 1 && (
            <>
              <Button aria-label="이전 식당" onClick={() => step(-1)}>
                <ChevronLeft size={18} />
              </Button>
              <span aria-live="polite">
                {i + 1} / {pins.length}
              </span>
              <Button aria-label="다음 식당" onClick={() => step(1)}>
                <ChevronRight size={18} />
              </Button>
            </>
          )}
        </div>
        {active ? (
          <VisitTicket {...props} visits={groups.get(house(active.post))} />
        ) : (
          <div className="walk-empty">
            <p>지도에 위치를 남기면 여기에 도장이 찍혀요.</p>
            <Button
              variant="primary"
              onClick={() => go(meals.length ? "library" : "write")}
            >
              {meals.length ? "내 여권 보기" : "첫 방문 기록"}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function Passport(props) {
  const groups = collect(props.meals);
  if (props.screen === "home") return <Cover {...props} groups={groups} />;
  if (props.screen === "write") return <Register {...props} groups={groups} />;
  return <Book key={props.screen} {...props} groups={groups} />;
}
