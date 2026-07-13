import apiClient from "@/lib/api-client";

/** Payment-settlement details recorded when closing a booking (ProducerOrderItemOtp). */
export interface CompleteOrderPayload {
  payment_method?: "online" | "offline";
  receive_method?: "upi" | "bank_transfer" | "cash";
  transaction_proof?: string;
  note?: string;
  date_received?: string; // yyyy-mm-dd
}

/**
 * Build the completion request body. With a proof screenshot it must be
 * multipart/form-data (backend `payment_proof` is a FileField); otherwise a
 * plain JSON object. `order_item` is a single id (producer) or an array
 * (non-producer) - the array is appended as repeated form/JSON fields.
 */
function buildCompletionBody(
  fields: Record<string, unknown>,
  proofFile?: File | null,
  orderItemArray?: string[]
): FormData | Record<string, unknown> {
  const clean = Object.fromEntries(
    Object.entries(fields).filter(([, v]) => v != null && v !== "")
  );

  if (proofFile) {
    const fd = new FormData();
    Object.entries(clean).forEach(([k, v]) => fd.append(k, String(v)));
    (orderItemArray ?? []).forEach((id) => fd.append("order_item", id));
    fd.append("payment_proof", proofFile);
    return fd;
  }

  return orderItemArray ? { ...clean, order_item: orderItemArray } : clean;
}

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

  /** Producer side of the two-way completion. Records how the payment was
   *  settled (payment_method / receive_method / transaction_proof / note /
   *  date_received) and, when both parties have verified, closes the item.
   *  When a proof screenshot is attached the request is sent as multipart. */
  async verifyCompletionOtp(
    orderItemId: string,
    otp: string,
    extra?: CompleteOrderPayload,
    proofFile?: File | null
  ) {
    const body = buildCompletionBody({ order_item: orderItemId, otp, ...extra }, proofFile);
    return apiClient.post("/api/ad-order/order-item/verify-completion-otp/", body);
  },

  /** Non-producer side of the two-way completion - the fulfiller, which may be
   *  an agency, a vendor, OR a cast/crew member (the endpoint's queryset serves
   *  all of them). `order_item` is an array. Same settlement fields + proof. */
  async verifyNonProducerCompletionOtp(
    orderItemIds: string[],
    otp: string,
    extra?: CompleteOrderPayload,
    proofFile?: File | null
  ) {
    const body = buildCompletionBody({ otp, ...extra }, proofFile, orderItemIds);
    return apiClient.post("/api/ad-order/agency-order-items/verify-otp/", body);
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
