import React, { useState } from "react";
import {
  ArrowUpRight,
  Feather,
  BookOpen,
  MoveRight,
  CornerDownLeft,
} from "lucide-react";
import { BrandLogo } from "../../ui/BrandMark";
import Button from "../../ui/Button";
import { storyText, neighborhood } from "../../features/feed/discovery";
import Contents from "./Contents";
import Manuscript from "./Manuscript";
import "./press.css";

const sections = [
  ["home", "오늘의 특집"],
  ["library", "내 서재"],
  ["taste", "입맛 사전"],
];
export const number = (n) => String(n).padStart(2, "0");

function Issue({ posts, read, bookmark }) {
  const [cover, pick] = useState(0);
  const post = posts[cover] || posts[0];
  const heading = post.tasting?.signature || post.dish;
  return (
    <div className="issue">
      <div className="imprint">
        <span>단골의 식탁　/　{neighborhood(post) || post.place}</span>
        <span>VOL. {number(posts.length - cover)}</span>
      </div>
      <div className="print-cover">
        <Button
          onClick={() => read(post)}
          aria-label={post.dish + " 기사 읽기"}
        >
          {post.img && <img alt={post.dish} src={post.img} />}
          <span>
            <i>오늘의 한 문장{post.sample && "　·　AI 예시 사진"}</i>
            <b>{heading}</b>
          </span>
        </Button>
        {bookmark(post)}
      </div>
      <div className="issue-lede">
        <Button onClick={() => read(post)}>
          {post.place} · {post.dish}
          <ArrowUpRight size={17} />
        </Button>
        <p>{storyText(post)}</p>
      </div>
      <div className="issue-index">
        <h2>이번 호의 식당</h2>
        {posts.map((p, i) => (
          <Button
            key={p.id}
            aria-pressed={post.id === p.id}
            onClick={() => {
              pick(i);
              window.scrollTo(0, 0);
            }}
          >
            <em>{number(i + 1)}</em>
            {p.place}
            <span>{p.dish}</span>
          </Button>
        ))}
      </div>
    </div>
  );
}

function Article({ post, go, openPost, bookmark, edit }) {
  return (
    <div className="press-article">
      <Button onClick={() => go("home")}>
        <CornerDownLeft size={15} /> 특집으로
      </Button>
      <h1>{post.tasting?.signature || post.dish}</h1>
      <div className="imprint">
        {post.place} · {post.dish} {bookmark(post)}
      </div>
      {post.img && <img alt={post.dish} src={post.img} />}
      <p>{storyText(post)}</p>
      {post.tasting?.ingredient && (
        <blockquote>떠올린 재료　{post.tasting.ingredient}</blockquote>
      )}
      <Button onClick={() => openPost(post)}>
        <BookOpen size={17} /> 시식 노트와 댓글
      </Button>
      <Button
        onClick={() => {
          edit({ place: post.place, dish: post.dish, mapInfo: post.mapInfo });
        }}
      >
        내 방식도 쓰기 <MoveRight size={18} />
      </Button>
    </div>
  );
}

export default function Press(props) {
  const { screen, go, tools, compare, posts } = props;
  const reading = posts.find((p) => screen === "story-" + p.id);
  const read = (p) => go("story-" + p.id);
  return (
    <div className="press-app">
      <div className="press-logo">
        {compare}
        <Button onClick={() => go("home")}>
          <BrandLogo />
        </Button>
        {tools}
      </div>
      <div className="press-nav" role="navigation" aria-label="매거진">
        {sections.map(([id, name]) => (
          <Button
            key={id}
            onClick={() => go(id)}
            aria-current={
              (reading ? "home" : screen) === id ? "page" : undefined
            }
          >
            {name}
          </Button>
        ))}
        <Button
          onClick={() => go("write")}
          aria-current={screen === "write" ? "page" : undefined}
        >
          <Feather size={16} />
          기고
        </Button>
      </div>
      {reading ? (
        <Article {...props} post={reading} />
      ) : screen === "write" ? (
        <Manuscript {...props} />
      ) : screen === "library" || screen === "taste" ? (
        <Contents key={screen} {...props} read={read} />
      ) : (
        <Issue {...props} read={read} />
      )}
    </div>
  );
}
