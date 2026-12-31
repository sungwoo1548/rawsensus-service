import React, { lazy, Suspense } from "react";
import { LayoutGrid, Ellipsis } from "lucide-react";
import BookmarkButton from "../ui/BookmarkButton";
import Button from "../ui/Button";
import { toggleBookmark } from "../features/guide/bookmarks";
import MealPhoto from "../features/meals/MealPhoto";
import useTrial from "./useTrial";
import Extras from "./Extras";
import { editions, walks, screens } from "./catalog";
import "./studio.css";

const apps = [
  lazy(() => import("./press/Press")),
  lazy(() => import("./walk/Walk")),
  lazy(() => import("./album/AlbumApp")),
  lazy(() => import("./lab/Lab")),
  lazy(() => import("./chat/ChatApp")),
];

export default function Studio({ edition, walk = false }) {
  const api = useTrial();
  const { open, data, patch, draft, change, processing, screen } = api;
  const Variant = apps[walk ? 1 : edition - 1];
  const title = (walk ? walks : editions)[edition - 1].name;
  const board =
    (walk ? "/looks.html?walk" : "/looks.html") +
    "#" +
    (screens.includes(screen) ? screen : "home");
  React.useEffect(() => {
    document.title = "Rawsensus · " + title + " (로컬)";
  }, [title]);
  const bookmark = (post) => (
    <BookmarkButton
      className="flag"
      label={post.dish}
      saved={data.saved.includes(post.id)}
      onToggle={() => toggleBookmark(data, patch, post.id)}
    />
  );
  const compare = (
    <a className="edition-icon" href={board} aria-label="앱 5개 비교">
      <LayoutGrid size={19} />
    </a>
  );
  const tools = (
    <Button
      className="edition-icon"
      onClick={() => open("tools")}
      aria-label="내 활동과 도구"
    >
      <Ellipsis size={22} />
    </Button>
  );
  const photo = (
    <div className="edition-photo">
      <MealPhoto
        value={draft.img}
        onChange={(img) => change({ img })}
        onBusy={processing}
      />
    </div>
  );
  return (
    <div
      className="theme edition"
      data-screen={screen}
      data-app={walk ? 2 : edition}
      data-walk={walk ? edition : undefined}
    >
      <Suspense fallback={<p role="status">{title} 여는 중…</p>}>
        <Variant
          {...api}
          {...{ bookmark, compare, tools, photo }}
          walkId={walk ? edition : 0}
        />
      </Suspense>
      <Extras {...api} {...{ bookmark, title, board }} />
      {api.message && (
        <div className="toast" role="status">
          {api.message}
        </div>
      )}
    </div>
  );
}
