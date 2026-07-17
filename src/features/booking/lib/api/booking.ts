/**
 * Service layer for the producer Booking & Call Sheets feature.
 *
 * Mirrors the `auditionService` pattern: a plain object of async methods that
 * return the unwrapped response body (the axios instance unwraps `.data`).
 *
 * Backend status (hybrid): project/talent endpoints already exist, but the
 * call-sheet and booking endpoints below do NOT yet. While `USE_MOCK` is true
 * the methods resolve against the in-memory store in `./mock`. The endpoint
 * URLs are written exactly as expected from the backend so flipping `USE_MOCK`
 * to false is the only change needed once they ship.
 * See docs/booking-callsheets-api-endpoints.md.
 */

import { api } from "@/lib/api/client";
import type {
  Booking,
  BookingFilters,
  CallSheet,
  CallSheetFilters,
  CreateBookingPayload,
  CreateCallSheetPayload,
} from "../utils/types";
import { mockBookings, mockCallSheets } from "./mock";
import type {
  OrderStatusCounts,
  ProducerOrderListResponse,
  ProducerOrderRetrieveResponse,
  OrderStatusUpdatePayload,
} from "./adOrder.types";
import { parseOrderDetail, parseOrderList, parseJobsList, type ParsedOrderList } from "./adOrderAdapter";
import { parseOrderDetail as parseOrderDetailFull, type OrderDetail, type OrderRole } from "./orderDetail";
import { CATEGORY_RESOURCE_TYPES } from "../roles";

/** Flip to false once real data exists in the backend Orders API. */
export const USE_MOCK = false;

// Real backend Orders & Bookings API (confirmed with BE):
//   Producer:     /api/ad-order/order/*        (list + retrieve)
//   All others:   /api/ad-order/agency-order/* (list + retrieve + status-update)
export const AD_ORDER = {
  order: "/api/ad-order/order/",
  orderDetail: (id: string) => `/api/ad-order/order/${id}/`,
  agencyOrder: "/api/ad-order/agency-order/",
  agencyOrderDetail: (id: string) => `/api/ad-order/agency-order/${id}/`,
  // Jobs "View Details" is per order-item: the item endpoint carries id, amounts,
  // detail.details (stripboard call sheets + locations), payment + activity log.
  agencyOrderItemDetail: (id: string) => `/api/ad-order/agency-order-items/${id}/`,
  agencyOrderStatus: (id: string) => `/api/ad-order/agency-order/${id}/status-update/`,
};

// Call sheets have no confirmed backend endpoint yet; these placeholders keep
// the (mock-only) call-sheet methods compiling.
const ENDPOINTS = {
  callSheets: "/booking/call-sheets/",
  callSheet: (id: string) => `/booking/call-sheets/${id}/`,
};

// The axios response interceptor unwraps `.data` at runtime (see
// src/lib/api-client.ts), but the `api` helpers are still typed as returning
// the full AxiosResponse. Cast through unknown so callers get the real shape.
function data<T>(p: Promise<unknown>): Promise<T> {
  return p as Promise<T>;
}

// --- mock helpers -----------------------------------------------------------

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value));
}

// Deterministic ids without Date.now()/Math.random(): a monotonic counter.
let mockSeq = 1000;
function nextId(prefix: string): string {
  mockSeq += 1;
  return `${prefix}-${mockSeq}`;
}

function matchesCallSheetFilters(cs: CallSheet, f?: CallSheetFilters): boolean {
  if (!f) return true;
  if (f.status && cs.status !== f.status) return false;
  if (f.search && !cs.title.toLowerCase().includes(f.search.toLowerCase())) return false;
  if (f.date_from && cs.date < f.date_from) return false;
  if (f.date_to && cs.date > f.date_to) return false;
  return true;
}

function matchesBookingFilters(b: Booking, f?: BookingFilters): boolean {
  if (!f) return true;
  if (f.type && b.type !== f.type) return false;
  if (f.status && b.status !== f.status) return false;
  if (f.search && !b.resource_name.toLowerCase().includes(f.search.toLowerCase())) return false;
  return true;
}

/** Build a ParsedOrderList (KPIs + status counts) from flat mock bookings, so
 *  the mock path returns the same shape as the real Orders API. */
function buildMockParsed(bookings: Booking[]): ParsedOrderList {
  const sum = (rows: Booking[]) => rows.reduce((acc, b) => acc + (b.amount ?? 0), 0);
  const castCrew = CATEGORY_RESOURCE_TYPES["cast-crew"]!;
  const market = CATEGORY_RESOURCE_TYPES["market"]!;
  const totalSpend = sum(bookings);
  const totalCastCrew = sum(bookings.filter((b) => castCrew.includes(b.type)));
  const totalMarketing = sum(bookings.filter((b) => market.includes(b.type)));

  const counts: OrderStatusCounts = {
    pending: 0, confirmed: 0, published: 0, cancelled: 0, refunded: 0, completed: 0, accepted: 0, rejected: 0,
  };
  for (const b of bookings) {
    if (b.status === "declined") counts.rejected += 1;
    else if (b.status === "in_progress") counts.confirmed += 1; // no order-level in_progress bucket
    else if (b.status in counts) (counts as unknown as Record<string, number>)[b.status] += 1;
  }

  return {
    bookings,
    kpis: {
      totalSpend,
      totalBooking: bookings.length,
      totalCastCrew,
      totalMarketing,
      totalRental: Math.max(0, totalSpend - totalCastCrew - totalMarketing),
    },
    statusCounts: counts,
    pagination: { count: bookings.length, totalCount: bookings.length, next: null, previous: null },
  };
}

// --- service ----------------------------------------------------------------

export const bookingService = {
  // ----- Call Sheets -----
  getCallSheets: async (
    projectId: string,
    filters?: CallSheetFilters
  ): Promise<CallSheet[]> => {
    if (USE_MOCK) {
      // Mock is demo-only seed data - ignore project scoping (see getBookings).
      return clone(mockCallSheets.filter((cs) => matchesCallSheetFilters(cs, filters)));
    }
    return data<CallSheet[]>(api.getWithParams(ENDPOINTS.callSheets, { project_id: projectId, ...filters }));
  },

  getCallSheet: async (id: string): Promise<CallSheet> => {
    if (USE_MOCK) {
      const found = mockCallSheets.find((cs) => cs.id === id);
      if (!found) throw new Error(`Call sheet ${id} not found`);
      return clone(found);
    }
    return data<CallSheet>(api.get(ENDPOINTS.callSheet(id)));
  },

  createCallSheet: async (payload: CreateCallSheetPayload): Promise<CallSheet> => {
    if (USE_MOCK) {
      const now = mockCallSheets[0]?.created_at ?? "2026-06-10T09:00:00.000Z";
      const created: CallSheet = { ...payload, id: nextId("cs"), created_at: now, updated_at: now };
      mockCallSheets.push(created);
      return clone(created);
    }
    return data<CallSheet>(api.post(ENDPOINTS.callSheets, payload));
  },

  updateCallSheet: async (id: string, payload: Partial<CreateCallSheetPayload>): Promise<CallSheet> => {
    if (USE_MOCK) {
      const idx = mockCallSheets.findIndex((cs) => cs.id === id);
      if (idx === -1) throw new Error(`Call sheet ${id} not found`);
      mockCallSheets[idx] = { ...mockCallSheets[idx], ...payload };
      return clone(mockCallSheets[idx]);
    }
    return data<CallSheet>(api.patch(ENDPOINTS.callSheet(id), payload));
  },

  deleteCallSheet: async (id: string): Promise<void> => {
    if (USE_MOCK) {
      const idx = mockCallSheets.findIndex((cs) => cs.id === id);
      if (idx !== -1) mockCallSheets.splice(idx, 1);
      return;
    }
    await api.delete(ENDPOINTS.callSheet(id));
  },

  // ----- Bookings / Orders -----
  //
  // The backend models these as agency-grouped orders; `getOrders`/`getBookings`
  // flatten each order's line items into flat `Booking` rows (see adapter).

  /** Full producer order list - flattened rows + BE KPIs + status counts. */
  getOrders: async (projectId: string, filters?: BookingFilters): Promise<ParsedOrderList> => {
    if (USE_MOCK) {
      const bookings = clone(mockBookings.filter((b) => matchesBookingFilters(b, filters)));
      return buildMockParsed(bookings);
    }
    // Only send params the swagger supports; omit empty ones so the URL stays clean.
    const params: Record<string, string> = { movie: projectId };
    if (filters?.search) params.search = filters.search;
    if (filters?.payment_status) params.payment_status = filters.payment_status;
    if (filters?.payment_method) params.payment_method = filters.payment_method;
    if (filters?.date_filter) params.date_filter = filters.date_filter;
    if (filters?.sort) params.sort = filters.sort;
    if (filters?.page) params.page = String(filters.page);
    const resp = await data<ProducerOrderListResponse>(
      api.getWithParams(AD_ORDER.order, params)
    );
    return parseOrderList(resp);
  },

  /** Convenience: just the flat rows (used by the current board/table). */
  getBookings: async (projectId: string, filters?: BookingFilters): Promise<Booking[]> => {
    if (USE_MOCK) {
      return clone(mockBookings.filter((b) => matchesBookingFilters(b, filters)));
    }
    return (await bookingService.getOrders(projectId, filters)).bookings;
  },

  /** Non-producer "Jobs" list - the bookings the current agency/talent/vendor is
   *  fulfilling, across projects. GET /api/ad-order/agency-order/. */
  getJobs: async (filters?: BookingFilters): Promise<Booking[]> => {
    return (await bookingService.getJobsList(filters)).bookings;
  },

  /** Same as `getJobs` but keeps the pagination metadata (used by the board's
   *  paginated list; `getJobs` stays row-only for its other consumers). */
  getJobsList: async (filters?: BookingFilters): Promise<ParsedOrderList> => {
    if (USE_MOCK) {
      const bookings = clone(mockBookings.filter((b) => matchesBookingFilters(b, filters)));
      return buildMockParsed(bookings);
    }
    const params: Record<string, string> = {};
    if (filters?.search) params.search = filters.search;
    if (filters?.payment_status) params.payment_status = filters.payment_status;
    if (filters?.payment_method) params.payment_method = filters.payment_method;
    if (filters?.date_filter) params.date_filter = filters.date_filter;
    if (filters?.sort) params.sort = filters.sort;
    if (filters?.page) params.page = String(filters.page);
    const resp = await data<ProducerOrderListResponse>(
      api.getWithParams(AD_ORDER.agencyOrder, params)
    );
    return parseJobsList(resp);
  },

  /** Full detail for the "View Details" screen. Producer: order id -> order
   *  detail. Jobs (non-producer): order-item id -> the richer item detail. */
  getOrderDetailFull: async (id: string, role: OrderRole): Promise<OrderDetail> => {
    const url = role === "jobs" ? AD_ORDER.agencyOrderItemDetail(id) : AD_ORDER.orderDetail(id);
    const resp = await data<unknown>(api.get(url));
    return parseOrderDetailFull(resp, role);
  },

  /** Expanded detail for one order → its flattened item rows. */
  getOrderDetail: async (orderId: string): Promise<Booking[]> => {
    if (USE_MOCK) {
      return clone(mockBookings.filter((b) => b.order_no === orderId || b.id === orderId));
    }
    const resp = await data<ProducerOrderRetrieveResponse>(api.get(AD_ORDER.orderDetail(orderId)));
    return parseOrderDetail(resp.data);
  },

  /** Change an order's status (Confirm / Cancel / Decline / …). */
  updateOrderStatus: async (orderId: string, payload: OrderStatusUpdatePayload): Promise<void> => {
    if (USE_MOCK) {
      const idx = mockBookings.findIndex((b) => b.id === orderId || b.order_no === orderId);
      if (idx !== -1) {
        // Map BE status back to our local status for the mock store.
        const s = payload.order_status;
        mockBookings[idx] = {
          ...mockBookings[idx],
          status: s === "accepted" ? "confirmed" : s === "rejected" ? "declined" : (s as Booking["status"]),
        };
      }
      return;
    }
    await api.patch(AD_ORDER.agencyOrderStatus(orderId), payload);
  },

  createBooking: async (payload: CreateBookingPayload): Promise<Booking> => {
    if (USE_MOCK) {
      const now = mockBookings[0]?.created_at ?? "2026-06-10T09:00:00.000Z";
      const created: Booking = { ...payload, id: nextId("bk"), created_at: now, updated_at: now };
      mockBookings.push(created);
      return clone(created);
    }
    // Real order creation goes through the cart → payment → order flow
    // (POST /api/ad-order/order/ with a transaction_id), not this simple form.
    throw new Error("Direct booking creation is not supported by the Orders API; use the cart/order flow.");
  },

  updateBooking: async (id: string, payload: Partial<CreateBookingPayload>): Promise<Booking> => {
    if (USE_MOCK) {
      const idx = mockBookings.findIndex((b) => b.id === id);
      if (idx === -1) throw new Error(`Booking ${id} not found`);
      mockBookings[idx] = { ...mockBookings[idx], ...payload };
      return clone(mockBookings[idx]);
    }
    throw new Error("Editing a booking is not supported by the Orders API; use status-update / the order flow.");
  },

  deleteBooking: async (id: string): Promise<void> => {
    if (USE_MOCK) {
      const idx = mockBookings.findIndex((b) => b.id === id);
      if (idx !== -1) mockBookings.splice(idx, 1);
      return;
    }
    throw new Error("Deleting a booking is not supported by the Orders API; cancel via status-update instead.");
  },
};
