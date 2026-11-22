import { test, describe } from "node:test";
import assert from "node:assert/strict";
import {
  KINDS,
  TEMPLATES,
  kindLabel,
  matchesSlot,
  rankForSlot,
  slotByKey,
  sortSlotKeys,
  slotsFor,
  templatesFor,
} from "../src/lib/routineTemplates";

describe("kinds", () => {
  test("has the four kinds, in order", () => {
    assert.deepEqual(KINDS.map((k) => k.key), ["skincare", "haircare", "supplements", "other"]);
  });

  test("kindLabel falls back to Skincare for old or unknown values", () => {
    assert.equal(kindLabel("haircare"), "Haircare");
    assert.equal(kindLabel("other"), "Others");
    assert.equal(kindLabel(undefined), "Skincare");
    assert.equal(kindLabel("nope"), "Skincare");
  });
});

describe("templates", () => {
  test("every template only asks for slots that exist for its kind", () => {
    for (const t of TEMPLATES) {
      for (const key of t.slotKeys) {
        assert.ok(slotByKey(t.kind, key), `${t.id} uses unknown slot ${key}`);
      }
    }
  });

  test("template ids are unique", () => {
    assert.equal(new Set(TEMPLATES.map((t) => t.id)).size, TEMPLATES.length);
  });

  test("skincare has the basics: cleanser, moisturiser and sunscreen in the morning", () => {
    const basic = templatesFor("skincare").find((t) => t.name === "Basic morning");
    assert.deepEqual(basic?.slotKeys, ["cleanser", "moisturiser", "sunscreen"]);
    assert.equal(basic?.timeOfDay, "morning");
  });

  test("Others has no templates and no slots", () => {
    assert.deepEqual(templatesFor("other"), []);
    assert.deepEqual(slotsFor("other"), []);
  });

  test("a routine never asks for the same slot twice", () => {
    for (const t of TEMPLATES) assert.equal(new Set(t.slotKeys).size, t.slotKeys.length);
  });
});

describe("matching products to a slot", () => {
  const cleanser = slotByKey("skincare", "cleanser")!;
  const sunscreen = slotByKey("skincare", "sunscreen")!;

  test("matches on name or category", () => {
    assert.equal(matchesSlot(cleanser, { name: "Gentle Face Wash", category: "skincare" }), true);
    assert.equal(matchesSlot(cleanser, { name: "Something", category: "Cleanser" }), true);
    assert.equal(matchesSlot(sunscreen, { name: "Invisible Fluid SPF 50", category: null }), true);
    assert.equal(matchesSlot(cleanser, { name: "Night Cream", category: "moisturizer" }), false);
  });

  test("copes with missing fields", () => {
    assert.equal(matchesSlot(cleanser, {}), false);
  });

  test("rankForSlot puts likely products first and keeps the rest in order", () => {
    const items = [{ name: "Night Cream" }, { name: "Foaming Cleanser" }, { name: "Toner" }, { name: "Face Wash" }];
    const ranked = rankForSlot(items, cleanser, (i) => i).map((i) => i.name);
    assert.deepEqual(ranked, ["Foaming Cleanser", "Face Wash", "Night Cream", "Toner"]);
  });

  test("rankForSlot leaves the list alone without a slot", () => {
    const items = [{ name: "b" }, { name: "a" }];
    assert.deepEqual(rankForSlot(items, null, (i) => i), items);
  });
});

describe("sortSlotKeys", () => {
  test("orders steps the way a routine is done and drops unknown or repeated keys", () => {
    assert.deepEqual(sortSlotKeys("skincare", ["sunscreen", "cleanser", "serum", "serum", "nope"]), ["cleanser", "serum", "sunscreen"]);
    assert.deepEqual(sortSlotKeys("other", ["cleanser"]), []);
  });
});
