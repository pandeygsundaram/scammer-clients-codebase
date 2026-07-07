/**
 * Parser for the booking "View Details" screen. Both detail endpoints share the
 * same item shape (RequestCustomQuotaOrderItem: item_total + detail.details):
 *   Producer:     GET /api/ad-order/order/{id}/        (RequestCustomQuoteSchema)
 *   Non-producer: GET /api/ad-order/agency-order/{id}/ (NonProducerOrderDetailedSchema)
 * Produces a display model for the Overview tab plus a primary `Booking` (the
 * first item) that drives the role-aware header actions.
 */

import type { Booking, BookingResourceType } from "../utils/types";

export type OrderRole = "producer" | "jobs";

function num(v: unknown): number {
  if (v == null) return 0;
  const n = typeof v === "number" ? v : parseFloat(String(v));
  return Number.isFinite(n) ? n : 0;
}
function str(v: unknown): string | undefined {
  return typeof v === "string" && v.trim() ? v : undefined;
}
// "07:00:00" -> "07:00 AM"
function fmtTime(t?: string): string | undefined {
  if (!t) return undefined;
  if (/[ap]m/i.test(t)) return t;
  const [h, m] = t.split(":").map(Number);
  if (Number.isNaN(h)) return t;
  const ampm = h >= 12 ? "PM" : "AM";
  const hh = ((h + 11) % 12) + 1;
  return `${String(hh).padStart(2, "0")}:${String(m || 0).padStart(2, "0")} ${ampm}`;
}

export interface DetailCallSheet {
  name?: string;
  from?: string; // formatted "07:00 AM"
  to?: string;
}

export interface DetailDay {
  label: string; // "Day 1" / "Month 1" / "Complete Project"
  dateText: string; // "June 26, 2026" or a range
  callSheet?: DetailCallSheet;
}

export interface DetailLineItem {
  name: string; // talent/vendor or media name
  service?: string; // "Daily Hire" / media type
  subtotal: number;
  tax: number;
  total: number;
}

export interface ActivityEntry {
  message?: string;
  description?: string;
  when?: string; // formatted "Jun 26, 2026, 07:00 AM"
}

export interface OrderDetail {
  id: string;
  orderNumber?: string;
  project?: string;
  status: string; // raw order_status (pending/confirmed/...)
  paymentStatus?: string; // display
  paymentMethod?: string; // display "Online"/"Offline"
  subtotal: number;
  gstAmount: number;
  totalAmount: number;
  orderDate?: string;
  clientName?: string; // producer/company (jobs view)

  talentName?: string;
  talentType?: BookingResourceType;
  department?: string; // "Actor - Lead/Hero"
  service?: string; // "Daily Hire" / "Monthly Hire" / "Complete Project"
  serviceSub?: string; // "4 working days"
  shootDaysLabel: string; // "3 Days" / "2 Months" / "Complete Project"
  shootDaysSub: string; // "Total shoot days"
  startDate?: string;
  endDate?: string;

  callSheet?: DetailCallSheet;
  location?: { name?: string; address?: string; city?: string; state?: string; mapsUrl?: string };
  contact?: { name?: string; role?: string; phone?: string; email?: string; agency?: string; cityState?: string };

  days: DetailDay[];
  notes?: string;

  // Payment tab
  lineItems: DetailLineItem[];
  paymentId?: string; // gateway transaction id, if paid online
  invoiceNumber?: string;
  invoiceUrl?: string; // PDF (producer detail only)

  // Activity tab
  activityLog: ActivityEntry[];

  /** First item, mapped to a Booking for the role-aware header actions. */
  primaryBooking?: Booking;
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/**
 * Tolerant date parsing. Backends vary: ISO strings, epoch seconds, epoch ms,
 * or a numeric string of either. A bare numeric string (e.g. "1720353600")
 * would otherwise render as-is, which is the "UNIX timestamp" bug.
 */
function toDate(v: unknown): Date | null {
  if (v == null || v === "") return null;
  if (v instanceof Date) return Number.isNaN(v.getTime()) ? null : v;
  if (typeof v === "number") {
    const d = new Date(v < 1e12 ? v * 1000 : v); // < 1e12 -> seconds
    return Number.isNaN(d.getTime()) ? null : d;
  }
  if (typeof v === "string") {
    const s = v.trim();
    if (/^\d{10}$/.test(s)) return new Date(Number(s) * 1000); // epoch seconds
    if (/^\d{13}$/.test(s)) return new Date(Number(s)); // epoch ms
    const d = new Date(s);
    return Number.isNaN(d.getTime()) ? null : d;
  }
  return null;
}

function fmtDate(v?: unknown): string | undefined {
  const d = toDate(v);
  if (!d) return typeof v === "string" ? v : undefined;
  return `${MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
}
function fmtDateTime(v?: unknown): string | undefined {
  const d = toDate(v);
  if (!d) return typeof v === "string" ? v : undefined;
  let h = d.getHours();
  const m = d.getMinutes();
  const ampm = h >= 12 ? "PM" : "AM";
  h = ((h + 11) % 12) + 1;
  return `${MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}, ${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")} ${ampm}`;
}
/**
 * Backend activity messages embed raw datetimes in free text, e.g.
 * "Aura booking for 2026-07-06 15:07:45.665760+00:00". Rewrite any such
 * datetime (or bare date) in place to a friendly, locale-consistent format.
 */
const EMBEDDED_DATETIME =
  /\b\d{4}-\d{2}-\d{2}(?:[ T]\d{2}:\d{2}(?::\d{2})?(?:\.\d+)?(?:Z|[+-]\d{2}:?\d{2})?)?/g;
function humanizeDates(text?: unknown): string | undefined {
  if (typeof text !== "string" || !text) return typeof text === "string" ? text : undefined;
  return text.replace(EMBEDDED_DATETIME, (m) => {
    const hasTime = /[ T]\d{2}:\d{2}/.test(m);
    // Normalize space->T and trim sub-millisecond precision for Date parsing.
    const norm = m.replace(" ", "T").replace(/(\.\d{3})\d+/, "$1");
    return (hasTime ? fmtDateTime(norm) : fmtDate(norm)) ?? m;
  });
}
function addDays(d: Date, n: number): Date {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
}
function dayCount(from?: string, to?: string): number {
  const a = toDate(from);
  const b = toDate(to);
  if (!a || !b) return 0;
  return Math.max(1, Math.round((b.getTime() - a.getTime()) / 86400000) + 1);
}

function serviceLabel(display?: string): string {
  const d = (display || "").toLowerCase();
  if (d.includes("day")) return "Daily Hire";
  if (d.includes("month")) return "Monthly Hire";
  if (d.includes("project")) return "Complete Project";
  return display || "Hire";
}

function mapPayMode(method?: string): Booking["pay_mode"] | undefined {
  if (!method) return undefined;
  return method.toLowerCase() === "offline" ? "cash" : "online";
}
const STATUS_MAP: Record<string, Booking["status"]> = {
  pending: "pending",
  confirmed: "confirmed",
  published: "confirmed",
  in_progress: "in_progress",
  completed: "completed",
  cancelled: "cancelled",
  refunded: "cancelled",
  accepted: "confirmed",
  rejected: "declined",
  declined: "declined",
};

export function parseOrderDetail(resp: unknown, role: OrderRole): OrderDetail {
  const data: any = (resp as any)?.order_number !== undefined ? resp : (resp as any)?.data ?? resp;

  const isJobs = role === "jobs";
  // Producer: `data` is the order (with items[]). Jobs: `data` is a single
  // order-item (item amounts + payment_details carry the money/status).
  const items: any[] = isJobs
    ? [data]
    : Array.isArray(data?.items) ? data.items : Array.isArray(data?.order_item) ? data.order_item : [];
  const primary = isJobs ? data : items[0];
  const bag = primary?.detail?.details ?? {};
  const rate = bag.billing_rate ?? {};
  const client = data?.client ?? {};
  const pay = data?.payment_details ?? primary?.payment_details ?? {};

  // Producer serializes order_status as a display string ("In Progress"); jobs
  // sends the raw key ("in_progress"). Normalize both to the raw form.
  const status = String(data?.order_status ?? "pending").toLowerCase().replace(/\s+/g, "_");
  const isCastCrew = (primary?.detail?.type ?? primary?.type) === "cast_crew";

  // Producer detail carries user/location/contact/call-sheet snapshots on the
  // item. The non-producer (jobs) detail does NOT - it exposes stripboard
  // (call sheets + locations) and sources the counterparty from `client`.
  const ud = bag.user_details ?? {};
  const stripboard = bag.striboard_details ?? bag.stripboard_details ?? undefined;
  const sheet = isJobs
    ? Array.isArray(stripboard?.call_sheets) ? stripboard.call_sheets[0] : undefined
    : Array.isArray(bag.call_sheet_snapshot) ? bag.call_sheet_snapshot[0] : undefined;
  const locSnap = isJobs
    ? Array.isArray(stripboard?.location_list) ? stripboard.location_list[0] : undefined
    : bag.location_snapshot ?? undefined;
  const cp = bag.contact_person ?? undefined;

  const talentType: BookingResourceType = isCastCrew
    ? ud.user_type === "crew" ? "crew" : "cast"
    : "marketing";

  // Project title: producer order + non-producer item both carry `project`.
  const project =
    str(data?.project) ??
    str(primary?.project) ??
    str(data?.production_details?.project_name) ??
    str(data?.production_details?.movie?.title);

  const companyName = str(client?.company?.name);
  const clientPersonName = str(client?.registered_details?.contact_person) ?? str(client?.basic?.full_name);
  const clientName = companyName ?? clientPersonName ?? str(client?.basic?.email);

  // Subject of the header/details: producer sees the talent/vendor; the
  // non-producer sees the client (producer) they are fulfilling for.
  const talentName = isJobs
    ? companyName ?? clientPersonName ?? str(data?.order_number)
    : str(ud.screen_name) ?? str(data?.order_number);

  const service = serviceLabel(rate.billing_type_display);
  const from = str(bag.from_date);
  const to = str(bag.to_date);
  const days = dayCount(from, to);
  const durationDays = num(rate.duration_days) || num(bag.duration);

  // Shoot-days headline + service sub, by billing type.
  let shootDaysLabel = "-";
  let serviceSub = "";
  const btd = (rate.billing_type_display || "").toLowerCase();
  if (btd.includes("day")) {
    shootDaysLabel = days ? `${days} Day${days > 1 ? "s" : ""}` : "-";
    serviceSub = days ? `${days} working days` : "";
  } else if (btd.includes("month")) {
    shootDaysLabel = durationDays ? `${durationDays} days` : "Monthly";
    serviceSub = "Monthly hire";
  } else if (btd.includes("project")) {
    shootDaysLabel = "Complete Project";
    serviceSub = durationDays ? `${durationDays} working days` : "";
  }

  // Call sheet: snapshot/stripboard, else the item's own start/end time.
  const callSheet: DetailCallSheet | undefined = sheet
    ? { name: str(sheet.name), from: fmtTime(str(sheet.from_time)), to: fmtTime(str(sheet.to_time)) }
    : str(bag.start_time) || str(bag.end_time)
      ? { from: fmtTime(str(bag.start_time)), to: fmtTime(str(bag.end_time)) }
      : undefined;

  // Day-by-day cards (daily hire expands the date range; others show one card).
  const dayCards: DetailDay[] = [];
  const start = toDate(from);
  if (btd.includes("day") && start && to) {
    const n = days || 1;
    for (let i = 0; i < Math.min(n, 60); i++) {
      dayCards.push({ label: `Day ${i + 1}`, dateText: fmtDate(addDays(start, i)) ?? "", callSheet });
    }
  } else if (btd.includes("month")) {
    dayCards.push({ label: "Month 1", dateText: [fmtDate(from), fmtDate(to)].filter(Boolean).join(" - "), callSheet });
  } else {
    dayCards.push({
      label: btd.includes("project") ? "Complete Project" : "Booking",
      dateText: [fmtDate(from), fmtDate(to)].filter(Boolean).join(" - "),
      callSheet,
    });
  }

  const location = locSnap
    ? {
        name: str(locSnap.name),
        address: str(locSnap.address),
        city: str(locSnap.city),
        state: str(locSnap.state),
        mapsUrl: str(locSnap.google_map_url),
      }
    : undefined;

  const contact = isJobs
    ? client?.basic || client?.registered_details
      ? {
          name: clientPersonName,
          role: str(client?.registered_details?.designation),
          phone: str(client?.basic?.phone),
          email: str(client?.basic?.email),
        }
      : undefined
    : cp
      ? {
          name: str(cp.contact_person),
          role: str(cp.contact_person_designation),
          phone: str(cp.contact_person_phone),
          email: str(cp.contact_person_email),
        }
      : undefined;

  const department = isJobs
    ? undefined
    : [str(ud.department), str(ud.subdepartment)].filter(Boolean).join(" - ") || undefined;

  // Fee breakdown - one row per order item.
  const lineItems: DetailLineItem[] = items.map((it: any) => {
    const b = it?.detail?.details ?? {};
    const name =
      str(b.user_details?.screen_name) ?? str(it.order_item_number) ?? str(it.media_name) ?? "Item";
    return {
      name,
      service: serviceLabel(b.billing_rate?.billing_type_display) || str(it.media_type),
      subtotal: num(it.item_subtotal),
      tax: num(it.tax_amount),
      total: num(it.item_total),
    };
  });

  const paymentId = str(pay.payment_id);
  const paymentStatus = isJobs ? str(pay.payment_status) : str(data?.payment_status);
  const paymentMethod = isJobs ? str(pay.payment_method) : str(data?.payment_method);
  const orderNumber = isJobs ? str(data?.order_item_number) : str(data?.order_number);
  // Money lives at order level for producer, item level for jobs.
  const subtotal = isJobs ? num(data?.item_subtotal) : num(data?.subtotal);
  const gstAmount = isJobs ? num(data?.tax_amount) : num(data?.gst_amount);
  const totalAmount = isJobs ? num(data?.item_total) : num(data?.total_amount);
  const invoice = data?.invoice ?? null;

  // Activity log: order-level (non-producer) with item-level fallback (producer).
  const rawLog: any[] = Array.isArray(data?.activity_log) && data.activity_log.length
    ? data.activity_log
    : Array.isArray(primary?.activity_log)
      ? primary.activity_log
      : [];
  const activityLog: ActivityEntry[] = rawLog.map((l: any) => ({
    message: humanizeDates(l.message),
    description: humanizeDates(l.description),
    when: fmtDateTime(str(l.created_at)),
  }));

  const primaryBooking: Booking | undefined = primary
    ? {
        id: String(primary.id),
        project_id: "",
        type: talentType,
        resource_name: talentName ?? "-",
        // Jobs view messages the producer/client (already an auth user id).
        resource_id: role === "jobs" ? str(data?.client?.registered_details?.user_id) : str(primary?.media_name),
        status: STATUS_MAP[status] ?? "pending",
        start_date: from ?? "",
        end_date: to ?? from ?? "",
        created_at: str(data?.order_date) ?? "",
        updated_at: str(data?.order_date) ?? "",
        order_no: orderNumber,
        order_id: isJobs ? undefined : str(data?.id),
        amount: num(primary.item_total),
        pay_mode: mapPayMode(paymentMethod),
        party: role === "jobs" ? "client" : "talent",
      }
    : undefined;

  return {
    id: String(data?.id ?? ""),
    orderNumber,
    project,
    status,
    paymentStatus,
    paymentMethod,
    subtotal,
    gstAmount,
    totalAmount,
    orderDate: fmtDate(str(data?.order_date)),
    clientName,
    talentName,
    talentType,
    department,
    service,
    serviceSub,
    shootDaysLabel,
    shootDaysSub: "Total shoot days",
    startDate: fmtDate(from),
    endDate: fmtDate(to),
    callSheet,
    location,
    contact,
    days: dayCards,
    notes: str(primary?.notes) ?? str(data?.notes),
    lineItems,
    paymentId,
    invoiceNumber: str(invoice?.invoice_number),
    invoiceUrl: str(invoice?.invoice_pdf),
    activityLog,
    primaryBooking,
  };
}
