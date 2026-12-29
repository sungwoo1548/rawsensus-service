import assert from "node:assert/strict";
import { test } from "node:test";
import { serveApi } from "../worker/http.ts";

async function submit(body, uid = "owner") {
  const request = new Request("https://rawsensus.com/api/activity", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  // No storage fixtures: invalid entries must fail before reaching D1.
  const result = await serveApi(request, {}, async () => uid);
  assert.match(result.headers.get("Cache-Control"), /private, no-store/);
  return result.status;
}

test("activity writes require identity, a stable key and bounded data", async () => {
  const toggle = { key: "heart:abc", version: 0, data: { active: true } };
  assert.equal(await submit(toggle, ""), 401);
  assert.equal(await submit({ ...toggle, uid: "other" }), 400);
  assert.equal(await submit({ ...toggle, version: -1 }), 400);
  assert.equal(await submit({ ...toggle, data: "x".repeat(8192) }), 413);
  for (const key of [
    undefined,
    "heart:",
    "heart:__proto__",
    "bookmark:constructor",
    "bookmark:meal:extra",
    "heart:" + "a".repeat(129),
    "meal:abc",
    "taste",
  ]) {
    assert.equal(await submit({ ...toggle, key }), 400, key);
  }
});

test("activity payloads cannot mix record types or malformed practice steps", async () => {
  const comment = { author: "나", time: Date.now(), text: "감칠맛" };
  const attempt = {
    time: Date.now(),
    note: "달아요",
    condition: "기본 조리",
    values: [1, 2, 3, 4, 5],
  };
  const draft = {
    step: 0,
    values: [null, 2, 3, 4, 5],
    condition: "",
    note: "",
  };
  for (const [key, data] of [
    ["heart:abc", { active: 0 }],
    ["bookmark:abc", { active: true, author: "나" }],
    ["comment:abc", comment],
    ["comment:abc:1", { ...comment, text: "a".repeat(301) }],
    ["comment:abc:1", { ...comment, time: 0 }],
    ["comment:abc:1", { ...comment, author: " " }],
    ["attempt:unknown:1", attempt],
    ["attempt:shin:1", { ...attempt, values: draft.values }],
    ["attempt:shin:1", { ...attempt, values: [6, 1, 1, 1, 1] }],
    ["attempt:shin:1", { ...attempt, note: " " }],
    ["attempt:coke:1", attempt],
    ["draft:unknown", { draft: null }],
    ["draft:coke", { draft: { ...draft, step: 1 } }],
    ["draft:pocachip", { draft: { ...draft, values: [2] } }],
    ["draft:shin", { draft: { ...draft, note: "a".repeat(401) } }],
  ]) {
    assert.equal(await submit({ key, data, version: 0 }), 400, key);
  }
});
