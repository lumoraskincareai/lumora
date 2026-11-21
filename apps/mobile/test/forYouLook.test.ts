import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { CHIP_TINTS, areaKind, chipTint, itemMeta } from "../src/lib/forYouLook";

describe("areaKind", () => {
  test("reads the prefix of the area key", () => {
    assert.equal(areaKind("concern:acne"), "concern");
    assert.equal(areaKind("skin:oily"), "skin");
    assert.equal(areaKind("goal:hydration"), "goal");
  });

  test("anything else is other", () => {
    assert.equal(areaKind("budget"), "other");
    assert.equal(areaKind(""), "other");
    assert.equal(areaKind("weird:thing"), "other");
  });
});

describe("chipTint", () => {
  test("cycles through the palette so neighbours differ", () => {
    assert.notEqual(chipTint(0), chipTint(1));
    assert.equal(chipTint(CHIP_TINTS.length), chipTint(0));
  });
});

describe("itemMeta", () => {
  test("joins brand and price", () => {
    assert.equal(itemMeta({ brand: "Cetaphil", price: 399 }), "Cetaphil · ₹399");
  });

  test("drops missing parts", () => {
    assert.equal(itemMeta({ brand: "Cetaphil", price: null }), "Cetaphil");
    assert.equal(itemMeta({ brand: "", price: 499 }), "₹499");
    assert.equal(itemMeta({ brand: null, price: null }), "");
  });

  test("a free product (price 0) still shows its price", () => {
    assert.equal(itemMeta({ brand: "X", price: 0 }), "X · ₹0");
  });
});
