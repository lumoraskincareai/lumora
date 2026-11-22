// Maps a free-text product category ("Vitamin C serum", "SPF 50 sunscreen") to one of a few kinds,
// so the app can give each product an icon and colour. No react-native imports (unit-tested).

export type CategoryKind =
  | "cleanser"
  | "serum"
  | "moisturiser"
  | "sunscreen"
  | "treatment"
  | "mask"
  | "toner"
  | "haircare"
  | "supplement"
  | "other";

const RULES: [CategoryKind, RegExp][] = [
  ["sunscreen", /sun|spf|uv/],
  ["haircare", /shampoo|conditioner|hair/],
  ["supplement", /supplement|capsule|tablet|gumm|omega|fish oil|biotin|collagen|multivitamin|vitamin d/],
  ["cleanser", /cleans|wash|micellar|face wash/],
  ["serum", /serum|essence|ampoule|booster/],
  ["treatment", /retinol|retinoid|acid|peel|spot|treatment|exfoliat|acne/],
  ["mask", /mask/],
  ["toner", /toner|mist|astringent/],
  ["moisturiser", /moistur|cream|lotion|gel|hydrat|balm/],
];

export function categoryKind(category?: string | null): CategoryKind {
  const text = (category ?? "").toLowerCase();
  if (!text) return "other";
  for (const [kind, re] of RULES) if (re.test(text)) return kind;
  return "other";
}

/** The kind from the category, or from the product name when the category says nothing useful. */
export function productKind(category?: string | null, name?: string | null): CategoryKind {
  const fromCategory = categoryKind(category);
  return fromCategory !== "other" ? fromCategory : categoryKind(name);
}
