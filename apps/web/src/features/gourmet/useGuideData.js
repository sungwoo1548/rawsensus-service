import { initialGuide, toggle, withoutEntry } from "./model";
import { menusFor, saveRating } from "./history/visits";
import { samples } from "./examples";
import { useGuideStore } from "./account/useGuideStore";
import { dropPhoto, saveImage, usePhotos } from "./account/photos";

export default function useGuideData(toast, user) {
  const { data, save, sync, retry, transfer } = useGuideStore(user, toast);
  const entries = usePhotos(data.entries, user);
  async function storeEntry(entry, base = null) {
    const previous = entries.find((it) => it.id === entry.id);
    let next;
    try {
      next = await saveImage(user, entry, previous);
    } catch {
      toast("사진을 저장하지 못했어요. 저장 공간을 확인해 주세요.");
      return false;
    }
    const ok = save(
      ({ entries }) => ({
        entries: entries.some((it) => it.id === entry.id)
          ? entries.map((it) => (it.id === entry.id ? next : it))
          : [next, ...entries],
      }),
      base && base !== previous?.version ? "entry:" + entry.id : "",
    );
    if (next.picture !== previous?.picture)
      dropPhoto(user, ok ? previous?.picture : next.picture);
    return ok;
  }
  function discard(id) {
    if (!id && user) return false;
    const removed = data.entries.filter((x) => !id || x.id === id);
    if (!save(id ? (state) => withoutEntry(state, id) : initialGuide))
      return false;
    for (const { picture } of removed) dropPhoto(user, picture);
    return true;
  }
  for (const entry of entries)
    entry.version = data.cloud?.["entry:" + entry.id]?.version;
  const items = [...menusFor(entries), ...samples];
  function toggleSave(id) {
    const added = !data.saved.includes(id);
    if (save(({ saved }) => ({ saved: toggle(saved, id) })))
      toast(added ? "내 기록에 메뉴를 저장했어요." : "저장을 해제했어요.");
  }
  function follow(name) {
    return save(({ following }) => ({ following: toggle(following, name) }));
  }
  function setPref(index, value) {
    return save(({ prefs }) => ({
      prefs: prefs.map((pref, i) => (i === index ? value : pref)),
      adjusted: true,
    }));
  }
  function record(id, value, repeat = false) {
    return save(({ records }) => ({
      records: { ...records, [id]: saveRating(records[id], value, repeat) },
    }));
  }
  function reactTo(id, n) {
    if (!items.some((it) => it.id === id && it.sample && !it.sponsored))
      return false;
    return save(({ responses, records }) =>
      records[id]
        ? {
            responses: { ...responses, [id]: toggle(responses[id] || [], n) },
          }
        : {},
    );
  }
  return {
    ...data,
    entries,
    items,
    save,
    toggleSave,
    setPref,
    follow,
    record,
    reactTo,
    user,
    sync,
    retry,
    transfer,
    storeEntry,
    discard,
  };
}
