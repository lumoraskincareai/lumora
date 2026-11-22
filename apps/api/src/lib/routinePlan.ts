// Routine rules: how many a person may have, and what a new routine must look like.
// Pure functions, so they are unit-tested without a database.

/** Free accounts can keep this many routines. Premium accounts have no limit. */
export const FREE_ROUTINE_LIMIT = 2;

/** What a routine is for. Older app builds don't send one, which means skincare. */
export const ROUTINE_KINDS = ["skincare", "haircare", "supplements", "other"] as const;
export type RoutineKind = (typeof ROUTINE_KINDS)[number];

export const MAX_ROUTINE_NAME = 60;
export const MAX_ROUTINE_STEPS = 15;

/** The most routines this account may have, or null for no limit. */
export function routineLimitFor(isPremium: boolean): number | null {
  return isPremium ? null : FREE_ROUTINE_LIMIT;
}

export function canCreateRoutine(isPremium: boolean, currentCount: number): boolean {
  const limit = routineLimitFor(isPremium);
  return limit === null || currentCount < limit;
}

export const ROUTINE_LIMIT_MESSAGE = `Free accounts can have ${FREE_ROUTINE_LIMIT} routines. Go Premium to add more`;

/** Why a product can't be added to a routine that already holds `existing` steps, or null if it can. */
export function stepAddError(
  existing: { productId: string; stepOrder: number }[],
  productId: string,
): string | null {
  if (existing.some((s) => s.productId === productId)) return "That product is already in this routine";
  if (existing.length >= MAX_ROUTINE_STEPS) {
    return `A routine can have at most ${MAX_ROUTINE_STEPS} steps`;
  }
  return null;
}

/** The stepOrder for a step appended after `existing`. */
export function nextStepOrder(existing: { stepOrder: number }[]): number {
  return existing.reduce((max, s) => Math.max(max, s.stepOrder), -1) + 1;
}

export interface RoutineInput {
  name: string;
  timeOfDay: "morning" | "evening";
  kind: RoutineKind;
  productIds: string[];
}

export function parseRoutineInput(body: unknown): { ok: true; data: RoutineInput } | { ok: false; error: string } {
  const b = (body ?? {}) as Record<string, unknown>;

  const name = typeof b.name === "string" ? b.name.trim() : "";
  if (!name) return { ok: false, error: "Give your routine a name" };
  if (name.length > MAX_ROUTINE_NAME) {
    return { ok: false, error: `Routine names can be at most ${MAX_ROUTINE_NAME} characters` };
  }

  if (b.timeOfDay !== "morning" && b.timeOfDay !== "evening") {
    return { ok: false, error: "timeOfDay must be morning or evening" };
  }

  let kind: RoutineKind = "skincare";
  if (b.kind !== undefined && b.kind !== null) {
    if (!ROUTINE_KINDS.includes(b.kind as RoutineKind)) {
      return { ok: false, error: "kind must be skincare, haircare, supplements or other" };
    }
    kind = b.kind as RoutineKind;
  }

  if (!Array.isArray(b.productIds) || b.productIds.length === 0) {
    return { ok: false, error: "Add at least one product" };
  }
  if (!b.productIds.every((id) => typeof id === "string" && id.length > 0)) {
    return { ok: false, error: "productIds must be a list of product ids" };
  }
  // Keep the order the person chose, drop repeats.
  const productIds = [...new Set(b.productIds as string[])];
  if (productIds.length > MAX_ROUTINE_STEPS) {
    return { ok: false, error: `A routine can have at most ${MAX_ROUTINE_STEPS} steps` };
  }

  return { ok: true, data: { name, timeOfDay: b.timeOfDay, kind, productIds } };
}
