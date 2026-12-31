import React, { useState } from "react";
import { MessageCircle, Send, Trash2 } from "lucide-react";
import Sheet from "../../../ui/Sheet";
import Button from "../../../ui/Button";
import { localRecordId } from "../../meals/recordId";
import { venueId } from "../venue";
import { shortDate } from "../history/visits";
import "./comments.css";

const examples = {
  tamtam: [
    "숙주를 따로 받으려면 주문할 때 말씀드리면 될까요?",
    "고수는 따로 받아서 국물에 조금씩 넣어 먹었어요.",
  ],
  jeongdon: [
    "첫 조각은 소스 없이 먹어봐야겠어요.",
    "안심도 소금만 찍어 먹기 좋았어요.",
  ],
  gyoja: [
    "만두만 따로 주문해도 될까요?",
    "김치랑 같이 먹을 땐 양념을 조금만 넣어 보세요.",
  ],
};
function sampleRows(menus) {
  const main = menus.find((m) => m.sample && examples[m.id]);
  if (!main) return [];
  const other = menus.find((m) => m.sample && m.id !== main.id);
  return examples[main.id].map((text, i) => ({
    author: i ? "다온" : "지우",
    tag: i ? other?.name : main.name,
    visited: !!i,
    text,
    id: "example" + i,
    time: Date.now() - (i ? 42 : 4) * 86400000,
    sample: true,
  }));
}

export default function VenueComments({
  item,
  allMenus,
  comments,
  save,
  records,
  compact = false,
}) {
  const [open, show] = useState(false);
  const [filter, pick] = useState("");
  const [tag, choose] = useState("");
  const [message, write] = useState("");
  const [error, fail] = useState(false);
  const id = venueId(item);
  const rows = [...(comments[id] || []), ...sampleRows(allMenus)];
  const tags = Array.from(new Set(allMenus.map((m) => m.name)));
  const options = Array.from(
    new Set([...tags, ...rows.map((r) => r.tag).filter(Boolean)]),
  );
  const visited = allMenus.some((m) => !m.sample || !!records[m.id]);
  function update(change) {
    const ok = save(({ comments }) => ({
      comments: { ...comments, [id]: change(comments[id] || []) },
    }));
    fail(!ok);
    return ok;
  }
  function submit(e) {
    e.preventDefault();
    const text = message.trim();
    if (!text) return;
    const row = {
      tag,
      visited,
      text,
      id: localRecordId(),
      time: Date.now(),
      author: "나",
    };
    if (update((old) => [row, ...old])) {
      write("");
      pick("");
      e.currentTarget.querySelector("input").blur();
    }
  }
  const shown = rows.filter((row) => !filter || row.tag === filter);
  return (
    <>
      <Button
        aria-label="매장 댓글"
        onClick={() => {
          if (!message) choose(item.name);
          pick("");
          show(true);
        }}
      >
        <MessageCircle
          size={compact ? 24 : 16}
          strokeWidth={compact ? 1.8 : 2}
        />
        {compact ? rows.length || null : "댓글 " + rows.length}
      </Button>
      {open && (
        <Sheet title="매장 댓글" close={() => show(false)}>
          <div className="rc-head">
            <strong>{item.place}</strong>
            <div role="group" aria-label="댓글 필터">
              {["", ...options].map((t) => (
                <Button
                  key={t}
                  aria-pressed={t === filter}
                  onClick={() => {
                    pick(t);
                    if (!message) choose(t);
                  }}
                >
                  {t ? "#" + t : "전체"}
                </Button>
              ))}
            </div>
          </div>
          <div className="rc-list" key={filter + rows.length}>
            {!shown.length && (
              <p>이 매장의 첫 질문이나 주문 팁을 남겨 보세요.</p>
            )}
            {shown.map((row) => (
              <article key={row.id}>
                <div>
                  <b>{row.author}</b>
                  <span data-visited={row.visited}>
                    {row.visited ? "방문" : "미방문"}
                  </span>
                  <small>
                    {shortDate(row)}
                    {row.sample && " · 예시"}
                  </small>
                  {!row.sample && (
                    <Button
                      aria-label="내 댓글 삭제"
                      onClick={() =>
                        update((old) => old.filter((c) => c.id !== row.id))
                      }
                    >
                      <Trash2 size={15} />
                    </Button>
                  )}
                </div>
                <p>
                  {row.tag && <strong>#{row.tag} </strong>}
                  {row.text}
                </p>
              </article>
            ))}
          </div>
          <form className="rc-compose" onSubmit={submit}>
            <div>
              <select
                aria-label="댓글 메뉴 태그"
                value={tag}
                onChange={(e) => choose(e.target.value)}
              >
                <option value="">매장 전체</option>
                {tags.map((t) => (
                  <option key={t} value={t}>
                    #{t}
                  </option>
                ))}
              </select>
              <small>{visited ? "방문" : "미방문"} · 내 기록 기준</small>
            </div>
            <div>
              <input
                value={message}
                onChange={(e) => write(e.target.value)}
                placeholder="질문이나 주문 팁을 남겨요"
                aria-label="댓글 내용"
                maxLength={300}
              />
              <Button
                variant="primary"
                type="submit"
                disabled={!message.trim()}
                aria-label="댓글 등록"
              >
                <Send size={18} />
              </Button>
            </div>
            <small>
              {error
                ? "저장하지 못했어요. 저장 공간을 확인해 주세요."
                : "이 브라우저에만 저장돼요."}
            </small>
          </form>
        </Sheet>
      )}
    </>
  );
}
