// Helpers for what a person records about a product on their shelf: price and currency, where and
// when they bought it, its size and how much is left. Pure functions (no react-native), unit-tested in test/.
// The API checks the same limits again: apps/api/src/lib/shelfInput.ts.

export interface Currency {
  code: string;
  symbol: string;
  label: string;
}

/** Keep in step with SHELF_CURRENCIES in the API. */
export const CURRENCIES: Currency[] = [
  { code: "INR", symbol: "₹", label: "Rupee" },
  { code: "USD", symbol: "$", label: "US dollar" },
  { code: "EUR", symbol: "€", label: "Euro" },
  { code: "GBP", symbol: "£", label: "Pound" },
  { code: "AED", symbol: "AED ", label: "Dirham" },
  { code: "SGD", symbol: "S$", label: "Singapore dollar" },
  { code: "AUD", symbol: "A$", label: "Australian dollar" },
  { code: "CAD", symbol: "C$", label: "Canadian dollar" },
];

export const DEFAULT_CURRENCY = "INR";

/** Keep in step with SHELF_UNITS in the API. */
export const UNITS = ["ml", "g", "oz", "uses"] as const;
export type Unit = (typeof UNITS)[number];

/** One-tap choices for "Where did you buy it?". The person can also type their own. */
export const PLACE_SUGGESTIONS = ["Nykaa", "Amazon", "Flipkart", "Pharmacy", "Local store", "Brand website", "Gift"];

export function currencySymbol(code?: string | null): string {
  return CURRENCIES.find((c) => c.code === code)?.symbol ?? (code ? `${code} ` : "₹");
}

/** "₹499", "₹499.50", "$12". No decimals when the amount is whole. */
export function formatMoney(amount: number, code?: string | null): string {
  const whole = Math.abs(amount - Math.round(amount)) < 0.005;
  const text = whole ? String(Math.round(amount)) : amount.toFixed(2);
  // Thousands separators, kept simple so it behaves the same on every device.
  const [intPart, decimals] = text.split(".");
  const grouped = (intPart ?? "").replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return `${currencySymbol(code)}${grouped}${decimals ? `.${decimals}` : ""}`;
}

/** "50 ml", "1.5 oz", "30 uses". */
export function formatSize(total?: number | null, unit?: string | null): string | null {
  if (total == null || total <= 0) return null;
  const n = Number.isInteger(total) ? String(total) : String(Math.round(total * 10) / 10);
  return unit ? `${n} ${unit}` : n;
}

/** What it cost per 100 ml or 100 g, per ounce, or per use. Null without a price or a size. */
export function costPerUnitText(price?: number | null, total?: number | null, unit?: string | null, code?: string | null): string | null {
  if (price == null || price <= 0 || total == null || total <= 0 || !unit) return null;
  if (unit === "ml" || unit === "g") return `${formatMoney((price / total) * 100, code)} per 100 ${unit}`;
  if (unit === "oz") return `${formatMoney(price / total, code)} per oz`;
  if (unit === "uses") return `${formatMoney(price / total, code)} per use`;
  return null;
}

/** The share left as a whole percent from 0 to 100, or null when the size or amount is unknown. */
export function percentLeft(total?: number | null, left?: number | null): number | null {
  if (total == null || total <= 0 || left == null) return null;
  return Math.max(0, Math.min(100, Math.round((left / total) * 100)));
}

/** The one-tap "how much is left" choices, as shares of the full size. */
export const LEFT_CHOICES: { label: string; percent: number }[] = [
  { label: "Full", percent: 100 },
  { label: "¾", percent: 75 },
  { label: "Half", percent: 50 },
  { label: "¼", percent: 25 },
  { label: "Almost empty", percent: 10 },
];

/** The amount left for a share of the size, to one decimal. */
export function amountForPercent(total: number, percent: number): number {
  return Math.round(((total * percent) / 100) * 10) / 10;
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "12 May 2026" in the device's time zone, or null for a missing or unreadable date. */
export function formatDate(iso?: string | null): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

/** Midday on the given local day, as ISO. Midday keeps the date the same in every time zone. */
export function localNoonIso(date: Date): string {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12, 0, 0).toISOString();
}

/** Reads a typed date (YYYY-MM-DD) as midday on that day, or null if it isn't a real date. */
export function parseTypedDate(text: string): string | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text.trim());
  if (!m) return null;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const date = new Date(y, mo - 1, d, 12, 0, 0);
  if (date.getFullYear() !== y || date.getMonth() !== mo - 1 || date.getDate() !== d) return null;
  return date.toISOString();
}

export interface DatePreset {
  label: string;
  iso: string;
}

/** Quick choices for a date in the past (bought on, opened on). */
export function pastDatePresets(now: Date = new Date()): DatePreset[] {
  const back = (days: number) => localNoonIso(new Date(now.getFullYear(), now.getMonth(), now.getDate() - days));
  return [
    { label: "Today", iso: back(0) },
    { label: "Yesterday", iso: back(1) },
    { label: "1 week ago", iso: back(7) },
    { label: "1 month ago", iso: back(30) },
    { label: "3 months ago", iso: back(90) },
  ];
}

/** Quick choices for a date in the future (expires on). */
export function futureDatePresets(now: Date = new Date()): DatePreset[] {
  const ahead = (months: number) => localNoonIso(new Date(now.getFullYear(), now.getMonth() + months, now.getDate()));
  return [
    { label: "In 3 months", iso: ahead(3) },
    { label: "In 6 months", iso: ahead(6) },
    { label: "In 1 year", iso: ahead(12) },
    { label: "In 2 years", iso: ahead(24) },
  ];
}

interface SpendItem {
  purchasePrice?: number | null;
  purchaseCurrency?: string | null;
}

/** Total spent per currency across shelf items that have a price, biggest first. */
export function spendSummary(items: SpendItem[]): { currency: string; total: number; count: number }[] {
  const byCurrency = new Map<string, { total: number; count: number }>();
  for (const it of items) {
    if (it.purchasePrice == null || it.purchasePrice <= 0) continue;
    const code = it.purchaseCurrency || DEFAULT_CURRENCY;
    const cur = byCurrency.get(code) ?? { total: 0, count: 0 };
    cur.total += it.purchasePrice;
    cur.count += 1;
    byCurrency.set(code, cur);
  }
  return [...byCurrency.entries()]
    .map(([currency, v]) => ({ currency, total: Math.round(v.total * 100) / 100, count: v.count }))
    .sort((a, b) => b.total - a.total);
}

/** One line for the shelf card: price, place, size, e.g. "₹499 · Nykaa · 50 ml". Empty when nothing is recorded. */
export function purchaseLine(item: {
  purchasePrice?: number | null;
  purchaseCurrency?: string | null;
  purchasedFrom?: string | null;
  quantityTotal?: number | null;
  quantityUnit?: string | null;
}): string {
  return [
    item.purchasePrice != null ? formatMoney(item.purchasePrice, item.purchaseCurrency || DEFAULT_CURRENCY) : null,
    item.purchasedFrom || null,
    formatSize(item.quantityTotal, item.quantityUnit),
  ]
    .filter(Boolean)
    .join(" · ");
}
