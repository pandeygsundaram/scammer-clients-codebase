import apiClient from "@/lib/api-client";

export interface CartPaymentPayload {
  purpose: "order_payment" | "platform_fee";
  cart_item_ids: string[];
}

export interface VerifyPaymentPayload {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

export interface CreateOrderPayload {
  transaction_id: string;
  movie?: string;
}

export const adOrderAPI = {
  /**
   * Initiate payment for cart items
   */
  async initiateCartPayment(payload: CartPaymentPayload) {
    return apiClient.post("/api/ad-order/cart-payment/", payload);
  },

  /**
   * Verify Razorpay payment
   */
  async verifyPayment(payload: VerifyPaymentPayload) {
    return apiClient.post("/api/ad-order/verify-payment/", payload);
  },

  /**
   * Finalize order/booking
   */
  async createOrder(payload: CreateOrderPayload) {
    return apiClient.post("/api/ad-order/order/", payload);
  },
};
