import { test, describe } from "node:test";
import assert from "node:assert/strict";
import {
  amountForPercent,
  costPerUnitText,
  currencySymbol,
  formatDate,
  formatMoney,
  formatSize,
  futureDatePresets,
  parseTypedDate,
  pastDatePresets,
  percentLeft,
  purchaseLine,
  spendSummary,
} from "../src/lib/shelfDetails";

describe("money and size", () => {
  test("formats whole and fractional amounts with the right symbol", () => {
    assert.equal(formatMoney(499, "INR"), "₹499");
    assert.equal(formatMoney(499.5, "INR"), "₹499.50");
    assert.equal(formatMoney(12, "USD"), "$12");
    assert.equal(formatMoney(1299, "INR"), "₹1,299");
    assert.equal(formatMoney(1234567, "INR"), "₹1,234,567");
  });

  test("an unknown currency shows its code, a missing one means rupees", () => {
    assert.equal(currencySymbol("XYZ"), "XYZ ");
    assert.equal(currencySymbol(null), "₹");
  });

  test("formats a size", () => {
    assert.equal(formatSize(50, "ml"), "50 ml");
    assert.equal(formatSize(1.5, "oz"), "1.5 oz");
    assert.equal(formatSize(30, "uses"), "30 uses");
    assert.equal(formatSize(0, "ml"), null);
    assert.equal(formatSize(null, "ml"), null);
  });

  test("works out the cost per unit", () => {
    assert.equal(costPerUnitText(500, 50, "ml", "INR"), "₹1,000 per 100 ml");
    assert.equal(costPerUnitText(300, 30, "uses", "INR"), "₹10 per use");
    assert.equal(costPerUnitText(20, 4, "oz", "USD"), "$5 per oz");
    assert.equal(costPerUnitText(null, 50, "ml"), null);
    assert.equal(costPerUnitText(500, null, "ml"), null);
    assert.equal(costPerUnitText(0, 50, "ml"), null);
  });
});

describe("how much is left", () => {
  test("gives a percent between 0 and 100", () => {
    assert.equal(percentLeft(50, 25), 50);
    assert.equal(percentLeft(50, 80), 100);
    assert.equal(percentLeft(50, 0), 0);
    assert.equal(percentLeft(null, 5), null);
    assert.equal(percentLeft(50, null), null);
    assert.equal(percentLeft(0, 0), null);
  });

  test("turns a share into an amount", () => {
    assert.equal(amountForPercent(50, 50), 25);
    assert.equal(amountForPercent(30, 25), 7.5);
    assert.equal(amountForPercent(100, 10), 10);
  });
});

describe("dates", () => {
  test("formats a date, and copes with bad ones", () => {
    assert.equal(formatDate(new Date(2026, 4, 12, 12).toISOString()), "12 May 2026");
    assert.equal(formatDate(null), null);
    assert.equal(formatDate("nonsense"), null);
  });

  test("reads a typed date and rejects ones that don't exist", () => {
    const iso = parseTypedDate("2026-05-12");
    assert.equal(iso && formatDate(iso), "12 May 2026");
    assert.equal(parseTypedDate("2026-02-30"), null);
    assert.equal(parseTypedDate("12/05/2026"), null);
    assert.equal(parseTypedDate(""), null);
  });

  test("past presets go back in time, future presets go forward", () => {
    const now = new Date(2026, 5, 15, 9);
    const past = pastDatePresets(now);
    assert.equal(past[0]?.label, "Today");
    assert.equal(formatDate(past[0]!.iso), "15 Jun 2026");
    assert.equal(formatDate(past[1]!.iso), "14 Jun 2026");
    assert.equal(formatDate(past[2]!.iso), "8 Jun 2026");
    const future = futureDatePresets(now);
    assert.equal(formatDate(future[0]!.iso), "15 Sep 2026");
    assert.equal(formatDate(future[2]!.iso), "15 Jun 2027");
  });
});

describe("spend and the shelf line", () => {
  test("adds up what was spent per currency, biggest first, ignoring items with no price", () => {
    const s = spendSummary([
      { purchasePrice: 500, purchaseCurrency: "INR" },
      { purchasePrice: 250.5, purchaseCurrency: "INR" },
      { purchasePrice: 20, purchaseCurrency: "USD" },
      { purchasePrice: null },
      { purchasePrice: 0 },
      { purchasePrice: 100, purchaseCurrency: null },
    ]);
    assert.deepEqual(s, [
      { currency: "INR", total: 850.5, count: 3 },
      { currency: "USD", total: 20, count: 1 },
    ]);
  });

  test("builds one line for a shelf card", () => {
    assert.equal(
      purchaseLine({ purchasePrice: 499, purchaseCurrency: "INR", purchasedFrom: "Nykaa", quantityTotal: 50, quantityUnit: "ml" }),
      "₹499 · Nykaa · 50 ml",
    );
    assert.equal(purchaseLine({ purchasedFrom: "Pharmacy" }), "Pharmacy");
    assert.equal(purchaseLine({}), "");
  });
});
