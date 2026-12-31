import React from "react";
import Button from "../../../ui/Button";
import Sheet from "../../../ui/Sheet";
import { criteria } from "../model.js";
import { Photo, source } from "./Hero";
import { valueGuide, valueOfMeal, won } from "../history/value";
import { ValueResult } from "../history/MealValue";
import { count } from "./taste";

export default function Evidence({
  item,
  records,
  openAuthor,
  edit,
  visit,
  close,
}) {
  const total = count(item);
  const latest = item.history.at(-1);
  const own = item.author === "나";
  return (
    <Sheet title="평가 근거" close={close}>
      <div className="gd-evidence">
        <div className="gd-summary">
          <Photo item={item} />
          <div>
            <div className="gd-caption">
              {[source(item), item.place].filter(Boolean).join(" · ")}
            </div>
            <h2>{item.name}</h2>
          </div>
        </div>
        {item.sample && (
          <small>
            예시 평가 · 최근 90일 · 평가자 {total}명 · 직접 결제 표시 글
          </small>
        )}
        {latest && valueOfMeal(latest) && (
          <>
            <h3>가심비 · 가격 대비 만족도</h3>
            <p>
              {item.sample && "예시 · "}낸 가격 {won(latest.paidPrice)} · 다시
              사 먹을 가격 {won(latest.fairPrice)}
            </p>
            <ValueResult visit={latest} />
            <p className="gd-sub">{valueGuide}</p>
          </>
        )}
        <h3>다섯 기준으로 본 이 메뉴</h3>
        <dl>
          {criteria.map((name, i) => (
            <div key={name}>
              <dt>{name}</dt>
              <dd>{item.notes?.[i] || "기록 없음"}</dd>
            </div>
          ))}
        </dl>
        {total > 0 && (
          <div className="gd-fit">
            <strong>
              {item.anchor} 기준 · {item.axis}
            </strong>
            <p>
              {item.votes
                .map((n, i) => item.words[i] + " " + n + "명")
                .join("　")}
            </p>
          </div>
        )}
        <p className="gd-sub">
          비공개 기록과 후원이나 미션으로 작성한 글은 집계에서 제외해요. 직접
          결제는 작성자가 표시한 정보예요.
        </p>
      </div>
      <div className="gd-actions">
        {!own && (
          <Button
            className="gd-soft"
            onClick={() => {
              close();
              openAuthor(item.author);
            }}
          >
            평가자 보기
          </Button>
        )}
        <Button
          variant="primary"
          onClick={() => {
            close();
            if (own) edit(item);
            else visit(item);
          }}
        >
          {own
            ? "기록 수정"
            : records[item.id]
              ? "내 평가 비교"
              : "직접 평가하기"}
        </Button>
      </div>
    </Sheet>
  );
}
