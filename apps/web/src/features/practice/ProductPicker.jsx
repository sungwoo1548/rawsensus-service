import React from "react";
import { ChevronRight, Medal } from "lucide-react";
import { ProductPack } from "../../ui/ProductPack";
import Button from "../../ui/Button";
import {
  exercises,
  firstPracticePoints,
  practiceGroups,
  practiceRecords,
  practiceStats,
} from "./practiceCatalog";

export default function ProductPicker({ data, group, onGroup, select }) {
  const records = practiceRecords(data);
  const { completed } = practiceStats(data);
  return (
    <div className="practice-scroll product-picker">
      <div className="picker-intro">
        <h3>무엇을 맛볼까요?</h3>
        <span>
          {completed} / {exercises.length}종 완료
        </span>
      </div>
      <p>
        <Medal size={16} />
        제품마다 첫 평가를 마치면 활동 명성 +{firstPracticePoints} P
      </p>
      <div className="product-tabs" role="group" aria-label="제품 종류">
        {practiceGroups.map((g) => {
          const hasDraft = exercises.some(
            (x) => x.group === g && records[x.id]?.draft,
          );
          return (
            <Button
              type="button"
              key={g.id}
              aria-pressed={g === group}
              onClick={() => onGroup(g)}
            >
              {g.name}
              {hasDraft && (
                <i title="작성 중인 평가가 있어요" aria-hidden="true" />
              )}
            </Button>
          );
        })}
      </div>
      <div className="group-traits">
        {group.traits.map(([t]) => t).join(" · ")}
      </div>
      <div className="product-grid">
        {exercises
          .filter((item) => item.group === group)
          .map((item) => {
            const record = records[item.id];
            const count = record?.attempts?.length;
            return (
              <Button
                type="button"
                key={item.id}
                className="practice-item"
                aria-label={item.name}
                data-status={record?.draft ? "draft" : count ? "done" : "new"}
                onClick={() => select(item)}
              >
                <ProductPack id={item.id} />
                <b>{item.name}</b>
                <span>
                  {record?.draft
                    ? "이어서 쓰기"
                    : count
                      ? count + "회 · 기록 보기"
                      : "평가 시작"}
                  <ChevronRight size={14} />
                </span>
              </Button>
            );
          })}
      </div>
    </div>
  );
}
