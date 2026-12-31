import React, { useEffect, useRef, useState } from "react";
import { ChevronRight, MessagesSquare, Shuffle } from "lucide-react";
import Button from "../../../ui/Button";
import Photo from "../../../ui/Photo";
import UserInitial from "../../../ui/UserInitial";
import { tastingRows } from "../../meals/tasting/TastingSummary";
import { neighborhood, storyText, ingredientWords } from "../discovery";
import "./talk.css";

function prompts(post) {
  const [first, , texture, finish] = tastingRows(post.tasting || {});
  const choices = new Map();
  for (const [prompt, answer] of [
    ["어떻게 먹어?", storyText(post)],
    ["첫맛은?", first],
    ["식감은?", texture],
    ["어떤 재료가 떠올라?", ingredientWords(post).join(" · ")],
    ["끝맛은?", finish],
  ])
    if (answer) choices.set(prompt, answer);
  return choices;
}

function Thread({ post, next, openPost, bookmark }) {
  const [asked, ask] = useState([]);
  const area = neighborhood(post);
  const choices = prompts(post);
  const log = useRef(null);
  useEffect(() => {
    if (asked.length) log.current.scrollTop = log.current.scrollHeight;
  }, [asked]);
  return (
    <div className="thread">
      <div
        className="talk-log"
        ref={log}
        role="log"
        aria-label="게시물로 보는 문답"
      >
        <div className="talk-ask">
          {area ? area + "에서" : "오늘"} 딱 한 끼만 먹는다면?
        </div>
        <div className="talk-author">
          <UserInitial name={post.author} /> {post.author}의 시식 노트
          {post.localOnly && post.img && " · AI 예시 사진"}
        </div>
        <div className="talk-pick">
          <Button className="talk-link" onClick={() => openPost(post)}>
            {post.img && <Photo priority meal={post} />}
            <span>
              {post.place}
              <b>
                {post.dish} <ChevronRight size={17} />
              </b>
            </span>
          </Button>
          {bookmark(post)}
        </div>
        {post.tasting?.signature && (
          <div className="talk-reply">{post.tasting.signature}</div>
        )}
        {asked.map(
          (q) =>
            choices.has(q) && (
              <React.Fragment key={q}>
                <div className="talk-ask">{q}</div>
                <div className="talk-reply">{choices.get(q)}</div>
              </React.Fragment>
            ),
        )}
      </div>
      <div className="talk-actions">
        {[...choices.keys()]
          .filter((q) => !asked.includes(q))
          .map((q) => (
            <Button key={q} onClick={() => ask([...asked, q])}>
              {q}
            </Button>
          ))}
        {next && (
          <Button className="talk-next" onClick={next}>
            <Shuffle size={16} />
            다른 메뉴
          </Button>
        )}
      </div>
    </div>
  );
}

export default function Talk({ posts, openPost, bookmark }) {
  const [selected, select] = useState(posts[0].id);
  const index = Math.max(
    0,
    posts.findIndex((p) => p.id === selected),
  );
  const post = posts[index];
  const next =
    posts.length > 1
      ? () => select(posts[(index + 1) % posts.length].id)
      : null;
  return (
    <section className="talk" aria-label="한 끼 문답">
      <div className="talk-title">
        <MessagesSquare size={23} />
        <h2>한 끼 문답</h2>
        <span>
          {index + 1} / {posts.length}
        </span>
      </div>
      <Thread key={post.id} {...{ post, next, openPost, bookmark }} />
    </section>
  );
}
