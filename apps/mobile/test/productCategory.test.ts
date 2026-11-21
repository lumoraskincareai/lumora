import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { categoryKind } from "../src/lib/productCategory";

describe("categoryKind", () => {
  test("recognises the common kinds", () => {
    assert.equal(categoryKind("cleanser"), "cleanser");
    assert.equal(categoryKind("Gentle Face Wash"), "cleanser");
    assert.equal(categoryKind("Vitamin C serum"), "serum");
    assert.equal(categoryKind("moisturiser"), "moisturiser");
    assert.equal(categoryKind("Night cream"), "moisturiser");
    assert.equal(categoryKind("SPF 50 sunscreen"), "sunscreen");
    assert.equal(categoryKind("Retinol"), "treatment");
    assert.equal(categoryKind("Clay mask"), "mask");
    assert.equal(categoryKind("Rose toner"), "toner");
  });

  test("sunscreen wins over moisturiser words, serum wins over gel", () => {
    assert.equal(categoryKind("Sunscreen gel"), "sunscreen");
    assert.equal(categoryKind("Hydrating serum"), "serum");
  });

  test("is not case sensitive", () => {
    assert.equal(categoryKind("SERUM"), "serum");
  });

  test("falls back to other for unknown, empty or missing categories", () => {
    assert.equal(categoryKind("lip tint"), "other");
    assert.equal(categoryKind(""), "other");
    assert.equal(categoryKind(null), "other");
    assert.equal(categoryKind(undefined), "other");
  });
});
