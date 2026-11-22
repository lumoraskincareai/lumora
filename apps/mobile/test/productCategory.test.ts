import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { categoryKind, productKind } from "../src/lib/productCategory";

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

describe("hair care, supplements and productKind", () => {
  test("recognises hair care and supplements", () => {
    assert.equal(categoryKind("Anti-dandruff shampoo"), "haircare");
    assert.equal(categoryKind("Argan hair oil"), "haircare");
    assert.equal(categoryKind("Omega-3 capsules"), "supplement");
    assert.equal(categoryKind("Vitamin D3 tablets"), "supplement");
  });

  test("a vitamin C serum or face wash is still skincare", () => {
    assert.equal(categoryKind("Vitamin C serum"), "serum");
    assert.equal(categoryKind("Vitamin C face wash"), "cleanser");
  });

  test("productKind uses the name when the category says nothing", () => {
    assert.equal(productKind("skincare", "Gentle Face Wash"), "cleanser");
    assert.equal(productKind(null, "Clinic Plus Shampoo"), "haircare");
    assert.equal(productKind("serum", "Anything"), "serum");
    assert.equal(productKind(undefined, undefined), "other");
  });
});
