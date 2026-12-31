import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import { serveApi } from "../worker/http.ts";

const entry = {
  id: "one",
  name: "등심",
  place: "정돈",
  author: "나",
  sample: false,
  private: false,
  sponsored: false,
  visits: 1,
  time: 1000,
  date: "2026-12-31",
  paidPrice: 20000,
  fairPrice: 24000,
  address: "서울",
  point: [37.5, 127.0],
  venue: JSON.stringify(["정돈", "37.5,127"]),
  origin: "jeongdon-second",
  photoKey: null,
  tip: "등심 한 조각",
  vibe: "차분",
  type: "소금",
  texture: "바삭",
  stats: [["짠맛", 2, "약함"]],
  notes: ["", "", "", "", ""],
  axis: "짠맛",
  anchor: "포카칩 오리지널",
  answer: ["덜", "중간", "더"],
  words: ["덜", "중간", "더"],
  mode: 1,
  votes: [0, 1, 0],
  unanswered: false,
};
const quick = {
  time: 2000,
  again: 0,
  sense: 1,
  note: "맛있다",
  fairPrice: 12345,
  paidPrice: 15500,
};
const image = new Blob([readFileSync("public/ramyun/shin.jpg")], {
  type: "image/jpeg",
});
const key = "entry:one";
const rating = "rating:jeongdon-second";

function setup(t) {
  const db = new DatabaseSync(":memory:");
  t.after(() => db.close());
  const folder = new URL("../migrations/", import.meta.url);
  for (const file of readdirSync(folder)
    .filter((f) => f.endsWith(".sql"))
    .sort())
    db.exec(readFileSync(new URL(file, folder), "utf8"));
  const DB = {
    prepare(sql) {
      const q = db.prepare(sql);
      return {
        bind: (...values) => ({
          first: () => q.get(...values),
          all: () => ({ results: q.all(...values) }),
          run: () => ({ meta: q.run(...values) }),
        }),
      };
    },
  };
  const bucket = new Map();
  const PHOTOS = {
    put: (id, body) => bucket.set(id, { body }),
    get: (id) => bucket.get(id),
    delete: (id) => bucket.delete(id),
  };
  const api = (path = "guide", uid = "user", options = {}) =>
    serveApi(
      new Request("https://local.test/api/" + path, options),
      { DB, PHOTOS },
      async () => uid,
    );
  const put = (key, data, version = 0, photo, uid = "user") => {
    const body = new FormData();
    body.append("payload", JSON.stringify({ key, data, version }));
    if (photo) body.append("photo", photo);
    return api("guide", uid, { method: "PUT", body });
  };
  const rows = async (uid) => (await (await api("guide", uid)).json()).rows;
  return { api, put, rows, bucket, PHOTOS };
}

test("guide visits and quick history are private, versioned, and ordered", async (t) => {
  const { api, put, rows } = setup(t);
  assert.equal((await api("guide", null)).status, 401);
  const data = { ...entry, samplePhoto: true };
  const { version } = await (await put(key, data)).json();
  assert.ok(version > 0);
  const result = { ...quick, past: [{ ...quick, time: 900 }] };
  const second = await (await put(rating, result)).json();
  assert.deepEqual(await rows(), [
    { key: rating, data: result, ...second },
    { key, data, version },
  ]);
  assert.deepEqual(await rows("other"), []);
  assert.deepEqual((await (await api("feed", null)).json()).posts, []);
  assert.equal((await put(key, data)).status, 409);
  assert.equal((await put(key, null, version, null, "other")).status, 409);
  const edited = await (
    await put(key, { ...entry, fairPrice: 100 }, version)
  ).json();
  assert.ok(edited.version > 0);
  assert.equal((await put(key, null, version)).status, 409);
  assert.deepEqual(await (await put(key, null, edited.version)).json(), {
    version: 0,
  });
  assert.equal((await put(key, data)).status, 200);
  assert.equal((await put(key, entry, version)).status, 409);
  assert.equal((await put(rating, null, second.version)).status, 200);
  assert.deepEqual(
    (await rows()).map((row) => row.data),
    [data],
  );
});

test("reject malformed entries, invalid nested prices and untrusted photo sources", async (t) => {
  const { put, rows } = setup(t);
  for (const patch of [
    { img: "https://example.org/photo" },
    { uid: "other" },
    { date: "2026-02-30" },
    { point: [100, 0] },
    { id: "other" },
    { fairPrice: -1 },
    { paidPrice: 1000000000 },
    { fairPrice: 1.5 },
    { photoKey: "https://example.org/x" },
    { photoKey: "absent" },
  ])
    assert.equal((await put(key, { ...entry, ...patch })).status, 400);
  assert.equal(
    (await put(rating, { ...quick, past: [{ ...quick, paidPrice: "20000" }] }))
      .status,
    400,
  );
  assert.equal((await put("rating:__proto__", quick)).status, 400);
  assert.deepEqual(await rows(), []);
});

test("guide photos use the owner and active key, and stale uploads never replace a winner", async (t) => {
  const { api, put, bucket, PHOTOS } = setup(t);
  const item = { ...entry, photoKey: "first" };
  const url = "guide/one/photo?key=";
  const first = await (await put(key, item, 0, image)).json();
  assert.equal((await api(url + "first", null)).status, 401);
  assert.equal((await api(url + "first", "other")).status, 404);
  assert.equal((await api(url + "first")).status, 200);
  const edit = await (
    await put(key, { ...item, fairPrice: 16000 }, first.version)
  ).json();
  assert.equal(bucket.size, 1);
  const upload = PHOTOS.put;
  let winner;
  PHOTOS.put = async (id, body) => {
    PHOTOS.put = upload;
    upload(id, body);
    winner = await (
      await put(key, { ...entry, photoKey: "new" }, edit.version, image)
    ).json();
  };
  assert.equal(
    (await put(key, { ...entry, photoKey: "loser" }, edit.version, image))
      .status,
    409,
  );
  assert.equal(bucket.size, 1);
  assert.equal((await api(url + "first")).status, 404);
  assert.equal((await api(url + "new")).status, 200);
  assert.equal((await put(key, null, winner.version)).status, 200);
  assert.equal(bucket.size, 0);
  assert.equal((await api(url + "new")).status, 404);
});
