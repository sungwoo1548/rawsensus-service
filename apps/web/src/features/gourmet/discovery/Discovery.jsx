import React, { useEffect } from "react";
import { ChevronRight, Users, X } from "lucide-react";
import Button from "../../../ui/Button";
import { venues } from "../venue";
import { Explore, SearchMode } from "./Explore";
import Stream from "../stream/Stream";
import DishCard from "./DishCard";
import DishMap from "./DishMap";
import { visibleItems, reference, count } from "./taste";
import { Photo, source } from "./Hero";
import "./discovery.css";
import "./immersive.css";

function Row({ item, selected, openDish, comparing }) {
  const text = count(item)
    ? reference(item) +
      (count(item) > 1 ? " 느낀 사람이 많아요." : " 느꼈어요.")
    : item.tip ||
      (item.unanswered
        ? "아직 비교할 평가가 없어요."
        : reference(item) + " 느꼈어요. (집계 제외)");
  return (
    <Button
      className="gd-row"
      aria-current={selected || undefined}
      onClick={() => openDish(item.id)}
    >
      <Photo item={item} />
      <span>
        <small>
          {[source(item), comparing ? item.place : item.name, item.vibe]
            .filter(Boolean)
            .join(" · ")}
        </small>
        <strong>{comparing ? item.name : item.place}</strong>
        <em>
          {item.texture && item.texture + " · "}
          {text}
        </em>
      </span>
      <ChevronRight size={17} />
    </Button>
  );
}

export default function Discovery(props) {
  const { page, filter, setFilter, setQuery, select, map, settings, openDish } =
    props;
  const explore = page === "compare";
  const comparing = explore && !props.searching;
  const gallery = comparing && !props.results && !map;
  const filters = ["전체", "혼밥", "내 기준", "저장"];
  const showFilters = (explore || map) && filters.includes(filter);
  const items = visibleItems(props);
  const results = comparing ? items : venues(items);
  const item = items.find((dish) => dish.id === props.item?.id) ?? items[0];
  useEffect(() => {
    if (item && item.id !== props.item?.id) select(item.id);
  }, [item, props.item, select]);

  if (props.feed && items.length) return <Stream {...props} items={items} />;
  if (props.feed && filter === "팔로잉")
    return (
      <section className="gd-page gd-empty gd-follow">
        <Users size={38} strokeWidth={1.6} />
        <h2>단골의 다음 한 끼가 궁금하다면</h2>
        <p>평가자를 팔로우하면 그 사람의 시식 기록만 모아 볼 수 있어요.</p>
        <Button variant="primary" onClick={() => props.go("trail")}>
          평가자 둘러보기
        </Button>
        <Button className="gd-soft" onClick={() => props.pickFeed("전체")}>
          전체 피드 보기
        </Button>
      </section>
    );
  return (
    <section
      className="gd-page"
      data-map={map || undefined}
      aria-label={comparing ? "한눈에 비교" : "매장 발견"}
    >
      {explore && !map && <SearchMode {...props} gallery={gallery} />}
      {showFilters ? (
        <div className="gd-choices" role="group" aria-label="메뉴 필터">
          {filters.map((value) => (
            <Button
              key={value}
              aria-pressed={value === filter}
              onClick={() => setFilter(value)}
            >
              {value}
            </Button>
          ))}
        </div>
      ) : null}
      {!showFilters && filter !== "전체" && (
        <Button className="gd-clear" onClick={() => setFilter("전체")}>
          {filter === "발자취" ? props.author + "의 메뉴" : filter} 필터 해제{" "}
          <X size={14} />
        </Button>
      )}
      {!item ? (
        <div className="gd-empty" role="status">
          <p>
            {filter === "저장" && !props.saved.length
              ? "메뉴 사진의 책갈피를 눌러 저장해 보세요."
              : "조건에 맞는 메뉴가 없어요."}
          </p>
          <Button
            onClick={() => {
              setQuery("");
              setFilter("전체");
            }}
          >
            전체 메뉴 보기
          </Button>
        </div>
      ) : (
        <>
          {map ? (
            <DishMap {...{ items, item, select }}>
              <DishCard
                {...props}
                allItems={props.items}
                items={items}
                item={item}
              />
            </DishMap>
          ) : gallery ? (
            <Explore items={items} openDish={openDish} />
          ) : comparing || props.searching ? (
            <>
              {comparing ? (
                <p className="gd-sub">
                  메뉴 {items.length}개 · 내 입맛 기준으로 맵기와 짠맛을
                  비교해요.
                </p>
              ) : (
                <h3>매장 {results.length}곳</h3>
              )}
              {results.map((dish) => (
                <Row
                  key={dish.id}
                  comparing={comparing}
                  item={dish}
                  selected={dish.id === item.id}
                  openDish={openDish}
                />
              ))}
            </>
          ) : (
            <DishCard
              {...props}
              allItems={props.items}
              items={items}
              item={item}
            />
          )}
        </>
      )}
      {comparing && !map && !gallery && (
        <Button className="gd-soft gd-settings" onClick={() => settings()}>
          내 입맛 기준 바꾸기 <ChevronRight size={16} />
        </Button>
      )}
    </section>
  );
}
