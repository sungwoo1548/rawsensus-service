import React from "react";
import { Bookmark, Heart, Plus, Search } from "lucide-react";
import BrandMark from "../../ui/BrandMark";
import Button from "../../ui/Button";
import { useAccount } from "../sync/AccountContext";

export default function EmptyFeed({
  tab,
  query,
  reset,
  compose,
  login,
  journal,
}) {
  const { user } = useAccount();
  if (tab === 0 && !query)
    return (
      <div className="zero-feed">
        <BrandMark />
        <h2>아직 올라온 식사가 없어요</h2>
        <p>
          {user ? "한 끼를 기록할 때" : "로그인 후 식사를 기록할 때"}
          <br />
          ‘피드에 공개’를 켜면 여기에 게시돼요.
        </p>
        <Button variant="primary" onClick={user ? () => compose() : login}>
          {user ? (
            <>
              <Plus size={18} />
              식사 기록하기
            </>
          ) : (
            "로그인하기"
          )}
        </Button>
        {user && journal && (
          <Button className="pick-meal" onClick={journal}>
            내 식사에서 고르기
          </Button>
        )}
      </div>
    );
  return (
    <div className="zero-feed">
      {query ? <Search /> : tab === 1 ? <Heart /> : <Bookmark />}
      <h2>
        {query
          ? "검색 결과가 없어요"
          : tab === 1
            ? "마음에 드는 한 끼를 찾아보세요"
            : "다시 보고 싶은 식사를 모아보세요"}
      </h2>
      <p>
        {query
          ? "다른 검색어를 입력해 보세요."
          : tab === 1
            ? "하트를 누른 게시물이 여기에 모여요."
            : "북마크한 게시물이 여기에 모여요."}
      </p>
      <Button variant="primary" onClick={reset}>
        전체 피드 보기
      </Button>
    </div>
  );
}
