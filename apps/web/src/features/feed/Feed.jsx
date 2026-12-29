import { tastingText } from "../../../shared/sensory";
import React, { useState } from "react";
import { Map as MapIcon, RefreshCw, Search, X } from "lucide-react";
import Button from "../../ui/Button";
import EmptyFeed from "./EmptyFeed";
import FeedCard from "./FeedCard";
import usePublicFeed from "./usePublicFeed";

export default function Feed({
  data,
  save,
  comments,
  compose,
  openGuide,
  filters,
  setFilters,
  toast,
  login,
  view,
}) {
  const [opened, show] = useState(null);
  const { posts, mine, error, loading, next, load } = usePublicFeed(data);
  const { tab, query, search } = filters;
  const update = (patch) => setFilters({ ...filters, ...patch });
  const term = query.toLowerCase().trim();
  const visible = posts.filter(
    (m) =>
      (tab === 0 ||
        (tab === 1 ? data.hearts?.[m.id] : data.saved?.includes(m.id))) &&
      [m.place, m.dish, m.note, tastingText(m.tasting), m.author]
        .join(" ")
        .toLowerCase()
        .includes(term),
  );
  return (
    <section className="feed" aria-label="공개 피드">
      <div className="feed-tools">
        {["전체", "좋아요", "저장"].map((x, i) => (
          <Button
            key={x}
            aria-pressed={tab === i}
            onClick={() => update({ tab: i })}
          >
            {x}
          </Button>
        ))}
        <Button
          className="feed-map"
          onClick={() => openGuide(tab === 2 ? "map-saved" : "map")}
        >
          <MapIcon size={17} />
          지도
        </Button>
        <Button
          aria-label="피드 새로고침"
          disabled={loading}
          onClick={() => load()}
        >
          <RefreshCw size={18} />
        </Button>
        <Button
          aria-label={search ? "검색 닫기" : "피드 검색"}
          onClick={() => update({ search: !search, query: "" })}
        >
          {search ? <X size={21} /> : <Search size={21} />}
        </Button>
      </div>
      {search && (
        <div className="feed-query">
          <input
            type="search"
            autoFocus
            placeholder="식당, 메뉴, 작성자 검색"
            aria-label="피드 검색어"
            value={query}
            onChange={(e) => update({ query: e.target.value })}
          />
        </div>
      )}
      {!loading && !error && !next && !visible.length && (
        <EmptyFeed
          tab={tab}
          query={term}
          reset={() => update({ tab: 0, query: "", search: false })}
          compose={compose}
          login={login}
          journal={data.meals.length ? () => view("journal") : null}
        />
      )}
      {visible.map((post, index) => (
        <FeedCard
          key={post.id}
          priority={index === 0}
          ownMeal={mine.get(post.id)}
          opened={opened === post.id}
          {...{ post, data, save, comments, compose, toast, show }}
        />
      ))}
      {(loading || error || next) && (
        <div className="feed-status" role="status">
          {loading ? (
            "게시물을 불러오는 중…"
          ) : error ? (
            <>
              <p>피드를 불러오지 못했어요.</p>
              <Button onClick={() => load(next)}>피드 다시 시도</Button>
            </>
          ) : (
            <Button onClick={() => load(next)}>
              {visible.length ? "게시물 더 보기" : "이전 게시물에서 더 찾기"}
            </Button>
          )}
        </div>
      )}
    </section>
  );
}
