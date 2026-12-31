import React from "react";
import { Eye, LockKeyhole, PenLine } from "lucide-react";
import Button from "../../ui/Button";
import Audience from "./Audience";
import { saveLabel } from "./Publication";

export default function NoteActions({
  error,
  form,
  change,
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
      {form.base?.localOnly ? (
        <small>
          <LockKeyhole size={13} />이 게시물은 이 브라우저에만 저장돼요
        </small>
      ) : user ? (
        <Audience {...{ form, change, saving, published, preview }} />
      ) : (
        <small>
          <LockKeyhole size={13} />이 브라우저에만 저장 · 로그인 후 공개 가능
        </small>
      )}
      {error && <p role="alert">{error}</p>}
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
          {saving
            ? "저장 중…"
            : form.base?.localOnly
              ? "수정 저장"
              : saveLabel(editing, published, publish)}
        </Button>
      </div>
    </div>
  );
}
