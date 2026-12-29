import React from "react";
import Sheet from "../ui/Sheet";
import Practice from "../features/practice/Practice";
import Account from "../features/auth/Account";
import Composer from "../features/meals/Composer";
import NoteTitle from "../features/meals/NoteTitle";
import Rank from "../features/profile/Rank";
import { PlusInfo } from "../features/profile/Plus";

export default function Overlay({ nav, journal, composer, user, auth }) {
  const { modal, openModal, toast, view } = nav;
  const { data, save, imported, sync, retry, points, level, training } =
    journal;
  const { form, dismiss: close } = composer;
  if (!modal) return null;
  if (modal === "practice") return <Practice {...{ data, save, close }} />;
  const titles = {
    account: user ? "내 계정" : "로그인",
    new: <NoteTitle preset={form.preset} meals={data.meals} />,
    rank: "활동 명성",
    pro: "Rawsensus Plus",
  };
  function transferred(journal) {
    imported(journal);
    view("journal");
    toast("기록을 옮겼어요. 내 계정에 저장 중이에요.");
  }
  return (
    <Sheet close={close} title={titles[modal]}>
      {modal === "account" && (
        <Account
          {...{ user, auth, level, points, close, sync, retry }}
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
