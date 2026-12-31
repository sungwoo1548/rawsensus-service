import { test, expect } from "@playwright/test";

test("taste and practice use the same product photos for each reference", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 630 });
  const tap = (name) => page.getByRole("button", { name, exact: true }).click();
  await page.goto("/#practice");
  const readImages = (locator) =>
    locator.evaluateAll(async (images) =>
      Promise.all(
        images.map(async (img) => {
          await img.decode();
          return img.getAttribute("src");
        }),
      ),
    );
  const catalogue = {};
  for (const category of ["음료", "과자"]) {
    await tap(category);
    catalogue[category] = await readImages(page.locator(".practice-item img"));
  }
  await tap("닫기");
  await tap("취향");
  await tap("건너뛰기");
  const selected = [];
  for (const [category, count] of [
    ["음료", 4],
    ["과자", 3],
  ]) {
    const photos = catalogue[category].slice(0, count);
    for (const [i, src] of photos.entries()) {
      await page.locator(".standard").click();
      const choices = page.locator(".taste-choice");
      await expect(choices).toHaveCount(count);
      expect(await readImages(choices.locator("img"))).toEqual(photos);
      await choices.nth(i).click();
      await expect(page.locator(".standard img")).toHaveAttribute("src", src);
      await expect(page.locator(".taste-hero img").last()).toHaveAttribute(
        "src",
        src,
      );
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBe(320);
    }
    selected.push(photos.at(-1));
    await tap("이 정도로");
    await tap(category === "음료" ? "다음 · 짠맛" : "내 입맛 보기");
  }
  expect(await readImages(page.locator(".bench-results img"))).toEqual(
    selected,
  );
});

test("short phone screens keep taste choices and continue controls separate", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto("/#taste");
  const choice = page.getByRole("button", { name: "상관없어요", exact: true });
  for (const [width, height] of [
    [320, 568],
    [568, 320],
  ]) {
    await page.setViewportSize({ width, height });
    await page.evaluate(async () => {
      await document.fonts.ready;
      window.scrollTo(0, 0);
    });
    const responses = await page.locator(".taste-none").boundingBox();
    const next = await page.locator(".taste-next").boundingBox();
    expect(responses.y + responses.height).toBeLessThanOrEqual(next.y + 0.5);
    await choice.click();
    await expect(choice).toHaveAttribute("aria-pressed", "true");
    await page.locator(".taste-next button").click();
  }
  await expect(page.locator(".taste-hero")).toContainText("짠맛");
});
test("mobile browser without randomUUID can save a meal and photo", async ({
  page,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(window.crypto, "randomUUID", { value: undefined }),
  );
  await page.setViewportSize({ width: 360, height: 640 });
  await page.goto("/classic");
  const click = (name) =>
    page.getByRole("button", { name, exact: true }).click();
  await click("글쓰기");
  await page.getByPlaceholder("식당 이름").fill("동네 식당");
  await page.getByPlaceholder("먹은 메뉴").fill("비빔국수");
  await page
    .getByLabel("식사 사진 선택")
    .setInputFiles("public/1476224203421-9ac39bcb3327.jpg");
  await page.locator(".meal-photo img").waitFor();
  await click("기록 저장");
  await expect(page.locator(".log").first()).toContainText("비빔국수");
  await page.reload();
  await click("내 식사");
  for (const section of [".my-place-photo", ".log"]) {
    const photo = page.locator(section).getByRole("img", { name: "비빔국수" });
    await page.locator(section).scrollIntoViewIfNeeded();
    await expect(photo).toHaveAttribute("src", /^data:image\/jpeg/);
  }
  const meal = await page.evaluate(
    () => JSON.parse(localStorage.getItem("wse1")).meals[0],
  );
  expect(meal.id).not.toEqual(meal.photoKey);
});
