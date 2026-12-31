import { useState } from "react";

// Scope in-progress input to the current app tab. No unsaved text or photos
// enter the browser history, saved journal or account sync queue.
export function useDraft(drafts, key, initial) {
  const [form, set] = useState(() => drafts.get(key) ?? initial());
  function change(patch) {
    const next = { ...(drafts.get(key) ?? form), ...patch };
    drafts.set(key, next);
    set(next);
  }
  return [form, change];
}
