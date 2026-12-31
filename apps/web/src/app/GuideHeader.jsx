import React from "react";
import {
  ArrowLeft,
  Bookmark,
  Heart,
  Info,
  List,
  SlidersHorizontal,
  Menu,
  Search,
  Plus,
  X,
} from "lucide-react";
import Button from "../ui/Button";
import FeedPicker from "./FeedPicker";

function GuideSearch({ query, setQuery }) {
  return (
    <div role="search" className="rs-search">
      <Search size={19} />
      <input
        type="search"
        aria-label="메뉴 검색"
        placeholder="식당, 메뉴, 동네"
        enterKeyHint="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={(e) => {
          if (e.nativeEvent.isComposing) return;
          if (e.key === "Enter") e.currentTarget.blur();
          if (e.key === "Escape") {
            setQuery("");
            e.currentTarget.blur();
          }
        }}
      />
      {query && (
        <Button aria-label="검색어 지우기" onClick={() => setQuery("")}>
          <X size={16} />
        </Button>
      )}
    </div>
  );
}

function Action({ label, Icon, onClick }) {
  return (
    <Button
      className="rs-action"
      aria-label={label}
      title={label}
      onClick={onClick}
    >
      <Icon size={25} strokeWidth={1.9} />
    </Button>
  );
}

function title({ page, repeat, author }) {
  if (page === "trail") return author + "의 기록";
  if (page === "edit") return repeat ? "재방문 기록" : "시식 기록";
  if (page === "visit") return "내 방문 평가";
  if (page === "mine") return "내 기록";
  if (page === "profile") return "프로필";
  return "매장 상세";
}

export default function GuideHeader(props) {
  const { page, back, manage, map, setMap, detail, openCollection, edit } =
    props;
  const feed = page === "discover" && !props.single && !map;
  const explore = page === "compare" || map;
  const writing = (
    <Action label="기록하기" Icon={Plus} onClick={() => edit()} />
  );
  const likes = (
    <Action
      label="좋아요한 메뉴"
      Icon={Heart}
      onClick={() => openCollection(2)}
    />
  );
  return (
    <div
      role="banner"
      className="rs-head"
      data-centered={
        feed || page === "profile" || page === "bites" || undefined
      }
      data-scrolled={props.scrolled || undefined}
    >
      {explore ? (
        <>
          <GuideSearch {...props} />
          {map ? (
            <Action label="목록" Icon={List} onClick={() => setMap(false)} />
          ) : (
            <Action
              label="내 입맛 설정"
              Icon={SlidersHorizontal}
              onClick={props.settings}
            />
          )}
        </>
      ) : feed ? (
        <>
          {writing}
          <FeedPicker {...props} />
          {likes}
        </>
      ) : page === "profile" || page === "bites" ? (
        <>
          {writing}
          <h1>{page === "bites" ? "한입" : "프로필"}</h1>
          {page === "profile" ? (
            <Action
              label="프로필 메뉴"
              Icon={Menu}
              onClick={() => props.modal("profile")}
            />
          ) : (
            <Action
              label="내 입맛 설정"
              Icon={SlidersHorizontal}
              onClick={props.settings}
            />
          )}
        </>
      ) : (
        <>
          <Action label="돌아가기" Icon={ArrowLeft} onClick={back} />
          <h1>{title(props)}</h1>
          <span className="rs-spacer" />
          {page === "mine" && (
            <Action
              label="저장한 메뉴"
              Icon={Bookmark}
              onClick={() => openCollection(1)}
            />
          )}
          {detail ? (
            <Action label="로컬 체험 안내" Icon={Info} onClick={manage} />
          ) : (
            writing
          )}
        </>
      )}
    </div>
  );
}
