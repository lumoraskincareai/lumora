// What Premium is and how the app talks about routine limits. No react-native imports, so it is
// unit-tested in test/. The server decides the real limit and enforces it. Screens use the numbers
// from GET /routines/limits; FREE_ROUTINE_LIMIT below is only for the marketing copy on the
// Premium screen.

/**
 * Real purchases are not connected yet. While this is false the paywall shows "coming soon" and
 * nothing can be bought. Turn it on only together with the billing code and a server check of
 * the purchase (see STATUS.md).
 */
export const PREMIUM_PURCHASE_ENABLED = false;

/** Shown on the Premium screen. Keep equal to FREE_ROUTINE_LIMIT in apps/api/src/lib/routinePlan.ts. */
export const FREE_ROUTINE_LIMIT = 2;

export interface Benefit {
  key: "routines" | "photos";
  title: string;
  detail: string;
}

// Only things Premium really does today. Add a line here when a new benefit ships, not before.
export const PREMIUM_BENEFITS: Benefit[] = [
  { key: "routines", title: "Unlimited routines", detail: "Build as many morning and evening routines as you like." },
  { key: "photos", title: "Photo backup", detail: "Your progress photos are backed up and reachable from any device." },
];

export interface RoutineQuota {
  used: number;
  /** null means no limit. */
  limit: number | null;
  atLimit: boolean;
  /** How many more can be added, or null for unlimited. */
  remaining: number | null;
  /** Short text for a small badge, e.g. "1 of 2 free". Empty for Premium. */
  badge: string;
}

export function routineQuota(limits: { limit: number | null; count: number } | null): RoutineQuota {
  if (!limits) return { used: 0, limit: null, atLimit: false, remaining: null, badge: "" };
  const { limit, count } = limits;
  if (limit === null) return { used: count, limit, atLimit: false, remaining: null, badge: "" };
  return {
    used: count,
    limit,
    atLimit: count >= limit,
    remaining: Math.max(0, limit - count),
    badge: `${Math.min(count, limit)} of ${limit} free`,
  };
}

/** The line under the "+" button, or on the limit screen. */
export function quotaMessage(q: RoutineQuota): string {
  if (q.limit === null) return "Premium: unlimited routines.";
  if (q.atLimit) return `You've used all ${q.limit} free routines.`;
  const left = q.remaining ?? 0;
  return `${left} free routine${left === 1 ? "" : "s"} left.`;
}
