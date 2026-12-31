import React, { useState } from "react";
import Button from "../../ui/Button";
import { BrandLogo } from "../../ui/BrandMark";
import { validPoint } from "../../../shared/mapPoint";
import Explore from "./Explore";
import Visit from "./Visit";
import Trails from "./Trails";
import {
  Compass,
  Route,
  MapPinPlus,
  Fingerprint,
  Camera,
  Images,
  MapPin,
  Milestone,
  BookOpen,
  Stamp,
  ScanSearch,
} from "lucide-react";
import "./walk.css";

const variants = [
  React.lazy(() => import("./photos/Photos")),
  React.lazy(() => import("./course/Course")),
  React.lazy(() => import("./nearby/Nearby")),
  React.lazy(() => import("./flavor/Flavor")),
  React.lazy(() => import("./passport/Passport")),
];
const docks = /** @type {const} */ ([
  [
    ["한입 핀", MapPin],
    ["사진첩", Images],
    ["식감", Fingerprint],
    ["사진 기록", Camera],
  ],
  [
    ["코스", Route],
    ["일지", BookOpen],
    ["입맛", Fingerprint],
    ["방문 기록", MapPinPlus],
  ],
  [
    ["주변", ScanSearch],
    ["식당", BookOpen],
    ["입맛", Fingerprint],
    ["빠른 기록", MapPinPlus],
  ],
  [
    ["입맛 지도", Compass],
    ["모아보기", BookOpen],
    ["취향", Fingerprint],
    ["맛 기록", MapPinPlus],
  ],
  [
    ["산책", Milestone],
    ["여권", BookOpen],
    ["입맛", Fingerprint],
    ["도장 찍기", Stamp],
  ],
]);

const routes = /** @type {const} */ ([
  ["home", "산책", Compass],
  ["library", "발자취", Route],
  ["taste", "입맛", Fingerprint],
  ["write", "방문 기록", MapPinPlus],
]);

// The same visit may be in the public feed, personal log and saved list.
// Represent each place by its newest visit without losing the other entries.
function stations(posts, selected = null) {
  const stops = new Map();
  for (const post of posts) {
    const point = post.mapInfo?.point;
    if (!validPoint(point)) continue;
    const key = String(point);
    if (!stops.has(key) || post.id === selected)
      stops.set(key, { key: post.id, point, name: post.place, post });
  }
  return Array.from(stops.values());
}

export default function Walk(props) {
  const { screen, go, compare, tools, edit, posts, meals, saved } = props;
  const [selected, pick] = useState(null);
  const [savedOnly, filter] = useState(false);
  const places = stations([...meals, ...posts, ...saved], selected);
  const home = screen === "home";
  const Edition = variants[props.walkId - 1];
  const dock = docks[props.walkId - 1];
  function locate(post) {
    const station = places.find(
      (item) => String(item.point) === String(post.mapInfo?.point),
    );
    if (!station) return;
    pick(post.id);
    filter(false);
    go("home");
  }
  function revisit(post) {
    edit({ place: post.place, dish: post.dish, mapInfo: post.mapInfo });
  }
  return (
    <div className={"walk-app walk-" + screen}>
      <div className="walk-head">
        <Button className="walk-logo" onClick={() => go("home")}>
          <BrandLogo />
        </Button>
        <div>
          {compare}
          {tools}
        </div>
      </div>
      {Edition ? (
        <Edition
          {...props}
          pins={stations(saved)}
          {...{ places, selected, pick, locate, revisit }}
        />
      ) : home ? (
        <Explore
          {...props}
          pins={stations(saved)}
          {...{ places, selected, pick, savedOnly, filter, revisit }}
        />
      ) : screen === "write" ? (
        <Visit {...props} places={places} />
      ) : (
        <Trails {...props} locate={locate} />
      )}
      <div className="walk-dock" role="navigation" aria-label="동네 산책">
        {routes.map(([route, original, DefaultIcon], i) => {
          const [label, Icon] = dock?.[i] || [original, DefaultIcon];
          return (
            <Button
              key={route}
              aria-current={screen === route ? "page" : undefined}
              onClick={() => go(route)}
            >
              <Icon size={20} strokeWidth={1.8} />
              {label}
            </Button>
          );
        })}
      </div>
    </div>
  );
}
