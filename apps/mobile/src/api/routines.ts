import { apiFetch, ApiError } from "./client";
import type { RoutineKind } from "../lib/routineTemplates";

export interface RoutineStep {
  id: string;
  productId: string;
  productName: string;
  /** Added later: missing on older servers. */
  productCategory?: string;
  stepOrder: number;
  completed: boolean;
}

export interface Routine {
  id: string;
  name: string;
  timeOfDay: "morning" | "evening";
  /** Added later: missing on older servers, which means skincare. */
  kind?: RoutineKind;
  steps: RoutineStep[];
}

export function getMyRoutines() {
  return apiFetch<Routine[]>("/routines/me");
}

export function logRoutineStep(stepId: string, completed: boolean) {
  return apiFetch(`/routine-steps/${stepId}/log`, {
    method: "POST",
    body: JSON.stringify({ completed }),
  });
}

export interface CreateRoutineInput {
  name: string;
  timeOfDay: "morning" | "evening";
  /** Older servers ignore this. */
  kind?: RoutineKind;
  productIds: string[];
}

export function createRoutine(data: CreateRoutineInput) {
  return apiFetch<Routine>("/routines", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

/** Adds one product to the end of an existing routine. Rejects if it's already there or the routine is full. */
export function addRoutineStep(routineId: string, productId: string) {
  return apiFetch<{ id: string; routineId: string; productId: string; stepOrder: number }>(
    `/routines/${routineId}/steps`,
    { method: "POST", body: JSON.stringify({ productId }) },
  );
}

export function deleteRoutine(id: string) {
  return apiFetch(`/routines/${id}`, { method: "DELETE" });
}

/** How many routines this account has and may have. `limit` is null for Premium (no limit). */
export interface RoutineLimits {
  isPremium: boolean;
  limit: number | null;
  count: number;
}

export function getRoutineLimits() {
  return apiFetch<RoutineLimits>("/routines/limits");
}

/** True when the API refused a new routine because a free account is at its limit. */
export function isRoutineLimitError(err: unknown): boolean {
  return err instanceof ApiError && err.status === 403 && err.data?.code === "ROUTINE_LIMIT";
}
