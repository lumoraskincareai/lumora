import { test, expect } from "@playwright/test";
import { installMockApi, routine } from "./mockApi";
import { login, shot } from "./helpers";

// The home screen's brief and routine cards, by day and by night (the brief art and colours change).
for (const [name, time] of [
  ["day", "2026-11-20T10:30:00"],
  ["night", "2026-11-20T21:30:00"],
] as const) {
  test(`home brief and routine card look right by ${name}`, async ({ page }) => {
    await page.clock.setFixedTime(new Date(time));
    await installMockApi(page, {
      routines: [routine("Glow morning routine", "morning", ["p1", "p2", "p4"], 1), routine("Night repair", "evening", ["p1", "p5"], 0)],
    });
    await login(page);

    await expect(page.getByText("Light hydration and high SPF today")).toBeVisible();
    await expect(page.getByText("UV peak")).toBeVisible();
    await expect(page.getByText("Very high")).toBeVisible(); // UV 9 is "Very high"
    await expect(page.getByText("Very dry")).toBeVisible(); // humidity 28%
    await expect(page.getByText("PRODUCT PICK")).toBeVisible();
    await page.getByText("TODAY'S BRIEF").scrollIntoViewIfNeeded();
    await shot(page, `30-brief-${name}`);

    await page.getByText("PRODUCT PICK").scrollIntoViewIfNeeded();
    await shot(page, `31-brief-pick-${name}`);

    // Morning before 15:00, evening after: that routine is the one featured.
    const featured = name === "day" ? "Glow morning routine" : "Night repair";
    await expect(page.getByText(featured).first()).toBeVisible();
    await expect(page.getByText("NEXT STEP")).toBeVisible();
    await page.getByText("NEXT STEP").scrollIntoViewIfNeeded();
    await shot(page, `32-routine-card-${name}`);
  });
}

test("the Suggested for you card shows products, an empty area and tips", async ({ page }) => {
  await installMockApi(page, { routines: [] });
  await login(page);

  await expect(page.getByText("Suggested for you")).toBeVisible();
  await expect(page.getByText("Acne & breakouts")).toBeVisible();
  await expect(page.getByText("You told us you get breakouts")).toBeVisible();
  await expect(page.getByText("Gentle Foaming Cleanser").first()).toBeVisible();
  await expect(page.getByText("Key: Niacinamide")).toBeVisible();
  await expect(page.getByText("No matching products yet. The free tips below still apply.")).toBeVisible();
  await expect(page.getByText("FREE TIP", { exact: true })).toHaveCount(2);

  await page.getByText("Suggested for you").scrollIntoViewIfNeeded();
  await shot(page, "40-for-you-top");
  await page.getByText("Oily skin care").scrollIntoViewIfNeeded();
  await shot(page, "41-for-you-bottom");
});
