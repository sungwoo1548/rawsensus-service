import React, { useState } from "react";
import Button from "../ui/Button";
import { seriesOf } from "../features/gourmet/history/visits";
import Discovery from "../features/gourmet/discovery/Discovery";
import Editor from "../features/gourmet/publish/Editor";
import Profile from "../features/gourmet/social/Profile";
import Mine from "../features/gourmet/social/Mine";
import Trail from "../features/gourmet/social/Trail";
import Visit from "../features/gourmet/social/Visit";
import GuideSheets from "../features/gourmet/GuideSheets";
import useGuideData from "../features/gourmet/useGuideData";
import useKeyboard from "./useKeyboard";
import { useGuideRoute } from "./useGuideRoute";
import GuideHeader from "./GuideHeader";
import GuideTabs from "./GuideTabs";
import Bites from "../features/gourmet/stream/Bites";
import "./guide-shell.css";
import "./guide-header.css";

function Screen(props) {
  const { page, items, source, item, storeEntry, openDish, toast } = props;
  if (page === "bites") return <Bites {...props} />;
  if (page === "profile") return <Profile {...props} />;
  if (page === "mine") return <Mine {...props} />;
  if (page === "trail") return <Trail {...props} />;
  if (page === "visit" && item.sample) return <Visit {...props} />;
  if (page === "edit") {
    const original =
      props.entries.find((it) => it.id === source) ||
      items.find((it) => it.sample && it.id === source);
    if (source && !original)
      return <p role="status">이미 삭제된 기록이에요.</p>;
    const draftKey =
      (props.repeat === "other"
        ? "other:"
        : props.repeat
          ? "repeat:"
          : "edit:") + (source || "new");
    if (original?.missingPhoto)
      return (
        <p role="alert">
          사진을 불러오지 못했어요. 다시 연결한 뒤 새로고침해 주세요.
        </p>
      );
    if (original?.loadingPhoto)
      return <p role="status">사진을 불러오고 있어요.</p>;
    async function publish(entry, base) {
      if (!(await storeEntry(entry, entry.id === original?.id ? base : null)))
        return false;
      props.drafts.delete(draftKey);
      openDish(seriesOf(entry), true);
      toast(
        props.user
          ? "시식 기록을 저장했어요. 계정과 동기화 중이에요."
          : "이 브라우저에 시식 기록을 저장했어요.",
      );
      return true;
    }
    return (
      <Editor
        {...props}
        key={draftKey}
        draftKey={draftKey}
        source={original}
        publish={publish}
      />
    );
  }
  return <Discovery {...props} />;
}

export default function GuideApp({ user, auth, showAccount }) {
  const route = useGuideRoute(showAccount);
  useKeyboard(route.viewport);
  const [scrolled, setScrolled] = useState(false);
  const data = useGuideData(route.toast, user);
  const [drafts] = useState(() => new Map());
  function discard(id) {
    if (!data.discard(id)) return false;
    if (!id) drafts.clear();
    else {
      drafts.delete("edit:" + id);
      drafts.delete("repeat:" + id);
      drafts.delete("other:" + id);
      drafts.delete("rate:" + id);
      drafts.delete("visit:" + id);
    }
    return true;
  }
  const item = data.items.find((m) => m.id === route.id) ?? data.items[0];
  const detail = ["edit", "visit", "trail"].includes(route.page);
  const feed =
    !route.single &&
    route.page === "discover" &&
    !route.map &&
    !route.searching &&
    !route.query &&
    ["전체", "팔로잉"].includes(route.filter);
  const props = { auth, ...data, ...route, item, feed, drafts, discard };

  return (
    <div
      className="theme rs-app"
      data-detail={detail || undefined}
      data-feed={feed || undefined}
      data-bites={route.page === "bites" || undefined}
    >
      <GuideHeader {...route} detail={detail} scrolled={scrolled} />
      {user &&
        ["error", "conflict"].includes(data.sync.state) &&
        !route.dialog && (
          <Button
            className="guide-trial guide-warning"
            onClick={() => route.modal("account")}
          >
            {data.sync.state === "conflict"
              ? "다른 기기의 변경 확인하기"
              : "동기화 문제 확인하기"}
          </Button>
        )}
      <main
        ref={route.viewport}
        onScroll={(e) => setScrolled(e.currentTarget.scrollTop > 20)}
      >
        <Screen key={route.page} {...props} />
      </main>
      {!detail && <GuideTabs {...route} />}
      <GuideSheets {...props} />
      {route.message && (
        <div className="toast" role="status">
          {route.message}
        </div>
      )}
    </div>
  );
}
