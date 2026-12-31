import Button from "../../ui/Button";
import React from "react";
import { ArrowLeft, PenLine } from "lucide-react";
import { axes } from "./catalog";
import BookmarkButton from "../../ui/BookmarkButton";
import { toggleBookmark } from "./bookmarks";
import { entries } from "./catalog";
import "./guide-tools.css";

export default function GuideDetail({
  initial,
  back,
  fromTaste,
  record,
  data,
  save,
}) {
  const detail = entries.find((item) => item.id === initial);
  if (!detail) return null;
  return (
    <section className="review">
      <div className="detail-tools">
        <Button onClick={back}>
          <ArrowLeft size={16} />{" "}
          {fromTaste ? "취향으로 돌아가기" : "내 식사로 돌아가기"}
        </Button>
      </div>
      <div className="spread">
        <div>
          <img src={detail.img} alt={detail.dish + " 참고 이미지"} />
          <small>가상 식당 · 예시 평가 및 참고 사진</small>
        </div>
        <div>
          <div className="line">
            <span className="eyebrow">
              {detail.area}　/　{detail.kind}
            </span>
            <BookmarkButton
              label={detail.name}
              saved={!!data.saved?.includes(detail.id)}
              onToggle={() => toggleBookmark(data, save, detail.id)}
            />
          </div>
          <h1>{detail.name}</h1>
          <b>
            {detail.dish}　·　{detail.price}
          </b>
          <p>{detail.desc}</p>
          {detail.notes.map((n, j) => (
            <div key={j} className="observation">
              <strong>{axes[j]}</strong>
              <span>
                {n ||
                  "첫 방문으로 판단 보류. 다른 날 같은 메뉴를 다시 확인합니다."}
              </span>
            </div>
          ))}
          <Button variant="primary" onClick={() => record(detail)}>
            <PenLine size={16} /> 내 식사 기록하기
          </Button>
        </div>
      </div>
    </section>
  );
}
