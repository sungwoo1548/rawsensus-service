import { pairCompletions } from "./activities.js";
import { callApi, writeRecord } from "./api.js";
import { acknowledged, mergeRemote, pending, same } from "./records.js";

// Coalesce fast taste selections. Edits arriving during an upload remain dirty.
export function syncController({ user, read, commit, report }) {
  const controller = new AbortController();
  const { signal } = controller;
  let supportsMealMap = false;
  let supportsMealPoint = false;
  let supportsMealTasting = false;
  let running = false,
    pull = true,
    timer,
    decision;
  let conflicts = [],
    retries = 0;
  async function drain() {
    if (running || signal.aborted) return;
    running = true;
    const failed = new Map();
    const remaining = () =>
      pending(read()).filter(
        (row) =>
          !failed.has(row.key) && !conflicts.some((c) => c.key === row.key),
      );
    try {
      let attempts = 0;
      do {
        if (pull) {
          pull = false;
          const remote = await callApi(user, "journal", {}, signal);
          if (signal.aborted) return;
          supportsMealMap = remote.supportsMealMap;
          supportsMealPoint = remote.supportsMealPoint;
          supportsMealTasting = remote.supportsMealTasting;
          const merged = mergeRemote(read(), remote, decision);
          decision = null;
          conflicts = merged.conflicts;
          commit(merged.next);
        }
        for (const entry of pairCompletions(remaining())) {
          if (signal.aborted || pull) break;
          // Publication can be cancelled while an earlier item is uploading.
          // Never start a public write from an obsolete queue snapshot.
          if (entry.data.publicAuthor) {
            const latest = read().meals.find((m) => m.id === entry.data.id);
            if (
              !latest ||
              !same(
                { ...latest, photoKey: latest.photoKey ?? null },
                entry.data,
              )
            )
              continue;
          }
          try {
            const { version, draftVersion, postId } = await writeRecord(
              user,
              entry,
              signal,
              supportsMealMap,
              supportsMealTasting,
              supportsMealPoint,
            );
            if (signal.aborted) return;
            const next = acknowledged(
              read(),
              entry,
              version,
              postId,
              !supportsMealTasting && !!entry.data.tasting,
            );
            commit(
              entry.clear && draftVersion
                ? acknowledged(next, entry.clear, draftVersion)
                : next,
            );
          } catch (error) {
            if (error.status === 409 && ++attempts <= 3) {
              pull = true;
              break;
            }
            // An unreadable local photo must not block unrelated meals.
            if (![400, 413, 415, 422].includes(error.status)) throw error;
            const issue = { status: error.status, dish: entry.data.dish };
            failed.set(entry.key, issue);
            if (entry.clear) failed.set(entry.clear.key, issue);
          }
        }
      } while (!signal.aborted && (pull || remaining().length));
      retries = 0;
      if (signal.aborted) return;
      if (conflicts.length)
        report({ state: "conflict", conflict: conflicts[0] });
      else if (failed.size) throw failed.values().next().value;
      else {
        const localTasting = Object.values(read().cloud ?? {}).some(
          (status) => status.localTasting,
        );
        report({ state: "synced", localTasting });
      }
    } catch (error) {
      if (signal.aborted) return;
      pull = true;
      decision = null;
      report({
        state: "error",
        code: error.status,
        dish: error.dish,
        hasPending: !!pending(read()).length,
      });
      if ((!error.status || error.status >= 500) && retries < 3) {
        clearTimeout(timer);
        timer = setTimeout(() => request(true), 3000 * 2 ** retries++);
      }
    } finally {
      running = false;
    }
  }
  function request(refresh = false, choice = undefined) {
    if (signal.aborted) return;
    if (choice) decision = choice;
    pull ||= refresh || conflicts.length > 0;
    clearTimeout(timer);
    report({ state: "saving" });
    if (!running) timer = setTimeout(drain, refresh ? 0 : 180);
  }
  return {
    request,
    stop() {
      controller.abort();
      clearTimeout(timer);
    },
  };
}
