import { test, describe } from "node:test";
import assert from "node:assert/strict";
import {
  FREE_ROUTINE_LIMIT,
  MAX_ROUTINE_NAME,
  MAX_ROUTINE_STEPS,
  canCreateRoutine,
  nextStepOrder,
  parseRoutineInput,
  routineLimitFor,
  stepAddError,
} from "../src/lib/routinePlan";

describe("adding a step to an existing routine", () => {
  const steps = [
    { productId: "a", stepOrder: 0 },
    { productId: "b", stepOrder: 1 },
  ];

  test("allows a new product", () => {
    assert.equal(stepAddError(steps, "c"), null);
  });

  test("rejects a product already in the routine", () => {
    assert.match(stepAddError(steps, "a") ?? "", /already/);
  });

  test("rejects a routine that is full", () => {
    const full = Array.from({ length: MAX_ROUTINE_STEPS }, (_, i) => ({ productId: `p${i}`, stepOrder: i }));
    assert.match(stepAddError(full, "new") ?? "", /at most/);
  });

  test("appends after the highest stepOrder, even with gaps", () => {
    assert.equal(nextStepOrder([]), 0);
    assert.equal(nextStepOrder(steps), 2);
    assert.equal(nextStepOrder([{ stepOrder: 0 }, { stepOrder: 4 }]), 5);
  });
});

describe("routine limits", () => {
  test("free accounts are capped at 2, premium has no cap", () => {
    assert.equal(FREE_ROUTINE_LIMIT, 2);
    assert.equal(routineLimitFor(false), 2);
    assert.equal(routineLimitFor(true), null);
  });

  test("a free account can create its first and second routine, not its third", () => {
    assert.equal(canCreateRoutine(false, 0), true);
    assert.equal(canCreateRoutine(false, 1), true);
    assert.equal(canCreateRoutine(false, 2), false);
    assert.equal(canCreateRoutine(false, 5), false);
  });

  test("a premium account can always create one", () => {
    assert.equal(canCreateRoutine(true, 2), true);
    assert.equal(canCreateRoutine(true, 50), true);
  });
});

describe("parseRoutineInput", () => {
  const ok = { name: "Glow AM", timeOfDay: "morning", productIds: ["a", "b"] };

  test("accepts a good routine and trims the name", () => {
    const r = parseRoutineInput({ ...ok, name: "  Glow AM  " });
    assert.deepEqual(r, { ok: true, data: { name: "Glow AM", timeOfDay: "morning", kind: "skincare", productIds: ["a", "b"] } });
  });

  test("rejects a missing or blank name, and one that is too long", () => {
    assert.equal(parseRoutineInput({ ...ok, name: "" }).ok, false);
    assert.equal(parseRoutineInput({ ...ok, name: "   " }).ok, false);
    assert.equal(parseRoutineInput({ ...ok, name: undefined }).ok, false);
    assert.equal(parseRoutineInput({ ...ok, name: "x".repeat(MAX_ROUTINE_NAME + 1) }).ok, false);
    assert.equal(parseRoutineInput({ ...ok, name: "x".repeat(MAX_ROUTINE_NAME) }).ok, true);
  });

  test("timeOfDay must be morning or evening", () => {
    assert.equal(parseRoutineInput({ ...ok, timeOfDay: "night" }).ok, false);
    assert.equal(parseRoutineInput({ ...ok, timeOfDay: undefined }).ok, false);
    assert.equal(parseRoutineInput({ ...ok, timeOfDay: "evening" }).ok, true);
  });

  test("needs at least one product, all of them strings", () => {
    assert.equal(parseRoutineInput({ ...ok, productIds: [] }).ok, false);
    assert.equal(parseRoutineInput({ ...ok, productIds: "a" }).ok, false);
    assert.equal(parseRoutineInput({ ...ok, productIds: ["a", 2] }).ok, false);
    assert.equal(parseRoutineInput({ ...ok, productIds: ["a", ""] }).ok, false);
  });

  test("drops repeated products but keeps the order", () => {
    const r = parseRoutineInput({ ...ok, productIds: ["b", "a", "b"] });
    assert.deepEqual(r.ok && r.data.productIds, ["b", "a"]);
  });

  test("caps the number of steps", () => {
    const many = Array.from({ length: MAX_ROUTINE_STEPS + 1 }, (_, i) => `p${i}`);
    assert.equal(parseRoutineInput({ ...ok, productIds: many }).ok, false);
    assert.equal(parseRoutineInput({ ...ok, productIds: many.slice(0, MAX_ROUTINE_STEPS) }).ok, true);
  });

  test("kind defaults to skincare and must be a known one", () => {
    const r = parseRoutineInput(ok);
    assert.equal(r.ok && r.data.kind, "skincare");
    assert.equal(parseRoutineInput({ ...ok, kind: "haircare" }).ok, true);
    assert.equal(parseRoutineInput({ ...ok, kind: "supplements" }).ok, true);
    assert.equal(parseRoutineInput({ ...ok, kind: "pets" }).ok, false);
    assert.equal(parseRoutineInput({ ...ok, kind: 3 }).ok, false);
  });

  test("handles a missing body", () => {
    assert.equal(parseRoutineInput(undefined).ok, false);
    assert.equal(parseRoutineInput(null).ok, false);
  });
});
