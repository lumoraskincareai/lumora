// What a new routine can be: its type (skincare, haircare, ...), the "Use ours" starter routines and
// the quick-add slots shown when building from scratch. Fixed, rule-based content, no AI.
// No react-native imports, so it is unit-tested in test/.

export type RoutineKind = "skincare" | "haircare" | "supplements" | "other";
export type Period = "morning" | "evening";

export interface KindInfo {
  key: RoutineKind;
  label: string;
  blurb: string;
}

export const KINDS: KindInfo[] = [
  { key: "skincare", label: "Skincare", blurb: "Cleanser, serum, moisturiser, sunscreen" },
  { key: "haircare", label: "Haircare", blurb: "Shampoo, conditioner, oils and masks" },
  { key: "supplements", label: "Supplements", blurb: "Vitamins and daily supplements" },
  { key: "other", label: "Others", blurb: "Anything else you do every day" },
];

/** The display name for a routine's kind. Routines from older servers have none, which is skincare. */
export function kindLabel(kind?: string | null): string {
  return KINDS.find((k) => k.key === kind)?.label ?? "Skincare";
}

/** One kind of product a routine step can be, with a hint for when to use it. */
export interface Slot {
  key: string;
  label: string;
  tip: string;
  /** Matched against a product's name and category, to show likely products first. */
  match: RegExp;
}

const SLOTS: Record<Exclude<RoutineKind, "other">, Slot[]> = {
  skincare: [
    { key: "cleanser", label: "Cleanser", tip: "Start with a clean face", match: /cleans|face ?wash|micellar|foaming/ },
    { key: "toner", label: "Toner", tip: "Right after cleansing, on damp skin", match: /toner|mist|tonic/ },
    { key: "serum", label: "Serum", tip: "Goes on before moisturiser", match: /serum|ampoule|essence|booster/ },
    {
      key: "treatment",
      label: "Treatment",
      tip: "Retinol or acids: usually evening",
      match: /retinol|retinoid|adapalene|acid|peel|spot|treatment|exfoliat|acne|niacinamide/,
    },
    { key: "moisturiser", label: "Moisturiser", tip: "Locks everything in", match: /moistur|cream|lotion|gel|hydrat|balm/ },
    { key: "sunscreen", label: "Sunscreen", tip: "Last step, every morning", match: /sun|spf|uv/ },
  ],
  haircare: [
    { key: "shampoo", label: "Shampoo", tip: "On the scalp, rinse well", match: /shampoo/ },
    { key: "conditioner", label: "Conditioner", tip: "Mid-lengths to ends", match: /conditioner/ },
    { key: "hair-mask", label: "Hair mask", tip: "Once or twice a week", match: /mask/ },
    { key: "hair-oil", label: "Hair oil", tip: "A few drops on the ends", match: /oil/ },
    { key: "leave-in", label: "Leave-in or serum", tip: "On damp hair, no rinsing", match: /leave.?in|serum|cream/ },
  ],
  supplements: [
    { key: "multivitamin", label: "Multivitamin", tip: "With a meal", match: /multi/ },
    { key: "vitamin-d", label: "Vitamin D", tip: "With food that has some fat", match: /vitamin ?d|d3/ },
    { key: "vitamin-c", label: "Vitamin C", tip: "Any time of day", match: /vitamin ?c/ },
    { key: "omega-3", label: "Omega-3", tip: "With a meal", match: /omega|fish oil/ },
    { key: "biotin", label: "Biotin", tip: "Once a day", match: /biotin/ },
    { key: "collagen", label: "Collagen", tip: "Once a day", match: /collagen/ },
  ],
};

/** The quick-add slots for a kind. "Others" has none. */
export function slotsFor(kind: RoutineKind): Slot[] {
  return kind === "other" ? [] : SLOTS[kind];
}

export function slotByKey(kind: RoutineKind, key: string): Slot | null {
  return slotsFor(kind).find((s) => s.key === key) ?? null;
}

/** A ready-made routine ("Use ours"): its name, time of day and the kinds of product it asks for. */
export interface Template {
  id: string;
  kind: RoutineKind;
  name: string;
  timeOfDay: Period;
  blurb: string;
  slotKeys: string[];
}

export const TEMPLATES: Template[] = [
  {
    id: "skin-basic-morning",
    kind: "skincare",
    name: "Basic morning",
    timeOfDay: "morning",
    blurb: "The essentials: clean, moisturise, protect",
    slotKeys: ["cleanser", "moisturiser", "sunscreen"],
  },
  {
    id: "skin-basic-evening",
    kind: "skincare",
    name: "Basic evening",
    timeOfDay: "evening",
    blurb: "Wash off the day and keep skin hydrated",
    slotKeys: ["cleanser", "moisturiser"],
  },
  {
    id: "skin-glow-morning",
    kind: "skincare",
    name: "Glow morning",
    timeOfDay: "morning",
    blurb: "Adds a serum for brightness and hydration",
    slotKeys: ["cleanser", "serum", "moisturiser", "sunscreen"],
  },
  {
    id: "skin-treatment-evening",
    kind: "skincare",
    name: "Treatment evening",
    timeOfDay: "evening",
    blurb: "For retinol, acids or acne treatments",
    slotKeys: ["cleanser", "treatment", "moisturiser"],
  },
  {
    id: "hair-wash-day",
    kind: "haircare",
    name: "Wash day",
    timeOfDay: "evening",
    blurb: "Shampoo, condition, then seal the ends",
    slotKeys: ["shampoo", "conditioner", "hair-oil"],
  },
  {
    id: "hair-deep-care",
    kind: "haircare",
    name: "Deep care night",
    timeOfDay: "evening",
    blurb: "A weekly mask for dry or damaged hair",
    slotKeys: ["shampoo", "hair-mask", "leave-in"],
  },
  {
    id: "supp-daily-morning",
    kind: "supplements",
    name: "Daily vitamins",
    timeOfDay: "morning",
    blurb: "A simple morning stack, taken with breakfast",
    slotKeys: ["multivitamin", "vitamin-d", "omega-3"],
  },
];

export function templatesFor(kind: RoutineKind): Template[] {
  return TEMPLATES.filter((t) => t.kind === kind);
}

interface ProductText {
  name?: string | null;
  category?: string | null;
}

/** True when a product's name or category looks like this slot (e.g. "Gentle Face Wash" for Cleanser). */
export function matchesSlot(slot: Slot, product: ProductText): boolean {
  return slot.match.test(`${product.name ?? ""} ${product.category ?? ""}`.toLowerCase());
}

/** Puts the items that look like the slot first and keeps the original order within each group. */
export function rankForSlot<T>(items: T[], slot: Slot | null, text: (item: T) => ProductText): T[] {
  if (!slot) return items;
  const hits = items.filter((i) => matchesSlot(slot, text(i)));
  const rest = items.filter((i) => !matchesSlot(slot, text(i)));
  return [...hits, ...rest];
}

/** Puts slot keys in the order of the kind's slot list (cleanser before moisturiser before sunscreen), dropping unknown or repeated keys. */
export function sortSlotKeys(kind: RoutineKind, keys: string[]): string[] {
  return slotsFor(kind)
    .map((s) => s.key)
    .filter((key) => keys.includes(key));
}
