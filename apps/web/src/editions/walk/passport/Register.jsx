import React from "react";
import { Check, Square, SquareCheck, Stamp } from "lucide-react";
import Button from "../../../ui/Button";
import { options } from "../../../../shared/sensory";
import { house } from "./Stamps";
import Entry from "../Entry";

function Choose({ groups, draft, change }) {
  const current = groups.get(house(draft));
  const total =
    (current?.filter((meal) => meal.id !== draft.id).length || 0) + 1;
  return (
    <>
      <div className="passport-jacket">
        <Stamp size={40} />
        <span>VISIT · {String(total).padStart(2, "0")}</span>
        <h1>
          {draft.id
            ? "방문 기록 수정"
            : total === 1
              ? "첫 방문 도장"
              : total + "번째 방문 도장"}
        </h1>
      </div>
      {groups.size > 0 && (
        <div className="passport-picker">
          <b>또 들른 곳인가요?</b>
          <div className="walk-pills">
            {Array.from(groups, ([key, visits]) => {
              const post = visits[0];
              return (
                <Button
                  key={key}
                  aria-pressed={current === visits}
                  onClick={() =>
                    change({
                      place: post.place,
                      dish: post.dish,
                      mapInfo: post.mapInfo,
                    })
                  }
                >
                  {current === visits && <Check size={14} />}
                  {post.place}
                </Button>
              );
            })}
            <Button
              onClick={() =>
                change({ place: "", dish: "", mapInfo: undefined })
              }
            >
              직접 입력
            </Button>
          </div>
        </div>
      )}
    </>
  );
}

function CheckList({ draft, change }) {
  const { likes, tasting = {} } = draft;
  return (
    <div className="passport-picker">
      <b>첫입에 남은 맛</b>
      <div className="walk-pills">
        {options.lead.map((word) => (
          <Button
            key={word}
            aria-pressed={tasting.lead === word}
            onClick={() =>
              change({
                tasting: {
                  ...tasting,
                  lead: word === tasting.lead ? "" : word,
                  nuance: "",
                  support: "",
                  intensity: "",
                },
              })
            }
          >
            {tasting.lead === word && <Check size={14} />}
            {word}
          </Button>
        ))}
      </div>
      <Button
        className="passport-again"
        aria-pressed={likes}
        onClick={() => change({ likes: !likes })}
      >
        {likes ? <SquareCheck size={19} /> : <Square size={19} />}다음에도 이
        메뉴로 먹고 싶어요
      </Button>
    </div>
  );
}

export default function Register(props) {
  return (
    <div className="walk-body">
      <Entry
        {...props}
        before={<Choose {...props} />}
        after={<CheckList {...props} />}
        submit={props.draft.id ? "수정 내용 저장" : "방문 도장 찍기"}
      />
    </div>
  );
}
