import React, { useState } from "react";
import {
  ArrowRight,
  ListOrdered,
  MapPin,
  MapPinPlus,
  Route,
} from "lucide-react";
import Button from "../../../ui/Button";
import { Photo } from "./Itinerary";

function Meal({ post, course, places, bookmark, locate, patch, openPost }) {
  const id = String(post.mapInfo?.point);
  const order = course.map((place) => String(place.point));
  const inCourse = order.includes(id);
  const mapped = places.some((place) => String(place.point) === id);
  const show = () => {
    if (!inCourse && !patch({ course: [...order, id] })) return;
    locate(post);
  };
  return (
    <li>
      <div className="course-meta">
        <time>
          {new Date(post.time).toLocaleDateString("ko-KR", {
            year: "numeric",
            month: "short",
            day: "numeric",
          })}
        </time>
        {mapped ? (
          <Button onClick={show}>
            {inCourse ? (
              <>
                <MapPin size={14} />
                {order.indexOf(id) + 1}번 코스 보기
              </>
            ) : (
              <>
                <MapPinPlus size={14} />
                코스에 추가
              </>
            )}
          </Button>
        ) : (
          "핀 미지정"
        )}
      </div>
      <div className="course-row">
        <Button className="course-stop" onClick={() => openPost(post)}>
          <Photo post={post} />
          <span className="course-caption">
            <small>{post.place}</small>
            <strong>{post.dish}</strong>
            <span>{post.tasting?.signature || post.note}</span>
          </span>
        </Button>
        {bookmark(post)}
      </div>
    </li>
  );
}

export default function Journal(props) {
  const { course, meals, saved, customize, go } = props;
  const [wanted, choose] = useState(false);
  const items = wanted ? saved : meals;
  return (
    <div className="walk-body">
      <div className="walk-lead">
        <span>나의 발자취</span>
        <h1>걸어온 길과 한 끼</h1>
      </div>
      {!!course.length && (
        <div className="course-ticket">
          <Button onClick={() => go("home")}>
            <Route size={18} />내 산책 코스 · {course.length}곳
            <ArrowRight size={18} />
          </Button>
          <Button onClick={customize}>
            <ListOrdered size={16} />
            편집
          </Button>
          <div>
            {course.map(({ key, name }, i) => (
              <span key={key}>
                {i ? " → " : ""}
                {name}
              </span>
            ))}
          </div>
        </div>
      )}
      <div className="walk-pills">
        <Button aria-pressed={!wanted} onClick={() => choose(false)}>
          방문 기록 {meals.length}
        </Button>
        <Button aria-pressed={wanted} onClick={() => choose(true)}>
          저장한 메뉴 {saved.length}
        </Button>
      </div>
      <ul className="course-history">
        {items.map((post) => (
          <Meal key={post.id} {...props} post={post} />
        ))}
      </ul>
      {!items.length && (
        <div className="walk-empty">
          <p>
            {wanted
              ? "방문 기록에서 책갈피를 눌러보세요."
              : "첫 방문을 기록해보세요."}
          </p>
          <Button
            variant="primary"
            onClick={() => (wanted ? choose(false) : go("write"))}
          >
            방문 기록
          </Button>
        </div>
      )}
    </div>
  );
}
