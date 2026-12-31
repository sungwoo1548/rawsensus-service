import React, { useState } from "react";
import { Globe, LockKeyhole, Pencil } from "lucide-react";
import Button from "../../ui/Button";
import finishText from "./finishText";
import "./audience.css";

function Scope({ name, selected, select, Icon }) {
  return (
    <label>
      <input
        type="radio"
        name="audience"
        checked={selected}
        onChange={select}
      />
      <Icon size={15} aria-hidden="true" />
      {name}
    </label>
  );
}

export default function Audience({ form, change, saving, published, preview }) {
  const [open, setOpen] = useState(false);
  const select = (publish) => {
    change({ publish });
    setOpen(publish);
  };
  if (preview)
    return (
      <small>
        {form.publish ? (
          <>
            <Globe size={14} />
            누구나 볼 수 있어요
          </>
        ) : (
          <>
            <LockKeyhole size={14} />
            나만 보기
          </>
        )}
      </small>
    );
  return (
    <fieldset className="audience" aria-label="공개 범위" disabled={saving}>
      <div className="audience-choices">
        <Scope
          name="나만 보기"
          selected={!form.publish}
          select={() => select(false)}
          Icon={LockKeyhole}
        />
        <Scope
          name="피드 공개"
          selected={form.publish}
          select={() => select(true)}
          Icon={Globe}
        />
      </div>
      {form.publish ? (
        open ? (
          <div className="author-edit">
            <label>
              공개 닉네임
              <input
                maxLength={24}
                autoComplete="off"
                placeholder="비워 두면 익명"
                value={form.nickname}
                onChange={(e) => change({ nickname: e.target.value })}
                enterKeyHint="done"
                onKeyDown={finishText}
                aria-describedby="publication-info"
              />
            </label>
            <Button onClick={() => setOpen(false)}>완료</Button>
            <p id="publication-info">
              누구나 식당, 메뉴, 사진, 시식평, 메모와 점수를 볼 수 있어요.
            </p>
          </div>
        ) : (
          <Button className="author-summary" onClick={() => setOpen(true)}>
            <span>{form.nickname.trim() || "익명"}</span> · 피드 공개{" "}
            <Pencil size={13} /> 닉네임 수정
          </Button>
        )
      ) : (
        published && <small>저장하면 피드에서 내려가요.</small>
      )}
    </fieldset>
  );
}
