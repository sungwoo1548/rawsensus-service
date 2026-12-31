import React, { useState } from "react";
import { Camera, Aperture, Images, GalleryVerticalEnd } from "lucide-react";
import Button from "../../ui/Button";
import { BrandLogo } from "../../ui/BrandMark";
import Film from "./Film";
import Collection from "./Collection";
import Develop from "./Develop";
import "./album-app.css";

function Shutter({ screen, go, meals }) {
  const browsing = screen === "library" || screen === "taste";
  const cover = meals.find((meal) => meal.img);
  return (
    <div className="film-dock" role="navigation" aria-label="사진 수첩">
      <Button onClick={() => go(browsing ? "home" : "library")}>
        {browsing ? (
          <GalleryVerticalEnd />
        ) : cover ? (
          <img alt="" src={cover.img} />
        ) : (
          <Images />
        )}
        {browsing ? "사진 발견" : "내 앨범"}
      </Button>
      <Button
        onClick={() => go("write")}
        className="film-shutter"
        aria-label="식사 기록"
      >
        <Camera size={27} />
        <span>식사 기록</span>
      </Button>
      <Button onClick={() => go(screen === "taste" ? "library" : "taste")}>
        {screen === "taste" ? <Images /> : <Aperture />}
        {screen === "taste" ? "내 앨범" : "입맛별로"}
      </Button>
    </div>
  );
}

export default function AlbumApp(props) {
  const { go, screen, compare, tools, posts, meals, bookmark, openPost } =
    props;
  const [selected, choose] = useState(posts[2]?.id);
  return (
    <div className="album-app">
      <div className="film-top">
        {compare}
        <Button onClick={() => go("home")} aria-label="사진 수첩 홈">
          <BrandLogo />
        </Button>
        {tools}
      </div>
      {screen === "write" ? (
        <Develop {...props} />
      ) : (
        <>
          {screen === "library" || screen === "taste" ? (
            <Collection key={screen} {...props} />
          ) : (
            <Film items={posts} {...{ selected, choose, bookmark, openPost }} />
          )}
          <Shutter {...{ go, screen, meals }} />
        </>
      )}
    </div>
  );
}
