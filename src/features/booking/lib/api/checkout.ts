/**
 * Booking checkout flow (confirmed with BE).
 *
 *   1. create-payment   POST /api/ad-order/create-payment/  { purpose, booking_data }  -> transaction (+ razorpay order)
 *   2. verify-payment   POST /api/ad-order/verify-payment/  { razorpay_* }             -> verified
 *   3. complete booking POST /api/ad-order/booking/         { transaction }            -> order
 *   4. verify OTP       POST /api/ad-order/booking/verify-otp/ { order, otp }          -> closed   (offline only)
 *
 * `purpose` = "order_payment" (online, full amount) or "platform_fee" (offline;
 * only the platform fee is paid online, the balance is settled with the provider
 * and the booking is closed via OTP).
 *
 * Online:  1 -> 2 -> 3.
 * Offline: 1 -> 2 -> 3 -> 4.
 *
 * While USE_MOCK is true the network calls are simulated so the dialog is fully
 * clickable without Razorpay/BE.
 */

import { apiClient } from "@/lib/api/client";
import { USE_MOCK } from "./booking";

export type CheckoutPurpose = "order_payment" | "platform_fee";

export interface CreatePaymentPayload {
  purpose: CheckoutPurpose;
  booking_data: unknown; // resource-specific; caller builds this
}

export interface CreatePaymentResult {
  transaction: string;
  razorpay_order_id?: string;
  amount?: number;
  currency?: string;
  key?: string;
}

export interface VerifyPaymentPayload {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

function unwrap<T = unknown>(res: unknown): T {
  const r = res as { data?: T };
  return (r?.data ?? (res as T)) as T;
}

// Deterministic mock ids (no Date.now()/Math.random()).
let mockSeq = 7000;
function mockId(prefix: string): string {
  mockSeq += 1;
  return `${prefix}-${mockSeq}`;
}

/** Load the Razorpay checkout SDK once. */
export function loadRazorpay(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window === "undefined") return resolve(false);
    if ((window as unknown as { Razorpay?: unknown }).Razorpay) return resolve(true);
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export const checkoutService = {
  // Step 1
  createPayment: async (payload: CreatePaymentPayload): Promise<CreatePaymentResult> => {
    if (USE_MOCK) return { transaction: mockId("txn"), amount: 0, currency: "INR" };
    const d = unwrap<Record<string, unknown>>(await apiClient.post("/api/ad-order/create-payment/", payload));
    return {
      transaction: String(d.transaction_id ?? d.transaction ?? d.id ?? ""),
      razorpay_order_id: (d.razorpay_order_id ?? d.order_id) as string | undefined,
      amount: d.amount as number | undefined,
      currency: (d.currency as string) ?? "INR",
      key: d.key as string | undefined,
    };
  },

  // Step 2
  verifyPayment: async (payload: VerifyPaymentPayload): Promise<void> => {
    if (USE_MOCK) return;
    await apiClient.post("/api/ad-order/verify-payment/", payload);
  },

  // Step 3
  completeBooking: async (transaction: string): Promise<{ order: string }> => {
    if (USE_MOCK) return { order: mockId("order") };
    const d = unwrap<Record<string, unknown>>(await apiClient.post("/api/ad-order/booking/", { transaction }));
    return { order: String(d.order ?? d.id ?? d.order_id ?? "") };
  },

  // Step 4 (offline only)
  verifyOtp: async (order: string, otp: string): Promise<void> => {
    if (USE_MOCK) return;
    await apiClient.post("/api/ad-order/booking/verify-otp/", { order, otp });
  },
};
