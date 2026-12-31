import { test, expect } from "@playwright/test";
import { button } from "./auth-helpers.js";

test.use({
  viewport: { width: 360, height: 760 },
  isMobile: true,
  hasTouch: true,
});
test.beforeEach(async ({ page }) => {
  await page.route("https://tiles.stadiamaps.com/**", (r) => r.abort());
  await page.route("**/api/feed", (r) =>
    r.fulfill({ json: { posts: [], next: null } }),
  );
  await page.goto("/classic");
});

async function meal(page, place, dish) {
  await button(page, "글쓰기").click();
  await page.getByLabel("식당 이름").fill(place);
  if (place.startsWith("https"))
    await expect(page.locator(".map-import .place-card")).toBeVisible();
  await page.getByLabel("먹은 메뉴").fill(dish);
  await button(page, "기록 저장").click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
}

test("a shared place keeps its resolved pin after reload without a second lookup", async ({
  page,
}) => {
  let lookups = 0;
  await page.route("**/api/map-link", (r) => {
    lookups++;
    return r.fulfill({
      json: {
        name: "국수집",
        address: "서울 강남구 강남대로",
        url: "https://m.place.naver.com/restaurant/56789/home",
        point: [37.507, 127.022],
      },
    });
  });
  await meal(page, "https://naver.me/test9898", "잔치국수");
  await page.reload();
  await button(page, "지도").click();
  await expect(button(page, "국수집 선택")).toBeVisible();
  await expect(page.locator(".map-selection")).toContainText("잔치국수");
  expect(lookups).toBe(1);
});

test("saved restaurants share real map pins across the map tab and my meals, even on tile failure", async ({
  page,
}) => {
  const tap = (name) => button(page, name).click();
  const pins = page.locator(".wse-pin");
  await tap("지도");
  await expect(page.locator(".empty-places")).toBeVisible();
  await meal(
    page,
    "https://map.kakao.com/link/map/소바집,37.504,127.021",
    "메밀국수",
  );
  await meal(
    page,
    "https://map.kakao.com/link/map/분식집,37.5,127.028",
    "떡볶이",
  );
  await tap("내 식사");
  await tap("지도 보기");
  await expect(pins).toHaveCount(2);
  await expect(button(page, "배경 지도 다시 불러오기")).toBeVisible();
  const west = button(page, "소바집 선택");
  const east = button(page, "분식집 선택");
  await west.click();
  await expect(west).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".map-selection")).toContainText("메밀국수");
  const left = await west.boundingBox();
  const right = await east.boundingBox();
  expect(left.x).toBeLessThan(right.x);
  expect(left.y).toBeLessThan(right.y);
  await east.click();
  await expect(page.locator(".map-selection")).toContainText("떡볶이");
  await tap("목록 보기");
  await page
    .locator(".my-guide")
    .getByRole("button", { name: /소바집/ })
    .click();
  await tap("내 지도에서 보기");
  await expect(page.locator("[aria-current=page]")).toHaveText("지도");
  await expect(west).toHaveAttribute("aria-pressed", "true");
  await tap("다음 식당");
  await expect(east).toHaveAttribute("aria-pressed", "true");
  await page.reload();
  await tap("지도");
  await expect(pins).toHaveCount(2);
  await tap("피드");
  await expect(page.locator(".feed")).not.toContainText("소바집");
});

test("same-name branches keep distinct pins and use venue data rather than the map camera", async ({
  page,
}) => {
  const url = "https://www.google.com/maps/place/분식/@36,126,14z/data=!3d";
  await meal(page, url + "37.502!4d127.02", "김밥");
  await meal(page, url + "37.51!4d127.01", "만두");
  await meal(page, url + "37.502!4d127.02", "떡볶이");
  await button(page, "지도").click();
  await expect(page.locator(".wse-pin")).toHaveCount(2);
  await expect(page.locator(".map-selection")).toContainText("떡볶이 · 김밥");
  await button(page, "다음 식당").click();
  await expect(page.locator(".map-selection")).toContainText("만두");
});

test("an unlocated meal needs an explicit pin, supports corrections and forgets local overrides", async ({
  page,
}) => {
  const tap = (name) => button(page, name).click();
  await meal(page, "동네식당", "한 끼");
  await tap("지도");
  await expect(page.locator(".missing-pins")).toContainText("동네식당");
  await expect(page.locator(".wse-pin")).toHaveCount(0);
  await tap("동네식당 핀 지정");
  await expect(button(page, "핀 저장")).toBeDisabled();
  const input = page.getByLabel("지도 링크 또는 좌표");
  await input.fill("95, 999");
  await tap("찾기");
  await expect(page.getByRole("alert")).toContainText("좌표");
  await expect(button(page, "핀 저장")).toBeDisabled();
  await input.fill("37.50395, 127.026448");
  await tap("찾기");
  await tap("핀 저장");
  await expect(button(page, "동네식당 선택")).toBeVisible();
  await page.reload();
  await tap("내 식사");
  await tap("지도 보기");
  await expect(button(page, "동네식당 선택")).toBeVisible();
  await page.setViewportSize({ width: 320, height: 640 });
  await tap("위치 수정");
  const header = await page.locator("header").boundingBox();
  const cancel = await button(page, "위치 수정 취소").boundingBox();
  expect(cancel.y).toBeGreaterThanOrEqual(header.y + header.height);
  await page
    .getByRole("region", { name: "핀 위치 선택 지도" })
    .click({ position: { x: 150, y: 210 } });
  await tap("핀 저장");
  await tap("위치 수정");
  await tap("직접 지정 해제");
  await expect(page.locator(".missing-pins")).toBeVisible();
  await expect(page.locator(".wse-pin")).toHaveCount(0);
});
