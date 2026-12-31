import { test, expect } from "@playwright/test";
import { button } from "./auth-helpers.js";

async function localOnly(page) {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.route("**/api/**", (route) => {
    errors.push(route.request().url());
    return route.abort();
  });
  await page.route("https://tiles.stadiamaps.com/**", (route) => route.abort());
  await page.route("https://tile.openstreetmap.org/**", (route) =>
    route.abort(),
  );
  return errors;
}

async function mobileScreen(page, id, screen) {
  const app = page.locator(`[data-walk="${id}"][data-screen="${screen}"]`);
  await expect(app.locator(".walk-dock")).toBeVisible();
  await expect(app.locator("a.edition-icon")).toHaveAttribute(
    "href",
    "/looks.html?walk#" + screen,
  );
  await page.evaluate(() => document.fonts.ready);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(page.viewportSize().width);
}

test.describe("neighborhood walks", () => {
  test.use({
    viewport: { width: 320, height: 640 },
    isMobile: true,
    hasTouch: true,
  });

  for (const id of [1, 2, 3, 4, 5]) {
    test(`walk ${id} selects a pin and records a meal on mobile`, async ({
      page,
    }) => {
      const errors = await localOnly(page);
      await page.goto("/?walk=" + id + "#home");
      await mobileScreen(page, id, "home");
      const pins = page.locator(".walk-home .wse-pin");
      await expect(pins).toHaveCount(3);
      for (const name of ["정돈 강남점", "땀땀", "강남교자 본점"]) {
        await expect(button(page, name + " 선택")).toBeVisible();
      }
      const next = page.locator('.wse-pin[aria-pressed="false"]').first();
      const label = await next.getAttribute("aria-label");
      await next.click();
      await expect(button(page, label)).toHaveAttribute("aria-pressed", "true");

      const dock = page.locator(".walk-dock button");
      await dock.last().click();
      await mobileScreen(page, id, "write");
      const form = page.locator(".walk-form");
      const dish = "들깨 수제비 " + id;
      await form.getByLabel("식당 이름", { exact: true }).fill("연남 수제비");
      await form.getByLabel("메뉴 이름", { exact: true }).fill(dish);
      await form.locator('button[type="submit"]').click();
      await mobileScreen(page, id, "library");
      await expect(page.locator(".walk-library")).toContainText(dish);
      await dock.nth(2).click();
      await mobileScreen(page, id, "taste");
      expect(errors).toEqual([]);
    });
  }
});

test("walk board compares all five and pairs the original with a variation", async ({
  page,
}) => {
  test.setTimeout(50000);
  const errors = await localOnly(page);
  await page.setViewportSize({ width: 1340, height: 880 });
  await page.goto("/looks.html?walk#home");
  const previews = page.locator(".phone-screen iframe");
  await expect(previews).toHaveCount(5);
  await Promise.all(
    [1, 2, 3, 4, 5].map(async (id) => {
      const frame = page.frameLocator("iframe").nth(id - 1);
      await expect(
        frame.locator(`[data-walk="${id}"] .walk-home .walk-dock`),
      ).toBeVisible();
    }),
  );
  await button(page, "두 개씩").click();
  await expect(previews).toHaveCount(2);
  await expect(previews.first()).toHaveAttribute("src", "/?app=2#home");
  await expect(
    page.frameLocator("iframe").first().locator(".walk-stop"),
  ).toBeVisible();
  await page.getByLabel("비교할 앱").last().selectOption("1");
  await expect(previews.last()).toHaveAttribute("src", "/?walk=2#home");
  await page.locator(".phone-screen > a").last().click();
  await expect(page).toHaveURL(/\?walk=2#home$/);
  await page.locator(".walk-dock button").last().click();
  await page.locator("a.edition-icon").click();
  await expect(page).toHaveURL(/looks\.html\?walk#write$/);
  await expect(previews).toHaveCount(5);
  await expect(previews.nth(1)).toHaveAttribute("src", "/?walk=2#write");
  expect(errors).toEqual([]);
});

test("photo reel follows pins and remembers a custom location while naming a meal", async ({
  page,
}) => {
  const errors = await localOnly(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/?walk=1#home");
  await button(page, "땀땀 선택").click();
  const frame = page.locator(".bite-frame").nth(1);
  await expect(frame).toBeInViewport({ ratio: 0.95 });
  await frame.locator(".flag").click();
  await button(page, "저장한 곳").click();
  await expect(page.locator(".bite-frame")).toHaveCount(1);
  await expect(page.locator(".bite-frame")).toContainText("땀땀");
  await button(page, "모든 한입").click();
  await button(page, "다음 사진").click();
  await expect(button(page, "강남교자 본점 선택")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await page.locator(".walk-dock button").last().click();
  await button(page, "지도에 핀 추가").click();
  await page
    .locator(".walk-entry-pin .wse-canvas")
    .click({ position: { x: 113, y: 110 } });
  await button(page, "이 위치 선택").click();
  await page.getByLabel("식당 이름", { exact: true }).pressSequentially("Cafe");
  await expect(button(page, "위치 변경")).toBeVisible();
  await page.getByLabel("메뉴 이름", { exact: true }).fill("밀크티");
  await button(page, "사진첩에 남기기").click();
  await button(page, "Cafe 지도에서 보기").click();
  await expect(button(page, "Cafe 선택")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  expect(errors).toEqual([]);
});

test("nearby list and map filter together without moving the distance origin", async ({
  page,
}) => {
  const errors = await localOnly(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/?walk=3#home");
  const pins = page.locator(".wse-pin:visible");
  const entries = page.locator(".near-place");
  await expect(entries).toHaveCount(3);
  const pho = entries.filter({ hasText: "땀땀" });
  const label = await pho.locator(".near-info small").innerText();
  await page.getByLabel("주변 검색").fill("소곱창");
  await expect(pins).toHaveCount(1);
  await expect(entries).toHaveCount(1);
  await expect(pho.locator(".near-info small")).toHaveText(label);
  await button(page, "200m").click();
  await expect(pins).toHaveCount(0);
  await button(page, "검색 조건 초기화").click();
  await expect(pins).toHaveCount(3);
  await expect(entries).toHaveCount(3);
  await page.locator(".near-map .wse-canvas").focus();
  await page.keyboard.press("ArrowUp");
  await expect(pho.locator(".near-info small")).not.toHaveText(label);
  expect(errors).toEqual([]);
});
