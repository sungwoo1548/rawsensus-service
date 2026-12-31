import assert from "node:assert/strict";
import { test } from "node:test";
import { guestSummary } from "../src/features/meals/guestSummary.js";
import {
  guestJournal,
  guestKey,
  journalKey,
  moveGuestJournal,
} from "../src/features/meals/storage.js";

const empty = { meals: [], answers: {}, history: [] };
const preferences = { heat: { anchor: "shin", direction: "more" } };
const meal = {
  id: "meal",
  place: "서촌 주방",
  dish: "갈비",
  time: 1,
  publicAuthor: "작성자",
};
const draft = {
  step: 0,
  values: [null, null, null, null, null],
  condition: "",
  note: "",
};

test("no offer for a blank journal, sample content, skipped answers or withdrawn activity", () => {
  assert.equal(guestSummary(empty), "");
  assert.equal(
    guestSummary({
      ...empty,
      pro: true,
      answers: { 0: [] },
      history: [{ time: 1, preferences: {} }],
      tasteProgress: {
        step: 0,
        preferences: { heat: { anchor: "shin", direction: null } },
      },
      hearts: { test: false },
      comments: { old: [{ text: "예시" }] },
      practices: { shin: { attempts: [{ note: "예시" }], draft } },
      cloud: { "draft:coke": {}, "bookmark:sample": {} },
    }),
    "",
  );
});

test("only real activities count, including old timed notes and repeated attempts", () => {
  assert.equal(
    guestSummary({
      ...empty,
      meals: [meal],
      comments: {
        old: [
          { text: "예시" },
          { time: 2, text: "한입" },
          { time: 2, text: "한입 더" },
        ],
      },
      practices: {
        shin: {
          attempts: [
            { id: "a", time: 3 },
            { id: "b", time: 4 },
          ],
          draft: { ...draft, note: "짭짤" },
        },
        coke: { draft: { ...draft, values: [null, 2, null, null, null] } },
      },
      hearts: { a: true, b: false },
      saved: ["a", "b", "b"],
    }),
    "식사 1건 · 평가 연습 2건 · 연습 초안 2건 · 댓글 2건 · 좋아요 1건 · 북마크 2건",
  );
  assert.equal(
    guestSummary({ ...empty, shinPractice: { attempts: [{ time: 1 }] } }),
    "평가 연습 1건",
  );
});

test("same completed taste survey counts once, progress and quick answers remain separate", () => {
  const answers = { 0: [0, 1], 1: [-2] };
  assert.equal(guestSummary({ ...empty, answers }), "취향 기록 1건");
  assert.equal(
    guestSummary({ ...empty, tastePreferences: preferences }),
    "취향 기록 1건",
  );
  assert.equal(
    guestSummary({ ...empty, tasteProgress: { step: 1, preferences: {} } }),
    "진행 중인 입맛 찾기 1건",
  );
  assert.equal(
    guestSummary({
      ...empty,
      answers,
      tasteProgress: { step: 0, preferences },
      tastePreferences: preferences,
      history: [
        { time: 1, variant: 0, answers },
        { time: 2, variant: "reference-v1", preferences },
      ],
      polls: [{ time: 3, q: 0, value: "라떼" }],
    }),
    "취향 기록 2건 · 진행 중인 입맛 찾기 1건 · 한 입 질문 답변 1건",
  );
});

test("transfer is version-checked and private, into an empty destination only", (t) => {
  const before = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  const local = new Map();
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
      getItem: (key) => local.get(key) ?? null,
      setItem: (key, value) => local.set(key, value),
      removeItem: (key) => local.delete(key),
    },
  });
  t.after(() => {
    if (before) Object.defineProperty(globalThis, "localStorage", before);
    else delete globalThis.localStorage;
  });
  const key = journalKey({ uid: "test" });
  local.set(guestKey, JSON.stringify(empty));
  assert.equal(guestJournal(key), null);
  local.set(guestKey, JSON.stringify({ ...empty, meals: [meal] }));
  const offer = guestJournal(key);
  assert.equal(offer.summary, "식사 1건");
  local.set(
    guestKey,
    JSON.stringify({ ...empty, meals: [meal], saved: ["saved"] }),
  );
  assert.equal(moveGuestJournal(key, offer), null);
  assert.equal(local.has(key), false);
  const updated = guestJournal(key);
  local.set(key, JSON.stringify(empty));
  assert.equal(guestJournal(key), null);
  assert.equal(moveGuestJournal(key, updated), null);
  local.delete(key);
  assert.equal(guestJournal(guestKey), null);
  const moved = moveGuestJournal(key, updated);
  assert.deepEqual(moved.saved, ["saved"]);
  assert.equal("publicAuthor" in moved.meals[0], false);
  assert.deepEqual(JSON.parse(local.get(key)), moved);
  assert.equal(local.has(guestKey), false);
});
