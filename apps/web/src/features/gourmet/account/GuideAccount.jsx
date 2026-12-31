import React from "react";
import { CircleUserRound, CloudCheck, CloudUpload } from "lucide-react";
import Account from "../../auth/Account";
import Sheet from "../../../ui/Sheet";
import Button from "../../../ui/Button";
import { guestNotes } from "./storage";

export function GuideAccess({ user, sync, modal }) {
  const saved = sync.state === "synced";
  const Icon = user ? (saved ? CloudCheck : CloudUpload) : CircleUserRound;
  return (
    <div className="guide-trial" data-sync-state={sync.state}>
      <Button
        aria-label={user ? "내 계정" : "로그인"}
        onClick={() => modal("account")}
      >
        <Icon size={17} />
        {user
          ? saved
            ? "내 계정 · 서버에 저장됨"
            : sync.state === "saving"
              ? "동기화 중…"
              : "내 계정 · 확인 필요"
          : "로그인"}
      </Button>
      <a href="/classic">기존 공용 피드</a>
    </div>
  );
}

export function GuideAccount(props) {
  const { user, auth, sync, retry, close, transfer } = props;
  const guest = user && sync.state === "synced" ? guestNotes() : null;
  const summary =
    guest &&
    [
      guest.entries.length + "건의 시식 기록",
      Object.keys(guest.records).length + "건의 간단 평가",
    ].join(" · ");
  return (
    <Sheet title={user ? "내 계정" : "로그인"} close={close}>
      <Account
        {...{ user, auth, sync, retry, close }}
        guide={{
          guest: guest && { ...guest, summary },
          transfer: () => transfer(guest),
        }}
        points={0}
        level=""
        openRank={null}
        onTransfer={null}
      />
    </Sheet>
  );
}
