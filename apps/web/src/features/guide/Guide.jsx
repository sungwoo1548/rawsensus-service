import Button from "../../ui/Button";
import { toggleBookmark } from "./bookmarks";
import "./guide-tools.css";
import { entries } from "./catalog";
import GuideDetail from "./GuideDetail";
import BookmarkButton from "../../ui/BookmarkButton";
import React, { useState, lazy, Suspense, useRef } from "react";
import {
  ArrowRight,
  ArrowLeft,
  Bookmark,
  Map as MapIcon,
  List,
} from "lucide-react";
const PlaceMap = lazy(() => import("./PlaceMap"));
export default function Guide({
  data,
  save,
  view,
  record,
  initial,
  back,
  fromTaste,
}) {
  const [focusId, focusPlace] = useState(
    initial?.startsWith("map:") ? initial.slice(4) : null,
  );
  const [index, setIndex] = useState(0),
    [detail, show] = useState(() => entries.find((x) => x.id === initial)),
    [only, filter] = useState(initial === "map-saved"),
    [mapMode, setMap] = useState(
      !!focusId || initial === "map" || initial === "map-saved",
    );
  const scrollAt = useRef(0);
  const featured = entries[index],
    list = data.saved || [],
    saved = (x) => list.includes(x.id);
  const toggle = (place) => toggleBookmark(data, save, place.id);
  const bookmark = (x) => (
    <BookmarkButton
      label={x.name}
      saved={saved(x)}
      onToggle={() => toggle(x)}
    />
  );
  const open = (x) => {
    if (x) scrollAt.current = window.scrollY;
    show(x);
    requestAnimationFrame(() => window.scrollTo(0, x ? 0 : scrollAt.current));
  };
  const direct = !mapMode && entries.some((x) => x.id === initial);
  const visible = only
    ? entries.filter(saved)
    : entries.filter((x) => x.id !== featured.id);
  return (
    <>
      {detail && (
        <GuideDetail
          {...{
            detail,
            direct,
            back,
            open,
            fromTaste,
            mapMode,
            focusPlace,
            setMap,
            show,
            record,
            bookmark,
          }}
        />
      )}
      <div
        hidden={!!detail && !mapMode}
        className={detail && mapMode ? "map-away" : undefined}
        inert={!!detail}
      >
        <div className="guide-tools">
          <Button aria-pressed={!mapMode} onClick={() => setMap(false)}>
            <List size={17} />
            목록
          </Button>
          <Button aria-pressed={mapMode} onClick={() => setMap(true)}>
            <MapIcon size={17} />
            지도
          </Button>
          <Button aria-pressed={only} onClick={() => filter(!only)}>
            <Bookmark size={16} fill={only ? "currentColor" : "none"} />
            {only ? "전체 보기" : "저장한 곳 " + entries.filter(saved).length}
          </Button>
        </div>
        {mapMode ? (
          <Suspense
            fallback={
              <p className="wrap" role="status">
                지도를 여는 중이에요…
              </p>
            }
          >
            <PlaceMap
              initialSelection={focusId}
              places={only ? entries.filter(saved) : entries}
              savedIds={list}
              onOpen={open}
              onSave={toggle}
            />
          </Suspense>
        ) : (
          <>
            {!only && (
              <section
                className="cover"
                style={{
                  backgroundImage:
                    "linear-gradient(90deg, #100e0adc, #100e0a8c 65%, #100e0a40),linear-gradient(0deg,#11090077,transparent 45%),url(" +
                    featured.img +
                    ")",
                }}
              >
                <div className="wrap">
                  <div className="eyebrow">
                    SEOUL　 /　 WINTER EDITION　　01
                  </div>
                  <h1>{featured.title}</h1>
                  <p>{featured.desc}</p>
                  <Button className="read" onClick={() => open(featured)}>
                    평가 노트 읽기 <ArrowRight size={19} />
                  </Button>
                  <div className="controls">
                    <Button
                      aria-label="이전 식당"
                      onClick={() =>
                        setIndex((index + entries.length - 1) % entries.length)
                      }
                    >
                      <ArrowLeft />
                    </Button>
                    {String(index + 1).padStart(2, "0")}　/　
                    {String(entries.length).padStart(2, "0")}
                    <Button
                      aria-label="다음 식당"
                      onClick={() => setIndex((index + 1) % entries.length)}
                    >
                      <ArrowRight />
                    </Button>
                  </div>
                  <small>
                    {featured.area}　·　{featured.name}　 /　가상 식당
                  </small>
                </div>
              </section>
            )}
            <section className="collection wrap">
              <div className="line">
                <h2>{only ? "저장한 식당" : "서울의 식탁"}</h2>
              </div>
              <div className="tiles">
                {visible.map((x) => (
                  <div key={x.id}>
                    <Button className="tile" onClick={() => open(x)}>
                      <img src={x.img} alt={x.dish} />
                      <small>
                        {x.area}　·　{x.kind}
                      </small>
                      <h3>{x.name}</h3>
                      {x.dish}
                    </Button>
                    {bookmark(x)}
                  </div>
                ))}
              </div>
              {!visible.length && (
                <p>사진 오른쪽의 책갈피를 누르면 이곳에 모입니다.</p>
              )}
              <Button className="start" onClick={() => view("taste")}>
                나의 입맛 알아보기 <ArrowRight size={18} />
              </Button>
            </section>
          </>
        )}
      </div>
    </>
  );
}
