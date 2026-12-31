import React, { useState } from "react";
import { ArrowRight, ChevronRight, RotateCw, Utensils } from "lucide-react";
import Button from "../../../ui/Button";
import Photo from "../../../ui/Photo";
import { neighborhood, storyText } from "../discovery";
import { angle, palateGroups, wordPosition } from "./palateGroups.js";
import "./palate.css";

function Dial({ words, word, choose, post, open }) {
  const degrees = angle(words.indexOf(word), words.length);
  return (
    <div className="palate-wheel">
      <div
        className="palate-needle"
        aria-hidden="true"
        style={{ transform: "rotate(" + degrees + "deg)" }}
      />
      <Button
        className="palate-dish"
        onClick={open}
        aria-label={post.dish + " 시식 노트"}
      >
        {post.img ? (
          <Photo key={post.id} meal={post} priority />
        ) : (
          <Utensils size={46} strokeWidth={1.2} />
        )}
      </Button>
      {words.map((item, i) => (
        <Button
          key={item}
          className="palate-word"
          style={wordPosition(i, words.length)}
          aria-pressed={word === item}
          onClick={() => choose(item)}
        >
          <span>{item}</span>
        </Button>
      ))}
    </div>
  );
}

function Result({ post, open, bookmark, matches, step, next, ingredient }) {
  return (
    <div className="palate-result" aria-live="polite">
      <div className="palate-place">
        {[neighborhood(post), post.place].filter(Boolean).join(" · ")}
      </div>
      <Button className="palate-name" onClick={open}>
        {post.dish} <ChevronRight size={19} />
      </Button>
      {bookmark(post)}
      {ingredient && <small>먹으면서 떠올린 재료 · {ingredient}</small>}
      {post.tasting?.signature && <strong>“{post.tasting.signature}”</strong>}
      {storyText(post) && <p>{storyText(post)}</p>}
      <div className="palate-by">
        <span>
          {post.localOnly && post.sample !== false
            ? "내 글 · 로컬" + (post.img ? " · AI 예시 사진" : "")
            : post.author}
        </span>
        {matches > 1 && (
          <Button onClick={next}>
            다음 메뉴 {step + 1}/{matches}
            <ArrowRight size={16} />
          </Button>
        )}
      </div>
    </div>
  );
}

export default function Palate({ posts, openPost, bookmark }) {
  const [choice, select] = useState({ axis: "", word: "", step: 0 });
  const groups = palateGroups(posts);
  const result = React.useRef(null);
  const group = groups.find((item) => item.axis === choice.axis) || groups[0];
  if (!group) return null;
  const { axis, words, options } = group;
  const word = options.has(choice.word) ? choice.word : words[0];
  const matched = options.get(word);
  const step = choice.step % matched.length;
  const post = matched[step];
  const start = Math.floor(words.indexOf(word) / 6) * 6;
  const choose = (item) => {
    select({ axis, word: item, step: 0 });
    requestAnimationFrame(() =>
      result.current
        ?.querySelector(".palate-result")
        ?.scrollIntoView({ block: "nearest" }),
    );
  };
  const open = () => openPost(post);

  return (
    <section className="palate" ref={result}>
      <h2>오늘 뭐가 당겨요?</h2>
      <div className="palate-axes">
        {groups.map((item) => (
          <Button
            key={item.axis}
            aria-pressed={axis === item.axis}
            onClick={() =>
              select({ axis: item.axis, word: item.words[0], step: 0 })
            }
          >
            {item.axis}
          </Button>
        ))}
        {words.length > 6 && (
          <Button
            aria-label={"다른 " + axis + " 보기"}
            onClick={() => choose(words[start + 6] || words[0])}
          >
            <RotateCw size={17} />
          </Button>
        )}
      </div>
      <Dial
        words={words.slice(start, start + 6)}
        {...{ word, choose, post, open }}
      />
      <Result
        {...{ post, open, bookmark, step }}
        ingredient={axis === "재료" && word}
        matches={matched.length}
        next={() => select({ axis, word, step: (step + 1) % matched.length })}
      />
    </section>
  );
}
