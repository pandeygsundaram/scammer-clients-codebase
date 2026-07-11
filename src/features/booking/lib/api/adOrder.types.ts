/**
 * Backend DTOs for the Orders & Bookings API (Producer prefix
 * `/api/ad-order/order/*`, "all others" prefix `/api/ad-order/agency-order/*`).
 *
 * These mirror the swagger schemas 1:1 (ProducerOrderListResponseSchema,
 * ProducerOrderSchema, RequestCustomQuoteSchema, …). The adapter in
 * `adOrderAdapter.ts` flattens them into the flat `Booking` model the UI uses.
 *
 * Amounts are decimal strings on the wire. The polymorphic per-item `detail`
 * (`DummyOrderDetailsSchema`) is a media-type-dependent snapshot bag - typed
 * loosely here and parsed defensively, since its exact shape can only be
 * confirmed against a live response.
 */

/** Order-level lifecycle (no `in_progress` at order level - that's item-level). */
export type BeOrderStatus =
  | "pending" | "confirmed" | "published" | "cancelled" | "refunded" | "completed" | "accepted" | "rejected";

/** Item-level lifecycle (adds `in_progress`). */
export type BeItemStatus =
  | "pending" | "confirmed" | "in_progress" | "completed" | "cancelled" | "accepted" | "rejected";

export type BeMediaType =
  | "newsagency" | "magazine" | "radio" | "tv" | "billboard" | "web_portal" | "socialmedia"
  | "printmaster" | "transitmedia" | "rental" | "seo" | "paidads" | "cast" | "crew" | "cast_crew";

export interface OrderStatusCounts {
  pending: number; confirmed: number; published: number; cancelled: number;
  refunded: number; completed: number; accepted: number; rejected: number;
}

export interface AgencyDetails {
  agency_id: string;
  agency_name: string;
  city?: string;
  state?: string;
  pincode?: string;
  email?: string;
  mobile?: string;
  media_type?: string;
}

/** Polymorphic per-item snapshot. Only the fields we read are typed; the rest
 *  (media-specific snapshots) are left open. Shapes marked TODO need a live
 *  sample to map precisely. */
export interface OrderItemDetailBag {
  from_date?: string;
  to_date?: string;
  start_time?: string;
  end_time?: string;
  campaign_from?: string;
  campaign_to?: string;
  duration?: number;
  quantity?: number;
  city?: string;
  state?: string;
  // cast/crew snapshot (confirmed from live /api/ad-order/order/ sample)
  user_details?: {
    user_type?: string;         // "cast" | "crew"
    screen_name?: string;
    brand_name?: string | null;
    registered_name?: string | null;
    department?: string;
    subdepartment?: string;
  };
  billing_rate?: {
    billing_type_display?: string; // "Per Day" | "Per Month" | "Per Project"
    amount?: number;
    daily_rate?: number;
    daily_allowance?: number;
    monthly_retainer?: number;
    monthly_daily_allowance?: number;
    duration_days?: number;
  };
  contact_person?: {
    contact_person?: string;
    contact_person_designation?: string;
    contact_person_email?: string;
    contact_person_phone?: string;
  };
  call_sheet_snapshot?: Array<{
    id?: string | null;
    name?: string;
    from_time?: string;
    to_time?: string;
    is_custom?: boolean;
  }> | null;
  location_snapshot?: {
    id?: string;
    name?: string;
    city?: string | null;
    state?: string | null;
    address?: string | null;
    pincode?: string | null;
    set_name?: string | null;
    google_map_url?: string;
  } | null;
  [key: string]: unknown;
}

export interface CommonOrderItemDetail {
  type?: string;
  details?: OrderItemDetailBag;
}

/** A single order line item (leaf of the agency grouping). */
export interface OrderItem {
  id: string;
  order_item_number: string;
  order_number?: string;
  notes?: string;
  project?: string;
  media_type: BeMediaType;
  media_name?: string;
  item_subtotal: string;
  tax_rate?: string;
  tax_amount: string;
  item_total: string;
  detail?: CommonOrderItemDetail;
  payment_details?: unknown;
  order_status?: BeItemStatus;
}

/** Items grouped under one agency within an order. */
export interface OrderAgencyGroup {
  agency_id: string;
  agency_name: string;
  agency_details: AgencyDetails;
  items: OrderItem[];
}

/** A producer order row (list). */
export interface ProducerOrder {
  id: string;
  order_number: string;
  subtotal: string;
  gst_amount: string;
  total_amount: string;
  order_status?: BeOrderStatus;
  payment_status?: string;
  payment_method?: string; // "online" | "offline"
  order_date?: string;
  items: OrderAgencyGroup[];
}

/** GET /api/ad-order/order/ */
export interface ProducerOrderListResponse {
  links?: { next?: string | null; previous?: string | null };
  page?: { previous?: number | null; next?: number | null };
  count: number;
  total_count: number;
  results: ProducerOrder[];
  total_spend: string;
  total_booking: number;
  total_cast_crew: string;
  total_marketing: string;
  order_status_counts: OrderStatusCounts;
}

/** GET /api/ad-order/order/{id}/ → wrapper */
export interface ProducerOrderRetrieveResponse {
  status_code?: number;
  status?: boolean;
  message?: string;
  data: RequestCustomQuote;
}

/** Detail order (data of the retrieve wrapper). */
export interface RequestCustomQuote {
  id: string;
  order_number: string;
  project?: string;
  subtotal: string;
  gst_amount: string;
  total_amount: string;
  order_status?: BeOrderStatus;
  payment_status?: string;
  payment_method?: string;
  order_date?: string;
  items: RequestCustomQuoteItem[];
  invoice?: InvoicePdf;
}

export interface RequestCustomQuoteItem {
  id: string;
  order_item_number: string;
  notes?: string;
  project?: string;
  client?: string;
  media_type: BeMediaType;
  media_name?: string;
  item_subtotal: string;
  tax_amount: string;
  item_total: string;
  detail?: CommonOrderItemDetail;
  order_status?: BeItemStatus;
  completed?: boolean;
}

export interface InvoicePdf {
  id: string;
  invoice_number: string;
  invoice_pdf: string;
}

/** PATCH /api/ad-order/agency-order/{id}/status-update/ */
export interface OrderStatusUpdatePayload {
  order_status: BeOrderStatus | BeItemStatus;
  reject_reason?: string;
  reject_note?: string;
}
