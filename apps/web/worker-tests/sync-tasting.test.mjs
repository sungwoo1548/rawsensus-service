import assert from "node:assert/strict";
import { test } from "node:test";
import { syncController } from "../src/features/sync/controller.js";
import {
  acknowledged,
  applyPatch,
  mergeRemote,
  pending,
} from "../src/features/sync/records.js";

const meal = {
  id: "first",
  place: "동네 식당",
  dish: "갈비",
  note: "",
  likes: true,
  scores: [null, null, null, null, null],
  photoKey: null,
  time: 1000,
};
const mapInfo = {
  url: "https://place.map.kakao.com/12345",
  address: "서울 중구 명동10길 29",
};
const tasting = {
  signature: "달큰한 배와 숯 향",
  lead: "단맛",
  nuance: "배",
  aromas: ["숯불", "배"],
  textures: ["부드러움"],
};
const key = "meal:" + meal.id;
const empty = { meals: [] };
const withTasting = { ...meal, tasting };
function snapshot(data, version = 1, supportsMealTasting = true) {
  return { meals: [{ data, version }], supportsMealTasting };
}

async function sync(initial) {
  let journal = initial;
  const done = Promise.withResolvers();
  const controller = syncController({
    user: { getIdToken: async () => "test" },
    read: () => journal,
    commit: (next) => (journal = next),
    report(status) {
      if (status.state !== "saving") done.resolve(status);
    },
  });
  try {
    controller.request(true);
    const status = await done.promise;
    assert.equal(status.state, "synced");
    return { journal, status };
  } finally {
    controller.stop();
  }
}

test("GET capabilities gate map and tasting fields independently on PUT", async (t) => {
  const headers = {};
  const uploads = [];
  t.mock.method(globalThis, "fetch", async (url, init) => {
    if (url === "/api/journal") return Response.json(empty, { headers });
    assert.equal(url, "/api/meals/first");
    uploads.push(JSON.parse(init.body.get("payload")).data);
    return Response.json({ version: 1 });
  });
  const local = { meals: [{ ...withTasting, mapInfo }] };
  const legacy = await sync(local);
  assert.equal(legacy.status.localTasting, true);
  assert.deepEqual(uploads.pop(), meal);
  headers["X-Meal-Map"] = "1";
  await sync(local);
  assert.deepEqual(uploads.pop(), { ...meal, mapInfo });
  delete headers["X-Meal-Map"];
  headers["X-Meal-Tasting"] = "1";
  await sync(local);
  assert.deepEqual(uploads.pop(), withTasting);
  headers["X-Meal-Map"] = "1";
  const current = await sync(local);
  assert.equal(current.status.localTasting, false);
  assert.deepEqual(uploads.pop(), local.meals[0]);
  await sync({ meals: [meal] });
  assert.deepEqual(uploads.pop(), { ...meal, tasting: null });
});

test("local tasting survives old responses and the first read after a server upgrade", () => {
  const local = { meals: [withTasting] };
  const stored = acknowledged(local, pending(local)[0], 1, undefined, true);
  const reloaded = JSON.parse(JSON.stringify(stored));
  const old = mergeRemote(reloaded, snapshot(meal, 1, false)).next;
  const changed = mergeRemote(
    old,
    snapshot({ ...meal, note: "저녁" }, 2, false),
  ).next;
  const upgrade = mergeRemote(
    changed,
    snapshot({ ...meal, note: "저녁" }, 2),
  ).next;
  assert.deepEqual(upgrade.meals, [{ ...withTasting, note: "저녁" }]);
  assert.equal(upgrade.cloud[key].localTasting, true);
  assert.deepEqual(pending(upgrade), []);
  const edit = applyPatch(upgrade, { meals: [withTasting] });
  const sent = pending(edit)[0];
  assert.deepEqual(sent.data.tasting, tasting);
  assert.equal(acknowledged(edit, sent, 3).cloud[key].localTasting, undefined);
});

test("a tasting-only edit survives a refresh before upload and a late acknowledgement", () => {
  const prior = mergeRemote(empty, snapshot(meal)).next;
  const added = applyPatch(prior, { meals: [withTasting] });
  const refreshed = mergeRemote(added, snapshot(meal)).next;
  const sent = pending(refreshed)[0];
  assert.deepEqual(sent.data, withTasting);
  const cleared = applyPatch(refreshed, { meals: [meal] });
  const afterUpload = acknowledged(cleared, sent, 2);
  assert.equal(pending(afterUpload)[0].version, 2);
  assert.deepEqual(pending(afterUpload)[0].data, meal);
});

test("other-device tasting updates and removals replace synced data", () => {
  const restored = mergeRemote(empty, snapshot(withTasting)).next;
  const updated = { ...meal, tasting: { signature: "다른 한입" } };
  const edited = mergeRemote(restored, snapshot(updated, 2)).next;
  assert.deepEqual(edited.meals, [updated]);
  const cleared = mergeRemote(edited, snapshot(meal, 3)).next;
  assert.deepEqual(cleared.meals, [meal]);
  assert.deepEqual(pending(cleared), []);
});

test("a local signature edit versus a remote deletion needs an explicit choice", () => {
  const restored = mergeRemote(empty, snapshot(withTasting)).next;
  const edited = { ...meal, tasting: { signature: "향긋한 한입" } };
  const draft = applyPatch(restored, { meals: [edited] });
  const remote = snapshot(meal, 2);
  const { conflicts, next } = mergeRemote(draft, remote);
  assert.deepEqual(conflicts, [
    { key, version: 2, local: edited, remote: meal },
  ]);
  const chosen = (keepLocal) =>
    mergeRemote(next, remote, { ...conflicts[0], keepLocal }).next;
  assert.deepEqual(chosen(false).meals, [meal]);
  assert.deepEqual(pending(chosen(false)), []);
  assert.deepEqual(pending(chosen(true))[0].data, edited);
  assert.equal(pending(chosen(true))[0].version, 2);
});
