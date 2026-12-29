import TastingSummary from "../meals/tasting/TastingSummary";
import React from "react";
import { Heart, MessageCircle, PenLine, MapPin } from "lucide-react";
import Button from "../../ui/Button";
import UserInitial from "../../ui/UserInitial";
import Photo from "../../ui/Photo";
import BookmarkButton from "../../ui/BookmarkButton";
import { toggleBookmark } from "../guide/bookmarks";
import ScoreSummary from "../meals/ScoreSummary";

export default function FeedCard({
  post,
  ownMeal,
  data,
  save,
  comments,
  compose,
  toast,
  opened,
  show,
  priority,
}) {
  const { id, author, place, dish, time, note, scores } = post;
  const liked = !!data.hearts?.[id];
  const saved = !!data.saved?.includes(id);
  const count = data.comments[id]?.length;
  return (
    <article>
      <div className="who">
        <UserInitial name={author} />
        <div className="byline">
          <b>{author}</b>
          {ownMeal && <small>내 글</small>}
          <span>
            <MapPin size={13} />
            {place}
          </span>
        </div>
        {ownMeal && (
          <Button className="edit-btn" onClick={() => compose(ownMeal)}>
            <PenLine size={15} />
            수정
          </Button>
        )}
        <BookmarkButton
          className="flag"
          label={dish}
          saved={saved}
          size={22}
          onToggle={() => {
            if (toggleBookmark(data, save, id))
              toast(saved ? "저장을 해제했어요." : "저장한 피드에 추가했어요.");
          }}
        />
      </div>
      <Photo priority={priority} key={post.img || id} meal={post} />
      <div className="caption">
        <h2>{dish}</h2>
        <small>{new Date(time).toLocaleDateString("ko-KR")} 게시</small>
        <TastingSummary value={post.tasting} />
        {note && <p>{note}</p>}
        {scores.some(Boolean) && <ScoreSummary scores={scores} />}
        <div className="reactions">
          <Button
            aria-pressed={liked}
            aria-label={dish + " 좋아요"}
            onClick={() =>
              save(({ hearts }) => ({ hearts: { ...hearts, [id]: !liked } }))
            }
          >
            <Heart size={21} fill={liked ? "currentColor" : "none"} />
            좋아요
          </Button>
          <Button
            aria-expanded={opened}
            onClick={() => show(opened ? null : id)}
          >
            <MessageCircle size={20} /> 댓글{count ? " " + count : ""}
          </Button>
        </div>
        {opened && (
          <>
            <small>댓글은 나만 볼 수 있어요.</small>
            {comments(post)}
          </>
        )}
      </div>
    </article>
  );
}
