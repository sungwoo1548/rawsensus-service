import { test, expect } from "@playwright/test";
import { button, openJournal, enterPrices } from "./guide-helpers.js";
test.use({
  viewport: { width: 360, height: 760 },
  isMobile: true,
  hasTouch: true,
});
test.beforeEach(async ({ page }) => {
  await page.route("https://tiles.stadiamaps.com/**", (r) => r.abort());
  await page.goto("/");
  await expect(page.locator(".sf-post")).toHaveCount(3);
});

test("author history lets readers compare price value and consistency", async ({
  page,
}) => {
  const tap = (name) => button(page, name).click();
  await tap("해솔의 방문 기록 4회");
  await expect(page.locator(".rh-body li")).toHaveCount(4);
  await expect(page.locator(".rh-summary")).toContainText(
    "3회 비교 중 2회 거의 같음",
  );
  await expect(page.locator(".rh-summary")).toContainText("80 → 110 → 120");
  await expect(page.locator(".rh-body time")).toHaveText([
    "1주 이내",
    "1개월 전",
    "3개월 전",
    "1년 전",
  ]);
  await tap("닫기");
  await tap("해솔의 방문 기록 3회");
  await expect(page.locator(".rh-summary")).toContainText("90 → 105 → 115");
});

test("multiple notes share a menu and bookmark, edits keep their position and photo", async ({
  page,
}) => {
  const tap = (name) => button(page, name).click();
  await tap("기록하기");
  await page.getByLabel("식당 이름").fill("땀땀");
  await tap("서울 강남구 강남대로98길 12-5");
  await page.getByLabel("먹은 메뉴").fill("양지 쌀국수");
  await page.getByLabel("방문일").fill("2025-02-10");
  await page.getByLabel("첫입과 주문 팁").fill("첫날은 진하고 구수했어요.");
  await page
    .locator("input[type=file]")
    .first()
    .setInputFiles("public/icon-192.png");
  await page.getByLabel("맛과 식감", { exact: true }).click();
  await tap("매운맛 4단계 강함");
  await enterPrices(page, 10000, 10000);
  await tap("시식 기록 저장");
  await tap("메뉴 저장");
  await openJournal(page);
  await tap("재방문 기록하기");
  await expect(page.locator(".rh-before")).toContainText("첫날은 진하고");
  await expect(page.locator(".rh-before")).toContainText(
    "낸 가격 10,000원 · 다시 사 먹을 가격 10,000원",
  );
  await expect(page.getByLabel("실제로 낸 가격", { exact: true })).toHaveValue(
    "",
  );
  await page.getByLabel("이번 주문").fill("면 적게");
  await page.getByLabel("지난번과 비교하면").fill("덜 자극적이에요");
  await tap("지난 맛과 식감 불러오기");
  await page.getByLabel("맛과 식감", { exact: true }).click();
  await tap("매운맛 2단계 약함");
  await enterPrices(page, 10000, 12000);
  await tap("조금 다름");
  await tap("재방문 기록 저장");
  await expect(page.locator(".rh-preview")).toContainText("가심비 100 → 120");
  await page.reload();
  await expect(button(page, "메뉴 저장")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await openJournal(page);
  await expect(page.locator(".rh-mine")).toHaveCount(1);
  await tap("내 방문 기록 2회");
  await expect(page.locator(".rh-body li img")).toHaveCount(1);
  await tap("1번째 방문 수정");
  await page.getByLabel("첫입과 주문 팁").fill("첫날 메모 수정");
  await tap("수정 내용 저장");
  await tap("내 방문 기록 2회");
  await expect(page.locator(".rh-body li").first()).toContainText("덜 자극적");
  await expect(page.locator(".rh-body li").last()).toContainText(
    "첫날 메모 수정",
  );
  await tap("닫기");
  await openJournal(page);
  await tap("내 방문 기록 2회");
  await tap("1번째 방문 삭제");
  await tap("기록 삭제");
  await expect(page.locator(".rh-mine")).toHaveCount(1);
  await expect(page.locator(".rh-preview")).toHaveCount(0);
  await tap("지도 보기");
  await expect(page.locator(".wse-pin")).toHaveCount(1);
  await expect(button(page, "메뉴 저장")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
});

test("public preview omits private and sponsored visits and restores a draft", async ({
  page,
}) => {
  const tap = (name) => button(page, name).click();
  await page.setViewportSize({ width: 320, height: 630 });
  await tap("기록하기");
  await page.getByLabel("식당 이름").fill("단골집");
  await page.getByLabel("먹은 메뉴").fill("막국수");
  await page.getByLabel("첫입과 주문 팁").fill("비공개 첫날");
  await tap("시식 기록 저장");
  await tap("기록하기");
  await page.locator(".rh-pick button").click();
  await page.getByLabel("지난번과 비교하면").fill("후원 메모");
  await tap("돌아가기");
  await page.locator(".rh-pick button").click();
  await expect(page.getByLabel("지난번과 비교하면")).toHaveValue("후원 메모");
  await page.getByRole("checkbox").check();
  await tap("공개 미리보기");
  await tap("재방문 기록 저장");
  for (const detail of ["세 번째", "네 번째"]) {
    await tap("재방문 기록하기");
    await page.getByLabel("지난번과 비교하면").fill(detail);
    await tap("공개 미리보기");
    await tap("재방문 기록 저장");
  }
  await tap("내 방문 기록 2회");
  await expect(page.getByRole("dialog")).not.toContainText(
    /비공개 첫날|후원 메모/,
  );
  await expect(page.getByRole("dialog")).toContainText("세 번째");
  await tap("닫기");
  await openJournal(page);
  await tap("내 방문 기록 4회");
  await expect(page.getByRole("dialog")).toContainText("비공개 첫날");
  await expect(page.getByRole("dialog")).toContainText("후원 메모");
});

test("quick ratings retain earlier visits on edit and deletion", async ({
  page,
}) => {
  const tap = (name) => button(page, name).click();
  await button(
    page.getByRole("article", { name: "땀땀" }),
    "먹어봤어요",
  ).click();
  await tap("비슷해요");
  await enterPrices(page, 10000, 9000);
  await tap("네");
  await page
    .getByPlaceholder("먹는 순서, 조합, 예상과 달랐던 점")
    .fill("개인 첫 메모");
  await tap("내 평가 저장하고 비교");
  await tap("재방문 평가하기");
  await tap("더 매워요");
  await enterPrices(page, 10000, 10000);
  await tap("많이 다름");
  await tap("아니요");
  await tap("재방문 평가 저장");
  await tap("기록 수정");
  await page
    .getByPlaceholder("먹는 순서, 조합, 예상과 달랐던 점")
    .fill("최근 메모 수정");
  await tap("내 평가 저장하고 비교");
  await page.reload();
  await tap("내 방문 기록 2회");
  await expect(page.locator(".rh-summary")).toContainText("90 → 100");
  await expect(page.locator(".rh-summary")).toContainText("많이 다름");
  await expect(page.locator(".rh-body li").first()).toContainText(
    "최근 메모 수정",
  );
  await tap("닫기");
  await tap("기록 삭제");
  await button(page.getByRole("dialog"), "기록 삭제").click();
  await expect(page.locator(".gs-note")).toContainText("개인 첫 메모");
  await expect(page.locator(".rh-preview")).toHaveCount(0);
});
