import Button from "../../ui/Button";
import React, { useState } from "react";
import { Map as MapIcon, Heart, Search, X, Bookmark } from "lucide-react";
import { entries } from "../guide/catalog";
import FeedCard from "./FeedCard";
const examples = [1, 2, 3, 4, 0].map((n, i) => {
  const x = entries[n];
  return {
    id: "example-" + x.id,
    author: ["면러버", "불과 소금", "초밥산책", "오후 한 끼", "서촌생활"][i],
    dish: x.dish,
    place: x.name,
    area: x.area,
    guide: x.id,
    avatar: i + 1,
    img: x.img,
    note: x.desc,
  };
});
export default function Feed({
  name,
  practiceLink,
  data,
  save,
  comments,
  edit,
  openGuide,
  filters,
  setFilters,
  toast,
}) {
  const [opened, show] = useState(null);
  const { tab, query, search } = filters;
  const update = (patch) => setFilters({ ...filters, ...patch });
  const saved = (m) => data.saved?.includes(m.guide || m.id);
  const visible = [...data.meals, ...examples].filter(
    (m) =>
      (tab === 0 || (tab === 1 ? data.hearts?.[m.id] : saved(m))) &&
      [m.place, m.dish, m.note, m.author || name, m.area]
        .join(" ")
        .toLowerCase()
        .includes(query.toLowerCase().trim()),
  );
  return (
    <section className="feed">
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
      {!visible.length && (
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
                ? "하트를 누른 기록이 여기에 모여요."
                : "책갈피를 누르면 저장돼요. 가이드의 식당도 함께 볼 수 있어요."}
          </p>
          <Button
            variant="primary"
            onClick={() => update({ tab: 0, query: "", search: false })}
          >
            전체 피드 보기
          </Button>
        </div>
      )}
      {visible.map((m, index) => (
        <React.Fragment key={m.id}>
          <FeedCard
            priority={index === 0}
            {...{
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
            }}
          />
          {index === 0 && tab === 0 && !search && practiceLink}
        </React.Fragment>
      ))}{" "}
    </section>
  );
}
