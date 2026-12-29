import { useState, useEffect } from "react";
import { journalKey, readJournal } from "./storage";
import { practiceStats } from "../practice/practiceCatalog";

export function useJournal(user, toast) {
  const key = journalKey(user);
  const [data, setData] = useState(() => readJournal(key));
  const [suggestion, cycle] = useState(0);
  useEffect(() => {
    function refresh(event) {
      if (event.key === key || event.key === null) setData(readJournal(key));
    }
    window.addEventListener("storage", refresh);
    return () => window.removeEventListener("storage", refresh);
  }, [key]);

  function save(patch) {
    const next = { ...data, ...patch };
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      toast("저장 공간이 부족해요. 브라우저 설정을 확인해 주세요.");
      return false;
    }
    if (patch.history) cycle(0);
    setData(next);
    return true;
  }

  const training = practiceStats(data);
  const points = data.meals.length * 10 + training.points;
  const level = points >= 50 ? "미식 기록가" : "새싹 미식가";
  return { data, save, setData, level, points, training, suggestion, cycle };
}
