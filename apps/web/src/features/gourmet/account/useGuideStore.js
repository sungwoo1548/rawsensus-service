import { useState, useEffect, useRef } from "react";
import { same } from "../../sync/records";
import { guideQueue } from "./queue";
import { markChanges } from "./rows";
import { guideKey, readGuide, initialState, moveGuest } from "./storage";

export function useGuideStore(user, toast) {
  const key = guideKey(user);
  const [data, update] = useState(() => initialState(key));
  const [sync, report] = useState({ state: user ? "saving" : "guest" });
  const queue = useRef(null);
  function commit(next) {
    const value = JSON.stringify(next);
    if (localStorage.getItem(key) !== value) localStorage.setItem(key, value);
    update(next);
  }
  useEffect(() => {
    const changed = (event) => {
      if (event.key === key || event.key === null) {
        update(initialState(key));
        queue.current?.request(true);
      }
    };
    window.addEventListener("storage", changed);
    return () => window.removeEventListener("storage", changed);
  }, [key]);
  useEffect(() => {
    if (!user) return;
    const controller = guideQueue({
      user,
      report,
      read: () => readGuide(key),
      commit(next) {
        if (!same(next, readGuide(key))) commit(next);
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
  function save(patch, stale = "") {
    try {
      const latest = readGuide(key);
      const changes = typeof patch === "function" ? patch(latest) : patch;
      const next = { ...latest, ...changes };
      const pending = user && (changes.entries || changes.records);
      commit(pending ? markChanges(latest, next, stale) : next);
      if (pending) queue.current?.request(!!stale);
      return true;
    } catch {
      toast("저장할 수 없어요. 브라우저 저장 공간을 확인해 주세요.");
      return false;
    }
  }
  async function transfer(expected) {
    if (!user || !queue.current) return;
    await moveGuest(user, expected, (next) => {
      if (!queue.current) throw new Error("계정이 바뀌었어요.");
      commit(next);
      queue.current.request(true);
    });
  }
  return {
    data,
    save,
    sync,
    transfer,
    retry: (choice = undefined) => queue.current?.request(true, choice),
  };
}
