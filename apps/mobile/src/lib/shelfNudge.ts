// Shelf-linked nudges for routine steps: "expires soon", "nearly empty", and a prompt to add an
// expiry date. A nudge only appears when the shelf item has the data to back it up, so there are
// no guesses and no false alarms. Pure functions (no react-native), unit-tested in test/.

export interface ShelfItemLike {
  expiresAt: string | null;
  quantityTotal: number | null;
  quantityLeft: number | null;
  isFinished: boolean;
}

export type NudgeKind = "expired" | "finished" | "low" | "expiring";

export interface Nudge {
  kind: NudgeKind;
  text: string;
  /** "danger" for things that need action now, "warn" for a heads-up. */
  tone: "danger" | "warn";
}

/** Within this many days of the expiry date the step shows a heads-up. */
export const EXPIRY_SOON_DAYS = 14;
/** At or below this share of the original amount the step shows "Nearly empty". */
export const LOW_FRACTION = 0.2;

const DAY_MS = 24 * 60 * 60 * 1000;

export function shelfNudge(item: ShelfItemLike, now: Date = new Date()): Nudge | null {
  if (item.expiresAt) {
    const expires = new Date(item.expiresAt).getTime();
    if (!Number.isNaN(expires) && expires < now.getTime()) {
      return { kind: "expired", text: "Expired. Time for a new one", tone: "danger" };
    }
  }

  if (item.isFinished) {
    return { kind: "finished", text: "Marked as finished", tone: "danger" };
  }

  const { quantityTotal: total, quantityLeft: left } = item;
  if (total != null && total > 0 && left != null && left / total <= LOW_FRACTION) {
    return { kind: "low", text: "Nearly empty", tone: "warn" };
  }

  if (item.expiresAt) {
    const expires = new Date(item.expiresAt).getTime();
    if (!Number.isNaN(expires)) {
      const days = Math.ceil((expires - now.getTime()) / DAY_MS);
      if (days <= EXPIRY_SOON_DAYS) {
        const text = days <= 1 ? "Expires tomorrow" : `Expires in ${days} days`;
        return { kind: "expiring", text, tone: "warn" };
      }
    }
  }

  return null;
}

/** True when it makes sense to ask for an expiry date: one is missing and the product is in use. */
export function shouldPromptExpiry(item: ShelfItemLike): boolean {
  return !item.isFinished && !item.expiresAt;
}

/** The expiry date (ISO) for a product that expires `months` months from `now`. */
export function expiryAfterMonths(months: number, now: Date = new Date()): string {
  const d = new Date(now.getTime());
  d.setMonth(d.getMonth() + months);
  return d.toISOString();
}

/** The quick choices on the "Add expiry date" sheet. */
export const EXPIRY_PRESETS: { label: string; months: number }[] = [
  { label: "In 3 months", months: 3 },
  { label: "In 6 months", months: 6 },
  { label: "In 1 year", months: 12 },
  { label: "In 2 years", months: 24 },
];
