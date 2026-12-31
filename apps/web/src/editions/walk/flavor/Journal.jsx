import React from "react";
import { ArrowUpRight, Bookmark, MapPin, Utensils } from "lucide-react";
import { validPoint } from "../../../../shared/mapPoint";
import { palateGroups } from "../../../features/feed/views/palateGroups";
import Button from "../../../ui/Button";
import { useWords, Words, Empty } from "./Words";
import "./journal.css";

function Reading({ words, count }) {
  const { matches, word, group } = words;
  const pairs = palateGroups(matches)
    .filter((g) => g.axis !== group.axis)
    .map((g) => g.words[0]);
  const percent = Math.round((matches.length / count) * 100);
  return (
    <div className="flavor-reading">
      <div>
        {matches.length === group.options.get(group.words[0]).length
          ? "가장 많이 기록한"
          : "내가 기록한"}{" "}
        {group.axis}
      </div>
      <p>
        <b>{word}</b>
        <span>
          {percent}
          <small>%</small>
        </span>
      </p>
      <div className="flavor-bar">
        <div style={{ width: percent + "%" }} />
      </div>
      <div>
        식사 {count}번 중 {matches.length}번
      </div>
      {pairs.length > 0 && (
        <div>
          함께 적은 표현 <b>{pairs.join(" · ")}</b>
        </div>
      )}
    </div>
  );
}

function Meal({ post, locate, openPost, bookmark, axis }) {
  const groups = palateGroups([post]);
  const tags = groups.find((g) => g.axis === axis)?.words || groups[0].words;
  return (
    <li>
      <Button
        onClick={() => openPost(post)}
        aria-label={post.dish + " 시식 노트 보기"}
      >
        {post.img ? (
          <img src={post.img} alt={post.dish} />
        ) : (
          <Utensils size={24} />
        )}
        <span>
          <small>{post.place}</small>
          <b>
            {post.dish} <ArrowUpRight size={15} />
          </b>
          <span>{tags.join(" · ")}</span>
        </span>
      </Button>
      <div>
        {bookmark(post)}
        {validPoint(post.mapInfo?.point) && (
          <Button
            aria-label={post.place + " 지도에서 보기"}
            onClick={() => locate(post)}
          >
            <MapPin size={19} />
          </Button>
        )}
      </div>
    </li>
  );
}

export default function Journal({
  screen,
  meals,
  saved,
  wanted,
  choose,
  go,
  locate,
  openPost,
  bookmark,
}) {
  const taste = screen === "taste";
  const posts = !taste && wanted ? saved : meals;
  const words = useWords(posts, taste);
  return (
    <div className="walk-body flavor-journal">
      {!taste && (
        <div className="flavor-shelf">
          <Button aria-pressed={!wanted} onClick={() => choose(false)}>
            <Utensils size={15} />내 식사 {meals.length}
          </Button>
          <Button aria-pressed={wanted} onClick={() => choose(true)}>
            <Bookmark size={15} />
            저장한 곳 {saved.length}
          </Button>
        </div>
      )}
      <Words title={taste ? "나의 입맛" : "맛으로 찾기"} {...words} />
      {taste && words.word && <Reading words={words} count={meals.length} />}
      {words.matches.length > 0 ? (
        <ul className="flavor-list">
          {words.matches.map((post) => (
            <Meal
              key={post.id}
              {...{ post, locate, openPost, bookmark, axis: words.group.axis }}
            />
          ))}
        </ul>
      ) : (
        <Empty go={go} wanted={!taste && wanted} />
      )}
    </div>
  );
}
