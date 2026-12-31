import React from "react";
import { MessagesSquare, PenLine, Inbox, Fingerprint } from "lucide-react";
import Button from "../../ui/Button";
import { BrandLogo } from "../../ui/BrandMark";
import Discover from "./Discover";
import Interview from "./Interview";
import InboxView from "./InboxView";
import TasteChat from "./TasteChat";
import "./chat.css";

const rooms = /** @type {const} */ ([
  ["home", "단골 문답", MessagesSquare, Discover],
  ["write", "기록하기", PenLine, Interview],
  ["library", "대화함", Inbox, InboxView],
  ["taste", "내 입맛", Fingerprint, TasteChat],
]);

export default function ChatApp(props) {
  const { screen, go, compare, tools } = props;
  const [current, , , Room] = rooms.find(([id]) => id === screen) || rooms[0];
  return (
    <section className="chat-app" aria-label="단골 문답">
      <div className="chat-mast">
        <Button onClick={() => go("home")}>
          <BrandLogo />
        </Button>
        {compare}
        {tools}
      </div>
      <div role="navigation" aria-label="대화 목록" className="chat-rooms">
        {rooms.map(([id, label, Icon]) => (
          <Button
            key={id}
            aria-current={current === id ? "page" : undefined}
            onClick={() => go(id)}
          >
            <Icon size={16} strokeWidth={1.8} />
            {label}
          </Button>
        ))}
      </div>
      <Room {...props} />
    </section>
  );
}
