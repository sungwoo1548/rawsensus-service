import React from "react";
import {
  ArrowUpRight,
  ChevronRight,
  ShieldCheck,
  SlidersHorizontal,
  Smartphone,
} from "lucide-react";
import Button from "../../ui/Button";
import Sheet from "../../ui/Sheet";
import { ProductPack } from "../../ui/ProductPack";
import Practice from "../practice/Practice";
import { GuideAccount } from "./account/GuideAccount";
import LocalVisits from "./LocalVisits";
import { anchorFields } from "./model";
import { visibleItems } from "./discovery/taste";
import "./sheets.css";

function TasteSettings(props) {
  const { prefs, setPref, close, recommend, adjusted } = props;
  const matches = visibleItems({ ...props, filter: "내 기준", query: "" });
  return (
    <Sheet title="내 입맛 기준" close={close}>
      <div className="rs-info">
        <p>
          {!adjusted && "예시로 설정한 입맛이에요. "}평소 즐기는 강도를 골라
          보세요. 맵기와 짠맛을 각각 비교해요.
        </p>
        {["shin", "pocachip"].map((id, i) => {
          const { anchor, axis, words } = anchorFields(i);
          return (
            <div className="rs-product" key={id}>
              <ProductPack id={id} />
              <div>
                <b>
                  {anchor} 기준 · {axis}
                </b>
                <div role="group" aria-label={axis}>
                  {words.map((word, k) => (
                    <Button
                      key={word}
                      aria-pressed={k === prefs[i]}
                      onClick={() => setPref(i, k)}
                    >
                      {word}
                    </Button>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
        <p>
          {matches.length
            ? matches
                .map((m) => m.name)
                .slice(0, 2)
                .join(", ") +
              (matches.length > 2 ? " 외 " + (matches.length - 2) + "개" : "") +
              " 메뉴가 내 기준과 비슷해요."
            : "지금은 기준에 맞는 메뉴가 없어요."}
        </p>
        <Button variant="primary" onClick={matches.length ? recommend : close}>
          {matches.length
            ? "내 기준에 맞는 메뉴 " + matches.length + "개 보기"
            : "완료"}
        </Button>
      </div>
    </Sheet>
  );
}

function ProfileMenu({ close, settings, manage, adjusted, prefs, user }) {
  const hint = adjusted
    ? prefs.map((level, i) => anchorFields(i).words[level]).join(" · ")
    : "맵기와 짠맛을 내 입맛에 맞춰요";
  return (
    <Sheet title="프로필 메뉴" close={close}>
      <div className="rs-info rs-profile-menu">
        <Button
          className="rs-option"
          aria-label="내 입맛 기준"
          onClick={settings}
        >
          <SlidersHorizontal size={21} />
          <span>
            내 입맛 기준<small>{hint}</small>
          </span>
          <ChevronRight size={17} />
        </Button>
        <Button className="rs-option" onClick={manage}>
          <Smartphone size={21} />
          <span>{user ? "가이드 저장 안내" : "로컬 데이터 관리"}</span>
          <ChevronRight size={17} />
        </Button>
      </div>
    </Sheet>
  );
}

function Manage(props) {
  const { close, modal, settings, practice } = props;
  return (
    <Sheet title={props.user ? "계정과 기록" : "로컬 체험"} close={close}>
      <div className="rs-info">
        <strong>
          <ShieldCheck size={19} />
          {props.user
            ? "시식 기록은 내 계정에 저장해요"
            : "비회원 기록은 이 브라우저에만 저장해요"}
        </strong>
        <p>
          강남역 매장 3곳의 메뉴 6개와 AI로 만든 사진, 평가와 댓글은 체험용
          예시예요. 새 글은 공개로 미리 봐도 다른 사람에게 보이지 않아요.
        </p>
        {!props.user && <LocalVisits {...props} />}
        <Button className="rs-option" onClick={settings}>
          내 입맛 기준 <ChevronRight size={16} />
        </Button>
        <Button className="rs-option" onClick={practice}>
          평가 연습하기 <ChevronRight size={16} />
        </Button>
        <a className="rs-option" href="/classic#journal">
          기존 계정과 내 식사 열기 <ArrowUpRight size={16} />
        </a>
        <p>기존 내 식사와 새 가이드 기록은 따로 관리해요.</p>
        {!props.user && (
          <Button className="rs-erase" onClick={() => modal("reset")}>
            체험 데이터 초기화
          </Button>
        )}
      </div>
    </Sheet>
  );
}

function DeleteSheet({
  dialog,
  items,
  entries,
  records,
  close,
  discard,
  home,
  toast,
}) {
  const target = [...entries, ...items.filter((m) => m.sample)].find(
    (m) => m.id === dialog.slice(7),
  );
  const reset = dialog === "reset";
  const label = reset ? "체험 데이터 초기화" : "기록 삭제";
  function confirm() {
    if (!reset && !target) return close();
    if (!discard(target?.id)) return;
    close();
    if (reset) home();
    toast(reset ? "처음 상태로 돌아왔어요." : "기록을 삭제했어요.");
  }
  return (
    <Sheet title={label} close={close}>
      <div className="rs-info">
        <p>
          {reset
            ? "이 기기에서 쓴 체험용 시식 노트와 사진, 입맛 기준, 저장한 메뉴, 방문 평가, 반응, 좋아요, 댓글과 연습 기록을 모두 지울까요? 기존 계정의 기록은 유지돼요."
            : target?.name +
              (target?.sample
                ? records[target.id]?.past?.length
                  ? "의 최근 평가만 삭제하고 이전 평가로 돌아갈까요?"
                  : "에 남긴 내 평가와 반응을 지울까요?"
                : " " + target?.visits + "번째 방문 기록만 삭제할까요?")}
        </p>
        <Button variant="primary" onClick={confirm}>
          {label}
        </Button>
        <Button className="rs-option" onClick={close}>
          취소
        </Button>
      </div>
    </Sheet>
  );
}

export default function GuideSheets(props) {
  const { dialog, save, close } = props;
  if (!dialog) return null;
  if (dialog === "account") return <GuideAccount {...props} />;
  if (dialog === "practice")
    return <Practice data={props} save={save} close={close} />;
  if (dialog === "profile") return <ProfileMenu {...props} />;
  if (dialog === "settings") return <TasteSettings {...props} />;
  if (dialog === "manage") return <Manage {...props} />;
  return <DeleteSheet {...props} />;
}
