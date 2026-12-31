import React, { useState } from "react";
import { Plus, ArrowUpRight, ChevronRight } from "lucide-react";
import { palateGroups } from "../../features/feed/views/palateGroups";
import Button from "../../ui/Button";
import "./results.css";

function Specimen({ post, openPost, bookmark }) {
  const t = post.tasting || {};
  return (
    <div className="specimen">
      <Button onClick={() => openPost(post)}>
        <span>{post.place}</span>
        <b>{post.dish}</b>
        <small>
          {[t.lead, ...(t.textures || []), t.finish]
            .filter(Boolean)
            .join(" · ") ||
            post.note ||
            "상세 기록 보기"}
        </small>
      </Button>
      {bookmark(post)}
    </div>
  );
}
function Taste({ meals, open, openPost }) {
  const groups = palateGroups(meals).filter((g) => g.axis !== "메뉴");
  const [axis, choose] = useState("식감");
  const [word, select] = useState("");
  const group = groups.find((g) => g.axis === axis) || groups[0];
  if (!group) return <Button onClick={() => open("quiz")}>입맛 찾기</Button>;
  const focus = group.options.has(word) ? word : group.words[0];
  return (
    <>
      <div className="lab-kicker">내 식사　/　{meals.length}건</div>
      <h1>감각 분포</h1>
      <p>시식 노트에서 자주 쓴 표현이에요.</p>
      <div className="lab-switch">
        {groups.map((g) => (
          <Button
            key={g.axis}
            aria-pressed={group.axis === g.axis}
            onClick={() => {
              choose(g.axis);
              select("");
            }}
          >
            {g.axis}
          </Button>
        ))}
      </div>
      {group.words.map((w) => {
        const count = group.options.get(w).length;
        return (
          <Button
            className="lab-meter"
            key={w}
            onClick={() => select(w)}
            aria-pressed={w === focus}
          >
            <span>{w}</span>
            <span>
              <i style={{ width: (count / meals.length) * 100 + "%" }} />
            </span>
            <b>{count}건</b>
          </Button>
        );
      })}
      <h3>{focus} · 기록</h3>
      {group.options.get(focus).map((p) => (
        <Button className="lab-hit" key={p.id} onClick={() => openPost(p)}>
          {p.dish}
          <ChevronRight size={16} />
        </Button>
      ))}
      <Button className="lab-test" onClick={() => open("practice")}>
        제품으로 평가 연습 <ArrowUpRight size={16} />
      </Button>
    </>
  );
}
export default function Results(props) {
  const { meals, saved, screen, go } = props;
  const [only, filter] = useState(false);
  if (screen === "taste")
    return (
      <div className="lab-results">
        <Taste {...props} />
      </div>
    );
  return (
    <div className="lab-results">
      <div className="lab-kicker">나의 연구실　/　기록 보관</div>
      <h1>시식 표본</h1>
      <div className="lab-switch">
        <Button aria-pressed={!only} onClick={() => filter(false)}>
          내 식사 {meals.length}
        </Button>
        <Button aria-pressed={only} onClick={() => filter(true)}>
          저장 {saved.length}
        </Button>
      </div>
      {(only ? saved : meals).map((p) => (
        <Specimen
          key={p.id}
          post={p}
          {...{ openPost: props.openPost, bookmark: props.bookmark }}
        />
      ))}
      {only && !saved.length && <p>탐색에서 북마크한 메뉴가 모여요.</p>}
      <Button className="lab-test" onClick={() => go(only ? "home" : "write")}>
        <Plus size={17} />
        {only ? "메뉴 탐색" : "시식 기록 추가"}
      </Button>
    </div>
  );
}
