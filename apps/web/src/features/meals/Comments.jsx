import Button from "../../ui/Button";
import React from "react";
export default function Comments({ m, name, data, save }) {
  return (
    <>
      {data.comments[m.id]?.map((c, i) => (
        <p key={i}>
          <b>{c.author}　</b>
          {c.text}
        </p>
      ))}
      <form
        className="comment"
        onSubmit={(e) => {
          e.preventDefault();
          const text = String(
            new FormData(e.currentTarget).get("msg") ?? "",
          ).trim();
          if (!text) return;
          if (
            save({
              comments: {
                ...data.comments,
                [m.id]: [
                  ...(data.comments[m.id] || []),
                  { author: name, text, time: Date.now() },
                ],
              },
            })
          )
            e.currentTarget.reset();
        }}
      >
        <input
          name="msg"
          aria-label="댓글"
          placeholder="댓글을 남겨보세요"
          maxLength={300}
        />
        <Button type="submit">등록</Button>
      </form>
    </>
  );
}
