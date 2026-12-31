import LocalMenus from "../features/menuPreview/LocalMenus";
import { AccountContext } from "../features/sync/AccountContext";
import { SyncStatus } from "../features/sync/SyncStatus";
import React from "react";
import Header from "./Header";
import Overlay from "./Overlay";
import { useNavigation } from "./useNavigation";
import { useJournal } from "../features/meals/useJournal";
import { useComposer } from "../features/meals/useComposer";
import Feed from "../features/feed/Feed";
import Guide from "../features/guide/Guide";
import GuideDetail from "../features/guide/GuideDetail";
import SavedPlaces from "../features/guide/SavedPlaces";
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
  const [preview, setPreview] = React.useState(null);
  const journal = useJournal(user, toast, preview);
  const { activitySave } = journal;
  const { data, save, points, level, suggestion, cycle, sync, retry } = journal;
  const composer = useComposer(nav, journal);
  const [samples, setSamples] = React.useState([]);
  const { compose, filters, setFilters, term, findMeal } = composer;
  const comments = (m) => (
    <Comments save={activitySave(m.id)} {...{ m, name, data }} />
  );
  const practice = () => openModal("practice");
  const practiceLink = <PracticeLink data={data} open={practice} />;
  const ask = <QuickPoll {...{ data, save }} />;
  const promo = <Promo {...{ openModal, data }} />;

  const places = (
    <SavedPlaces
      initial={nav.mapFocus}
      standalone={page === "map"}
      samples={preview ? [] : samples}
      {...{ data, activitySave, view, openGuide, compose }}
    />
  );
  function currentScreen() {
    switch (page) {
      case "guide":
        return <Guide view={view} />;
      case "map":
        return places;
      case "example":
        return (
          <GuideDetail
            initial={guideId}
            record={compose}
            {...{ data, save, back, fromTaste }}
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
            places={places}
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
            login={() => openModal("account")}
            practiceLink={practiceLink}
            hasDraft={composer.form.drafts.current.has("new")}
            {...{
              compose,
              view,
              data,
              activitySave,
              comments,
              filters,
              setFilters,
              toast,
            }}
          />
        );
    }
  }
  return (
    <AccountContext.Provider
      value={{ user, cloud: data.cloud, syncState: sync.state }}
    >
      <div
        className={"theme t" + variant + (page === "example" ? " guide" : "")}
      >
        <Header {...{ view, compose, page, data, user, name, openModal }} />
        {(sync.state === "error" || sync.state === "conflict") && (
          <SyncStatus {...{ sync, retry }} />
        )}
        <main>
          {currentScreen()}
          <LocalMenus
            onSamples={setSamples}
            onPreview={setPreview}
            toast={toast}
            showFeed={() => {
              setFilters({ tab: 0, query: "", search: false });
              view("feed");
              toast("이 브라우저에만 게시물 3건을 추가했어요.");
            }}
            showMeals={() => {
              view("journal");
              toast("이 브라우저의 내 식사에 저장했어요.");
            }}
            visible={page === "journal"}
          />
          <footer>
            {user ? (
              <SyncStatus {...{ sync, retry }} compact />
            ) : (
              "Rawsensus　·　비회원 기록은 이 브라우저에만 저장돼요."
            )}
          </footer>
        </main>
        {message && (
          <div className="toast" role="status">
            {message}
          </div>
        )}
        <Overlay {...{ nav, journal, composer, user, auth }} />
      </div>
    </AccountContext.Provider>
  );
}
