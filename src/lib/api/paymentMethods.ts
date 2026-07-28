import apiClient from "@/lib/api-client";

/**
 * Saved payment methods (Razorpay tokens). Cards are tokenized during a real
 * payment; this client only lists, sets the default, and removes (soft delete)
 * them.
 */

export interface PaymentMethod {
  id: string;
  method_type: "card" | "upi" | "wallet" | "netbanking";
  network: string | null;
  last4: string | null;
  issuer: string | null;
  name_on_card: string | null;
  expiry_month: string | null;
  expiry_year: string | null;
  upi_vpa: string | null;
  is_default: boolean;
  label: string;
  created_at: string;
}

/** Nominal validation order returned when starting an "add a card" flow. */
export interface SetupOrder {
  order_id: string;
  amount: number;
  currency: string;
  customer_id: string;
  key: string;
  save_card: boolean;
}

export interface SetupVerifyPayload {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

/** One event in a setup charge's lifecycle timeline. */
export interface SetupLifecycleEvent {
  key: string;
  label: string;
  at: string | null;
  state: "done" | "pending";
  detail: string;
}

/** Live status of a card-setup (Rs 2) validation charge, from Razorpay. */
export interface SetupChargeStatus {
  id: string;
  status: string;
  amount: number;
  amount_refunded: number;
  currency: string;
  can_refund: boolean;
  note: string | null;
  lifecycle: SetupLifecycleEvent[];
}

function messageFrom(error: unknown, fallback: string): string {
  const e = error as { response?: { data?: { message?: string; error?: string } } };
  return e?.response?.data?.message || e?.response?.data?.error || fallback;
}

export const paymentMethodsAPI = {
  async list(): Promise<PaymentMethod[]> {
    try {
      const res = (await apiClient.get("/api/payment-methods/")) as {
        data?: PaymentMethod[];
      };
      return Array.isArray(res?.data) ? res.data : [];
    } catch (error) {
      console.error("Failed to load payment methods:", error);
      return [];
    }
  },

  async setDefault(id: string): Promise<void> {
    try {
      await apiClient.patch(`/api/payment-methods/${id}/`, {});
    } catch (error) {
      throw new Error(messageFrom(error, "Could not set this card as default."));
    }
  },

  /** Soft delete. Rejected by the backend for the default while others exist. */
  async remove(id: string): Promise<void> {
    try {
      await apiClient.delete(`/api/payment-methods/${id}/`);
    } catch (error) {
      throw new Error(messageFrom(error, "Could not remove this payment method."));
    }
  },

  /** Start "add a card": returns a nominal validation order for checkout. */
  async startSetup(): Promise<SetupOrder> {
    try {
      const res = (await apiClient.post("/api/payment-methods/setup/", {})) as {
        data?: SetupOrder;
      };
      if (!res?.data?.order_id) throw new Error("Could not start card setup.");
      return res.data;
    } catch (error) {
      throw new Error(messageFrom(error, "Could not start adding a card."));
    }
  },

  /** Verify the validation charge; the backend saves the card and refunds it. */
  async verifySetup(payload: SetupVerifyPayload): Promise<PaymentMethod> {
    try {
      const res = (await apiClient.post(
        "/api/payment-methods/setup/verify/",
        payload
      )) as { data?: PaymentMethod };
      return res?.data as PaymentMethod;
    } catch (error) {
      throw new Error(messageFrom(error, "Could not save the card."));
    }
  },

  /** Refresh a setup charge's status + lifecycle against Razorpay. */
  async setupChargeStatus(transactionId: string): Promise<SetupChargeStatus> {
    try {
      const res = (await apiClient.get(
        `/api/setup-charge/${transactionId}/status/`
      )) as { data?: SetupChargeStatus };
      return res?.data as SetupChargeStatus;
    } catch (error) {
      throw new Error(messageFrom(error, "Could not refresh the status."));
    }
  },

  /** Manually refund a setup charge that is charged but not yet refunded. */
  async refundSetupCharge(transactionId: string): Promise<SetupChargeStatus> {
    try {
      const res = (await apiClient.post(
        `/api/setup-charge/${transactionId}/status/`,
        {}
      )) as { data?: SetupChargeStatus };
      return res?.data as SetupChargeStatus;
    } catch (error) {
      throw new Error(messageFrom(error, "Could not process the refund."));
    }
  },
};
