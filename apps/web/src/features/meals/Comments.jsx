import Button from "../../ui/Button";
import React from "react";
import { localRecordId } from "./recordId";
export default function Comments({ m, name, data, save }) {
  return (
    <>
      {data.comments[m.id]?.map((c, i) => (
        <p key={c.id ?? i}>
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
            save(({ comments }) => ({
              comments: {
                ...comments,
                [m.id]: [
                  ...(comments[m.id] || []),
                  { id: localRecordId(), author: name, text, time: Date.now() },
                ],
              },
            }))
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
