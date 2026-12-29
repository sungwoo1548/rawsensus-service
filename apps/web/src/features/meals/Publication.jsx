import React from "react";
import { Clock3, Globe, LockKeyhole } from "lucide-react";
import { useAccount } from "../sync/AccountContext";
import "./publication.css";

export function PublicationFields({ form, change, saving }) {
  const { user } = useAccount();
  if (!user) return null;
  return (
    <div className="publication">
      <label className="repeat">
        <Globe size={19} />
        피드에 공개
        <input
          type="checkbox"
          role="switch"
          checked={form.publish}
          disabled={saving}
          onChange={(e) => change({ publish: e.target.checked })}
          aria-describedby={form.publish ? "publication-info" : undefined}
        />
      </label>
      {form.publish && (
        <>
          <p id="publication-info">
            비회원도 공개 닉네임, 식당과 메뉴, 시식평, 점수와 사진을 볼 수
            있어요.
          </p>
          <label className="public-author">
            공개 닉네임
            <input
              maxLength={24}
              autoComplete="off"
              placeholder="비워 두면 익명으로 표시돼요"
              value={form.nickname}
              disabled={saving}
              onChange={(e) => change({ nickname: e.target.value })}
              enterKeyHint="done"
              onKeyDown={(e) => {
                if (e.key !== "Enter" || e.nativeEvent.isComposing) return;
                e.preventDefault();
                e.currentTarget.blur();
              }}
            />
          </label>
        </>
      )}
    </div>
  );
}

export function saveLabel(editing, published, publish) {
  if (publish) return published ? "게시글 수정" : "피드에 게시";
  if (published) return "비공개로 저장";
  return editing ? "수정 저장" : "기록 저장";
}

export function Visibility({ meal }) {
  const { user, cloud } = useAccount();
  const status = cloud?.["meal:" + meal.id];
  const pending = user && status?.dirty;
  const published = user && meal.publicAuthor;
  const Icon = pending ? Clock3 : published ? Globe : LockKeyhole;
  let text = published ? "피드 공개" : "나만 보기";
  if (pending) {
    if (published) text = status.postId ? "게시글 수정 대기" : "게시 대기";
    else text = status.postId ? "공개 중 · 비공개 전환 대기" : "저장 대기";
  }
  return (
    <span className="meal-visibility">
      <Icon size={13} /> {text}
    </span>
  );
}
