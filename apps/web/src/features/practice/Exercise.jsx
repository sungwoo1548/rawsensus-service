import React, { useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { ProductPack } from "../../ui/ProductPack";
import Button from "../../ui/Button";
import { firstPracticePoints } from "./practiceCatalog";
import PracticeResult from "./PracticeResult";
import SensoryScale from "./SensoryScale";
import WriteNote from "./WriteNote";

export default function Exercise({ records, exercise, save, close }) {
  const { id, group, name } = exercise;
  const { traits } = group;
  const { attempts = [], draft } = records[id] || {};
  const blank = {
    step: 0,
    condition: "",
    values: traits.map(() => null),
    note: "",
  };
  const current = draft || blank;
  const [earned, setEarned] = useState(false);
  const [error, setError] = useState(false);
  const scroll = useRef(null);
  const store = (patch) => {
    const success = save({
      practices: { ...records, [id]: { attempts, ...patch } },
    });
    setError(!success);
    return success;
  };
  const change = (patch) => {
    if (store({ draft: { ...current, ...patch } }) && patch.step !== undefined)
      scroll.current?.scrollTo(0, 0);
  };
  const count = current.values.filter(Boolean).length;
  const writing = current.step === 1;
  const ready =
    count === traits.length && (!writing || current.note.trim().length > 0);
  const complete = () => {
    if (!ready) return;
    if (!writing) return change({ step: 1 });
    const record = {
      time: Date.now(),
      values: current.values,
      condition: current.condition,
      note: current.note.trim(),
    };
    if (store({ attempts: [record, ...attempts], draft: null }))
      setEarned(!attempts.length);
  };
  return (
    <div className="practice">
      {error && (
        <p className="practice-error" role="alert">
          저장 공간을 확인한 뒤 다시 시도해 주세요.
        </p>
      )}
      {attempts.length > 0 && !draft ? (
        <PracticeResult
          {...{ attempts, earned, close, exercise }}
          restart={() => {
            if (store({ draft: blank })) setEarned(false);
          }}
        />
      ) : (
        <>
          <div className="practice-scroll" ref={scroll}>
            <div className="practice-intro">
              <div>
                <b>
                  0{current.step + 1} / 02　{group.name} ·{" "}
                  {writing ? "한 줄 노트" : "맛의 강도"}
                </b>
                <h3>
                  {name}
                  <br />
                  {writing ? "한 줄로 남겨보세요" : "어떤 맛인가요?"}
                </h3>
              </div>
              <ProductPack id={exercise.id} />
            </div>
            {writing ? (
              <WriteNote group={group} draft={current} change={change} />
            ) : (
              <SensoryScale group={group} draft={current} change={change} />
            )}
            {attempts.length > 0 && (
              <Button
                className="practice-return"
                type="button"
                onClick={() => store({ draft: null })}
              >
                이번 연습 취소하고 기록 보기
              </Button>
            )}
          </div>
          <div className="practice-actions">
            {writing ? (
              <Button type="button" onClick={() => change({ step: 0 })}>
                <ArrowLeft size={16} />
                이전
              </Button>
            ) : (
              <span>
                {count} / {traits.length} 항목
              </span>
            )}
            <Button
              variant="primary"
              type="button"
              disabled={!ready}
              onClick={complete}
            >
              {writing ? "평가 완료" : "한 줄 쓰기"}
              <ArrowRight size={17} />
            </Button>
          </div>
          <small className="practice-reward-note">
            {!attempts.length
              ? "첫 완료 시 활동 명성 +" + firstPracticePoints + " P · "
              : ""}
            이 브라우저에만 저장돼요.
          </small>
        </>
      )}
    </div>
  );
}
