import { test, expect } from "@playwright/test";
import { account, empty } from "./api-helpers.js";
import { testAccount } from "./auth-helpers.js";

const tasting = {
  signature: "불향 끝에 배 한 조각",
  lead: "단맛",
  nuance: "배",
  intensity: "뚜렷함",
  aromas: ["숯불", "구운 대파"],
  textures: ["바삭함"],
  body: "묵직함",
  finish: "고소함",
  duration: "길게 남음",
};

function meal() {
  return {
    id: crypto.randomUUID(),
    time: Date.now(),
    place: "서촌 주방",
    dish: "갈비",
    note: crypto.randomUUID(),
    scores: [4, null, 4, null, null],
    likes: true,
    photoKey: null,
  };
}

test("journal advertises support for sensory notes", async ({ page }) => {
  await page.goto("/classic");
  const journal = page.waitForResponse("**/api/journal");
  await testAccount(page, "평가자");
  const response = await journal;
  expect(response.status()).toBe(200);
  expect(await response.headerValue("X-Meal-Tasting")).toBe("1");
});

test("only published sensory notes reach the feed and legacy edits preserve them", async ({
  request,
}) => {
  const owner = await account();
  const other = await account();
  const original = meal();
  const read = async () => (await owner.journal()).meals[0].data;
  const post = async () => {
    const response = await request.get("/api/feed");
    expect(response.status()).toBe(200);
    return (await response.json()).posts.find(
      (item) => item.note === original.note,
    );
  };
  try {
    await owner.meal(0, original);
    expect(await read()).toEqual(original);
    await owner.meal(1, { ...original, tasting });
    expect(await read()).toEqual({ ...original, tasting });
    expect(await other.journal()).toEqual(empty);
    expect(await post()).toBeUndefined();

    const published = { ...original, publicAuthor: "가이드" };
    expect(await owner.meal(2, published, undefined, 400)).toEqual({
      error: "tasting_review_required",
    });
    expect(await post()).toBeUndefined();
    expect((await read()).tasting).toEqual(tasting);
    const { postId } = await owner.meal(2, { ...published, tasting });
    expect(await post()).toMatchObject({ id: postId, tasting });
    await owner.meal(3, { ...published, dish: "숯불 갈비" });
    expect(await post()).toMatchObject({
      id: postId,
      tasting,
      dish: "숯불 갈비",
    });
    expect((await read()).tasting).toEqual(tasting);

    await owner.meal(4, { ...published, tasting: null });
    expect(await read()).toEqual(published);
    const cleared = await post();
    expect(cleared.id).toBe(postId);
    expect(cleared).not.toHaveProperty("tasting");

    const signatureOnly = { signature: "숯이 남긴 잔향" };
    await owner.meal(5, { ...published, tasting: signatureOnly });
    expect((await post()).tasting).toEqual(signatureOnly);
    await owner.meal(6, original);
    expect(await post()).toBeUndefined();
    expect((await read()).tasting).toEqual(signatureOnly);
  } finally {
    const [row] = (await owner.journal()).meals;
    if (row?.postId) await owner.meal(row.version, original);
  }
});

test("bad sensory data never replaces the stored meal", async () => {
  const owner = await account();
  const data = { ...meal(), tasting };
  await owner.meal(0, data);
  for (const invalid of [
    false,
    "단맛",
    [],
    {},
    { signature: 4 },
    { signature: "가".repeat(41) },
    { signature: "여운\n숯불" },
    { lead: ["단맛"] },
    { lead: "산미", nuance: "배" },
    { lead: "단맛", support: "단맛" },
    { aromas: "숯불" },
    { aromas: ["숯불", "숯불"] },
    { textures: [42] },
    { textures: ["바삭함", "아삭함", "쫀득함"] },
    { ...tasting, unknown: "값" },
  ]) {
    await owner.meal(1, { ...data, tasting: invalid }, undefined, 400);
  }
  expect((await owner.journal()).meals).toEqual([{ version: 1, data }]);
});
