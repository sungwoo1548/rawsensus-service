import Button from "../../ui/Button";
import React from "react";
import { ArrowLeft, Map as MapIcon, PenLine } from "lucide-react";
import { axes } from "./catalog";
export default function GuideDetail({
  detail,
  direct,
  back,
  open,
  fromTaste,
  mapMode,
  focusPlace,
  setMap,
  show,
  record,
  bookmark,
}) {
  return (
    <section className="review">
      <div className="detail-tools">
        <Button onClick={() => (direct ? back() : open(null))}>
          <ArrowLeft size={16} />{" "}
          {direct
            ? fromTaste
              ? "취향으로 돌아가기"
              : "피드로 돌아가기"
            : mapMode
              ? "지도로 돌아가기"
              : "가이드 목록"}
        </Button>
        {!mapMode && (
          <Button
            onClick={() => {
              focusPlace(detail.id);
              setMap(true);
              show(null);
              window.scrollTo(0, 0);
            }}
          >
            <MapIcon size={16} />
            지도 보기
          </Button>
        )}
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
            {bookmark(detail)}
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
