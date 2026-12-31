import React, { useState } from "react";
import {
  Heart,
  MessageCircle,
  PenLine,
  ChevronDown,
  NotebookText,
  MapPin,
} from "lucide-react";
import Button from "../../ui/Button";
import UserInitial from "../../ui/UserInitial";
import ScoreSummary from "../meals/ScoreSummary";
import TastingSummary, { tastingRows } from "../meals/tasting/TastingSummary";
import StoryCover from "./StoryCover";
import DishClues from "./DishClues";
import { storyText } from "./discovery";
import "./feed-card.css";

export default function FeedCard({
  post,
  ownMeal,
  data,
  save,
  comments,
  compose,
  bookmark,
  opened,
  show,
  priority,
  index,
  select,
}) {
  const { id, author, place, dish, time, scores } = post;
  const note = storyText(post);
  const liked = !!data.hearts?.[id];
  const count = data.comments[id]?.length;
  const [full, read] = useState(false);
  const [details, expand] = useState(false);
  const tasting = { ...post.tasting, signature: undefined };
  const rated = scores.some(Boolean);
  const canOpen = rated || tastingRows(tasting).some(Boolean);
  const explore = (kind, word = "") => select({ origin: id, kind, word });
  return (
    <article className="post" id={"meal-post-" + id} tabIndex={-1}>
      <StoryCover {...{ post, priority, bookmark, explore, index }} />
      <div className="caption">
        <div className="dish-line">
          <h2>{dish}</h2>
          <span>
            <MapPin size={15} />
            {place}
          </span>
        </div>
        {note && (
          <p className="tip">
            {note.length > 155 && !full
              ? note.slice(0, 155).trimEnd() + "…"
              : note}
            {note.length > 155 && (
              <Button onClick={() => read(!full)} aria-expanded={full}>
                {full ? "접기" : "더 읽기"}
              </Button>
            )}
          </p>
        )}
        <DishClues {...{ post, index, explore }} />
        <div className="who">
          <UserInitial name={author} />
          <div className="byline">
            <b>{author}</b>
            {ownMeal && (
              <small>{post.localOnly ? "내 글 · 로컬" : "내 글"}</small>
            )}
            <time dateTime={new Date(time).toISOString()}>
              {new Date(time).toLocaleDateString("ko-KR")}
              {import.meta.env.DEV &&
                post.localOnly &&
                post.img &&
                " · AI 예시 사진"}
            </time>
          </div>
          {ownMeal && (
            <Button className="edit-btn" onClick={() => compose(ownMeal)}>
              <PenLine size={14} />
              수정
            </Button>
          )}
        </div>
        <div className="reactions">
          <Button
            aria-pressed={liked}
            aria-label={dish + " 좋아요"}
            onClick={() =>
              save(({ hearts }) => ({ hearts: { ...hearts, [id]: !liked } }))
            }
          >
            <Heart size={20} fill={liked ? "currentColor" : "none"} />
            좋아요
          </Button>
          <Button
            aria-expanded={opened}
            onClick={() => show(opened ? null : id)}
          >
            <MessageCircle size={19} /> 댓글{count ? " " + count : ""}
          </Button>
          {canOpen && (
            <Button
              aria-expanded={details}
              className="show-tasting"
              onClick={() => expand(!details)}
            >
              <NotebookText size={17} />
              시식 노트
              <ChevronDown size={15} />
            </Button>
          )}
        </div>
        {canOpen && (
          <div className="post-notes" hidden={!details}>
            <TastingSummary value={tasting} />
            {rated && <ScoreSummary scores={scores} showPending />}
          </div>
        )}
        {opened && (
          <>
            <small>댓글은 나만 볼 수 있어요.</small>
            {comments(post)}
          </>
        )}
      </div>
    </article>
  );
}
