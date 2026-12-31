import React, { lazy, Suspense, useState } from "react";
import { List, Map as MapIcon, PenLine } from "lucide-react";
import Button from "../../ui/Button";
import { toggleBookmark } from "./bookmarks";
import { guidePlaces } from "./guidePlaces";
import useSavedPosts from "./useSavedPosts";
import { MyPlace } from "./MyPlace";
import "./my-guide.css";

const PlaceMap = lazy(() => import("./PlaceMap"));

export default function SavedPlaces({
  data,
  activitySave,
  samples,
  view,
  openGuide,
  compose,
  initial,
  standalone,
}) {
  const [inline, setInline] = useState(false);
  const [all, expand] = useState(false);
  const { posts, loading, error, retry, more } = useSavedPosts(data);
  const groups = guidePlaces(data, posts, samples);
  const locations = groups.filter((g) =>
    g.records.some((r) => r.kind !== "example"),
  );
  const drafts = samples.filter((s) => s.draft);
  const toggle = (item) => toggleBookmark(data, activitySave(item.id), item.id);
  const actions = {
    record: compose,
    open: (entry) => openGuide(entry.id),
    toggle,
  };
  const map = standalone || inline;
  const Header = standalone ? "h1" : "h2";
  return (
    <section
      className={"my-guide" + (standalone ? " map-screen" : "")}
      aria-label={standalone ? "내 식당 지도" : "저장한 식당"}
    >
      <div className="line">
        <Header>
          {standalone ? "내 식당 지도" : "저장한 식당"}{" "}
          <small>{map ? locations.length : groups.length}곳</small>
        </Header>
        <Button
          className="view-switch"
          aria-pressed={inline}
          onClick={() => (standalone ? view("journal") : setInline(!inline))}
        >
          {map ? (
            <>
              <List size={16} />
              {standalone ? "내 식사 보기" : "목록 보기"}
            </>
          ) : (
            <>
              <MapIcon size={16} />
              지도 보기
            </>
          )}
        </Button>
      </div>
      {map && locations.length > 0 && (
        <Suspense fallback={<p role="status">지도를 여는 중이에요…</p>}>
          <PlaceMap {...{ initial, locations, actions, standalone }} />
        </Suspense>
      )}
      {!map &&
        drafts.map((sample) => (
          <Button key={sample.id} className="draft-place" onClick={sample.edit}>
            <PenLine size={15} />
            <span>
              {sample.name} · {sample.dish}
            </span>
            이어서 쓰기
          </Button>
        ))}
      {!map &&
        groups
          .slice(0, all ? groups.length : 3)
          .map((group) => (
            <MyPlace
              key={group.key}
              group={group}
              {...actions}
              locate={
                locations.includes(group) ? () => view("map", group.key) : null
              }
            />
          ))}
      {!map && groups.length > 3 && (
        <Button onClick={() => expand(!all)}>
          {all ? "접기" : "식당 " + (groups.length - 3) + "곳 더 보기"}
        </Button>
      )}
      {loading && <p role="status">저장한 글을 확인하고 있어요…</p>}
      {error && <Button onClick={retry}>저장한 글 다시 불러오기</Button>}
      {more && !loading && !error && (
        <Button onClick={more}>저장한 글 더 찾기</Button>
      )}
      {!loading &&
        !error &&
        !more &&
        !(map ? locations : groups).length &&
        (map ? (
          <div className="empty-places">
            <MapIcon size={36} />
            <p>식사를 기록하거나 피드에서 저장한 식당이 여기에 표시돼요.</p>
            <Button variant="primary" onClick={() => compose()}>
              식사 기록하기
            </Button>
          </div>
        ) : (
          <p>직접 기록한 식사와 피드에서 북마크한 글이 식당별로 모여요.</p>
        ))}
    </section>
  );
}
