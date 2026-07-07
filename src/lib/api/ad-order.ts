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

  /**
   * List the producer's orders + booking info, scoped to a project (movie).
   * Backend honors `?movie=<movieId>` on /api/ad-order/order/.
   */
  async getOrders(movieId?: string, params?: Record<string, string>) {
    const query = new URLSearchParams({ ...(params || {}) });
    if (movieId) query.set("movie", movieId);
    const qs = query.toString();
    return apiClient.get(`/api/ad-order/order/${qs ? `?${qs}` : ""}`);
  },

  /** Full order detail (View Details). */
  async getOrderDetail(orderId: string) {
    return apiClient.get(`/api/ad-order/order/${orderId}/`);
  },

  /** Cancel a single order line item. Cancels the whole order once all its
   *  items are cancelled. */
  async cancelOrderItem(orderItemId: string, reason?: string) {
    return apiClient.post("/api/ad-order/order-item/cancel/", {
      order_item: orderItemId,
      ...(reason ? { reason } : {}),
    });
  },

  /** Reschedule a line item's dates/times (resets it to pending). */
  async rescheduleOrderItem(
    orderItemId: string,
    dates: { from_date?: string; to_date?: string; start_time?: string; end_time?: string }
  ) {
    return apiClient.post("/api/ad-order/order-item/reschedule/", {
      order_item: orderItemId,
      ...dates,
    });
  },

  /** Close a booking by verifying the completion OTP (marks item completed). */
  async verifyCompletionOtp(orderItemId: string, otp: string) {
    return apiClient.post("/api/ad-order/order-item/verify-completion-otp/", {
      order_item: orderItemId,
      otp,
    });
  },

  /** Send a reminder / message to the talent/vendor for a line item. */
  async sendBookingDetails(
    orderItemId: string,
    payload: { subject?: string; message?: string }
  ) {
    return apiClient.post("/api/ad-order/send-booking-details/", {
      order_item: orderItemId,
      ...payload,
    });
  },

  /** Verify the booking (confirmation) OTP for an offline order. */
  async verifyBookingOtp(orderId: string, otp: string) {
    return apiClient.post("/api/ad-order/booking/verify-otp/", {
      order: orderId,
      otp,
    });
  },

  /** Non-producer (agency/talent/vendor) accept/reject of a line item they're
   *  fulfilling. PATCH /api/ad-order/agency-order-items/{id}/status-update/. */
  async updateAgencyItemStatus(orderItemId: string, orderStatus: string, reason?: string) {
    return apiClient.patch(`/api/ad-order/agency-order-items/${orderItemId}/status-update/`, {
      order_status: orderStatus,
      ...(reason ? { reject_reason: reason, reject_note: reason } : {}),
    });
  },
};
