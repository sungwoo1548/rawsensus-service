import React from "react";
import Header from "./Header";
import Overlay from "./Overlay";
import { useNavigation } from "./useNavigation";
import { useJournal } from "../features/meals/useJournal";
import { useComposer } from "../features/meals/useComposer";
import Feed from "../features/feed/Feed";
import Guide from "../features/guide/Guide";
import Journal from "../features/meals/Journal";
import Comments from "../features/meals/Comments";
import { PracticeLink } from "../features/practice/Practice";
import { Promo } from "../features/profile/Plus";
import Comparison from "../features/comparison/Comparison";
import { TasteSteps, TasteNote } from "../features/taste/Taste";
import { products } from "../features/taste/products";
import QuickPoll from "../features/taste/QuickPoll";

export default function App({ user, auth, showAccount }) {
  const name = user?.displayName || (user ? "나" : "비회원");
  const nav = useNavigation(showAccount);
  const {
    view,
    page,
    variant,
    setVariant,
    openGuide,
    guideId,
    back,
    fromTaste,
    toast,
    message,
    openModal,
  } = nav;
  const journal = useJournal(user, toast);
  const { data, save, points, level, training, suggestion, cycle } = journal;
  const composer = useComposer(nav, journal);
  const { compose, filters, setFilters, term, findMeal } = composer;
  const comments = (m) => <Comments {...{ m, name, data, save }} />;
  const practice = () => openModal("practice");
  const practiceLink = <PracticeLink data={data} open={practice} />;
  const ask = <QuickPoll {...{ data, save }} />;
  const promo = <Promo {...{ openModal, data }} />;

  function currentScreen() {
    switch (page) {
      case "guide":
        return (
          <Guide
            key={guideId || "guide"}
            initial={guideId}
            record={compose}
            {...{ data, save, view, fromTaste, back }}
          />
        );
      case "comparison":
        return <Comparison {...{ variant, setVariant, data, save, view }} />;
      case "taste":
        return <TasteSteps {...{ products, data, save, view, practice }} />;
      case "note":
        return (
          <TasteNote
            {...{
              practiceLink,
              products,
              data,
              save,
              view,
              ask,
              openGuide,
              suggestion,
              cycle,
            }}
          >
            {promo}
          </TasteNote>
        );
      case "journal":
        return (
          <Journal
            {...{
              data,
              level,
              points,
              practiceLink,
              comments,
              compose,
              view,
              openModal,
              term,
              findMeal,
            }}
          >
            {ask}
            {promo}
          </Journal>
        );
      default:
        return (
          <Feed
            practiceLink={!training.points && practiceLink}
            edit={compose}
            {...{
              name,
              data,
              save,
              comments,
              filters,
              setFilters,
              openGuide,
              toast,
            }}
          />
        );
    }
  }
  return (
    <div className={"theme t" + variant + (page === "guide" ? " guide" : "")}>
      <Header {...{ view, compose, page, data, user, name, openModal }} />
      <main>
        {currentScreen()}
        <footer>Rawsensus　·　이 브라우저에만 저장됩니다.</footer>
      </main>
      {message && (
        <div className="toast" role="status">
          {message}
        </div>
      )}
      <Overlay {...{ nav, journal, composer, user, auth }} />
    </div>
  );
}
