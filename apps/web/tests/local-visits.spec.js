import { test, expect } from "@playwright/test";
import { button } from "./guide-helpers.js";

const meals = [
  ["정돈 강남점", "스페셜 등심 돈카츠"],
  ["땀땀", "매운 소곱창 쌀국수"],
  ["강남교자 본점", "교자만두"],
];

test.use({
  viewport: { width: 390, height: 844 },
  isMobile: true,
  hasTouch: true,
});

test("Gangnam previews become editable visits only in this browser", async ({
  page,
}) => {
  const requests = [];
  await page.route("**/api/**", (route) => {
    requests.push(route.request().url());
    return route.abort();
  });
  await page.route("https://tiles.stadiamaps.com/**", (route) => route.abort());
  const tap = (name) => button(page, name).click();
  const manage = async () => {
    await tap("프로필 메뉴");
    await tap("로컬 데이터 관리");
  };
  await page.goto("/");
  await tap("프로필");
  await expect(button(page, "방문 매장 0곳")).toBeVisible();
  await manage();
  await tap("강남역 3곳을 내 기록에 추가");
  await expect(button(page, "방문 매장 3곳")).toBeVisible();
  await page.reload();
  await tap("메뉴 3개");
  const sheet = page.getByRole("dialog");
  for (const [place, name] of meals) {
    const row = sheet.getByRole("button").filter({ hasText: name });
    await expect(row).toContainText(place);
    await expect(row).toContainText("1회 방문");
  }
  await tap("닫기");
  await manage();
  await expect(sheet).toContainText("강남역 3곳이 내 기록에 있어요");
  await tap("닫기");
  await tap("내 기록");
  await expect(page.locator(".rh-mine")).toHaveCount(3);
  await tap("교자만두 수정");
  await page.getByLabel("첫입과 주문 팁").fill("내가 바꾼 시식평");
  await tap("수정 내용 저장");
  await tap("프로필");
  await tap("내 기록");
  await tap("스페셜 등심 돈카츠 삭제");
  await tap("기록 삭제");
  await tap("프로필");
  await manage();
  await tap("강남역 1곳을 내 기록에 추가");
  await tap("내 기록");
  await expect(page.locator(".rh-mine")).toHaveCount(3);
  await expect(page.locator("main")).toContainText("내가 바꾼 시식평");
  await tap("지도 보기");
  await expect(page.locator(".wse-pin")).toHaveCount(3);
  for (const [place] of meals)
    await expect(button(page, place + " 선택")).toBeVisible();
  await tap("홈");
  await expect(page.locator(".sf-post")).toHaveCount(3);
  for (const [place] of meals)
    await expect(
      button(page.getByRole("article", { name: place }), "기록 수정"),
    ).toBeVisible();
  expect(requests).toEqual([]);
});
