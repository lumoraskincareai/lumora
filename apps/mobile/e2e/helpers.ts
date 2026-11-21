import { expect, type Page } from "@playwright/test";
import path from "node:path";

export const SHOTS = path.join(__dirname, "shots");

/** Full-viewport screenshot saved to e2e/shots/<name>.png (ignored by git). */
export async function shot(page: Page, name: string) {
  await page.waitForTimeout(400); // let entrance transitions settle
  await page.screenshot({ path: path.join(SHOTS, `${name}.png`) });
}

/** Logs in through the real login screen, against the mock API, and waits for the home tab. */
export async function login(page: Page) {
  await page.goto("/");
  await page.getByLabel("Email").fill("anshika@example.com");
  await page.getByLabel("Password", { exact: true }).fill("Passw0rd!xyz");
  await page.getByRole("button", { name: "Log in", exact: true }).click();
  await expect(page.getByText(/Hi Anshika/)).toBeVisible({ timeout: 60_000 });
}

/** Opens a tab by its label in the bottom bar. */
export async function openTab(page: Page, label: string) {
  await page.getByRole("tab", { name: label }).click();
}

/**
 * Navigates inside the running app (no page reload, so the in-memory login survives).
 * page.goto would reload the page and log the test user out, because the web build keeps
 * the session in memory only.
 */
export async function go(page: Page, route: string) {
  await page.evaluate((r) => {
    window.history.pushState({}, "", r);
    window.dispatchEvent(new PopStateEvent("popstate"));
  }, route);
}

/** Switches the Routine tab between Morning and Evening (it opens on whichever fits the time of day). */
export async function pickPeriod(page: Page, period: "morning" | "evening") {
  await page.getByRole("tab", { name: period === "morning" ? "Morning routines" : "Evening routines" }).click();
}
