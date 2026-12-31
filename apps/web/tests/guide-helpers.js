import { button } from "./auth-helpers.js";

export { button };
export async function openJournal(page) {
  await button(page.getByRole("navigation"), "프로필").click();
  await button(page, "내 기록").click();
}

export async function enterPrices(page, paid, fair) {
  await page.getByLabel("실제로 낸 가격", { exact: true }).fill(String(paid));
  await page.getByLabel("이 가격이면 사 먹어요").fill(String(fair));
}
