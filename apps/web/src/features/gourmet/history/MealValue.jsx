import React from "react";
import Button from "../../../ui/Button";
import { valueOfMeal, valueGuide, won } from "./value";
import "./meal-value.css";

function PriceInput({ label, amount, set, placeholder }) {
  return (
    <label>
      {label}
      <span>
        <input
          aria-label={label}
          type="text"
          inputMode="numeric"
          placeholder={placeholder}
          value={amount == null ? "" : amount.toLocaleString("ko-KR")}
          onChange={(event) => {
            const text = event.currentTarget.value.replace(/[,\s원]/g, "");
            if (/^\d{0,9}$/.test(text)) set(text ? Number(text) : null);
          }}
        />
        원
      </span>
    </label>
  );
}

export function PreviousPrice({ visit }) {
  if (visit.paidPrice == null) return null;
  return (
    <p>
      낸 가격 {won(visit.paidPrice)}
      {visit.fairPrice != null &&
        " · 다시 사 먹을 가격 " + won(visit.fairPrice)}
    </p>
  );
}

export function ValueResult({ visit }) {
  const value = valueOfMeal(visit);
  if (!value) return null;
  const { difference, index } = value;
  return (
    <div className="mv-result">
      <strong>가심비 {index}</strong>
      <span>
        {!difference
          ? "이 가격에 다시 사 먹어요"
          : won(Math.abs(difference)) +
            (difference > 0 ? " 더 내도 사 먹어요" : " 더 싸면 사 먹어요")}
      </span>
    </div>
  );
}

export default function MealValue({ form, change }) {
  const { paidPrice, fairPrice } = form;
  return (
    <section className="mv-price" aria-label="가심비">
      <div className="rr-line">
        가심비 · 가격 대비 만족도 <small>선택</small>
      </div>
      <p>이 메뉴, 얼마면 다시 사 먹을래요?</p>
      <div className="mv-fields">
        <PriceInput
          label="실제로 낸 가격"
          amount={paidPrice}
          set={(paidPrice) => change({ paidPrice })}
          placeholder="15,000"
        />
        <PriceInput
          label="이 가격이면 사 먹어요"
          amount={fairPrice}
          set={(fairPrice) => change({ fairPrice })}
          placeholder="18,000"
        />
      </div>
      {paidPrice > 0 && (
        <div className="rr-options">
          {[-1000, 0, 1000].map((step) => {
            const next = step ? (fairPrice ?? paidPrice) + step : paidPrice;
            return (
              <Button
                key={step}
                disabled={next < 0 || next > 999999999}
                onClick={() => change({ fairPrice: next })}
              >
                {step === 0
                  ? "낸 가격 그대로"
                  : step < 0
                    ? "−1,000원"
                    : "+1,000원"}
              </Button>
            );
          })}
        </div>
      )}
      <div aria-live="polite">
        <ValueResult visit={form} />
        {paidPrice === 0 ? (
          <small>무료로 먹은 메뉴는 가심비를 계산하지 않아요.</small>
        ) : paidPrice == null && fairPrice != null ? (
          <small>낸 가격을 입력하면 가심비가 나와요.</small>
        ) : null}
      </div>
      <small>{valueGuide}</small>
    </section>
  );
}
