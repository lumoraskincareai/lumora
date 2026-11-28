import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { MAX_PLACE_LENGTH, clampLeft, parseShelfDetails, withDefaultCurrency } from "../src/lib/shelfInput";

const NOW = new Date("2026-06-01T12:00:00.000Z");
const parse = (body: unknown) => parseShelfDetails(body, NOW);

describe("parseShelfDetails", () => {
  test("only returns the fields that were sent", () => {
    const r = parse({ purchasePrice: 499 });
    assert.deepEqual(r, { ok: true, data: { purchasePrice: 499 } });
    assert.deepEqual(parse({}), { ok: true, data: {} });
    assert.deepEqual(parse(undefined), { ok: true, data: {} });
  });

  test("reads a full purchase record", () => {
    const r = parse({
      purchasePrice: "499.5",
      purchaseCurrency: "inr",
      purchasedAt: "2026-05-20T00:00:00.000Z",
      purchasedFrom: "  Nykaa  ",
      quantityTotal: 50,
      quantityUnit: "ml",
    });
    assert.equal(r.ok, true);
    if (!r.ok) return;
    assert.equal(r.data.purchasePrice, 499.5);
    assert.equal(r.data.purchaseCurrency, "INR");
    assert.equal(r.data.purchasedFrom, "Nykaa");
    assert.equal(r.data.quantityTotal, 50);
    assert.equal(r.data.purchasedAt?.toISOString(), "2026-05-20T00:00:00.000Z");
  });

  test("null or an empty string clears a field", () => {
    const r = parse({ purchasePrice: null, purchasedFrom: "", expiresAt: "", quantityTotal: null });
    assert.deepEqual(r, { ok: true, data: { purchasePrice: null, purchasedFrom: null, expiresAt: null, quantityTotal: null } });
  });

  test("rounds the price to two decimals", () => {
    const r = parse({ purchasePrice: 12.3456 });
    assert.equal(r.ok && r.data.purchasePrice, 12.35);
  });

  test("rejects a bad price", () => {
    assert.equal(parse({ purchasePrice: -1 }).ok, false);
    assert.equal(parse({ purchasePrice: "abc" }).ok, false);
    assert.equal(parse({ purchasePrice: 1e12 }).ok, false);
    assert.equal(parse({ purchasePrice: 0 }).ok, true);
  });

  test("rejects an unknown currency or unit", () => {
    assert.equal(parse({ purchaseCurrency: "XYZ" }).ok, false);
    assert.equal(parse({ quantityUnit: "litres" }).ok, false);
    assert.equal(parse({ quantityUnit: "oz" }).ok, true);
  });

  test("rejects a size that is not above zero", () => {
    assert.equal(parse({ quantityTotal: 0 }).ok, false);
    assert.equal(parse({ quantityTotal: -5 }).ok, false);
    assert.equal(parse({ quantityTotal: 1e9 }).ok, false);
  });

  test("the amount left can be zero but not negative", () => {
    assert.equal(parse({ quantityLeft: 0 }).ok, true);
    assert.equal(parse({ quantityLeft: -1 }).ok, false);
  });

  test("rejects a purchase or opened date in the future, but allows a future expiry", () => {
    assert.equal(parse({ purchasedAt: "2026-07-01T00:00:00.000Z" }).ok, false);
    assert.equal(parse({ openedAt: "2026-07-01T00:00:00.000Z" }).ok, false);
    assert.equal(parse({ expiresAt: "2027-07-01T00:00:00.000Z" }).ok, true);
    // a few hours ahead is a time zone, not a future date
    assert.equal(parse({ purchasedAt: "2026-06-01T20:00:00.000Z" }).ok, true);
  });

  test("rejects dates that are not dates", () => {
    assert.equal(parse({ purchasedAt: "yesterday" }).ok, false);
    assert.equal(parse({ expiresAt: 12345 }).ok, false);
    assert.equal(parse({ expiresAt: "1850-01-01" }).ok, false);
  });

  test("limits where it was bought to 80 characters and tidies spaces", () => {
    assert.equal(parse({ purchasedFrom: "x".repeat(MAX_PLACE_LENGTH + 1) }).ok, false);
    const r = parse({ purchasedFrom: "Local   pharmacy,  MG Road" });
    assert.equal(r.ok && r.data.purchasedFrom, "Local pharmacy, MG Road");
    assert.equal(parse({ purchasedFrom: 5 }).ok, false);
  });

  test("isFinished must be a real boolean", () => {
    assert.equal(parse({ isFinished: true }).ok, true);
    assert.equal(parse({ isFinished: "yes" }).ok, false);
  });
});

describe("withDefaultCurrency", () => {
  test("assumes rupees when a price comes without a currency", () => {
    assert.equal(withDefaultCurrency({ purchasePrice: 100 }).purchaseCurrency, "INR");
  });

  test("keeps a currency that was sent, and does nothing without a price", () => {
    assert.equal(withDefaultCurrency({ purchasePrice: 5, purchaseCurrency: "USD" }).purchaseCurrency, "USD");
    assert.equal(withDefaultCurrency({}).purchaseCurrency, undefined);
  });
});

describe("clampLeft", () => {
  test("never lets the amount left exceed the size", () => {
    assert.equal(clampLeft(50, 80), 50);
    assert.equal(clampLeft(50, 20), 20);
    assert.equal(clampLeft(null, 20), 20);
    assert.equal(clampLeft(50, null), null);
  });
});
