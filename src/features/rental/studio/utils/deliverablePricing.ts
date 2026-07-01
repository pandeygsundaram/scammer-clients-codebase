/** Parse currency-ish form/API values (₹, commas, spaces) into a finite number. */
export function parseMoneyAmount(value: unknown): number {
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : 0;
  }

  const cleaned = String(value ?? "")
    .replace(/[₹,\s]/g, "")
    .trim();

  if (!cleaned) return 0;

  const parsed = parseFloat(cleaned);
  return Number.isFinite(parsed) ? parsed : 0;
}

/** Parse a discount percent from form/API values (strips trailing `%`, etc.). */
export function parseDiscountPercent(value: unknown): number {
  if (typeof value === "number") {
    return Number.isFinite(value) ? Math.min(100, Math.max(0, value)) : 0;
  }

  const cleaned = String(value ?? "")
    .replace(/[^\d.-]/g, "")
    .trim();

  if (!cleaned) return 0;

  const parsed = parseFloat(cleaned);
  return Number.isFinite(parsed) ? Math.min(100, Math.max(0, parsed)) : 0;
}

export function getDeliverableBundlePricing(
  price: unknown,
  discountPercent: unknown,
): { original: number; discounted: number; savings: number } {
  const original = parseMoneyAmount(price);
  const discount = parseDiscountPercent(discountPercent);
  const discounted = Math.round(original * (1 - discount / 100));
  const savings = Math.round(original * (discount / 100));

  return { original, discounted, savings };
}

export function resolveBundleDiscountPercent(
  value: unknown,
  fallback = 0,
): number {
  if (value === null || value === undefined || String(value).trim() === "") {
    return fallback;
  }
  return parseDiscountPercent(value);
}

export function formatMoneyAmount(value: unknown): string {
  const amount = parseMoneyAmount(value);
  return amount.toLocaleString("en-IN");
}
