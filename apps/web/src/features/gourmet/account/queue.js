import { callApi } from "../../sync/api";
import { pendingRows, acknowledge, reconcile } from "./rows";
import { pushRow } from "./photos";

// The legacy journal has no deletes. Here a pending deletion must survive
// reload, and a conflict must not block uploads of unrelated visits.
export function guideQueue({ user, read, commit, report }) {
  const controller = new AbortController();
  const { signal } = controller;
  let refresh = true,
    decision,
    timer,
    running = false,
    scheduled = false,
    retries = 0;
  async function run() {
    if (signal.aborted) return;
    let conflicts = [],
      attempts = 0;
    do {
      scheduled = false;
      if (refresh) {
        refresh = false;
        const { rows } = await callApi(user, "guide", {}, signal);
        if (signal.aborted) return;
        const merged = reconcile(read(), rows, decision);
        decision = null;
        conflicts = merged.conflicts;
        commit(merged.next);
      }
      const blocked = new Set(conflicts.map((c) => c.key));
      const queue = () =>
        pendingRows(read()).filter((row) => !blocked.has(row.key));
      let failure;
      for (const { key } of queue()) {
        if (signal.aborted || refresh) break;
        const row = queue().find((r) => r.key === key);
        if (!row) continue;
        try {
          const { version } = await pushRow(user, row, signal);
          if (signal.aborted) return;
          commit(acknowledge(read(), row, version));
        } catch (e) {
          if (e.status === 409 && ++attempts <= 3) {
            refresh = true;
            break;
          }
          if (![400, 413, 415, 422].includes(e.status)) throw e;
          failure = { status: e.status, dish: row.data?.name };
        }
      }
      if (failure) throw failure;
    } while (!signal.aborted && (refresh || scheduled));
    if (signal.aborted) return;
    retries = 0;
    refresh = !!conflicts.length;
    report(
      conflicts.length
        ? { state: "conflict", conflict: conflicts[0] }
        : { state: "synced" },
    );
  }

  async function drain() {
    if (running || signal.aborted) return;
    running = true;
    try {
      if (navigator.locks)
        await navigator.locks.request("guide:" + user.uid, { signal }, run);
      else await run();
    } catch (error) {
      if (signal.aborted) return;
      refresh = true;
      decision = null;
      let hasPending = true;
      try {
        hasPending = !!pendingRows(read()).length;
      } catch {
        /* storage unavailable */
      }
      report({
        state: "error",
        code: error.status,
        dish: error.dish,
        hasPending,
      });
      scheduled = false;
      if ((!error.status || error.status >= 500) && retries < 3)
        timer = setTimeout(() => request(true), 2000 * 2 ** retries++);
    } finally {
      running = false;
      if (scheduled && !signal.aborted) request();
    }
  }
  function request(pull = false, choice = undefined) {
    if (signal.aborted) return;
    scheduled = true;
    refresh ||= pull;
    if (choice) decision = choice;
    clearTimeout(timer);
    report({ state: "saving" });
    if (!running) timer = setTimeout(drain, 0);
  }
  return {
    request,
    stop() {
      controller.abort();
      clearTimeout(timer);
    },
  };
}
