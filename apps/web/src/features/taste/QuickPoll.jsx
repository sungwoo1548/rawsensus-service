import Button from "../../ui/Button";
import React from "react";
export default function QuickPoll({ data, save }) {
  const prompts = [
    "커피는 아메리카노와 라떼 중 어느 쪽인가요?",
    "초콜릿은 다크와 밀크 중 어느 쪽인가요?",
    "피자는 얇은 도우와 두꺼운 도우 중 어느 쪽인가요?",
  ];
  const q = (data.polls || []).length;
  const picks = [
    ["아메리카노", "라떼"],
    ["다크", "밀크"],
    ["얇은 도우", "두꺼운 도우"],
  ];
  return (
    q < prompts.length && (
      <div className="poll">
        <strong>한 입 질문 · {q + 1} / 3</strong>
        <h3>{prompts[q]}</h3>
        {[...picks[q], "둘 다 좋아요", "잘 모르겠어요"].map((value) => (
          <Button
            key={value}
            onClick={() =>
              save({
                polls: [...(data.polls || []), { q, value, time: Date.now() }],
              })
            }
          >
            {value}
          </Button>
        ))}
      </div>
    )
  );
}
