import React from "react";
import { Heart, Send } from "lucide-react";
import Button from "../../../ui/Button";
import BookmarkButton from "../../../ui/BookmarkButton";
import VenueComments from "../discovery/VenueComments";
import Gallery from "./Gallery";

export default function PostMedia(props) {
  const {
    item,
    menus,
    hearts,
    save,
    saved,
    toggleSave,
    toast,
    setSheet,
    vertical,
  } = props;
  const liked = !!hearts[item.id];
  const toggle = (on) =>
    save(({ hearts }) => ({ hearts: { ...hearts, [item.id]: on } }));
  async function share() {
    const text = [item.place + " · " + item.name, item.address]
      .filter(Boolean)
      .join("\n");
    try {
      if (navigator.share) await navigator.share({ text });
      else {
        await navigator.clipboard.writeText(text);
        toast("매장과 메뉴 정보를 복사했어요.");
      }
    } catch (error) {
      if (error.name !== "AbortError") setSheet("share");
    }
  }
  return (
    <>
      <Gallery
        {...props}
        menus={vertical ? [item] : menus}
        like={() => liked || toggle(true)}
      />
      <div className="sf-actions">
        <Button
          aria-label="좋아요"
          className="sf-like"
          aria-pressed={liked}
          onClick={() => toggle(!liked)}
        >
          <Heart size={25} fill={liked ? "currentColor" : "none"} />
        </Button>
        <VenueComments {...props} allMenus={menus} compact />
        <Button aria-label="매장 정보 공유" onClick={share}>
          <Send size={23} />
        </Button>
        <BookmarkButton
          size={25}
          className="sf-save"
          label="메뉴"
          saved={saved.includes(item.id)}
          onToggle={() => toggleSave(item.id)}
        />
      </div>
    </>
  );
}
