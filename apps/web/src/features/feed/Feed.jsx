import { explorePosts, matches, collectionFor } from "./discovery";
import FeedTools from "./FeedTools";
import Sheet from "../../ui/Sheet";
import BookmarkButton from "../../ui/BookmarkButton";
import { toggleBookmark } from "../guide/bookmarks";
import { layoutNumber } from "./views/layout";
import DiscoverSheet from "./DiscoverSheet";
import React, { useState, lazy, Suspense } from "react";

import Button from "../../ui/Button";
import FirstMeal from "./FirstMeal";
import EmptyFeed from "./EmptyFeed";
import FeedCard from "./FeedCard";
import usePublicFeed from "./usePublicFeed";

const Layouts =
  import.meta.env.DEV && import.meta.env.MODE === "development"
    ? lazy(() => import("./views/Layouts"))
    : null;
export default function Feed({
  data,
  activitySave,
  comments,
  compose,
  filters,
  setFilters,
  toast,
  login,
  practiceLink,
  hasDraft,
  view,
}) {
  const [opened, show] = useState(null);
  const { posts, mine, error, loading, next, load } = usePublicFeed(data);
  const [explore, select] = useState(null);
  const index = explorePosts(posts);
  const comparison = !!Layouts && !!data.localPosts?.length;
  const [look, changeLook] = useState(() => layoutNumber() || 1);
  const [detail, setDetail] = useState(null);
  const detailPost = index.byId.get(detail);
  const collection = collectionFor(index, explore);
  const { tab, query, search } = filters;
  const update = (patch) => setFilters({ ...filters, ...patch });
  const term = query.toLowerCase().trim();
  const first = !data.meals.length && !tab && !search;
  const visible = posts.filter(
    (m) =>
      (tab === 0 ||
        (tab === 1 ? data.hearts?.[m.id] : data.saved?.includes(m.id))) &&
      matches(m, term),
  );
  function jump(id) {
    select(null);
    if (detail) {
      setDetail(id);
      return;
    }
    if (!visible.some((post) => post.id === id))
      update({ tab: 0, query: "", search: false });
    requestAnimationFrame(() => {
      const card = document.getElementById("meal-post-" + id);
      card?.scrollIntoView({ block: "start" });
      card?.focus({ preventScroll: true });
    });
  }
  function setLook(n) {
    const url = new URL(location.href);
    url.searchParams.set("look", String(n));
    history.replaceState(history.state, "", url);
    update({ tab: 0, query: "", search: false });
    setDetail(null);
    select(null);
    show(null);
    changeLook(n);
    window.scrollTo(0, 0);
  }
  function bookmark(post, size = 19) {
    const saved = !!data.saved?.includes(post.id);
    return (
      <BookmarkButton
        label={post.dish}
        className="flag"
        size={size}
        saved={saved}
        onToggle={() => {
          if (toggleBookmark(data, activitySave(post.id), post.id))
            toast(saved ? "저장을 해제했어요." : "내 식사에 저장했어요.");
        }}
      />
    );
  }
  const renderPost = (post, position) => (
    <FeedCard
      key={post.id}
      compose={(meal) => {
        setDetail(null);
        compose(meal);
      }}
      priority={position === 0}
      {...{ index, select }}
      ownMeal={mine.get(post.id)}
      opened={opened === post.id}
      save={activitySave(post.id)}
      bookmark={bookmark(post, 22)}
      {...{ post, data, comments, show }}
    />
  );
  const timeline = (
    <>
      <FeedTools {...{ posts, update, tab, query, search, loading, load }} />
      {first && !posts.length && (
        <div className="zero-feed welcome">
          <FirstMeal {...{ compose, practiceLink, data, view, hasDraft }} />
        </div>
      )}
      {!first && !loading && !error && !next && !visible.length && (
        <EmptyFeed
          tab={tab}
          query={term}
          reset={() => update({ tab: 0, query: "", search: false })}
          compose={compose}
          login={login}
          journal={data.meals.length ? () => view("journal") : null}
        />
      )}
      {visible.map(renderPost)}
      {first && posts.length > 0 && (
        <FirstMeal {...{ compose, practiceLink, data, view, hasDraft }} />
      )}
    </>
  );
  return (
    <section className="feed" aria-label="공개 피드">
      {comparison && (
        <Suspense fallback={timeline}>
          <Layouts
            look={look}
            setLook={setLook}
            posts={posts}
            openPost={(post) => setDetail(post.id)}
            bookmark={bookmark}
          >
            {timeline}
          </Layouts>
        </Suspense>
      )}
      {!comparison && timeline}
      {detailPost && !collection && (
        <Sheet title={detailPost.place} close={() => setDetail(null)}>
          <div className="post-detail">{renderPost(detailPost, 0)}</div>
        </Sheet>
      )}
      {collection && (
        <DiscoverSheet {...{ collection, jump }} close={() => select(null)} />
      )}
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
