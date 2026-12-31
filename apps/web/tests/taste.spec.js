import { test, expect } from "@playwright/test";

test("taste steps resume and recommendations", async ({ page: p }) => {
  await p.setViewportSize({ width: 320, height: 630 });
  const tap = (name) => p.getByRole("button", { name, exact: true }).click();
  await p.goto("/classic");
  await tap("취향");
  await expect(p.locator(".taste-none")).toBeInViewport({ ratio: 1 });
  await expect(p.locator(".taste-hero")).toContainText("맵기");
  await expect(p.locator(".intensity")).toHaveText([
    "덜 맵게",
    "이 정도로",
    "더 맵게",
  ]);
  await tap("더 맵게");
  await tap("잘 모르겠어요");
  await expect(p.locator(".intensity[aria-pressed=true]")).toHaveCount(0);
  await tap("이 정도로");
  await expect(p.locator(".taste-none [aria-pressed=true]")).toHaveCount(0);
  await tap("다음 · 단맛");
  await tap("나중에");
  await p.reload();
  await tap("취향");
  await expect(p.locator(".taste-hero")).toContainText("탄산음료");
  await tap("건너뛰기");
  await tap("더 짭짤하게");
  await tap("내 입맛 보기");
  await expect(p.locator(".taste-match")).toContainText("매운 닭 육수 라멘");
  await tap("다른 메뉴");
  await expect(p.locator(".taste-match")).toContainText("구운 감자");
  await p.locator(".match-img button").first().click();
  await tap("취향으로 돌아가기");
  await expect(p.locator(".bench-results b")).toHaveText([
    "신라면 정도",
    "포카칩보다 더 짭짤하게",
  ]);
  await expect(p.locator(".taste-match")).toContainText("구운 감자");
  await expect(p.getByRole("button", { name: "지도 보기" })).toHaveCount(0);
  await p.locator(".match-save").click();
  await tap("내 식사");
  await expect(p.locator(".my-guide")).toContainText("오후의 정원");
  await tap("지도");
  await expect(p.locator(".empty-places")).toBeVisible();
  await expect(p.locator(".wse-pin")).toHaveCount(0);
  await tap("취향");
  await tap("다시 고르기");
  await expect(p.locator(".intensity[aria-pressed=true]")).toHaveText(
    "이 정도로",
  );
});
test("taste references, unanswered questions and prior product selections stay separate", async ({
  page: p,
}) => {
  await p.setViewportSize({ width: 320, height: 630 });
  const tap = (name) => p.getByRole("button", { name, exact: true }).click();
  await p.goto("/#a");
  await p.locator(".card").first().click();
  await p.goto("/#taste");
  await expect(p.locator(".standard")).toContainText("신라면");
  await expect(p.locator(".intensity[aria-pressed=true]")).toHaveCount(0);
  await tap("덜 맵게");
  await p.locator(".standard").click();
  await expect(p.locator(".taste-choice")).toHaveCount(4);
  await tap("진라면 순한맛");
  await expect(p.locator(".standard")).toContainText("진라면 순한맛");
  await expect(p.locator(".intensity[aria-pressed=true]")).toHaveCount(0);
  await tap("더 맵게");
  await tap("다음 · 단맛");
  await tap("상관없어요");
  await tap("다음 · 짠맛");
  await tap("잘 모르겠어요");
  await tap("내 입맛 보기");
  await expect(p.locator(".bench-results b")).toHaveText([
    "진라면 순한맛보다 더 맵게",
    "상관없어요",
    "잘 모르겠어요",
  ]);
  await expect(p.locator(".taste-match")).toHaveCount(0);
  const data = await p.evaluate(() => JSON.parse(localStorage.getItem("wse1")));
  expect(data.answers).toEqual({ 0: [0] });
  expect(data.tasteProgress).toBeNull();
  expect(data.tastePreferences).toEqual({
    heat: { anchor: "jin-mild", direction: "more" },
    sweetness: { anchor: "coke", direction: "any" },
    saltiness: { anchor: "pocachip", direction: "unknown" },
  });
  expect(data.history.at(-1)).toMatchObject({
    variant: "reference-v1",
    preferences: data.tastePreferences,
  });
  await p.reload();
  await tap("취향");
  await tap("다시 고르기");
  await expect(p.locator(".standard")).toContainText("진라면 순한맛");
  await tap("다음 · 단맛");
  await tap("덜 달게");
  await tap("이전");
  await expect(p.locator(".intensity[aria-pressed=true]")).toHaveText(
    "더 맵게",
  );
  await tap("다음 · 단맛");
  await tap("다음 · 짠맛");
  await tap("내 입맛 보기");
  await expect(p.locator(".taste-match")).toContainText("코카콜라보다 덜 달게");
  await expect(p.locator(".taste-match")).toContainText("훈연 돼지갈비");
});
