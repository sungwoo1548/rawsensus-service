import React from "react";
import { ArrowRight, ChevronRight, Heart, PenLine } from "lucide-react";
import Button from "../../ui/Button";
import { AnchorArt } from "./TasteDrawing";
import TasteMatch from "./TasteMatch";
import { dimensions, tasteSelections } from "./flavour";

export function TasteNote({
  practiceLink,
  products,
  data,
  save,
  view,
  ask,
  openGuide,
  suggestion,
  cycle,
  children,
}) {
  const draft = data.tasteProgress;

  const selected = tasteSelections(data.tastePreferences, products);
  const favorites = data.meals.filter((m) => m.likes);
  const previous = products.flatMap((list, g) =>
    list.filter((_, i) => data.answers[g]?.includes(i)),
  );
  return (
    <section className="taste-note">
      <div className="taste-line">
        <h1>나의 입맛</h1>
        {selected.length > 0 && !draft && (
          <Button onClick={() => view("taste")}>
            <PenLine size={16} />
            다시 고르기
          </Button>
        )}
      </div>
      {draft && selected.length > 0 && (
        <Button className="continue-taste" onClick={() => view("taste")}>
          입맛 찾기 · {dimensions[draft.step].label}부터 이어서 하기{" "}
          <ChevronRight size={17} />
        </Button>
      )}
      <article className="flavours">
        {selected.length ? (
          <>
            <h2>내 입맛 기준</h2>
            <div className="bench-results">
              {selected.map(({ dimension, anchor, meaning }) => (
                <div key={dimension.id}>
                  <AnchorArt id={anchor} />
                  <div>
                    <small>
                      {dimension.category} · {dimension.label}
                    </small>
                    <b>{meaning}</b>
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : (
          <>
            <h2>{draft ? "입맛 찾기 진행 중" : "좋아하는 맛의 정도는?"}</h2>
            <p>
              {draft
                ? dimensions[draft.step].label + " 질문부터 이어갈 수 있어요."
                : "익숙한 제품을 기준으로 맵기, 단맛, 짠맛을 비교해 보세요."}
            </p>
            <Button variant="primary" onClick={() => view("taste")}>
              {draft ? "입맛 찾기 이어서 하기" : "입맛 찾기 시작"}{" "}
              <ArrowRight size={18} />
            </Button>
          </>
        )}
        {previous.length > 0 && (
          <details className="earlier-picks" open={!selected.length}>
            <summary>이전에 고른 제품</summary>
            {previous.map((p) => (
              <div className="answer" key={p[0]}>
                {p[0]}
                <small>{p[3]}</small>
              </div>
            ))}
          </details>
        )}
      </article>
      {practiceLink}

      <TasteMatch
        selected={selected}
        data={data}
        save={save}
        openGuide={openGuide}
        suggestion={suggestion}
        cycle={cycle}
      />
      <article>
        <h2>한 입 질문</h2>
        {(data.polls || []).map((o) => (
          <div className="answer" key={o.q}>
            {["커피", "초콜릿", "피자"][o.q]}
            <strong>{o.value}</strong>
          </div>
        ))}
        {ask}
      </article>
      <article>
        <h2>다시 먹고 싶은 메뉴</h2>
        {favorites.length ? (
          favorites.map((m) => (
            <p key={m.id}>
              <Heart size={14} /> {m.dish} · {m.place}
            </p>
          ))
        ) : (
          <p>식사 기록에서 ‘또 먹고 싶어요’를 켜면 여기에 모여요.</p>
        )}
        <Button className="taste-link" onClick={() => view("journal")}>
          내 식사로 <ChevronRight size={17} />
        </Button>
      </article>
      {children}
    </section>
  );
}
