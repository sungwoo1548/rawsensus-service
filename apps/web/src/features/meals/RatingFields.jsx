import Button from "../../ui/Button";
import React from "react";
import { Star, ChevronDown } from "lucide-react";
import { axes } from "../guide/catalog";
const tips = [
  "신선도와 향",
  "익힘과 식감",
  "맛의 균형",
  "이 집만의 특징",
  "방문 간 편차",
];
export default function RatingFields({
  form,
  change,
  details,
  scoreOpen,
  expand,
}) {
  const ratingCount = form.scores.filter(Boolean).length;
  return (
    <details
      open={scoreOpen}
      ref={details}
      onToggle={(e) => {
        expand(e.currentTarget.open);
        if (e.currentTarget.open && !scoreOpen)
          details.current.parentElement.scrollTop =
            details.current.offsetTop - 10;
      }}
    >
      <summary>
        <Star size={19} />맛 평가 남기기{" "}
        <small>{ratingCount ? ratingCount + " / 5" : "선택"}</small>
        <ChevronDown size={18} />
      </summary>
      <p>
        항목마다 별 1~5개로 평가해요. 같은 별을 다시 누르면 취소돼요. 첫
        방문에는 일관성을 비워두세요.
      </p>
      {axes.map((c, i) => (
        <div className="rating" key={c}>
          <span>
            {c}
            <small>{tips[i]}</small>
          </span>
          <div>
            {[1, 2, 3, 4, 5].map((n) => (
              <Button
                type="button"
                key={n}
                aria-label={c + n}
                aria-pressed={form.scores[i] === n}
                onClick={() => {
                  const scores = [...form.scores];
                  scores[i] = scores[i] === n ? null : n;
                  change({ scores });
                }}
              >
                <Star
                  size={23}
                  strokeWidth={1.6}
                  fill={form.scores[i] >= n ? "var(--accent)" : "none"}
                  color={form.scores[i] >= n ? "var(--accent)" : "#847e78"}
                />
              </Button>
            ))}
          </div>
        </div>
      ))}
    </details>
  );
}
