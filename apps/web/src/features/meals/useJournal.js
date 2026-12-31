import { useEffect, useRef, useState } from "react";
import { journalKey, readJournal } from "./storage";
import { practiceStats } from "../practice/practiceCatalog";
import { syncController } from "../sync/controller";
import { applyPatch, same } from "../sync/records";

export function useJournal(user, toast, preview = null) {
  const key = journalKey(user);
  const [data, setData] = useState(() => readJournal(key));
  const [sync, report] = useState({ state: user ? "saving" : "guest" });
  const [suggestion, cycle] = useState(0);
  const queue = useRef(null);
  useEffect(() => {
    function refresh(event) {
      if (event.key === key || event.key === null) setData(readJournal(key));
    }
    window.addEventListener("storage", refresh);
    return () => window.removeEventListener("storage", refresh);
  }, [key]);
  useEffect(() => {
    if (!user) return;
    const controller = syncController({
      user,
      report,
      read: () => readJournal(key),
      commit(next) {
        if (same(next, readJournal(key))) return;
        localStorage.setItem(key, JSON.stringify(next));
        setData(next);
      },
    });
    queue.current = controller;
    const pull = () => controller.request(true);
    const visible = () => {
      if (!document.hidden) pull();
    };
    pull();
    window.addEventListener("online", pull);
    document.addEventListener("visibilitychange", visible);
    return () => {
      queue.current = null;
      controller.stop();
      window.removeEventListener("online", pull);
      document.removeEventListener("visibilitychange", visible);
    };
  }, [user, key]);

  function save(patch, staleId = undefined) {
    try {
      const latest = readJournal(key);
      if (typeof patch === "function") patch = patch(latest);
      const next = user ? applyPatch(latest, patch) : { ...latest, ...patch };
      // An edit that started before a refresh must be compared with the
      // new server value before it can claim the newer version.
      if (user && staleId) {
        const id = "meal:" + staleId;
        next.cloud = {
          ...next.cloud,
          [id]: { ...next.cloud?.[id], version: 0, dirty: true },
        };
      }
      localStorage.setItem(key, JSON.stringify(next));
      setData(next);
      if (user && next.cloud !== latest.cloud)
        queue.current?.request(!!staleId);
    } catch {
      toast("저장 공간이 부족해요. 브라우저 설정을 확인해 주세요.");
      return false;
    }
    if (patch.history) cycle(0);
    return true;
  }
  function saveMeal(meal, base) {
    if (base?.localOnly) return preview?.edit(meal) ?? false;
    // Read after photo processing to preserve meals added in the meantime.
    const { meals } = readJournal(key);
    const previous = meals.find((m) => m.id === meal.id);
    const stale =
      base &&
      previous &&
      Object.keys({ ...previous, ...base }).some(
        (field) =>
          field !== "focusRating" &&
          !same(previous[field] ?? null, base[field] ?? null),
      );
    const updated = previous
      ? meals.map((m) => (m.id === meal.id ? meal : m))
      : [meal, ...meals];
    return save({ meals: updated }, stale ? meal.id : undefined);
  }
  function imported(journal) {
    setData(journal);
    queue.current?.request(true);
  }
  const retry = (choice = undefined) => queue.current?.request(true, choice);
  const training = practiceStats(data);
  const displayed = preview ? preview.merge(data) : data;
  const points = displayed.meals.length * 10 + training.points;
  const level = points >= 50 ? "미식 기록가" : "새싹 미식가";
  return {
    data: displayed,
    activitySave: (id) => (preview?.owns(id) ? preview.save : save),
    save,
    saveMeal,
    imported,
    level,
    points,
    training,
    suggestion,
    cycle,
    sync,
    retry,
  };
}
