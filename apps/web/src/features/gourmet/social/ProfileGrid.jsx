import React from "react";
import { Grid3X3, Heart, Bookmark } from "lucide-react";
import Button from "../../../ui/Button";
import BrandMark from "../../../ui/BrandMark";
import { Photo } from "../discovery/Hero";
import "./profile-grid.css";

export default function ProfileGrid({
  items,
  mine,
  places,
  hearts,
  saved,
  following,
  openList,
  openDish,
  go,
  collection = 0,
  pickCollection,
  practice,
}) {
  const stats = [
    ["방문 매장", places.length, "곳"],
    ["메뉴", mine.length, "개"],
    ["팔로우", following.length, "명"],
  ];
  const groups = [
    [Grid3X3, "시식", mine, "먹어본 메뉴를 기록하면 여기에 모여요."],
    [
      Bookmark,
      "저장",
      items.filter((m) => saved.includes(m.id)),
      "다음에 먹어볼 메뉴를 저장해 보세요.",
    ],
    [
      Heart,
      "좋아요",
      items.filter((m) => hearts[m.id]),
      "마음에 드는 메뉴 사진을 두 번 눌러 보세요.",
    ],
  ];
  const [, label, dishes, hint] = groups[collection];
  return (
    <div className="gp-album">
      <div className="gp-stats">
        <BrandMark />
        {stats.map(([label, count, unit]) => (
          <Button
            key={label}
            aria-label={`${label} ${count}${unit}`}
            aria-haspopup="dialog"
            onClick={() => openList(label)}
          >
            <b>{count}</b>
            {label}
          </Button>
        ))}
      </div>
      <div className="gp-shortcuts">
        <Button onClick={() => go("mine")}>내 기록</Button>
        <Button onClick={practice}>평가 연습</Button>
      </div>
      <div className="gp-filters" role="group" aria-label="사진 모아보기">
        {groups.map(([Icon, text], i) => (
          <Button
            key={text}
            aria-pressed={i === collection}
            onClick={() => pickCollection(i)}
          >
            <Icon size={18} />
            {text}
          </Button>
        ))}
      </div>
      {dishes.length ? (
        <div className="gp-grid" aria-label={label + " 목록"}>
          {dishes.map((m) => (
            <Button
              key={m.id}
              aria-label={m.place + " " + m.name}
              onClick={() => openDish(m.id)}
            >
              <Photo item={m} />
              <span>{m.name}</span>
            </Button>
          ))}
        </div>
      ) : (
        <p className="gs-muted">{hint}</p>
      )}
    </div>
  );
}
