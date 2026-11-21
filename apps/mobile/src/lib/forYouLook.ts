// How the "Suggested for you" card styles each area. No react-native imports (unit-tested in test/).
// Area keys from the API look like "concern:acne", "skin:oily" or "goal:hydration".

export type AreaKind = "concern" | "skin" | "goal" | "other";

export function areaKind(key: string): AreaKind {
  const prefix = key.split(":")[0];
  if (prefix === "concern" || prefix === "skin" || prefix === "goal") return prefix;
  return "other";
}

/** Colours for the little tags in the "based on" row, cycled so neighbours differ. */
export const CHIP_TINTS = ["#EC4899", "#14B8A6", "#8B5CF6", "#F59E0B", "#3B82F6"] as const;

export function chipTint(index: number): string {
  return CHIP_TINTS[index % CHIP_TINTS.length] as string;
}

/** The text shown for an item's price and brand, e.g. "Cetaphil · ₹399". Empty parts are dropped. */
export function itemMeta(item: { brand?: string | null; price?: number | null }): string {
  return [item.brand || null, item.price != null ? `₹${item.price}` : null].filter(Boolean).join(" · ");
}
