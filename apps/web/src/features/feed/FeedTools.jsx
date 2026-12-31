import React from "react";
import { ChevronRight, RefreshCw, Search, X } from "lucide-react";
import Button from "../../ui/Button";
import FeedSearch from "./FeedSearch";

export default function FeedTools({
  posts,
  update,
  tab,
  query,
  search,
  loading,
  load,
}) {
  return (
    <>
      <div className="feed-tools">
        {["발견", "좋아요", "저장"].map((x, i) => (
          <Button
            key={x}
            aria-pressed={tab === i}
            onClick={() => update({ tab: i })}
          >
            {x}
          </Button>
        ))}
        <Button
          aria-label="피드 새로고침"
          disabled={loading}
          onClick={() => load()}
        >
          <RefreshCw size={18} />
        </Button>
        <Button
          className="search-toggle"
          aria-label={search ? "검색 닫기" : "피드 검색"}
          onClick={() => update({ search: !search, query: "" })}
        >
          {search ? (
            <X size={21} />
          ) : (
            <>
              <Search size={16} /> 동네·메뉴
            </>
          )}
        </Button>
      </div>
      {!tab && !search && (
        <a className="guide-trial" href="/">
          새 가이드로 돌아가기 <ChevronRight size={16} />
        </a>
      )}
      {search && <FeedSearch {...{ posts, query, update }} />}
    </>
  );
}
