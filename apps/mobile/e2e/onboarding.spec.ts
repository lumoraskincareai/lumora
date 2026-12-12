import { test, expect } from "@playwright/test";
import { installMockApi } from "./mockApi";
import { go, login, shot } from "./helpers";

// Walks the onboarding questions one by one and screenshots each step (50-*.png).
test("onboarding steps render", async ({ page }) => {
  await installMockApi(page);
  await login(page);
  await go(page, "/skin-type");
  await expect(page.getByRole("progressbar")).toBeVisible();

  const seen = new Set<string>();
  for (let i = 0; i < 16; i++) {
    const title = (await page.getByRole("heading").first().innerText()).trim();
    if (seen.has(title)) break;
    seen.add(title);
    await shot(page, `50-onboarding-${String(i).padStart(2, "0")}`);
    if (title === "Your skin profile") {
      // The recap scrolls; capture its lower half too.
      await page.mouse.move(195, 600);
      await page.mouse.wheel(0, 2000);
      await shot(page, `50-onboarding-${String(i).padStart(2, "0")}-scrolled`);
      break;
    }

    // Pick an answer on the screens whose look we care about, so the selected state is captured too.
    if (/dislikes|sun|budget/.test(title)) {
      await page.getByRole("radio").or(page.getByRole("checkbox")).first().click();
      await shot(page, `50-onboarding-${String(i).padStart(2, "0")}-picked`);
    }

    const next = page.getByRole("button", { name: /^(Continue|Save)$/ });
    if (!(await next.isEnabled())) {
      await page.getByRole("radio").or(page.getByRole("checkbox")).first().click();
    }
    if (await next.isEnabled()) await next.click();
    else await page.getByRole("button", { name: /Skip|Prefer not to say/ }).click();
    await page.waitForTimeout(350);
  }
  expect(seen.size).toBeGreaterThan(5);
});
