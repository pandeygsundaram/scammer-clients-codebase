import { create } from "zustand";

// ── Types ──────────────────────────────────────────────────

export interface InvoicePrefillData {
  bookingId: string;
  clientName: string;
  clientCompany: string;
  clientEmail: string;
  clientPhone: string;
  projectName: string;
  inventoryName: string;
  inventoryType: string;
  date: string;
  duration: string;
  amount: number;
}

export interface BookingSummary {
  id: string;
  clientName: string;
  clientCompany: string;
  clientEmail: string;
  clientPhone: string;
  projectName: string;
  inventoryName: string;
  inventoryType: string;
  date: string;
  duration: string;
  amount: number;
  status: string;
}

export interface AutoInvoiceRequest {
  bookingId: string;
  clientName: string;
  clientCompany: string;
  clientEmail: string;
  clientPhone: string;
  projectName: string;
  inventoryName: string;
  inventoryType: string;
  amount: number;
  date: string;
  duration: string;
  paymentMethod: string;
}

export interface PendingMessageClient {
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  clientCompany: string;
  bookingId: string;
  inventoryName: string;
  bookingStatus: string;
}

// ── Store ──────────────────────────────────────────────────

interface CrossViewStore {
  // Navigation
  activePage: string;
  setActivePage: (page: string) => void;

  // Orders → Financials
  pendingInvoicePrefill: InvoicePrefillData | null;
  generateInvoiceFromBooking: (booking: InvoicePrefillData) => void;
  clearPrefill: () => void;

  // Financials → Orders
  pendingBookingHighlight: string | null;
  viewBookingById: (bookingId: string) => void;
  clearBookingHighlight: () => void;

  // Booking ↔ Invoice Links
  bookingInvoiceLinks: Record<string, string>;
  invoiceBookingLinks: Record<string, string>;
  addBookingInvoiceLink: (bookingId: string, invoiceNo: string) => void;

  // Shared bookings
  availableBookings: BookingSummary[];
  registerBookings: (bookings: BookingSummary[]) => void;

  // Auto invoice
  pendingAutoInvoice: AutoInvoiceRequest | null;
  requestAutoInvoice: (data: AutoInvoiceRequest) => void;
  clearAutoInvoice: () => void;

  // Orders → Messages
  pendingMessageClient: PendingMessageClient | null;
  openConversationForClient: (client: PendingMessageClient) => void;
  clearPendingMessageClient: () => void;
}

// ── Zustand Store ──────────────────────────────────────────

export const useCrossViewStore = create<CrossViewStore>((set) => ({
  // ── Navigation ──────────────────────────────────────────
  activePage: "dashboard",

  setActivePage: (page) =>
    set({
      activePage: page,
    }),

  // ── Invoice Prefill ────────────────────────────────────
  pendingInvoicePrefill: null,

  generateInvoiceFromBooking: (booking) =>
    set({
      pendingInvoicePrefill: booking,
      activePage: "financials",
    }),

  clearPrefill: () =>
    set({
      pendingInvoicePrefill: null,
    }),

  // ── Booking Highlight ──────────────────────────────────
  pendingBookingHighlight: null,

  viewBookingById: (bookingId) =>
    set({
      pendingBookingHighlight: bookingId,
      activePage: "orders",
    }),

  clearBookingHighlight: () =>
    set({
      pendingBookingHighlight: null,
    }),

  // ── Booking ↔ Invoice Links ────────────────────────────
  bookingInvoiceLinks: {},

  invoiceBookingLinks: {},

  addBookingInvoiceLink: (bookingId, invoiceNo) =>
    set((state) => ({
      bookingInvoiceLinks: {
        ...state.bookingInvoiceLinks,
        [bookingId]: invoiceNo,
      },

      invoiceBookingLinks: {
        ...state.invoiceBookingLinks,
        [invoiceNo]: bookingId,
      },
    })),

  // ── Shared Bookings ────────────────────────────────────
  availableBookings: [],

  registerBookings: (bookings) =>
    set({
      availableBookings: bookings,
    }),

  // ── Auto Invoice ───────────────────────────────────────
  pendingAutoInvoice: null,

  requestAutoInvoice: (data) =>
    set({
      pendingAutoInvoice: data,
    }),

  clearAutoInvoice: () =>
    set({
      pendingAutoInvoice: null,
    }),

  // ── Messaging ──────────────────────────────────────────
  pendingMessageClient: null,

  openConversationForClient: (client) =>
    set({
      pendingMessageClient: client,
      activePage: "messages",
    }),

  clearPendingMessageClient: () =>
    set({
      pendingMessageClient: null,
    }),
}));
