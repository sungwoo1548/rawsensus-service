import { test, expect } from "@playwright/test";
import { button } from "./auth-helpers.js";

test.beforeEach(async ({ page }) => {
  await page.route("https://tiles.stadiamaps.com/**", (r) => r.abort());
  await page.goto("/");
  await expect(page.locator(".sf-post")).toHaveCount(3);
});

for (const width of [320, 390, 1440]) {
  test(
    "the app scrolls inside its fixed navigation and returns to the same position at " +
      width,
    async ({ page }) => {
      await page.setViewportSize({ width, height: width > 480 ? 820 : 650 });
      const root = page.locator(".rs-app");
      const main = page.getByRole("main");
      const tabs = page.getByRole("navigation");
      const frame = await root.boundingBox();
      expect(frame.width).toBe(Math.min(width, 440));
      expect(frame.x).toBe((width - frame.width) / 2);
      const before = await tabs.boundingBox();
      expect(before.y + before.height).toBe(frame.y + frame.height);
      await main.evaluate((el) => (el.scrollTop = 140));
      await expect.poll(() => main.evaluate((el) => el.scrollTop)).toBe(140);
      expect(await tabs.boundingBox()).toEqual(before);
      expect(await page.evaluate(() => scrollY)).toBe(0);
      await button(page, "프로필").click();
      await button(page, "홈").click();
      await expect.poll(() => main.evaluate((el) => el.scrollTop)).toBe(140);
      await button(page, "홈").click();
      await expect.poll(() => main.evaluate((el) => el.scrollTop)).toBe(0);
      await button(
        page.getByRole("article", { name: "땀땀" }),
        "평가 근거",
      ).click();
      const dialog = await page.getByRole("dialog").boundingBox();
      expect(dialog.width).toBe(frame.width);
      expect(dialog.y + dialog.height).toBeCloseTo(frame.y + frame.height, 0);
    },
  );
}

test("search, pin selection and expandable menu keep the same dish", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const tap = (name) => button(page, name).click();
  await tap("검색");
  await tap("매장");
  await page.getByRole("searchbox").fill("강남역");
  await expect(page.locator(".gd-row")).toHaveCount(3);
  await tap("지도");
  await page.locator('[aria-label="강남교자 본점 선택"]').click();
  await expect(page.locator(".gd-hero")).toContainText("교자만두");
  const handle = await button(page, "메뉴 펼치기").boundingBox();
  await page.mouse.move(handle.x + 100, handle.y + 12);
  await page.mouse.down();
  await page.mouse.move(handle.x + 100, handle.y - 75, { steps: 4 });
  await page.mouse.up();
  await expect(button(page, "메뉴 접기")).toBeVisible();
  await expect(button(page, "먹어봤어요")).toBeInViewport();
  await tap("메뉴 접기");
  await tap("목록");
  await expect(page.locator(".gd-row[aria-current]")).toContainText("교자만두");
  await page.locator(".gd-row[aria-current]").click();
  await expect(page.locator(".gd-hero")).toContainText("교자만두");
});

test("back restores separate in-tab drafts without saving a visit or duplicating a note", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 640 });
  const tap = (name) => button(page, name).click();
  await button(
    page.getByRole("article", { name: "땀땀" }),
    "먹어봤어요",
  ).click();
  await tap("비슷해요");
  await page
    .getByPlaceholder("먹는 순서, 조합, 예상과 달랐던 점")
    .fill("양파를 더 넣었어요");
  await tap("돌아가기");
  await tap("기록하기");
  await expect(page.getByRole("navigation")).toHaveCount(0);
  await page.getByLabel("식당 이름").fill("우리집");
  await page.getByLabel("먹은 메뉴").fill("보리밥");
  await page.getByLabel("다섯 가지 평가 기준").click();
  await page.getByLabel("이 집의 개성").fill("고추장 대신 된장");
  await expect(button(page, "시식 기록 저장")).toBeInViewport({ ratio: 1 });
  await tap("돌아가기");
  await button(
    page.getByRole("article", { name: "땀땀" }),
    "먹어봤어요",
  ).click();
  await expect(
    page.getByPlaceholder("먹는 순서, 조합, 예상과 달랐던 점"),
  ).toHaveValue("양파를 더 넣었어요");
  await tap("돌아가기");
  await tap("기록하기");
  await expect(page.getByLabel("먹은 메뉴")).toHaveValue("보리밥");
  await tap("시식 기록 저장");
  await expect(page.locator(".rv-menus")).toContainText("보리밥");
  await tap("기록하기");
  await expect(page.getByLabel("먹은 메뉴")).toHaveValue("");
});
