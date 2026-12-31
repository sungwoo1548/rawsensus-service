import { useEffect, useState } from "react";
import { useAccount } from "../sync/AccountContext";
import { journalKey } from "../meals/storage";
import { tastingFields } from "../meals/mealDraft";
import { menus } from "./restaurants";

function read(key) {
  try {
    const notes = JSON.parse(localStorage.getItem(key)) || {};
    return Object.fromEntries(
      menus.flatMap(({ id }) => {
        const value = notes[id];
        if (
          !value ||
          !Number.isFinite(value.time) ||
          !Array.isArray(value.scores) ||
          typeof value.note !== "string"
        )
          return [];
        const { time, tasting, note, scores } = value;
        return [[id, { time, tasting, note, scores }]];
      }),
    );
  } catch {
    return {};
  }
}

// Practice notes never enter the account journal, cloud activity log or public feed.
export default function useMenuNotes({ drafts, pick, onSamples }) {
  const { user } = useAccount();
  const key = "rawsensus:local-menu:v1:" + journalKey(user);
  const [notes, update] = useState(() => read(key));
  useEffect(() => {
    const refresh = (e) => {
      if (e.key === key || e.key === null) update(read(key));
    };
    window.addEventListener("storage", refresh);
    return () => window.removeEventListener("storage", refresh);
  }, [key]);
  useEffect(() => {
    onSamples(
      menus.flatMap((menu, index) => {
        const { id, name, dish } = menu;
        const saved = notes[id];
        const draft = !!drafts[id];
        if (!saved && !draft) return [];
        return [
          {
            id,
            name,
            dish,
            draft,
            edit: () => pick(index),
            label: "AI 예시 사진",
            saved: saved && { ...menu, place: name, ...saved },
          },
        ];
      }),
    );
  }, [notes, drafts, onSamples, pick]);
  function save(menu, form) {
    const next = read(key);
    next[menu.id] = {
      time: Date.now(),
      note: form.note.trim(),
      tasting: tastingFields(form.tasting).tasting,
      scores: form.scores,
    };
    try {
      localStorage.setItem(key, JSON.stringify(next));
      update(next);
      return true;
    } catch {
      return false;
    }
  }
  return { notes, save };
}
