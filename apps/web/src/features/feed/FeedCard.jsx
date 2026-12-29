import Button from "../../ui/Button";
import { toggleBookmark } from "../guide/bookmarks";
import React from "react";
import {
  Heart,
  MessageCircle,
  PenLine,
  MapPin,
  ChevronRight,
  LockKeyhole,
} from "lucide-react";
import Portrait from "../../ui/Portrait";
import Photo from "../../ui/Photo";
import BookmarkButton from "../../ui/BookmarkButton";
import ScoreSummary from "../meals/ScoreSummary";
export default function FeedCard({
  m,
  name,
  data,
  save,
  comments,
  edit,
  openGuide,
  toast,
  opened,
  show,
  saved,
  priority,
}) {
  const mine = !!m.time,
    liked = !!data.hearts?.[m.id],
    mark = m.guide || m.id;
  const location = (
    <>
      <MapPin size={13} />
      {m.place}
      {m.area ? " · " + m.area : ""}
    </>
  );
  return (
    <article>
      <div className="who">
        <Portrait index={m.avatar} />
        <div className="byline">
          <b>{mine ? name : m.author}</b>
          <small>
            {mine ? (
              <>
                <LockKeyhole size={11} />
                나만 보기
              </>
            ) : (
              "예시"
            )}
          </small>
          {mine ? (
            <span>{location}</span>
          ) : (
            <Button onClick={() => openGuide(m.guide)}>
              {location}
              <ChevronRight size={13} />
            </Button>
          )}
        </div>
        {mine && (
          <Button
            className="edit-btn"
            onClick={() => edit({ ...m, focusRating: !m.scores.some(Boolean) })}
          >
            <PenLine size={15} />
            {m.scores.some(Boolean) ? "수정" : "평가 추가"}
          </Button>
        )}
        <BookmarkButton
          className="flag"
          label={m.dish}
          saved={saved(m)}
          size={22}
          onToggle={() => {
            if (toggleBookmark(data, save, mark))
              toast(
                saved(m)
                  ? "저장을 해제했어요."
                  : m.guide
                    ? "피드와 가이드에 저장했어요."
                    : "저장한 피드에 추가했어요.",
              );
          }}
        />{" "}
      </div>
      <Photo priority={priority} key={m.photoKey || m.id} meal={m} />
      <div className="caption">
        <h2>{m.dish}</h2>
        {mine && (
          <small>
            {new Date(m.time).toLocaleDateString("ko-KR")}
            {m.likes ? " · 또 먹고 싶어요" : ""}
          </small>
        )}
        {m.note && <p>{m.note}</p>}
        {mine && m.scores.some(Boolean) && <ScoreSummary scores={m.scores} />}
        <div className="reactions">
          <Button
            aria-pressed={liked}
            aria-label={m.dish + " 좋아요"}
            onClick={() =>
              save(({ hearts }) => ({ hearts: { ...hearts, [m.id]: !liked } }))
            }
          >
            <Heart size={21} fill={liked ? "currentColor" : "none"} />
            좋아요
          </Button>
          <Button
            aria-expanded={opened === m.id}
            onClick={() => show(opened === m.id ? null : m.id)}
          >
            <MessageCircle size={20} /> 댓글
            {data.comments[m.id]?.length
              ? " " + data.comments[m.id].length
              : ""}
          </Button>
          {!mine && (
            <Button className="to-note" onClick={() => openGuide(m.guide)}>
              평가 노트 <ChevronRight size={15} />
            </Button>
          )}
        </div>
        {opened === m.id && comments(m)}
      </div>
    </article>
  );
}
