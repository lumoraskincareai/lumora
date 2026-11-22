import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { expiryAfterMonths, shelfNudge, shouldPromptExpiry, type ShelfItemLike } from "../src/lib/shelfNudge";

const NOW = new Date("2026-06-01T12:00:00.000Z");
const day = (n: number) => new Date(NOW.getTime() + n * 24 * 60 * 60 * 1000).toISOString();

const item = (over: Partial<ShelfItemLike> = {}): ShelfItemLike => ({
  expiresAt: null,
  quantityTotal: null,
  quantityLeft: null,
  isFinished: false,
  ...over,
});

describe("shelfNudge", () => {
  test("says nothing when the item has no data", () => {
    assert.equal(shelfNudge(item(), NOW), null);
  });

  test("says nothing when the expiry is far away and there is plenty left", () => {
    assert.equal(shelfNudge(item({ expiresAt: day(200), quantityTotal: 50, quantityLeft: 40 }), NOW), null);
  });

  test("an expired product is flagged first, even if marked finished", () => {
    assert.equal(shelfNudge(item({ expiresAt: day(-3), isFinished: true }), NOW)?.kind, "expired");
  });

  test("a finished product is flagged", () => {
    assert.equal(shelfNudge(item({ isFinished: true }), NOW)?.kind, "finished");
  });

  test("nearly empty at 20% or less, not above", () => {
    assert.equal(shelfNudge(item({ quantityTotal: 100, quantityLeft: 20 }), NOW)?.kind, "low");
    assert.equal(shelfNudge(item({ quantityTotal: 100, quantityLeft: 21 }), NOW), null);
  });

  test("ignores a quantity that makes no sense", () => {
    assert.equal(shelfNudge(item({ quantityTotal: 0, quantityLeft: 0 }), NOW), null);
    assert.equal(shelfNudge(item({ quantityTotal: 50, quantityLeft: null }), NOW), null);
  });

  test("expiring within 14 days, with the days counted", () => {
    assert.equal(shelfNudge(item({ expiresAt: day(10) }), NOW)?.text, "Expires in 10 days");
    assert.equal(shelfNudge(item({ expiresAt: day(14) }), NOW)?.kind, "expiring");
    assert.equal(shelfNudge(item({ expiresAt: day(15) }), NOW), null);
    assert.equal(shelfNudge(item({ expiresAt: day(0.5) }), NOW)?.text, "Expires tomorrow");
  });

  test("low beats expiring", () => {
    assert.equal(shelfNudge(item({ expiresAt: day(5), quantityTotal: 10, quantityLeft: 1 }), NOW)?.kind, "low");
  });

  test("an unreadable date is ignored", () => {
    assert.equal(shelfNudge(item({ expiresAt: "not a date" }), NOW), null);
  });
});

describe("shouldPromptExpiry", () => {
  test("asks only when there is no expiry date and the product is in use", () => {
    assert.equal(shouldPromptExpiry(item()), true);
    assert.equal(shouldPromptExpiry(item({ expiresAt: day(100) })), false);
    assert.equal(shouldPromptExpiry(item({ isFinished: true })), false);
  });
});

describe("expiryAfterMonths", () => {
  test("adds whole months", () => {
    assert.equal(expiryAfterMonths(6, NOW).slice(0, 10), "2026-12-01");
    assert.equal(expiryAfterMonths(12, NOW).slice(0, 10), "2027-06-01");
  });
});
