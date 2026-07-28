// lib/loadRazorpay.ts

declare global {
  interface Window {
    Razorpay?: any;
  }
}

export const loadRazorpay = (): Promise<boolean> => {
  return new Promise((resolve) => {
    // If already loaded
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const script: HTMLScriptElement = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";

    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);

    document.body.appendChild(script);
  });
};

/**
 * Resolve the Razorpay public key for checkout.
 *
 * Order of preference:
 *   1. the key the backend returned with the order/subscription - works in any
 *      environment and is the source of truth;
 *   2. NEXT_PUBLIC_RAZORPAY_KEY / _KEY_ID from the build env - a fallback for
 *      responses that predate the backend returning the key.
 *
 * Pass every object that might carry it (the response, its `.data`, a plan
 * object). Recurses to find a value starting with "rzp_" or a `key` field, so
 * it does not matter where in the payload the backend put it.
 *
 * Never falls back to a hardcoded test key: shipping one in the bundle risks a
 * production checkout silently using a test merchant.
 */
export function resolveRazorpayKey(...sources: unknown[]): string {
  const looksLikeKey = (v: unknown): v is string =>
    typeof v === "string" && v.startsWith("rzp_");

  const findKey = (obj: unknown, depth = 0): string | null => {
    if (!obj || typeof obj !== "object" || depth > 4) return null;
    for (const value of Object.values(obj as Record<string, unknown>)) {
      if (looksLikeKey(value)) return value;
      if (value && typeof value === "object") {
        const nested = findKey(value, depth + 1);
        if (nested) return nested;
      }
    }
    return null;
  };

  for (const source of sources) {
    // A bare string source is treated as a candidate key.
    if (looksLikeKey(source)) return source;
    const found = findKey(source);
    if (found) return found;
    // Common flat fields the recursion also covers, kept explicit for clarity.
    const s = source as Record<string, unknown> | null | undefined;
    for (const field of ["key", "razorpay_key", "razorpay_key_id", "key_id"]) {
      if (typeof s?.[field] === "string") return s[field] as string;
    }
  }

  return (
    process.env.NEXT_PUBLIC_RAZORPAY_KEY ||
    process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ||
    ""
  );
}
