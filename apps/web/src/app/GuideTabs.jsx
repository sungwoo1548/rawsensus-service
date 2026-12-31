import React from "react";
import { House, MapPinned, Search, SquarePlay } from "lucide-react";
import BrandMark from "../ui/BrandMark";
import Button from "../ui/Button";

function Avatar() {
  return (
    <span className="rs-avatar">
      <BrandMark />
    </span>
  );
}

const tabs = [
  { page: "discover", title: "홈", Icon: House },
  { page: "bites", title: "한입", Icon: SquarePlay },
  { page: "map", title: "지도", Icon: MapPinned },
  { page: "compare", title: "검색", Icon: Search },
  { page: "profile", title: "프로필", Icon: Avatar },
];

export default function GuideTabs({ page, map, single, origin, setMap, go }) {
  const current = map
    ? "map"
    : page === "mine"
      ? "profile"
      : single && origin
        ? origin
        : page;
  return (
    <div role="navigation" className="rs-tabs" aria-label="미식 가이드">
      {tabs.map(({ page: id, title, Icon }) => (
        <Button
          key={id}
          aria-label={title}
          title={title}
          aria-current={id === current ? "page" : undefined}
          onClick={() => (id === "map" ? setMap(true) : go(id))}
        >
          <Icon
            size={26}
            fill={id === current && id === "discover" ? "currentColor" : "none"}
            strokeWidth={id === current ? 2.65 : 1.9}
          />
        </Button>
      ))}
    </div>
  );
}
