import React, { useId, useRef } from "react";
import { Bookmark, Check, ChevronDown, House, Info, Users } from "lucide-react";
import { BrandLogo } from "../ui/BrandMark";
import Button from "../ui/Button";

export default function FeedPicker({
  filter,
  pickFeed,
  openCollection,
  manage,
}) {
  const id = useId();
  const menu = useRef(null);
  const isFollowing = filter === "팔로잉";
  return (
    <>
      <Button
        className="rs-logo"
        popoverTarget={id}
        onClick={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          menu.current.style.top = rect.bottom + "px";
        }}
        aria-label={isFollowing ? "팔로잉 피드 선택" : "Rawsensus 피드 선택"}
      >
        {isFollowing ? <b>팔로잉</b> : <BrandLogo />}
        <ChevronDown size={17} />
      </Button>
      <div
        popover="auto"
        className="rs-feed-menu"
        id={id}
        ref={menu}
        onClick={(e) => {
          if (e.target instanceof Element && e.target.closest("button"))
            e.currentTarget.hidePopover();
        }}
      >
        <Button aria-pressed={!isFollowing} onClick={() => pickFeed("전체")}>
          <House />
          전체 피드{!isFollowing && <Check />}
        </Button>
        <Button aria-pressed={isFollowing} onClick={() => pickFeed("팔로잉")}>
          <Users />
          팔로잉{isFollowing && <Check />}
        </Button>
        <Button onClick={() => openCollection(1)}>
          <Bookmark />
          저장한 메뉴
        </Button>
        <Button onClick={manage}>
          <Info />
          로컬 체험 안내
        </Button>
      </div>
    </>
  );
}
