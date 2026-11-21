import { test, expect } from "@playwright/test";
import { installMockApi, routine } from "./mockApi";
import { go, login, pickPeriod, shot } from "./helpers";

// Seeded routines. "r-" ids come from the mock; steps are ticked as given.
const morning = () => routine("Glow morning routine", "morning", ["p1", "p2", "p4"], 1);
const evening = () => routine("Night repair", "evening", ["p1", "p5"], 0);

test.describe("routine feature", () => {
  test("empty state shows on the Routine tab and the home card offers to add", async ({ page }) => {
    await installMockApi(page, { routines: [] });
    await login(page);

    // Home: no routine yet, so the card invites you to build one.
    await expect(page.getByText("Build your skin routine")).toBeVisible();
    await expect(page.getByText("2 of 2 free")).toHaveCount(0);
    await page.getByText("Build your skin routine").scrollIntoViewIfNeeded();
    await shot(page, "10-home-routine-empty");

    await go(page, "/routine");
    await expect(page.getByText("Build your first routine")).toBeVisible();
    await shot(page, "11-routine-empty");
  });

  test("creates a routine from the builder and it shows on the Routine tab and on home", async ({ page }) => {
    const api = await installMockApi(page, { routines: [] });
    await login(page);

    await page.getByRole("button", { name: "Add routine", exact: true }).click();
    await expect(page.getByText("New routine")).toBeVisible();
    await shot(page, "12-builder-empty");

    // Save stays disabled until there is a name and a product.
    await expect(page.getByRole("button", { name: "Save routine" })).toBeDisabled();

    await page.getByLabel("Routine name").fill("Glow morning routine");
    await page.getByRole("button", { name: "Add a product", exact: true }).click();
    await expect(page.getByText("Choose a product")).toBeVisible();
    await shot(page, "13-builder-picker");
    await page.getByRole("button", { name: "Add Gentle Foaming Cleanser" }).click();
    await page.getByRole("button", { name: "Add a product", exact: true }).click();
    await page.getByRole("button", { name: "Add Vitamin C Serum" }).click();
    await expect(page.getByText("2 added")).toBeVisible();
    await shot(page, "14-builder-filled");

    await page.getByRole("button", { name: "Save routine" }).click();

    // Back on home, the new routine is there.
    await expect(page.getByText("Glow morning routine")).toBeVisible();
    expect(api.requests).toContain("POST /routines");
    expect(api.routines).toHaveLength(1);
    expect(api.routines[0]!.steps.map((s) => s.productId)).toEqual(["p1", "p2"]);
    await shot(page, "15-home-with-routine");
  });

  test("ticking a step saves it and updates progress", async ({ page }) => {
    const api = await installMockApi(page, { routines: [morning(), evening()] });
    await login(page);
    await go(page, "/routine");
    await pickPeriod(page, "morning");

    await expect(page.getByText("1 of 3 steps done")).toBeVisible();
    await shot(page, "16-routine-two");

    await page.getByRole("checkbox", { name: /Step 2: Vitamin C Serum/ }).click();
    await expect(page.getByText("2 of 3 steps done")).toBeVisible();
    await expect.poll(() => api.requests.filter((r) => /^POST \/routine-steps\/[^/]+\/log$/.test(r))).toHaveLength(1);
    expect(api.routines[0]!.steps[1]!.completed).toBe(true);

    // Tick the last one: the card shows it is complete.
    await page.getByRole("checkbox", { name: /Step 3: SPF 50 Sunscreen/ }).click();
    await expect(page.getByText("All done today")).toBeVisible();
    await shot(page, "17-routine-complete");
  });

  test("deleting a routine asks first and frees a slot", async ({ page }) => {
    const api = await installMockApi(page, { routines: [morning(), evening()] });
    await login(page);
    await go(page, "/routine");
    await pickPeriod(page, "morning");

    await page.getByRole("button", { name: "Delete Glow morning routine" }).click();
    await expect(page.getByText("Delete routine?")).toBeVisible();
    await shot(page, "18-delete-confirm");

    // Cancel keeps it.
    await page.getByRole("button", { name: "Cancel" }).click();
    expect(api.routines).toHaveLength(2);

    await page.getByRole("button", { name: "Delete Glow morning routine" }).click();
    await page.getByRole("button", { name: "Delete", exact: true }).click();
    await expect(page.getByText("Routine deleted")).toBeVisible();
    expect(api.routines).toHaveLength(1);
  });
});

test.describe("free limit and Premium", () => {
  test("a free account with 2 routines is stopped at the limit and sent to Premium", async ({ page }) => {
    const api = await installMockApi(page, { isPremium: false, routines: [morning(), evening()] });
    await login(page);

    // Home shows the lock instead of a plus, and the quota pill.
    await expect(page.getByText("2 of 2 free")).toBeVisible();
    await page.getByText("TODAY'S ROUTINE").scrollIntoViewIfNeeded();
    await shot(page, "20-home-at-limit");

    await go(page, "/routine");
    await expect(page.getByText("You've used all 2 free routines.", { exact: true })).toBeVisible();
    await expect(page.getByText("Want more routines?")).toBeVisible();
    await shot(page, "21-routine-at-limit");

    // The + button leads to Premium, not the builder.
    await page.getByRole("button", { name: /Add routine \(limit reached/ }).click();
    await expect(page.getByText("Lumora Premium")).toBeVisible();
    await shot(page, "22-premium");
    expect(api.requests).not.toContain("POST /routines");
  });

  test("the builder itself shows the limit screen if opened directly", async ({ page }) => {
    await installMockApi(page, { isPremium: false, routines: [morning(), evening()] });
    await login(page);
    await go(page, "/routine-builder");
    await expect(page.getByText("Routine limit reached")).toBeVisible();
    await expect(page.getByLabel("Routine name")).toHaveCount(0);
    await shot(page, "23-builder-limit");
  });

  test("the Premium screen is honest: purchase is not open, the button is disabled", async ({ page }) => {
    await installMockApi(page, { isPremium: false, routines: [] });
    await login(page);
    await go(page, "/premium");
    await expect(page.getByText("Unlimited routines")).toBeVisible();
    await expect(page.getByText("Photo backup")).toBeVisible();
    await expect(page.getByText(/isn't open for purchase yet/)).toBeVisible();
    const buy = page.getByRole("button", { name: "Premium coming soon" });
    await expect(buy).toBeDisabled();
  });

  test("a Premium account has no limit and is told so", async ({ page }) => {
    await installMockApi(page, { isPremium: true, routines: [morning(), evening()] });
    await login(page);
    await expect(page.getByText("2 of 2 free")).toHaveCount(0);
    await go(page, "/routine");
    await expect(page.getByRole("button", { name: "Add routine", exact: true })).toBeVisible();
    await go(page, "/premium");
    await expect(page.getByText("You're Premium")).toBeVisible();
    await expect(page.getByRole("button", { name: "Premium coming soon" })).toHaveCount(0);
    await shot(page, "24-premium-active");
  });
});
