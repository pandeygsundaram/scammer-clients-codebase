import apiClient from "@/lib/api-client";

/**
 * Plan changes with pro-rata billing.
 *
 * An upgrade takes effect immediately: the unused value of the current plan is
 * credited, the difference is charged as a one-off payment, and the renewal
 * date does not move. A downgrade is scheduled for the end of the period the
 * user has already paid for.
 */

export type UpgradeQuote = {
  is_upgrade: boolean;
  /** Unused value of the current plan, applied against the new one. */
  credit: string;
  /** New plan price, GST inclusive. */
  new_amount: string;
  /** What is charged today - "0.00" for a downgrade. */
  amount_due_now: string;
  effective_at: "immediate" | "period_end";
  effective_date?: string | null;
  current_period_end?: string | null;
  current_plan?: { name: string | null; amount: string } | null;
};

export type UpgradeStart =
  | {
      status: true;
      payment_required: false;
      credit_applied: string;
      amount_due: string;
    }
  | {
      status: true;
      payment_required: true;
      order_id: string;
      amount: number;
      currency: string;
      key: string;
      credit_applied: string;
      new_plan_amount: string;
      amount_due: string;
      effective: "immediate";
    };

function errorFrom(error: unknown, fallback: string): Error {
  const e = error as { response?: { data?: Record<string, unknown>; status?: number }; message?: string };
  const data = e?.response?.data ?? {};
  const message =
    (data.error as string) ||
    (data.message as string) ||
    (data.detail as string) ||
    e?.message ||
    `${fallback}: HTTP ${e?.response?.status ?? "unknown"}`;
  return new Error(message);
}

export const subscriptionUpgradeAPI = {
  /** What changing to `priceId` would cost, before committing to it. */
  async quote(priceId: string): Promise<UpgradeQuote> {
    try {
      return (await apiClient.get(
        `/api/subscriptions/change-subscriptions/?price=${encodeURIComponent(priceId)}`,
      )) as UpgradeQuote;
    } catch (error) {
      throw errorFrom(error, "Failed to price this change");
    }
  },

  /**
   * Begin the change. For an upgrade this returns a Razorpay order to pay,
   * unless the credit already covers it, in which case the plan has switched
   * and `payment_required` is false.
   */
  async start(priceId: string): Promise<UpgradeStart> {
    try {
      return (await apiClient.post("/api/subscriptions/change-subscriptions/", {
        bill_cycle_id: priceId,
      })) as UpgradeStart;
    } catch (error) {
      throw errorFrom(error, "Failed to change plan");
    }
  },

  /** Confirm the prorated payment; the new plan is live once this returns. */
  async verify(payload: {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
  }) {
    try {
      return (await apiClient.post("/api/subscriptions/verify-upgrade/", payload)) as {
        status: boolean;
        message: string;
        plan?: string;
        current_period_end?: string;
      };
    } catch (error) {
      throw errorFrom(error, "Could not confirm the upgrade");
    }
  },
};
