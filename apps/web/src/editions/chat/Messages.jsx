import React, { useEffect, useRef } from "react";
import { ArrowUp, PenLine, ChevronRight } from "lucide-react";
import BrandMark from "../../ui/BrandMark";
import Button from "../../ui/Button";
import "./interview.css";

export function MealReply({ post, onClick, placeFirst = false }) {
  return (
    <Button
      className="chat-reference"
      onClick={onClick}
      aria-label={placeFirst ? post.place : undefined}
    >
      {post.img && <img src={post.img} alt="" />}
      <span>
        {placeFirst ? post.dish : post.place}
        <b>{placeFirst ? post.place : post.dish}</b>
      </span>
      <ChevronRight size={15} />
    </Button>
  );
}

export function Messages({ children, anchor }) {
  const ref = useRef(null);
  useEffect(() => {
    const log = ref.current;
    log.scrollTop = anchor ? log.scrollHeight : 0;
  }, [anchor]);
  return (
    <div role="log" aria-label="문답 내용" className="chat-messages" ref={ref}>
      {children}
    </div>
  );
}

export function Sender({ children }) {
  return (
    <div className="chat-sender">
      <BrandMark />
      {children}
    </div>
  );
}

export function Bubble({ mine = false, children, edit = null }) {
  const style = "chat-bubble" + (mine ? " chat-mine" : "");
  return edit ? (
    <Button className={style} onClick={edit}>
      {children}
      <PenLine size={14} />
    </Button>
  ) : (
    <div className={style}>{children}</div>
  );
}

export function Reply({ label, value, hint, onChange, onSend, limit = 80 }) {
  return (
    <form
      className="chat-reply"
      onSubmit={(e) => {
        e.preventDefault();
        if (value.trim()) onSend();
      }}
    >
      <input
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={hint}
        maxLength={limit}
        enterKeyHint="send"
      />
      <Button type="submit" disabled={!value.trim()} aria-label="답장 보내기">
        <ArrowUp size={20} />
      </Button>
    </form>
  );
}
