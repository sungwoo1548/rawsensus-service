import React, { useState } from "react";
import { ArrowUpRight, Images, Utensils } from "lucide-react";
import Button from "../../../ui/Button";
import Photo from "../../../ui/Photo";
import { ingredientWords, neighborhood, storyText } from "../discovery";
import "./album.css";

const printNumber = (n) => String(n).padStart(2, "0");

function Print({ post, number, cover, priority, openPost, bookmark }) {
  const tip = post.tasting?.signature?.trim();
  return (
    <div className="album-print">
      <Button onClick={() => openPost(post)} className="album-open">
        <span className="album-picture">
          {post.img ? (
            <Photo meal={post} priority={priority} />
          ) : (
            <Utensils size={34} strokeWidth={1.3} aria-hidden />
          )}
          <span className="album-index" aria-hidden>
            {printNumber(number)}
          </span>
        </span>
        <b>{post.dish}</b>
        <span className="album-place">{post.place}</span>
        {cover && tip && <span className="album-tip">“{tip}”</span>}
      </Button>
      {bookmark(post)}
    </div>
  );
}

function MarginNote({ post, openPost, number }) {
  const ingredients = ingredientWords(post).join(" · ");
  const story = storyText(post);
  if (!story && !ingredients) return null;
  return (
    <Button className="album-note" onClick={() => openPost(post)}>
      <span className="album-byline" aria-live="polite">
        <em>{printNumber(number)}</em>
        <span>{ingredients ? "떠올린 재료 · " + ingredients : post.place}</span>
        <ArrowUpRight size={18} aria-hidden />
      </span>
      {story && <span className="album-excerpt">{story}</span>}
    </Button>
  );
}

export default function Album({ posts, openPost, bookmark }) {
  const [front, setFront] = useState(0);
  const count = posts.length;
  if (!count) return null;
  const area = neighborhood(posts[0]);
  const sameArea = area && posts.every((post) => neighborhood(post) === area);
  const start = front % count;
  const ordered = [...posts.slice(start), ...posts.slice(0, start)];
  const sheets = [];
  for (let i = 0; i < count; i += 3) {
    const page = ordered.slice(i, i + 3);
    const numberAt = (j) => ((start + i + j) % count) + 1;
    const demos = page.flatMap((post, j) =>
      post.localOnly && post.img ? [printNumber(numberAt(j))] : [],
    );
    sheets.push(
      <div className="album-page" key={i}>
        <div className="album-grid">
          {page.map((post, j) => (
            <Print
              key={post.id}
              post={post}
              number={numberAt(j)}
              cover={j === 0}
              priority={i === 0 && j === 0}
              openPost={openPost}
              bookmark={bookmark}
            />
          ))}
        </div>
        <MarginNote post={page[0]} number={numberAt(0)} openPost={openPost} />
        {demos.length > 0 && (
          <span className="album-proof">
            {demos.join(" · ")} ｜ 로컬 미리보기 · AI 예시 사진
          </span>
        )}
      </div>,
    );
  }
  return (
    <section className="album">
      <div className="album-heading">
        <h2>{sameArea ? area + "의 식탁" : "한 끼 사진첩"}</h2>
        {count > 1 && (
          <Button onClick={() => setFront((n) => (n + 1) % count)}>
            <Images size={16} aria-hidden />
            표지 넘기기
          </Button>
        )}
      </div>
      {sheets}
    </section>
  );
}
