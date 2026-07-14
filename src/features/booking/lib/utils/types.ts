/**
 * Domain types for the producer Booking & Call Sheets feature.
 *
 * Two related modules live here:
 *   - Call Sheets - the daily production document sent to cast/crew for a shoot
 *     day (scenes, locations, per-department call times, contacts, weather…).
 *   - Bookings - reserving cast, crew, locations, equipment, vehicles or props
 *     for a date range, with a confirmation lifecycle.
 *
 * Field names use snake_case to mirror the Django backend payloads (see the
 * other feature `lib/api` services). Swap the mock-backed service for the real
 * endpoints once they ship - see docs/booking-callsheets-api-endpoints.md.
 */

export type CallSheetStatus = "draft" | "published" | "sent";

/** A single department's reporting time on a call sheet. */
export interface DepartmentCallTime {
  department: string;
  call_time: string; // ISO time or "HH:mm"
  notes?: string;
}

/** A scene scheduled to be shot on a given call-sheet day. */
export interface CallSheetScene {
  scene_number: string;
  description?: string;
  location?: string;
  cast_ids?: string[];
  page_count?: number;
}

/** A person (cast/crew) listed with their individual call time. */
export interface CallSheetPerson {
  id: string;
  name: string;
  role?: string;
  character?: string;
  call_time?: string;
  status?: "pending" | "confirmed" | "declined";
}

export interface CallSheet {
  id: string;
  project_id: string;
  title: string;
  shoot_day_number?: number;
  date: string; // ISO date (YYYY-MM-DD)
  general_call_time?: string;
  locations?: string[];
  scenes?: CallSheetScene[];
  department_call_times?: DepartmentCallTime[];
  cast?: CallSheetPerson[];
  crew?: CallSheetPerson[];
  weather?: string;
  notes?: string;
  status: CallSheetStatus;
  created_at: string;
  updated_at: string;
}

export type CreateCallSheetPayload = Omit<
  CallSheet,
  "id" | "created_at" | "updated_at"
>;

export interface CallSheetFilters {
  status?: CallSheetStatus;
  search?: string;
  date_from?: string;
  date_to?: string;
}

export type BookingResourceType =
  | "cast"
  | "crew"
  | "location"
  | "equipment"
  | "vehicle"
  | "prop"
  | "costume"
  | "studio"
  | "agency"
  | "marketing";

export type BookingStatus =
  | "pending"
  | "confirmed"
  | "in_progress"
  | "completed"
  | "cancelled"
  | "declined";

/** Who is on the other side of the booking (drives labels in the detail row). */
export type BookingParty = "agency" | "vendor" | "client" | "talent";

/** Vendor/talent's own acceptance state, shown in the expanded detail. */
export type VendorStatus = "accepted" | "pending" | "declined";

export type InvoiceStatus = "generated" | "not_generated" | "auto_generated";

/** A single shift within a call sheet. */
export interface BookingShift {
  name: string; // "Regular Shift", "Night Shift", "Afternoon Shift"
  from: string; // "07AM" / "07:00 AM"
  to: string; // "06PM" / "06:00 PM"
  kind: "day" | "afternoon" | "night";
}

/** Call sheet attached to a booking - single shift, double, triple, or full-day. */
export interface BookingCallSheet {
  label?: string; // "Full Day" etc. The Single/Double/Triple chip is derived from shifts.length.
  shifts: BookingShift[];
  hours?: string; // "8 hrs" for a single shift
  /** Shoot day number, shown as a "Day N" chip. */
  day_number?: number;
  // Full-day report/wrap variant (image 1)
  report_time?: string;
  wrap_time?: string;
  report_to?: string;
}

/** Cash/offline dual-OTP verification state (image 2, 5, 6). */
export interface BookingOtpState {
  booking_verified: boolean;
  close_status: "pending" | "verified";
  /** OTP the producer shares with the talent/vendor to verify (image 6). */
  share_code?: string;
  share_expires?: string; // "10:00"
}

/** How the booking/order was placed (shown under the Order ID). */
export type BookingSource = "online" | "manual" | "shoot";

export type PaymentStatus = "paid" | "unpaid" | "partial" | "refunded";

export type PayMode = "online" | "cash";

export interface Booking {
  id: string;
  project_id: string;
  type: BookingResourceType;
  resource_name: string;
  /** Optional link to a catalog/rental item or talent record. */
  resource_id?: string;
  contact_name?: string;
  contact_phone?: string;
  start_date: string; // ISO date
  end_date: string; // ISO date
  status: BookingStatus;
  notes?: string;
  created_at: string;
  updated_at: string;

  // --- Orders & Bookings ledger fields (producer dashboard) ---
  /** Human-facing order number, e.g. "ORD-0024". */
  order_no?: string;
  /** Raw parent order id (UUID) - needed for order-level actions (booking OTP). */
  order_id?: string;
  source?: BookingSource;
  /** Client / vendor company placing or fulfilling the booking. */
  client_name?: string;
  /** Primary contact person at the client. */
  client_contact?: string;
  /** Owning project (hidden in the producer view - they're inside a project). */
  project_name?: string;
  /** Inventory/catalog code, e.g. "STD-003". */
  item_code?: string;
  /** Session time range, e.g. "09:00 AM – 06:00 PM". */
  session_time?: string;
  /** Human duration, e.g. "9 hrs". */
  duration?: string;
  /** Booking value in the project currency (INR). */
  amount?: number;
  payment_status?: PaymentStatus;
  pay_mode?: PayMode;
  /** Whether the pay mode is verified (shows a check in the design). */
  pay_mode_verified?: boolean;

  // --- Expanded detail row (producer) ---
  party?: BookingParty;
  /** Contact's sub-role for the contact card, e.g. "Director". */
  client_role?: string;
  contact_email?: string;
  /** Order-placed date, display string e.g. "02 Apr 2026". */
  ordered_date?: string;
  invoice_status?: InvoiceStatus;
  vendor_status?: VendorStatus;
  /** Location line + optional secondary + maps link. */
  location?: string;
  location_sub?: string;
  maps_url?: string;
  callsheet?: BookingCallSheet;
  /** Present when pay_mode === "cash"/offline: dual-OTP verification. */
  otp?: BookingOtpState;
}

export type CreateBookingPayload = Omit<
  Booking,
  "id" | "created_at" | "updated_at"
>;

export interface BookingFilters {
  type?: BookingResourceType;
  status?: BookingStatus;
  search?: string;
  // Server-side params supported by GET /api/ad-order/order/ (see swagger).
  payment_status?: string; // pending | paid | failed | refunded
  payment_method?: string; // online | offline
  date_filter?: string; // today | this_week | this_month | last_30_days
  sort?: string; // newest | oldest | amount_high | amount_low
  page?: number; // 1-based page for server pagination
}

/** Aggregate counts for the Booking & Call Sheets overview dashboard. */
export interface BookingOverviewStats {
  call_sheets: { total: number; draft: number; published: number; sent: number };
  bookings: { total: number; pending: number; confirmed: number; cancelled: number };
  upcoming_shoot_days: number;
}
