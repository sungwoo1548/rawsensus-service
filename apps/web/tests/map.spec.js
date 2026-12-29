import { test, expect } from "@playwright/test";

test("guide map selection, shared bookmarks and tile failure", async ({
  page: p,
}) => {
  await p.route("https://tiles.stadiamaps.com/**", (r) => r.abort());
  await p.setViewportSize({ width: 390, height: 844 });
  await p.route("**/api/feed", (route) =>
    route.fulfill({ json: { posts: [], next: null } }),
  );
  await p.goto("/");
  const tap = (name) => p.getByRole("button", { name, exact: true }).click();
  await tap("지도");
  await expect(p.locator(".wse-pin")).toHaveCount(5);
  await tap("연남 면과 하루 선택");
  await tap("면과 하루 저장");
  await p.locator(".wse-link").click();
  await tap("지도로 돌아가기");
  await expect(p.locator(".wse-link")).toContainText("면과 하루");
  await tap("저장한 곳 1");
  await expect(p.locator(".wse-pin")).toHaveCount(1);
  await tap("목록");
  await expect(p.locator(".tile")).toHaveCount(1);
  await tap("피드");
  await tap("저장");
  await expect(p.locator(".zero-feed")).toContainText("북마크한 게시물");
  await expect(p.locator(".feed article")).toHaveCount(0);
  await tap("지도");
  await expect(p.locator(".wse-pin")).toHaveCount(1);
  await tap("면과 하루 저장");
  await expect(p.locator(".wse-empty-map")).toBeVisible();
  await tap("전체 보기");
  await expect(p.locator(".wse-pin")).toHaveCount(5);
});
