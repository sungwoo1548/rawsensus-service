import React from "react";
import { BookOpen } from "lucide-react";
import Button from "../../ui/Button";
import "./guide-tools.css";

export default function Guide({ view }) {
  return (
    <section className="upcoming">
      <BookOpen size={36} strokeWidth={1.5} />
      <h1>가이드는 준비 중이에요</h1>
      <p>저장한 식당과 시식 노트는 내 식사에서 볼 수 있어요.</p>
      <Button variant="primary" onClick={() => view("journal")}>
        내 식사 보기
      </Button>
    </section>
  );
}
