import { expect } from "@playwright/test";

export const button = (page, name) =>
  page.getByRole("button", { name, exact: true });

export async function signInDialog(page) {
  await button(page, "로그인").click();
  const popup = page.waitForEvent("popup");
  await button(page, "Google로 로그인").click();
  const provider = await popup;
  await expect(provider).toHaveURL(/^http:\/\/127\.0\.0\.1:19099\//);
  return provider;
}

async function googleProvider(page) {
  const provider = await signInDialog(page);
  await provider.waitForLoadState("load");
  await expect(provider.locator(".js-provider-id").first()).toHaveText(
    "Google.com",
  );
  return provider;
}

export async function testAccount(
  page,
  name,
  email = "test-" + crypto.randomUUID() + "@example.com",
) {
  const provider = await googleProvider(page);
  await button(provider, "Add new account").press("Enter");
  await provider.locator("#email-input").fill(email);
  await provider.locator("#display-name-input").fill(name);
  await button(provider, "Sign in with Google.com").click();
  await expect(page.getByRole("dialog", { name: "내 계정" })).toContainText(
    email,
  );
  return email;
}

export async function returningAccount(page, email) {
  const provider = await googleProvider(page);
  await provider
    .locator(".js-reuse-account")
    .filter({ hasText: email })
    .click();
  await expect(page.getByRole("dialog")).toContainText(email);
}

export async function synced(page) {
  await expect(page.locator('[data-sync-state="synced"]').first()).toBeVisible({
    timeout: 10000,
  });
}
