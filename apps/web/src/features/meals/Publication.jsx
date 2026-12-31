import React from "react";
import { Clock3, Globe, LockKeyhole, Monitor } from "lucide-react";
import { useAccount } from "../sync/AccountContext";
import "./publication.css";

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
  const Icon = meal.localOnly
    ? Monitor
    : pending
      ? Clock3
      : published
        ? Globe
        : LockKeyhole;
  let text = published ? "피드 공개" : "나만 보기";
  if (meal.localOnly) text = "로컬 피드에만 게시";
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
