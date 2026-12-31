import { SyncStatus } from "../sync/SyncStatus";
import Button from "../../ui/Button";
import UserInitial from "../../ui/UserInitial";
import BrandMark from "../../ui/BrandMark";
import React, { useState } from "react";
import { ChevronRight, Medal, LogOut, NotebookText } from "lucide-react";
import "./account.css";

import { guestJournal, journalKey, moveGuestJournal } from "../meals/storage";
function authMessage(error) {
  switch (error.code) {
    case "auth/popup-closed-by-user":
    case "auth/cancelled-popup-request":
      return "로그인을 취소했어요. 기록은 그대로예요.";
    case "auth/popup-blocked":
    case "auth/operation-not-supported-in-this-environment":
    case "auth/web-storage-unsupported":
      return "Safari나 Chrome에서 팝업과 사이트 저장을 허용한 뒤 다시 시도해 주세요.";
    case "auth/unauthorized-domain":
      return "이 주소에서는 로그인할 수 없어요. 공식 서비스 주소에서 다시 시도해 주세요.";
    case "auth/network-request-failed":
      return "인터넷 연결을 확인하고 다시 시도해 주세요.";
    default:
      return "계정 연결에 문제가 생겼어요. 잠시 후 다시 시도해 주세요.";
  }
}

export default function Account({
  user,
  auth,
  points,
  level,
  openRank,
  onTransfer,
  sync,
  retry,
  close,
  guide = null,
}) {
  const [error, warn] = useState("");
  const [busy, wait] = useState(false);
  const key = journalKey(user);
  const guest = guide
    ? guide.guest
    : sync.state === "synced"
      ? guestJournal(key)
      : null;
  const authenticate = async () => {
    wait(true);
    warn("");
    try {
      if (user) await auth.logout();
      else await auth.login();
    } catch (e) {
      warn(authMessage(e));
    } finally {
      wait(false);
    }
  };
  const transfer = async () => {
    wait(true);
    warn("");
    try {
      if (guide) {
        await guide.transfer();
        return;
      }
      const latest = moveGuestJournal(key, guest);
      if (!latest) {
        warn("다른 탭에서 기록이 바뀌었어요. 새로고침 후 확인해 주세요.");
        return;
      }
      onTransfer(latest);
    } catch (e) {
      warn(
        guide && e.name === "Error"
          ? e.message
          : "기록을 옮기지 못했어요. 브라우저의 저장 공간을 확인해 주세요.",
      );
    } finally {
      wait(false);
    }
  };
  return (
    <section className="account">
      <div className="identity">
        {user ? <UserInitial name={user.displayName} /> : <BrandMark />}
        <div>
          <h3>{user ? user.displayName || "나의 계정" : "나만의 미식 노트"}</h3>
          <p>
            {user
              ? user.email
              : "로그인하면 다른 기기에서도 내 기록을 이어 볼 수 있어요."}
          </p>
        </div>
      </div>
      <SyncStatus {...{ sync, retry }} guide={!!guide} />
      {guest && (
        <div className="guest-move">
          <b>비회원으로 남긴 기록이 있어요</b>
          <p>{guest.summary}</p>
          <p>
            {guide
              ? "사진과 가심비를 포함해 내 계정으로 옮겨요. 옮긴 기록은 비회원 목록에서 사라져요."
              : "내 계정에 비공개로 옮기면 이 브라우저의 비회원 목록은 비워져요."}
          </p>
          <Button disabled={busy} onClick={transfer}>
            <NotebookText size={17} />
            비회원 기록 옮기기
          </Button>
        </div>
      )}
      {!guide && (
        <Button className="rank-link" onClick={openRank}>
          <Medal size={19} />
          {level}
          <strong>{points} P</strong>
          <ChevronRight size={16} />
        </Button>
      )}
      <p className="device-note">
        {guide
          ? user
            ? "시식 기록, 사진, 간단 평가와 가심비는 계정에 비공개로 저장돼요. 입맛 설정, 좋아요, 댓글과 저장한 메뉴는 이 브라우저에만 남아요."
            : "비회원 기록은 이 브라우저에만 저장돼요. 로그인 후 직접 선택해야 내 계정으로 옮겨져요."
          : user
            ? "피드에 공개한 식사는 누구나 볼 수 있어요. 나머지 식사와 취향, 평가 연습, 댓글, 좋아요, 북마크는 나만 볼 수 있어요."
            : "비회원 기록은 이 브라우저에만 남아요. 로그인 후 빈 계정으로 직접 옮길 수 있어요."}
      </p>
      {!auth && (
        <p role="alert">
          로그인 기능을 불러오지 못했어요. 연결을 확인하고 새로고침해 주세요.
        </p>
      )}
      {error && <p role="alert">{error}</p>}
      {user ? (
        <Button className="sign-out" disabled={busy} onClick={authenticate}>
          <LogOut size={16} />
          로그아웃
        </Button>
      ) : (
        <>
          <Button
            className="google-login"
            disabled={busy || !auth}
            onClick={authenticate}
          >
            <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.76h3.57c2.09-1.92 3.27-4.75 3.27-8.09Z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.76c-.98.66-2.22 1.05-3.71 1.05-2.86 0-5.29-1.93-6.16-4.53H2.15v2.84A11 11 0 0 0 12 23Z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09a6.6 6.6 0 0 1 0-4.18V7.07H2.15a11 11 0 0 0 0 9.86Z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.07.56 4.21 1.65l3.15-3.15C17.45 2.1 14.96 1 12 1a11 11 0 0 0-9.85 6.07l3.69 2.84C6.71 7.31 9.14 5.38 12 5.38Z"
              />
            </svg>
            {busy ? "Google 계정 확인 중…" : "Google로 로그인"}
          </Button>
          <Button className="stay-guest" onClick={close}>
            로그인 없이 계속하기
          </Button>
        </>
      )}
    </section>
  );
}
