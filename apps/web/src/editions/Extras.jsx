import React from "react";
import { Heart, PenLine, ChevronRight } from "lucide-react";
import Button from "../ui/Button";
import Sheet from "../ui/Sheet";
import Practice, { PracticeLink } from "../features/practice/Practice";
import { practiceStats } from "../features/practice/practiceCatalog";
import Comments from "../features/meals/Comments";
import TastingSummary from "../features/meals/tasting/TastingSummary";
import { TasteSteps } from "../features/taste/Taste";
import { products } from "../features/taste/products";
import { storyText } from "../features/feed/discovery";
import { screens, titles } from "./catalog";

function Post({ post, edit, data, patch, bookmark }) {
  const liked = !!data.hearts[post.id];
  return (
    <div className="studio-detail">
      {post.img && <img alt={post.dish} src={post.img} />}
      <div className="studio-meta">
        <strong>{post.place}</strong>
        {bookmark(post)}
      </div>
      <p>{storyText(post)}</p>
      <TastingSummary value={post.tasting} />
      {post.sample && <small>로컬 예시 · AI로 만든 메뉴 사진</small>}
      <div className="studio-meta">
        <Button
          aria-pressed={liked}
          onClick={() =>
            patch(({ hearts }) => ({
              hearts: { ...hearts, [post.id]: !liked },
            }))
          }
        >
          <Heart size={18} fill={liked ? "currentColor" : "none"} />
          좋아요
        </Button>
        <Button onClick={() => edit(post)}>
          <PenLine size={16} />
          기록 수정
        </Button>
      </div>
      <Comments m={post} name="나" data={data} save={patch} />
    </div>
  );
}

export default function Extras(props) {
  const { panel, open, post, title, go, data, patch } = props;
  if (!panel) return null;
  const close = () => open("");
  const practice = () => open("practice");
  if (panel === "practice")
    return <Practice data={data} save={patch} close={close} />;
  if (panel === "quiz")
    return (
      <Sheet title="내 취향" close={close}>
        <div className="studio-quiz">
          <TasteSteps
            data={data}
            products={products}
            save={patch}
            practice={practice}
            view={() => go("taste")}
          />
        </div>
      </Sheet>
    );
  if (panel === "post" && post)
    return (
      <Sheet title={post.dish} close={close}>
        <Post {...props} />
      </Sheet>
    );
  const training = practiceStats(data);
  return (
    <Sheet title={title} close={close}>
      <div className="studio-tools">
        <strong>
          내 식사 {data.meals.length}건 · 저장 {data.saved.length}건 ·{" "}
          {data.meals.length * 10 + training.points} P
        </strong>
        <p>
          다섯 시안은 이 브라우저의 연습 기록을 함께 써요. 실제 계정과 공개
          피드에는 반영되지 않아요.
        </p>
        {screens.map((id, i) => (
          <Button key={id} onClick={() => go(id)}>
            {titles[i]}
            <ChevronRight size={17} />
          </Button>
        ))}
        <Button onClick={() => open("quiz")}>
          입맛 찾기
          <ChevronRight size={17} />
        </Button>
        <PracticeLink data={data} open={practice} />
        <a href={props.board}>다섯 앱 비교</a>
        <a href="/">기존 서비스로 돌아가기</a>
      </div>
    </Sheet>
  );
}
