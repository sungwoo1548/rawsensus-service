import { readFile } from "node:fs/promises";
import { test, expect } from "@playwright/test";

import { account, empty } from "./api-helpers.js";

function meal() {
  return {
    id: crypto.randomUUID(),
    time: Date.now(),
    place: "서울",
    dish: "라면",
    likes: false,
    note: "",
    scores: [null, null, null, null, null],
    photoKey: crypto.randomUUID(),
  };
}
const profile = (direction) => ({
  tastePreferences: { heat: { anchor: "shin", direction } },
});

test("matching meal IDs and photo keys stay private to each account", async () => {
  const owner = await account();
  const other = await account();
  const first = meal();
  const second = { ...first, dish: "다른 식사" };
  const shin = await readFile("public/ramyun/shin.jpg");
  const ansung = await readFile("public/ramyun/ansung.jpg");
  expect(await owner.meal(0, first, shin)).toEqual({ version: 1 });
  expect(await owner.taste(0, profile("same"))).toEqual({ version: 1 });
  expect(await other.journal()).toEqual(empty);
  await other.photo(first, null);
  await other.meal(0, second, ansung);
  await other.photo(second, ansung);
  await owner.photo(first, shin);
  expect(await other.journal()).toEqual({
    ...empty,
    meals: [{ version: 1, data: second }],
  });

  const replacement = { ...first, photoKey: crypto.randomUUID(), likes: true };
  expect(await owner.meal(1, replacement, ansung)).toEqual({ version: 2 });
  await owner.photo(first, null);
  await owner.photo(replacement, ansung);
  await owner.meal(1, first, shin, 409);
  await owner.meal(0, first, shin, 409);
  await owner.photo(replacement, ansung);
  const noPhoto = { ...replacement, photoKey: null };
  expect(await owner.meal(2, noPhoto)).toEqual({ version: 3 });
  await owner.photo(replacement, null);
  expect((await owner.journal()).meals).toEqual([
    { version: 3, data: noPhoto },
  ]);
  await other.photo(second, ansung);
});

test("the first of two competing taste updates wins without silent overwrites", async () => {
  const user = await account();
  await user.taste(0, profile("same"));
  const candidates = [profile("more"), profile("less")];
  const results = await Promise.all(
    candidates.map((data) => user.taste(1, data, [200, 409])),
  );
  expect(results).toEqual(
    expect.arrayContaining([{ version: 2 }, { error: "version_conflict" }]),
  );
  const winner =
    candidates[results.findIndex((result) => result.version === 2)];
  expect((await user.journal()).taste).toEqual({ version: 2, data: winner });
});

test("invalid records, photos and preferences leave an empty journal", async () => {
  const user = await account();
  const data = meal();
  await user.meal(0, data, undefined, 400);
  await user.meal(0, data, Buffer.from("not an image"), 415);
  await user.meal(
    0,
    { ...data, photoKey: null, scores: [6, null, null, null, null] },
    undefined,
    400,
  );
  await user.taste(0, profile("invalid"), 400);
  await user.activity("comment:x:1", 0, { text: "incomplete" }, 400);
  expect(await user.journal()).toEqual(empty);
});

test("activity revisions and removals are isolated by owner and item", async () => {
  const owner = await account();
  const other = await account();
  const key = "bookmark:example";
  const on = { active: true };
  const off = { active: false };
  const comment = { author: "나", time: Date.now(), text: "담백해요" };
  await owner.activity("comment:example:1", 0, comment);
  expect(await owner.activity(key, 0, on)).toEqual({ version: 1 });
  expect(await other.journal()).toEqual(empty);
  await other.activity(key, 1, off, 409);
  await other.activity(key, 0, on);
  expect(await owner.activity(key, 1, off)).toEqual({ version: 2 });
  for (const v of [0, 1]) {
    expect(await owner.activity(key, v, on, 409)).toEqual({
      error: "version_conflict",
    });
  }
  expect((await owner.journal()).activities).toEqual([
    { key, version: 2, data: off },
    { key: "comment:example:1", version: 1, data: comment },
  ]);
  expect((await other.journal()).activities).toEqual([
    { key, version: 1, data: on },
  ]);
});

test("finishing a practice clears exactly the expected draft or changes neither row", async () => {
  const owner = await account();
  const data = { values: [1, 2, 3, 4, 5], condition: "", note: "달콤해요" };
  const attempt = { ...data, time: Date.now() };
  const draft = { draft: { ...data, step: 1 } };
  const finish = (id, expected, status) =>
    owner.activity("attempt:coke:" + id, 0, attempt, status, expected);
  expect(await finish("one", 0, 200)).toEqual({ version: 1, draftVersion: 1 });
  expect(await owner.activity("draft:coke", 1, draft)).toEqual({ version: 2 });
  await finish("two", 1, 409);
  await finish("one", 2, 409);
  const before = (await owner.journal()).activities;
  expect(before).toHaveLength(2);
  expect(before).toContainEqual({ key: "draft:coke", version: 2, data: draft });
  expect(await finish("two", 2, 200)).toEqual({ version: 1, draftVersion: 3 });
  await finish("two", 2, 409);
  const after = (await owner.journal()).activities;
  expect(after).toHaveLength(3);
  expect(after).toContainEqual({
    key: "draft:coke",
    version: 3,
    data: { draft: null },
  });
});
