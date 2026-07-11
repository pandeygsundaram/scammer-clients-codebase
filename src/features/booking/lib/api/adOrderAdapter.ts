/**
 * Adapts the backend Orders API (agency-grouped orders with polymorphic item
 * details) into the flat `Booking` rows the UI renders. Per decision, each
 * order line item is "spilled" into its own row so filtering/sorting operate on
 * flat rows. KPIs come from the BE totals (Total Rental is derived).
 *
 * The per-item `detail.details` snapshot is media-type-dependent and its exact
 * shape is unconfirmed until live data exists - everything below reads it
 * defensively (optional chaining, no throws) with TODOs where a sample is
 * needed to finalize the mapping (call sheet, location, contact).
 */

import type {
  Booking,
  BookingResourceType,
  BookingStatus,
  PayMode,
  PaymentStatus,
} from "../utils/types";
import type {
  AgencyDetails,
  BeItemStatus,
  BeMediaType,
  OrderAgencyGroup,
  OrderItem,
  OrderItemDetailBag,
  OrderStatusCounts,
  ProducerOrder,
  ProducerOrderListResponse,
  RequestCustomQuote,
  RequestCustomQuoteItem,
} from "./adOrder.types";

export interface BookingKpis {
  totalSpend: number;
  totalBooking: number;
  totalCastCrew: number;
  totalMarketing: number;
  /** Derived: spend − cast/crew − marketing (never negative). */
  totalRental: number;
}

export interface ParsedOrderList {
  bookings: Booking[];
  kpis: BookingKpis;
  statusCounts: OrderStatusCounts;
  pagination: {
    count: number;
    totalCount: number;
    next?: string | null;
    previous?: string | null;
    /** 1-based page numbers from the response `page` block (null at the ends). */
    nextPage?: number | null;
    prevPage?: number | null;
  };
}

// --- primitive helpers ------------------------------------------------------

function num(s?: string | number | null): number {
  if (s == null) return 0;
  const n = typeof s === "number" ? s : parseFloat(s);
  return Number.isFinite(n) ? n : 0;
}
function str(v: unknown): string | undefined {
  return typeof v === "string" && v.trim() ? v : undefined;
}

// --- enum mappings ----------------------------------------------------------

const MEDIA_TYPE_TO_RESOURCE: Record<BeMediaType, BookingResourceType> = {
  cast: "cast",
  crew: "crew",
  cast_crew: "cast", // combined BE type; split to cast/crew via user_details.user_type
  rental: "equipment", // BE lumps all rentals under one media_type; refine from detail later
  newsagency: "marketing",
  magazine: "marketing",
  radio: "marketing",
  tv: "marketing",
  billboard: "marketing",
  web_portal: "marketing",
  socialmedia: "marketing",
  printmaster: "marketing",
  transitmedia: "marketing",
  seo: "marketing",
  paidads: "marketing",
};

function mapResourceType(mt?: BeMediaType): BookingResourceType {
  return (mt && MEDIA_TYPE_TO_RESOURCE[mt]) || "marketing";
}

const ITEM_STATUS_TO_BOOKING: Record<BeItemStatus, BookingStatus> = {
  pending: "pending",
  confirmed: "confirmed",
  in_progress: "in_progress",
  completed: "completed",
  cancelled: "cancelled",
  accepted: "confirmed",
  rejected: "declined",
};

function mapStatus(s?: BeItemStatus): BookingStatus {
  return (s && ITEM_STATUS_TO_BOOKING[s]) || "pending";
}

// The row's status pill follows the ORDER-level state (e.g. "Confirmed"),
// which the design shows per row - not the item-level acceptance state (which
// stays "pending" until the vendor/talent accepts). Order status arrives
// capitalized ("Confirmed"/"Pending"), so match case-insensitively.
const ORDER_STATUS_TO_BOOKING: Record<string, BookingStatus> = {
  pending: "pending",
  confirmed: "confirmed",
  published: "confirmed",
  completed: "completed",
  cancelled: "cancelled",
  refunded: "cancelled",
  accepted: "confirmed",
  rejected: "declined",
};

function resolveRowStatus(orderStatus?: string, itemStatus?: BeItemStatus): BookingStatus {
  const o = orderStatus?.toLowerCase();
  return (o && ORDER_STATUS_TO_BOOKING[o]) || mapStatus(itemStatus);
}

function mapPayMode(method?: string): PayMode | undefined {
  if (!method) return undefined;
  return method.toLowerCase() === "offline" ? "cash" : "online";
}

function mapPaymentStatus(s?: string): PaymentStatus | undefined {
  if (!s) return undefined;
  const v = s.toLowerCase();
  if (v === "paid") return "paid";
  if (v === "partial" || v === "partially_paid") return "partial";
  if (v === "unpaid" || v === "pending" || v === "not_paid") return "unpaid";
  return undefined;
}

function mapParty(mt?: BeMediaType): Booking["party"] {
  if (mt === "cast" || mt === "crew" || mt === "cast_crew") return "talent";
  if (mt === "rental") return "vendor";
  return "agency";
}

// "18:00:00" -> "06:00 PM"; passes through values that are already formatted.
function fmtTime(t?: string): string | undefined {
  if (!t) return undefined;
  if (/[ap]m/i.test(t)) return t;
  const [hStr, mStr] = t.split(":");
  const h = Number(hStr);
  if (Number.isNaN(h)) return t;
  const m = Number(mStr || 0);
  const ampm = h >= 12 ? "PM" : "AM";
  const hh = ((h + 11) % 12) + 1;
  return `${String(hh).padStart(2, "0")}:${String(m).padStart(2, "0")} ${ampm}`;
}

// Duration between two "HH:MM:SS" times as whole hours (wraps past midnight):
// ("07:00:00","18:00:00") -> 11; ("18:00:00","00:00:00") -> 6.
function hoursBetween(from?: string, to?: string): number | undefined {
  if (!from || !to) return undefined;
  const mins = (t: string) => {
    const [h, m] = t.split(":").map(Number);
    return (Number.isNaN(h) ? 0 : h) * 60 + (Number.isNaN(m) ? 0 : m);
  };
  let diff = mins(to) - mins(from);
  if (diff <= 0) diff += 24 * 60;
  return Math.round(diff / 60);
}

// Classify a call-sheet shift by its name for the call-sheet card's icon/color.
function shiftKind(name?: string): "day" | "afternoon" | "night" {
  const n = (name || "").toLowerCase();
  if (n.includes("night")) return "night";
  if (n.includes("afternoon") || n.includes("evening")) return "afternoon";
  return "day";
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
// ISO -> "6 Jul 2026" (the expanded row's "Ordered" display string).
function fmtOrderedDate(iso?: string): string | undefined {
  if (!iso) return undefined;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

// --- detail (polymorphic snapshot) ------------------------------------------

/**
 * Best-effort extraction of the shared expanded-row fields from an item's
 * `detail.details` bag. Shapes for call_sheet_snapshot / location_snapshot /
 * contact_person are unconfirmed - parsed loosely; refine once a live sample
 * is available.
 */
function parseDetail(bag?: OrderItemDetailBag): Partial<Booking> {
  if (!bag) return {};
  const out: Partial<Booking> = {};

  const start = str(bag.from_date) ?? str(bag.campaign_from);
  const end = str(bag.to_date) ?? str(bag.campaign_to);
  if (start) out.start_date = start;
  if (end) out.end_date = end;

  // Session time: prefer explicit start/end, else the first call-sheet snapshot
  // (the live shape carries the times there; start_time/end_time are usually null).
  const sheet = Array.isArray(bag.call_sheet_snapshot) ? bag.call_sheet_snapshot[0] : undefined;
  const from = str(bag.start_time) ?? fmtTime(sheet?.from_time);
  const to = str(bag.end_time) ?? fmtTime(sheet?.to_time);
  if (from && to) out.session_time = `${from} - ${to}`;

  // Duration in hours, derived from the call-sheet shift when present.
  const hrs = hoursBetween(sheet?.from_time, sheet?.to_time);
  if (hrs) out.duration = `${hrs} hrs`;

  // Location - prefer a snapshot name/address, fall back to city/state.
  const loc = bag.location_snapshot ?? undefined;
  const locName = str(loc?.name) ?? str(loc?.address);
  const city = str(bag.city) ?? str(loc?.city);
  const state = str(bag.state) ?? str(loc?.state);
  if (locName) out.location = locName;
  else if (city) out.location = city;
  if (city && state) out.location_sub = state;
  const mapsUrl = str(loc?.google_map_url);
  if (mapsUrl) out.maps_url = mapsUrl;

  // Call sheet card from the snapshot's shift (single shift per the live shape).
  if (sheet && (sheet.from_time || sheet.to_time)) {
    out.callsheet = {
      shifts: [
        {
          name: str(sheet.name) ?? "Call Sheet",
          from: fmtTime(sheet.from_time) ?? "",
          to: fmtTime(sheet.to_time) ?? "",
          kind: shiftKind(sheet.name),
        },
      ],
      ...(hrs ? { hours: `${hrs} hrs` } : {}),
    };
  }

  // Contact person - confirmed keys from the live sample.
  const cp = bag.contact_person;
  if (cp) {
    out.client_contact = str(cp.contact_person);
    out.client_role = str(cp.contact_person_designation);
    out.contact_email = str(cp.contact_person_email);
    out.contact_phone = str(cp.contact_person_phone);
  }

  return out;
}

// --- item → Booking ---------------------------------------------------------

function itemToBooking(
  order: Pick<ProducerOrder, "order_number" | "payment_status" | "payment_method" | "order_date" | "id" | "order_status">,
  agency: Pick<OrderAgencyGroup, "agency_name" | "agency_details"> | undefined,
  item: OrderItem | RequestCustomQuoteItem
): Booking {
  const detail = parseDetail(item.detail?.details);
  const orderDate = str(order.order_date);
  const ad: AgencyDetails | undefined = agency?.agency_details;

  // Cast/crew arrive under the combined "cast_crew" media_type; split them via
  // the snapshot's user_type. For these rows the person's name lives in the
  // snapshot (screen_name) - `media_name` is just the user_account UUID.
  const userDetails = item.detail?.details?.user_details;
  const isCastCrew = item.media_type === "cast_crew";
  const resourceType: BookingResourceType = isCastCrew
    ? userDetails?.user_type === "crew" ? "crew" : "cast"
    : mapResourceType(item.media_type);
  const resourceName =
    (isCastCrew ? str(userDetails?.screen_name) : undefined) ??
    str(item.media_name) ??
    item.order_item_number;

  return {
    id: item.id,
    project_id: str(item.project) ?? "",
    type: resourceType,
    resource_name: resourceName,
    // Talent/vendor identity used to open a chat: cast/crew -> user_account id
    // (media_name); agency-backed items -> the agency id.
    resource_id: isCastCrew ? str(item.media_name) : str(agency?.agency_details?.agency_id),
    // Row status follows the order-level state (Confirmed / Pending / ...).
    status: resolveRowStatus(str(order.order_status), item.order_status),
    // Online vs shoot-originated (stripboard). Manual has no distinct BE signal.
    source: item.detail?.details?.from_stripboard ? "shoot" : "online",
    // dates: prefer the item detail; fall back to the order date so a row is never blank.
    start_date: detail.start_date ?? orderDate ?? "",
    end_date: detail.end_date ?? detail.start_date ?? orderDate ?? "",
    created_at: orderDate ?? "",
    updated_at: orderDate ?? "",

    order_no: order.order_number,
    order_id: str(order.id),
    item_code: item.order_item_number,
    amount: num(item.item_total),
    duration: detail.duration,
    // Refunds live at the order level (order_status), not in payment_status.
    payment_status: str(order.order_status)?.toLowerCase() === "refunded" ? "refunded" : mapPaymentStatus(order.payment_status),
    pay_mode: mapPayMode(order.payment_method),
    ordered_date: fmtOrderedDate(orderDate),
    maps_url: detail.maps_url,
    callsheet: detail.callsheet,
    party: mapParty(item.media_type),
    client_name: agency?.agency_name ?? ad?.agency_name,
    contact_email: detail.contact_email ?? str(ad?.email),
    contact_phone: detail.contact_phone ?? str(ad?.mobile),
    client_contact: detail.client_contact,
    location: detail.location,
    location_sub: detail.location_sub ?? str(ad?.city),
    session_time: detail.session_time,
    notes: str(item.notes),
  };
}

// --- public API -------------------------------------------------------------

/** Flatten a producer order-list response into flat booking rows + KPIs.
 *
 * `apiClient` unwraps only the HTTP body, so the argument is the API envelope
 * `{ status, message, data: { results, total_spend, ... } }`. Accept both the
 * envelope and an already-unwrapped payload. */
export function parseOrderList(resp: ProducerOrderListResponse): ParsedOrderList {
  const body: ProducerOrderListResponse =
    (resp as any)?.results !== undefined ? resp : (resp as any)?.data ?? resp;

  const bookings: Booking[] = [];
  for (const order of body.results ?? []) {
    for (const group of order.items ?? []) {
      for (const item of group.items ?? []) {
        bookings.push(itemToBooking(order, group, item));
      }
    }
  }

  const totalSpend = num(body.total_spend);
  const totalCastCrew = num(body.total_cast_crew);
  const totalMarketing = num(body.total_marketing);

  return {
    bookings,
    kpis: {
      totalSpend,
      totalBooking: body.total_booking ?? bookings.length,
      totalCastCrew,
      totalMarketing,
      totalRental: Math.max(0, totalSpend - totalCastCrew - totalMarketing),
    },
    statusCounts: body.order_status_counts,
    pagination: {
      count: body.count,
      totalCount: body.total_count,
      next: body.links?.next,
      previous: body.links?.previous,
      nextPage: body.page?.next ?? null,
      prevPage: body.page?.previous ?? null,
    },
  };
}

/** Flatten a NON-producer (agency/talent/vendor) "jobs" order-list response.
 *
 * Shape differs from the producer list: each order's `items` is a FLAT list
 * (no agency grouping) and the counterparty is the producer/client, carried on
 * `order.client`, with the project on `order.production_details`. GET
 * /api/ad-order/agency-order/. */
export function parseJobsList(resp: unknown): ParsedOrderList {
  const body: any = (resp as any)?.results !== undefined ? resp : (resp as any)?.data ?? resp;

  const bookings: Booking[] = [];
  for (const order of body?.results ?? []) {
    const client = order.client;
    const clientPerson = str(client?.basic?.full_name);
    const clientName = str(client?.company?.name) ?? clientPerson ?? str(client?.basic?.email);
    const clientEmail = str(client?.basic?.email);
    const clientPhone = str(client?.basic?.phone);
    // The counterparty (to message) is the producer/client - their auth user id.
    const clientUserId = str(client?.registered_details?.user_id);
    const projectName = str(order.project);
    const orderDate = str(order.order_date);
    const status = resolveRowStatus(str(order.order_status), undefined);
    const paymentStatus =
      str(order.order_status)?.toLowerCase() === "refunded"
        ? "refunded"
        : mapPaymentStatus(order.payment_status);
    const payMode = mapPayMode(order.payment_method);

    // Agency shape: items are under `order_item` (flat); status/payment/project
    // live on the order; the cast/crew snapshot is in `detail.details`.
    for (const item of order.order_item ?? order.items ?? []) {
      const bag = item.detail?.details;
      const detail = parseDetail(bag);
      const ud = bag?.user_details;
      const isCastCrew = item.detail?.type === "cast_crew";
      const type: BookingResourceType = isCastCrew
        ? ud?.user_type === "crew" ? "crew" : "cast"
        : mapResourceType(item.detail?.type as BeMediaType);
      const resourceName = str(ud?.screen_name) ?? str(order.order_number) ?? String(item.id);

      bookings.push({
        id: String(item.id),
        project_id: "",
        type,
        resource_name: resourceName,
        resource_id: clientUserId, // chat target = the producer/client
        status,
        source: bag?.from_stripboard ? "shoot" : "online",
        start_date: detail.start_date ?? orderDate ?? "",
        end_date: detail.end_date ?? detail.start_date ?? orderDate ?? "",
        created_at: orderDate ?? "",
        updated_at: orderDate ?? "",
        order_no: str(order.order_number),
        order_id: str(order.id),
        amount: num(item.item_total),
        duration: detail.duration,
        payment_status: paymentStatus,
        pay_mode: payMode,
        ordered_date: fmtOrderedDate(orderDate),
        party: "client",
        client_name: clientName,
        client_contact: detail.client_contact ?? clientPerson,
        contact_email: detail.contact_email ?? clientEmail,
        contact_phone: detail.contact_phone ?? clientPhone,
        client_role: detail.client_role,
        location: detail.location,
        location_sub: detail.location_sub,
        maps_url: detail.maps_url,
        callsheet: detail.callsheet,
        session_time: detail.session_time,
        project_name: projectName,
      });
    }
  }

  const totalSpend = bookings.reduce((s, b) => s + (b.amount ?? 0), 0);
  const isCastCrew = (b: Booking) => b.type === "cast" || b.type === "crew";
  const totalCastCrew = bookings.filter(isCastCrew).reduce((s, b) => s + (b.amount ?? 0), 0);
  const totalMarketing = bookings.filter((b) => b.type === "marketing").reduce((s, b) => s + (b.amount ?? 0), 0);

  return {
    bookings,
    kpis: {
      totalSpend,
      totalBooking: body?.summary?.all ?? bookings.length,
      totalCastCrew,
      totalMarketing,
      totalRental: Math.max(0, totalSpend - totalCastCrew - totalMarketing),
    },
    statusCounts: body?.order_status_counts,
    pagination: {
      count: body?.count,
      totalCount: body?.total_count,
      next: body?.links?.next,
      previous: body?.links?.previous,
      nextPage: body?.page?.next ?? null,
      prevPage: body?.page?.previous ?? null,
    },
  };
}

/** Flatten a single order detail (retrieve) into its booking rows. */
export function parseOrderDetail(data: RequestCustomQuote): Booking[] {
  // Tolerate the API envelope ({ data: {...} }) or an already-unwrapped quote.
  const quote: RequestCustomQuote =
    (data as any)?.items !== undefined ? data : (data as any)?.data ?? data;
  return (quote.items ?? []).map((item) =>
    itemToBooking(
      { order_number: quote.order_number, payment_status: quote.payment_status, payment_method: quote.payment_method, order_date: quote.order_date, id: quote.id, order_status: quote.order_status },
      undefined,
      item
    )
  );
}
