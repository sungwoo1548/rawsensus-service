import Button from "../../ui/Button";
import React from "react";
import { Crown, ChevronRight } from "lucide-react";
export function PlusInfo({ save, data, close, toast }) {
  return (
    <section className="info">
      <Crown />
      <h3>나와 입맛이 비슷한 사람들의 선택</h3>
      <p>
        비슷한 맛의 강도를 선호하는 사람들이 다시 찾고 싶은 식당을 살펴보세요.
      </p>
      <p>월 4,900원 예정 · 예시 데이터로 체험하며 결제는 없어요.</p>
      <Button
        variant="primary"
        onClick={() => {
          if (save({ pro: !data.pro })) {
            close();
            toast(
              data.pro
                ? "체험을 종료했어요."
                : "취향과 내 식사에서 추천을 확인하세요.",
            );
          }
        }}
      >
        {data.pro ? "체험 종료" : "무료로 체험하기"}
      </Button>
    </section>
  );
}
export function Promo({ openModal, data }) {
  return (
    <article className="promo">
      <b>
        <Crown size={18} /> PLUS　취향별 식당 추천
      </b>
      {data.pro ? (
        <>
          <h2>연희면옥 · 예시</h2>
          <p>
            연희면옥 방문자 20명 중 14명이 다시 먹고 싶다고 답했어요. (가상
            데이터)
          </p>
        </>
      ) : (
        <p>입맛이 비슷한 사람들은 어디를 다시 찾았을까요?</p>
      )}
      <Button onClick={() => openModal("pro")}>
        {data.pro ? "체험 관리" : "월 4,900원 · 미리보기"} <ChevronRight />
      </Button>
    </article>
  );
}
