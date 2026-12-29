import React from "react";
import { tasteSelections } from "../taste/flavour";
import { products } from "../taste/products";
import { CloudCheck, CloudOff, CloudUpload, RefreshCw } from "lucide-react";
import Button from "../../ui/Button";
import "./sync.css";

const messages = {
  401: "로그인 정보를 확인하지 못했어요. 다시 로그인해 주세요.",
  413: "사진이나 취향 기록이 너무 커요. 용량을 줄여 주세요.",
  415: "저장할 수 없는 사진이에요. 사진을 바꿔 주세요.",
  422: "이 기기에 원본 사진이 없어요. 식사 기록에서 사진을 바꾸거나 빼 주세요.",
};

export function SyncStatus({ sync, retry, compact = false }) {
  if (sync.state === "guest") return null;
  if (sync.state === "error" || sync.state === "conflict") {
    if (compact) return null;
    return (
      <div className="sync-alert" role="alert" data-sync-state={sync.state}>
        {sync.conflict ? (
          <Conflict conflict={sync.conflict} retry={retry} />
        ) : (
          <>
            <b>
              <CloudOff size={16} />
              {sync.hasPending
                ? "서버에 저장되지 않은 변경이 있어요"
                : "서버 기록을 불러오지 못했어요"}
            </b>
            <p>
              {sync.dish && <b>{sync.dish}</b>}
              {messages[sync.code] ||
                "이 기기의 기록을 유지하고 있어요. 연결을 확인해 주세요."}
            </p>
            <Button onClick={() => retry()}>
              <RefreshCw size={15} />
              다시 시도
            </Button>
          </>
        )}
      </div>
    );
  }
  const done = sync.state === "synced";
  const Icon = done ? CloudCheck : CloudUpload;
  return (
    <div
      className={"sync-status" + (compact ? " compact" : "")}
      data-sync-state={sync.state}
      role="status"
    >
      <Icon size={16} />
      {done ? "서버와 동기화됨" : "동기화 중…"}
      {!compact && done && (
        <Button aria-label="서버 기록 새로고침" onClick={() => retry()}>
          <RefreshCw size={16} />
        </Button>
      )}
    </div>
  );
}

function Conflict({ conflict, retry }) {
  const { key, version, local, remote } = conflict;
  const choose = (keepLocal) => retry({ key, version, keepLocal, local });
  return (
    <>
      <b>
        다른 기기에서도 {key === "taste" ? "입맛을" : "같은 식사를"} 수정했어요
      </b>
      <p>어떤 내용을 남길까요? 선택한 내용이 두 기기에 반영돼요.</p>
      <div className="sync-choices">
        <Button onClick={() => choose(false)}>
          서버 기록 사용<small>{summary(remote)}</small>
        </Button>
        <Button onClick={() => choose(true)}>
          이 기기 기록 사용<small>{summary(local)}</small>
        </Button>
      </div>
    </>
  );
}
function summary(entry) {
  if (entry.dish)
    return [
      entry.dish,
      entry.note,
      entry.place,
      entry.scores?.map((s) => s || "–").join(" / "),
    ]
      .filter(Boolean)
      .join(" · ");
  const tastes = tasteSelections(
    entry.tasteProgress?.preferences ?? entry.tastePreferences,
    products,
  );
  return (
    [
      ...tastes.map((t) => t.meaning),
      ...(entry.polls ?? []).map((p) => p.value),
    ].join(" · ") || "입맛 찾기 " + (entry.history?.length ?? 0) + "회"
  );
}
