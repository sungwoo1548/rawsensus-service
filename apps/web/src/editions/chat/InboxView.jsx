import React, { useState } from "react";
import { ChevronLeft, ChevronRight, PenLine, Utensils } from "lucide-react";
import Button from "../../ui/Button";
import { storyText } from "../../features/feed/discovery";
import { tastingRows } from "../../features/meals/tasting/TastingSummary";
import { Bubble, Messages, Sender } from "./Messages";
import "./inbox.css";

function Thread({ post, back, openPost }) {
  const observations = tastingRows(post.tasting || {});
  return (
    <>
      <Button className="chat-back" onClick={back}>
        <ChevronLeft size={19} />
        대화함으로
      </Button>
      <Messages anchor={0}>
        <Sender>{post.place}</Sender>
        <Bubble>어떤 메뉴였나요?</Bubble>
        <Bubble mine>{post.dish}</Bubble>
        {post.img && (
          <img className="chat-snapshot" src={post.img} alt={post.dish} />
        )}
        {storyText(post) && (
          <>
            <Bubble>어떻게 먹었나요?</Bubble>
            <Bubble mine>{storyText(post)}</Bubble>
          </>
        )}
        {observations.some(Boolean) && (
          <>
            <Bubble>어떤 맛이 기억에 남았나요?</Bubble>
            <Bubble mine>{observations.filter(Boolean).join(" · ")}</Bubble>
          </>
        )}
      </Messages>
      <div className="chat-dock">
        <Button variant="primary" onClick={() => openPost(post)}>
          시식 노트 열기
          <ChevronRight size={15} />
        </Button>
      </div>
    </>
  );
}

export default function InboxView({ meals, saved, go, openPost }) {
  const [onlySaved, toggle] = useState(false);
  const [opened, select] = useState(null);
  const list = onlySaved ? saved : meals;
  const post = list.find((item) => item.id === opened);
  if (post) return <Thread {...{ post, openPost }} back={() => select(null)} />;
  return (
    <>
      <div className="chat-inbox">
        <h2>대화함</h2>
        <div className="chat-actions">
          <Button aria-pressed={!onlySaved} onClick={() => toggle(false)}>
            내 기록 {meals.length}
          </Button>
          <Button aria-pressed={onlySaved} onClick={() => toggle(true)}>
            저장한 글 {saved.length}
          </Button>
        </div>
        {list.map((item) => (
          <Button
            className="chat-thread"
            onClick={() => select(item.id)}
            key={item.id}
          >
            {item.img ? <img src={item.img} alt="" /> : <Utensils size={25} />}
            <span>
              <b>{item.place}</b>
              <time>
                {new Date(item.time).toLocaleDateString("ko-KR", {
                  month: "numeric",
                  day: "numeric",
                })}
              </time>
              <span>{item.dish}</span>
              <span>{item.tasting?.signature || storyText(item)}</span>
            </span>
          </Button>
        ))}
        {!list.length && (
          <p>
            {onlySaved
              ? "시식 노트에서 저장한 글이 여기에 모여요."
              : "식사 인터뷰를 마치면 대화가 여기에 남아요."}
          </p>
        )}
      </div>
      <div className="chat-dock">
        <Button
          variant="primary"
          onClick={() => go(onlySaved ? "home" : "write")}
        >
          {onlySaved ? (
            "다른 메뉴 찾기"
          ) : (
            <>
              <PenLine size={16} />
              식사 기록하기
            </>
          )}
        </Button>
      </div>
    </>
  );
}
