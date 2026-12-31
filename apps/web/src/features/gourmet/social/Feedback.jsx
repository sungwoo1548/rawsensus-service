import React from "react";
import { Circle, CircleCheck } from "lucide-react";
import Button from "../../../ui/Button";
import { ValueResult } from "../history/MealValue";
import { reactions } from "../model.js";

function Comparison({ item, sense }) {
  const { anchor, answer, axis, votes } = item;
  const total =
    item.author === "나" || item.private || item.sponsored
      ? 0
      : votes.reduce((sum, count) => sum + count, 0);
  const count = Math.max(...votes);
  const mode = votes.indexOf(count);
  let verdict = "아직 비교할 평가가 없어요";
  if (total) {
    verdict =
      count <= total / 2
        ? "사람마다 다르게 느꼈어요"
        : sense === mode
          ? "다수와 비슷하게 느꼈어요"
          : "다수와 다르게 느꼈어요";
  }
  return (
    <div role="status" className="gs-comparison">
      <strong>{verdict}</strong>
      <p>
        {anchor} 기준 · {axis}
      </p>
      <p>나　{answer[sense]}</p>
      {total > 0 && (
        <p>
          {total}명 중 {count}명　{answer[mode]}
        </p>
      )}
    </div>
  );
}

export default function Feedback({
  item,
  items,
  saved,
  again,
  revise,
  remove,
  responses,
  reactTo,
  openAuthor,
  openDish,
  go,
}) {
  const others = items.filter((m) => !m.private);
  const i = others.findIndex((m) => m.id === item.id);
  const next = others[(i + 1) % others.length];
  const canRespond = item.author !== "나" && !item.private && !item.sponsored;
  return (
    <>
      <Comparison item={item} sense={saved.sense} />
      <div className="gs-note">
        <h3>내 시식 노트</h3>
        <ValueResult visit={saved} />
        {saved.note && <p>{saved.note}</p>}
        <div className="gs-line">
          <small>다시 주문 · {again}</small>
          <div className="gs-edit">
            <Button className="gs-link" onClick={revise}>
              기록 수정
            </Button>
            <Button className="gs-link" onClick={() => remove(item.id)}>
              기록 삭제
            </Button>
          </div>
        </div>
      </div>
      {canRespond && (
        <>
          <h3>{item.author}의 팁은 어땠나요?</h3>
          <p className="gs-muted">“{item.tip}”</p>
          <div className="gs-reactions">
            {reactions.map((label, index) => {
              const active = responses[item.id]?.includes(index) || false;
              const Icon = active ? CircleCheck : Circle;
              return (
                <Button
                  key={label}
                  aria-pressed={active}
                  onClick={() => reactTo(item.id, index)}
                >
                  {label} <Icon size={17} />
                </Button>
              );
            })}
          </div>
        </>
      )}
      <div className="gs-actions">
        {canRespond && (
          <Button className="gs-soft" onClick={() => openAuthor(item.author)}>
            {item.author}의 기록
          </Button>
        )}
        {next && next.id !== item.id ? (
          <Button variant="primary" onClick={() => openDish(next.id)}>
            다음 메뉴 보기
          </Button>
        ) : (
          <Button variant="primary" onClick={() => go("mine")}>
            내 기록 보기
          </Button>
        )}
      </div>
    </>
  );
}
