// Validation for the details a person records about a product on their shelf: when and where they
// bought it, what they paid, how big it is, and when it was opened or expires. Pure functions, so
// they are unit-tested without a database. The app sends these as JSON, so treat every field as untrusted.

export const SHELF_UNITS = ["ml", "g", "oz", "uses"] as const;
export const SHELF_CURRENCIES = ["INR", "USD", "EUR", "GBP", "AED", "SGD", "AUD", "CAD"] as const;

export const MAX_SHELF_PRICE = 10_000_000;
export const MAX_SHELF_QUANTITY = 100_000;
export const MAX_PLACE_LENGTH = 80;

export interface ShelfDetails {
  openedAt?: Date | null;
  expiresAt?: Date | null;
  quantityTotal?: number | null;
  quantityUnit?: string | null;
  quantityLeft?: number | null;
  purchasePrice?: number | null;
  purchaseCurrency?: string | null;
  purchasedAt?: Date | null;
  purchasedFrom?: string | null;
  isFinished?: boolean;
}

type Result = { ok: true; data: ShelfDetails } | { ok: false; error: string };

const DAY_MS = 24 * 60 * 60 * 1000;
const MIN_YEAR = 2000;
const MAX_YEAR = 2100;

function isBlank(v: unknown) {
  return v === null || v === "";
}

function parseDate(v: unknown): Date | null {
  if (typeof v !== "string") return null;
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return null;
  const year = d.getUTCFullYear();
  return year >= MIN_YEAR && year <= MAX_YEAR ? d : null;
}

function parseNumber(v: unknown): number | null {
  const n = typeof v === "string" && v.trim() !== "" ? Number(v) : v;
  return typeof n === "number" && Number.isFinite(n) ? n : null;
}

/**
 * Reads the shelf fields present in `body`. A field that is missing is left out of the result (so an
 * update only touches what was sent); `null` or an empty string clears it.
 */
export function parseShelfDetails(body: unknown, now: Date = new Date()): Result {
  const b = (body ?? {}) as Record<string, unknown>;
  const data: ShelfDetails = {};

  for (const key of ["openedAt", "expiresAt", "purchasedAt"] as const) {
    const v = b[key];
    if (v === undefined) continue;
    if (isBlank(v)) {
      data[key] = null;
      continue;
    }
    const d = parseDate(v);
    if (!d) return { ok: false, error: "That date doesn't look right" };
    // You can't have bought or opened something in the future (a day of slack for time zones).
    if (key !== "expiresAt" && d.getTime() > now.getTime() + DAY_MS) {
      return { ok: false, error: key === "purchasedAt" ? "The purchase date can't be in the future" : "The opened date can't be in the future" };
    }
    data[key] = d;
  }

  if (b.quantityTotal !== undefined) {
    if (isBlank(b.quantityTotal)) data.quantityTotal = null;
    else {
      const n = parseNumber(b.quantityTotal);
      if (n === null || n <= 0 || n > MAX_SHELF_QUANTITY) return { ok: false, error: "The size should be a number above 0" };
      data.quantityTotal = n;
    }
  }

  if (b.quantityLeft !== undefined) {
    if (isBlank(b.quantityLeft)) data.quantityLeft = null;
    else {
      const n = parseNumber(b.quantityLeft);
      if (n === null || n < 0 || n > MAX_SHELF_QUANTITY) return { ok: false, error: "The amount left should be 0 or more" };
      data.quantityLeft = n;
    }
  }

  if (b.quantityUnit !== undefined) {
    if (isBlank(b.quantityUnit)) data.quantityUnit = null;
    else if (!SHELF_UNITS.includes(b.quantityUnit as (typeof SHELF_UNITS)[number])) {
      return { ok: false, error: "The unit must be ml, g, oz or uses" };
    } else data.quantityUnit = b.quantityUnit as string;
  }

  if (b.purchasePrice !== undefined) {
    if (isBlank(b.purchasePrice)) data.purchasePrice = null;
    else {
      const n = parseNumber(b.purchasePrice);
      if (n === null || n < 0 || n > MAX_SHELF_PRICE) return { ok: false, error: "The price should be 0 or more" };
      data.purchasePrice = Math.round(n * 100) / 100;
    }
  }

  if (b.purchaseCurrency !== undefined) {
    if (isBlank(b.purchaseCurrency)) data.purchaseCurrency = null;
    else {
      const c = typeof b.purchaseCurrency === "string" ? b.purchaseCurrency.trim().toUpperCase() : "";
      if (!SHELF_CURRENCIES.includes(c as (typeof SHELF_CURRENCIES)[number])) return { ok: false, error: "That currency isn't supported yet" };
      data.purchaseCurrency = c;
    }
  }

  if (b.purchasedFrom !== undefined) {
    if (isBlank(b.purchasedFrom)) data.purchasedFrom = null;
    else if (typeof b.purchasedFrom !== "string") return { ok: false, error: "Where you bought it should be text" };
    else {
      const place = b.purchasedFrom.trim().replace(/\s+/g, " ");
      if (place.length > MAX_PLACE_LENGTH) return { ok: false, error: `Where you bought it can be at most ${MAX_PLACE_LENGTH} characters` };
      data.purchasedFrom = place || null;
    }
  }

  if (b.isFinished !== undefined) {
    if (typeof b.isFinished !== "boolean") return { ok: false, error: "isFinished should be true or false" };
    data.isFinished = b.isFinished;
  }

  return { ok: true, data };
}

/** A price needs a currency; when none was sent, assume rupees (the app's default). */
export function withDefaultCurrency(data: ShelfDetails): ShelfDetails {
  if (data.purchasePrice != null && data.purchaseCurrency === undefined) return { ...data, purchaseCurrency: "INR" };
  return data;
}

/** The amount left can't be more than the size. */
export function clampLeft(total: number | null | undefined, left: number | null | undefined): number | null {
  if (left == null) return null;
  return total != null ? Math.min(left, total) : left;
}
