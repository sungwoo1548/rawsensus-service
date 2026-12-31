import React from "react";
import { Eye, LockKeyhole } from "lucide-react";
import Button from "../../../ui/Button";

export function Visibility({ user, form, change }) {
  return (
    <>
      <div className="ge-options" role="group" aria-label="공개 범위">
        <Button
          aria-pressed={form.private}
          onClick={() => change({ private: true })}
        >
          <LockKeyhole size={15} />
          나만 보기
        </Button>
        <Button
          aria-pressed={!form.private}
          onClick={() => change({ private: false })}
        >
          <Eye size={16} />
          공개 미리보기
        </Button>
      </div>
      <p className="ge-local">
        {user
          ? "내 계정에 비공개로 저장해요. 공개 미리보기는 나만 볼 수 있어요."
          : form.private
            ? "이 브라우저에만 저장해요."
            : "이 브라우저에서만 공개 화면을 미리 봐요."}
      </p>
    </>
  );
}
