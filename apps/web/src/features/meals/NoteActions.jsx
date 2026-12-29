import React from "react";
import { Eye, Globe, LockKeyhole, PenLine } from "lucide-react";
import Button from "../../ui/Button";
import { saveLabel } from "./Publication";

export default function NoteActions({
  error,
  publish,
  published,
  editing,
  user,
  saving,
  disabled,
  preview,
  setPreview,
  ready,
}) {
  return (
    <div className="commit">
      {error ? (
        <p role="alert">{error}</p>
      ) : publish ? (
        <small>
          <Globe size={13} /> 누구나 볼 수 있어요
        </small>
      ) : (
        <small>
          <LockKeyhole size={13} />
          {published
            ? "서버에 저장되면 피드에서 내려가요."
            : user
              ? "나만 보기 · 내 계정에 저장"
              : "이 브라우저에만 저장 · 로그인 후 공개 가능"}
        </small>
      )}
      <div className="note-actions">
        <Button
          className="preview-toggle"
          disabled={!ready || disabled}
          onClick={() => setPreview(!preview)}
        >
          {preview ? (
            <>
              <PenLine size={16} />
              계속 쓰기
            </>
          ) : (
            <>
              <Eye size={17} />
              미리보기
            </>
          )}
        </Button>
        <Button variant="primary" type="submit" disabled={disabled}>
          {saving ? "저장 중…" : saveLabel(editing, published, publish)}
        </Button>
      </div>
    </div>
  );
}
