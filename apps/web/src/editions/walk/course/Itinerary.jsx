import React, { useRef, useState, useEffect } from "react";
import {
  ArrowUpRight,
  ChevronUp,
  ChevronDown,
  Route,
  ListOrdered,
  PenLine,
  Utensils,
} from "lucide-react";
import Button from "../../../ui/Button";
import { neighborhood, storyText } from "../../../features/feed/discovery";
import WalkMap from "../WalkMap";
import "./itinerary.css";

export function Photo({ post }) {
  return (
    <span className="course-photo">
      {post.img ? <img src={post.img} alt="" /> : <Utensils size={21} />}
      {post.sample && post.img && <small>AI 예시</small>}
    </span>
  );
}

function Stop({ post, index, active, pick, openPost, revisit }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!active) return;
    const item = ref.current,
      list = item.parentElement;
    const diff = item.offsetTop - list.scrollTop;
    if (diff < 0 || diff + item.offsetHeight > list.clientHeight)
      list.scrollTop =
        item.offsetTop - (list.clientHeight - item.offsetHeight) / 2;
  }, [active, index]);
  return (
    <li
      ref={ref}
      className="course-row"
      aria-current={active ? "step" : undefined}
    >
      <Button
        className="course-stop"
        aria-label={
          index +
          1 +
          "번 " +
          post.place +
          (active ? " 시식 노트 열기" : " 지도에서 선택")
        }
        onClick={() => (active ? openPost(post) : pick(post.id))}
      >
        <span className="course-step">{index + 1}</span>
        <Photo post={post} />
        <span className="course-caption">
          <small>{post.place}</small>
          <strong>{post.dish}</strong>
          {active && <span>{post.tasting?.signature || storyText(post)}</span>}
        </span>
      </Button>
      <div className="course-buttons">
        <Button
          aria-label={post.dish + " 상세 보기"}
          onClick={() => openPost(post)}
        >
          <ArrowUpRight size={19} />
        </Button>
        {active && (
          <Button
            aria-label={post.place + " 방문 기록"}
            onClick={() => revisit(post)}
          >
            <PenLine size={17} />
          </Button>
        )}
      </div>
    </li>
  );
}

export default function Itinerary({
  course,
  active,
  pick,
  customize,
  go,
  openPost,
  revisit,
}) {
  const [folded, fold] = useState(false);
  const area = neighborhood(course[0]?.post || {});
  const title =
    area && course.every((s) => neighborhood(s.post) === area)
      ? area + " 한 바퀴"
      : "나의 산책 코스";
  if (!active)
    return (
      <div className="walk-empty course-blank">
        <p>지도에 첫 방문을 남겨 코스를 만들어보세요.</p>
        <Button variant="primary" onClick={() => go("write")}>
          방문 기록
        </Button>
      </div>
    );
  return (
    <div className="course-home">
      <WalkMap
        places={course}
        active={active.key}
        pick={pick}
        mode="number"
        route
      />
      <section className="course-drawer">
        <div className="course-title">
          <Button
            onClick={() => fold(!folded)}
            aria-expanded={!folded}
            aria-label={folded ? "코스 펼치기" : "코스 접기"}
          >
            <Route size={20} />
            <b>{title}</b>
            <span>{course.length}곳</span>
            {folded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </Button>
          <Button onClick={customize}>
            <ListOrdered size={17} />
            코스 편집
          </Button>
        </div>
        <ol className="course-list">
          {course.map(
            ({ post, key }, index) =>
              (!folded || active.key === key) && (
                <Stop
                  key={key}
                  active={active.key === key}
                  {...{ post, index, pick, openPost, revisit }}
                />
              ),
          )}
        </ol>
      </section>
    </div>
  );
}
