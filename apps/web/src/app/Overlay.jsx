import React from "react";
import Sheet from "../ui/Sheet";
import Practice from "../features/practice/Practice";
import Account from "../features/auth/Account";
import Composer from "../features/meals/Composer";
import Rank from "../features/profile/Rank";
import { PlusInfo } from "../features/profile/Plus";

export default function Overlay({ nav, journal, composer, user, auth }) {
  const { modal, openModal, toast, view } = nav;
  const { data, save, setData, points, level, training } = journal;
  const { form, dismiss: close } = composer;
  if (!modal) return null;
  if (modal === "practice") return <Practice {...{ data, save, close }} />;
  const titles = {
    account: user ? "내 계정" : "로그인",
    new: form.preset?.time ? "기록 수정" : "오늘의 식사",
    rank: "활동 명성",
    pro: "Rawsensus Plus",
  };
  function transferred(journal) {
    setData(journal);
    view("journal");
    toast("비회원 기록을 내 계정으로 옮겼어요.");
  }
  return (
    <Sheet close={close} title={titles[modal]}>
      {modal === "account" && (
        <Account
          {...{ user, auth, level, points, close }}
          openRank={() => openModal("rank")}
          onTransfer={transferred}
        />
      )}
      {modal === "new" && <Composer {...form} />}
      {modal === "rank" && <Rank {...{ data, level, points, training }} />}
      {modal === "pro" && <PlusInfo {...{ data, save, toast, close }} />}
    </Sheet>
  );
}
