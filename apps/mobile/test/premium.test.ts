import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { PREMIUM_BENEFITS, PREMIUM_PURCHASE_ENABLED, quotaMessage, routineQuota } from "../src/lib/premium";

describe("routineQuota", () => {
  test("a free account with room left", () => {
    const q = routineQuota({ limit: 2, count: 1 });
    assert.deepEqual(q, { used: 1, limit: 2, atLimit: false, remaining: 1, badge: "1 of 2 free" });
  });

  test("a free account at its limit", () => {
    const q = routineQuota({ limit: 2, count: 2 });
    assert.equal(q.atLimit, true);
    assert.equal(q.remaining, 0);
    assert.equal(q.badge, "2 of 2 free");
  });

  test("an account over the limit (for example after Premium ended) is at the limit, and the badge never exceeds it", () => {
    const q = routineQuota({ limit: 2, count: 5 });
    assert.equal(q.atLimit, true);
    assert.equal(q.remaining, 0);
    assert.equal(q.badge, "2 of 2 free");
  });

  test("Premium has no limit and no badge", () => {
    const q = routineQuota({ limit: null, count: 9 });
    assert.deepEqual(q, { used: 9, limit: null, atLimit: false, remaining: null, badge: "" });
  });

  test("before the limits load, nothing is blocked", () => {
    const q = routineQuota(null);
    assert.equal(q.atLimit, false);
    assert.equal(q.badge, "");
  });
});

describe("quotaMessage", () => {
  test("reads naturally in each state", () => {
    assert.equal(quotaMessage(routineQuota({ limit: 2, count: 0 })), "2 free routines left.");
    assert.equal(quotaMessage(routineQuota({ limit: 2, count: 1 })), "1 free routine left.");
    assert.equal(quotaMessage(routineQuota({ limit: 2, count: 2 })), "You've used all 2 free routines.");
    assert.equal(quotaMessage(routineQuota({ limit: null, count: 4 })), "Premium: unlimited routines.");
  });
});

describe("premium config", () => {
  test("purchases stay off until billing is really connected", () => {
    assert.equal(PREMIUM_PURCHASE_ENABLED, false);
  });

  test("every benefit has a title and detail", () => {
    for (const b of PREMIUM_BENEFITS) {
      assert.ok(b.title.length > 0 && b.detail.length > 0, b.key);
    }
    assert.ok(PREMIUM_BENEFITS.some((b) => b.key === "routines"));
  });
});
