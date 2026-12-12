import { test, expect } from "@playwright/test";
import { installMockApi } from "./mockApi";
import { login, openTab, shot } from "./helpers";

test("login and signup screens render", async ({ page }) => {
  await installMockApi(page);
  await page.goto("/");
  await expect(page.getByText("Welcome back")).toBeVisible({ timeout: 120_000 });
  await shot(page, "01-login");

  await page.getByText("Create an account").click();
  await expect(page.getByText("Create your account")).toBeVisible();
  await shot(page, "02-signup");
});

test("logs in and shows the home screen", async ({ page }) => {
  const api = await installMockApi(page);
  await login(page);
  await expect(page.getByText("Know Your")).toBeVisible();
  await expect(page.getByText("Trending in Community")).toBeVisible();
  await shot(page, "03-home");
  await openTab(page, "Explore");
  await shot(page, "04-tab-explore");
  await openTab(page, "Home");
  // Nothing outside the app and the mock API was reached.
  // (Weather and the icon CDN are blocked on purpose and are not needed to render.)
  const unexpected = api.blockedHosts.filter((h) => !/open-meteo|jsdelivr/.test(h));
  expect(unexpected).toEqual([]);
});
