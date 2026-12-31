import React, { useState } from "react";
import { ChevronsRight, ChevronRight, RotateCw } from "lucide-react";
import Button from "../../ui/Button";
import {
  matches,
  neighborhood,
  storyText,
  ingredientWords,
} from "../../features/feed/discovery";
import { tastingRows } from "../../features/meals/tasting/TastingSummary";
import { Bubble, Messages, Reply, Sender } from "./Messages";
import "./discover.css";

function DishMessage({ post, openPost, bookmark }) {
  return (
    <div className="chat-dish">
      <Button className="chat-open" onClick={() => openPost(post)}>
        {post.img && <img src={post.img} alt={post.dish} />}
        <span>
          {post.place} <ChevronRight size={15} />
        </span>
        <b>{post.dish}</b>
      </Button>
      {bookmark(post)}
    </div>
  );
}

function questions(post) {
  const [first, , texture, finish] = tastingRows(post.tasting || {});
  return [
    ["어떻게 먹어?", storyText(post)],
    ["떠오른 재료는?", ingredientWords(post).join(" · ")],
    ["첫맛은?", first],
    ["식감은?", texture],
    ["끝맛은?", finish],
  ].filter(([, answer]) => answer);
}

function Exchange({
  post,
  ask,
  openPost,
  bookmark,
  index,
  total,
  next,
  query,
  clear,
}) {
  const [asked, add] = useState([]);
  const choices = questions(post);
  const signature = post.tasting?.signature;
  const area = neighborhood(post);
  return (
    <>
      <Messages anchor={asked.length}>
        <Bubble mine>
          {query
            ? "‘" + query + "’로 찾아줘."
            : (area ? area + "에서" : "오늘") + " 뭐 먹을까?"}
        </Bubble>
        <Sender>
          단골의 시식 노트 {post.sample && post.img && "· AI 예시 사진"}
        </Sender>
        <DishMessage {...{ post, openPost, bookmark }} />
        {signature && <Bubble>{signature}</Bubble>}
        {total > 1 && (
          <Button className="chat-next" onClick={next}>
            다른 메뉴 {index + 1}/{total}
            <ChevronsRight size={16} />
          </Button>
        )}
        {asked.map((question) => {
          const answer = choices.find(([q]) => q === question)?.[1];
          return (
            answer && (
              <React.Fragment key={question}>
                <Bubble mine>{question}</Bubble>
                <Bubble>{answer}</Bubble>
              </React.Fragment>
            )
          );
        })}
      </Messages>
      <div className="chat-dock">
        <div className="chat-actions">
          {choices
            .filter(([q]) => !asked.includes(q))
            .slice(0, 3)
            .map(([q]) => (
              <Button key={q} onClick={() => add([...asked, q])}>
                {q}
              </Button>
            ))}
          {query && (
            <Button onClick={clear}>
              <RotateCw size={15} />
              전체
            </Button>
          )}
          {asked.length > 0 && total > 1 && (
            <Button onClick={next}>다른 메뉴</Button>
          )}
        </div>
        {ask}
      </div>
    </>
  );
}

export default function Discover({ posts, openPost, bookmark, go }) {
  const [query, search] = useState("");
  const [value, type] = useState("");
  const [page, pick] = useState(0);
  const found = posts.filter((p) => matches(p, query));
  const index = page % (found.length || 1);
  const post = found[index];
  function find(term) {
    search(term.trim());
    type("");
    pick(0);
  }
  const ask = (
    <Reply
      value={value}
      onChange={type}
      label="메뉴 찾기"
      hint="동네, 음식, 식감으로 찾아보기"
      onSend={() => find(value)}
    />
  );
  if (!post)
    return (
      <>
        <Messages anchor={0}>
          {query && <Bubble mine>‘{query}’로 찾아줘.</Bubble>}
          <Sender>단골 문답</Sender>
          <Bubble>
            {query
              ? "맞는 기록이 없어요. 다른 메뉴나 재료로 찾아볼까요?"
              : "첫 끼를 기록해 볼까요?"}
          </Bubble>
          <div className="chat-actions">
            {query && <Button onClick={() => find("")}>전체 메뉴</Button>}
            <Button onClick={() => go("write")}>식사 기록하기</Button>
          </div>
        </Messages>
        <div className="chat-dock">{ask}</div>
      </>
    );
  return (
    <Exchange
      key={JSON.stringify([post.id, query])}
      {...{ post, openPost, bookmark, index, ask, query }}
      total={found.length}
      next={() => pick(index + 1)}
      clear={() => find("")}
    />
  );
}
