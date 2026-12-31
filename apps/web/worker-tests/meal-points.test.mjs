import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import { syncController } from "../src/features/sync/controller.js";
import {
  applyPatch,
  mergeRemote,
  pending,
} from "../src/features/sync/records.js";
import { encodeMealMap } from "../worker/mealMap.ts";
import { serveApi } from "../worker/http.ts";

const link = {
  url: "https://m.place.naver.com/restaurant/1234/home",
  sourceUrl: "https://naver.me/abc123",
  address: "서울 중구 테스트로 1",
};
const point = [37.51, 127.01234];
const meal = {
  id: "first",
  place: "식당",
  dish: "만두",
  time: 1000,
  note: "",
  photoKey: null,
  likes: false,
  scores: Array(5).fill(null),
  mapInfo: { ...link, point },
  publicAuthor: "손님",
};

// Exercise the Worker queries with the same migrations, without a live D1.
function database(t) {
  const db = new DatabaseSync(":memory:");
  t.after(() => db.close());
  const folder = new URL("../migrations/", import.meta.url);
  for (const name of readdirSync(folder)
    .filter((n) => n.endsWith(".sql"))
    .sort())
    db.exec(readFileSync(new URL(name, folder), "utf8"));
  return {
    prepare(sql) {
      const stmt = db.prepare(sql);
      return {
        bind: (...values) => ({
          all: () => ({ results: stmt.all(...values) }),
          first: () => stmt.get(...values),
          run: () => ({ meta: stmt.run(...values) }),
        }),
      };
    },
    batch: (queries) => queries.map((q) => q.all()),
  };
}

async function sync(initial) {
  let journal = initial;
  const done = Promise.withResolvers();
  const controller = syncController({
    user: { getIdToken: async () => "owner" },
    read: () => journal,
    commit: (value) => (journal = value),
    report: (status) => {
      if (status.state !== "saving") done.resolve(status.state);
    },
  });
  try {
    controller.request(true);
    assert.equal(await done.promise, "synced");
    return journal;
  } finally {
    controller.stop();
  }
}

test("invalid coordinate payloads fail before storage", () => {
  assert.deepEqual(JSON.parse(encodeMealMap(link)), link);
  for (const bad of [
    null,
    "37,127",
    [1, 2, 3],
    [37],
    ["37", 127],
    [91, 127],
    [37, -181],
    [NaN, 0],
    [0, 0],
  ]) {
    assert.throws(
      () => encodeMealMap({ ...link, point: bad }),
      (error) => error.status === 400,
    );
  }
  assert.throws(
    () => encodeMealMap({ point }),
    (error) => error.status === 400,
  );
});

test("a pin round-trips only through the owner's private journal, including legacy edits", async (t) => {
  const env = { DB: database(t) };
  const api = (path, init, uid = "owner") =>
    serveApi(
      new Request("https://local.test/api/" + path, init),
      env,
      async () => uid,
    );
  t.mock.method(globalThis, "fetch", (url, init) => api(url.slice(5), init));
  const local = await sync({ meals: [meal] });
  assert.deepEqual(pending(local), []);
  const journal = await api("journal");
  assert.equal(journal.headers.get("X-Meal-Point"), "1");
  assert.deepEqual((await journal.json()).meals[0].data.mapInfo, meal.mapInfo);
  assert.deepEqual((await sync({ meals: [] })).meals, [meal]);
  assert.deepEqual(
    (await (await api("journal", {}, "other")).json()).meals,
    [],
  );
  const feed = await (await api("feed", {}, null)).json();
  assert.equal(feed.posts[0].dish, meal.dish);
  const serialized = JSON.stringify(feed);
  for (const field of [
    "mapInfo",
    "point",
    link.url,
    link.sourceUrl,
    link.address,
    String(point[0]),
    String(point[1]),
  ])
    assert.equal(serialized.includes(field), false);
  async function edit(version, mapInfo) {
    const body = new FormData();
    body.set(
      "payload",
      JSON.stringify({ version, data: { ...meal, mapInfo } }),
    );
    const result = await api("meals/first", { method: "PUT", body });
    assert.equal(result.status, 200);
    return (await sync({ meals: [] })).meals[0].mapInfo;
  }
  assert.deepEqual(await edit(1, link), meal.mapInfo);
  const moved = { ...link, address: "서울 중구 테스트로 2" };
  assert.deepEqual(await edit(2, moved), moved);
  assert.equal(await edit(3, undefined), undefined);
});

test("an older map-capable Worker receives no point and matching local pins survive reloads", async (t) => {
  const headers = { "X-Meal-Map": "1" };
  const stripped = { ...meal, mapInfo: link };
  let uploaded;
  t.mock.method(globalThis, "fetch", async (url, init) => {
    if (url === "/api/journal")
      return Response.json(
        { meals: uploaded ? [{ version: 1, data: uploaded }] : [] },
        { headers },
      );
    uploaded = JSON.parse(init.body.get("payload")).data;
    return Response.json({ version: 1 });
  });
  const journal = await sync({ meals: [meal] });
  assert.deepEqual(uploaded, stripped);
  const after = await sync(journal);
  assert.deepEqual(after.meals, [meal]);
  headers["X-Meal-Point"] = "1";
  const upgraded = await sync(after);
  assert.deepEqual(upgraded.meals, [meal]);
  assert.deepEqual(pending(upgraded), []);
  for (const mapInfo of [
    { ...link, address: "다른 주소" },
    { ...link, url: "https://place.map.kakao.com/555" },
  ]) {
    const remote = {
      supportsMealMap: true,
      meals: [{ version: 2, data: { ...meal, mapInfo } }],
    };
    assert.deepEqual(mergeRemote(after, remote).next.meals[0].mapInfo, mapInfo);
  }
  const dirty = applyPatch(upgraded, {
    meals: [{ ...meal, mapInfo: { ...link, point: [37.4, 127.4] } }],
  });
  assert.deepEqual(
    pending(syncReadOnly(dirty, stripped))[0].data.mapInfo.point,
    [37.4, 127.4],
  );
});

function syncReadOnly(journal, data) {
  return mergeRemote(journal, {
    supportsMealMap: true,
    supportsMealPoint: true,
    meals: [{ version: 1, data }],
  }).next;
}
