"use client";

import { create } from "zustand";
import { format } from "date-fns";

/* ─── Types ──────────────────────────────────────────────────────────────────── */
export interface CartItem {
  id: string;
  cartId: string; // unique per cart entry
  product: any;
  dateRange: { from: Date; to: Date };
  callSheet: string | null;
  quantity: number; // days
  billingMode: string;
  addOns: string[];
  applyTDS: boolean;
  // Pre-calculated financials
  baseCost: number;
  discount: number;
  discountPercent: number;
  gst: number;
  platformFee: number;
  netPayable: number;
  advanceAmount: number;
  dailyRate: number;
}

export type SubBookingStatus =
  | "Pending"
  | "Confirmed"
  | "Rejected"
  | "In Progress"
  | "Completed";

export type OrderStatus =
  | "Pending"
  | "Partial"
  | "Confirmed"
  | "In Progress"
  | "Completed"
  | "Cancelled";

export type PaymentMode = "Online" | "Cash";

export interface SubBookingItem {
  id: string;
  name: string;
  type: string;
  dateFrom: string;
  dateTo: string;
  days: number;
  dailyRate: number;
  subtotal: number;
  discount: number;
  discountPercent: number;
  amount: number;
}

export interface SubBooking {
  subId: string;
  agencyName: string;
  agencyContact: string;
  agencyEmail: string;
  agencyPhone: string;
  items: SubBookingItem[];
  agencySubtotal: number;
  agencyGST: number;
  agencyTotal: number;
  status: SubBookingStatus;
  paymentStatus: "Unpaid" | "Advance Paid" | "Balance Due" | "Fully Paid";
  handoverOTP: string;
  handoverVerified: boolean;
  closeOTP: string;
  closeVerified: boolean;
  notes?: string;
}

export interface ProductionOrder {
  orderId: string;
  orderType: "Cart Order" | "Direct Book";
  project: string;
  orderDate: string;
  subBookings: SubBooking[];
  totalItems: number;
  totalAgencies: number;
  cartSubtotal: number;
  platformFee: number;
  gst: number;
  grandTotal: number;
  advancePaid: number;
  balanceDue: number;
  paymentMode: PaymentMode;
  overallStatus: OrderStatus;
  invoiceGenerated: boolean;
}

/* ─── Helpers ────────────────────────────────────────────────────────────────── */

export function deriveOrderStatus(subs: SubBooking[]): OrderStatus {
  if (!subs.length) return "Pending";

  const statuses = subs.map((s) => s.status);

  if (statuses.every((s) => s === "Completed")) return "Completed";

  if (statuses.some((s) => s === "In Progress")) return "In Progress";

  if (statuses.every((s) => s === "Confirmed")) return "Confirmed";

  if (
    statuses.some((s) => s === "Confirmed") &&
    statuses.some((s) => s === "Pending")
  )
    return "Partial";

  if (statuses.every((s) => s === "Rejected" || s === "Completed"))
    return "Cancelled";

  return "Pending";
}

const genOTP = () => String(Math.floor(100000 + Math.random() * 900000));

export function createOrderFromCart(
  items: CartItem[],
  paymentMode: PaymentMode,
  project: string = "New Production",
): ProductionOrder {
  const orderId = `ORD-${new Date().getFullYear()}-${Date.now()
    .toString()
    .slice(-4)}`;

  const orderDate = format(new Date(), "dd MMM yyyy");

  const byAgency: Record<string, CartItem[]> = {};

  items.forEach((item) => {
    const key = item.product.agencyName || "Independent Supplier";

    if (!byAgency[key]) byAgency[key] = [];

    byAgency[key].push(item);
  });

  const subBookings: SubBooking[] = Object.entries(byAgency).map(
    ([agencyName, agencyItems], idx) => {
      const subItems: SubBookingItem[] = agencyItems.map((ci) => ({
        id: ci.id,
        name: ci.product.title,
        type: ci.product.type || "Equipment",
        dateFrom: format(ci.dateRange.from, "dd MMM yyyy"),
        dateTo: format(ci.dateRange.to, "dd MMM yyyy"),
        days: ci.quantity,
        dailyRate: ci.dailyRate,
        subtotal: ci.baseCost,
        discount: ci.discount,
        discountPercent: ci.discountPercent,
        amount: ci.baseCost - ci.discount,
      }));

      const agencySubtotal = subItems.reduce((s, i) => s + i.amount, 0);

      const agencyGST = Math.round(agencySubtotal * 0.18);

      const agencyTotal = agencySubtotal + agencyGST;

      return {
        subId: `SB-${orderId}-${String.fromCharCode(65 + idx)}`,
        agencyName,
        agencyContact: agencyItems[0].product.agencyContact || "Agency Contact",
        agencyEmail:
          agencyItems[0].product.agencyEmail ||
          `contact@${agencyName.toLowerCase().replace(/\s+/g, "")}.in`,
        agencyPhone: agencyItems[0].product.agencyPhone || "+91 98765 00000",
        items: subItems,
        agencySubtotal,
        agencyGST,
        agencyTotal,
        status: "Pending",
        paymentStatus: paymentMode === "Online" ? "Advance Paid" : "Unpaid",
        handoverOTP: paymentMode === "Cash" ? genOTP() : "---",
        handoverVerified: false,
        closeOTP: paymentMode === "Cash" ? genOTP() : "---",
        closeVerified: false,
      };
    },
  );

  const cartSubtotal = items.reduce((s, i) => s + i.baseCost - i.discount, 0);

  const platformFee = Math.round(cartSubtotal * 0.02);

  const gst = Math.round((cartSubtotal + platformFee) * 0.18);

  const grandTotal = cartSubtotal + platformFee + gst;

  const advancePaid = Math.round(grandTotal * 0.3);

  return {
    orderId,
    orderType: "Cart Order",
    project,
    orderDate,
    subBookings,
    totalItems: items.length,
    totalAgencies: Object.keys(byAgency).length,
    cartSubtotal,
    platformFee,
    gst,
    grandTotal,
    advancePaid,
    balanceDue: grandTotal - advancePaid,
    paymentMode,
    overallStatus: "Pending",
    invoiceGenerated: false,
  };
}

/* ─── Mock Seed Data ─────────────────────────────────────────────────────────── */

const INITIAL_ORDERS: ProductionOrder[] = [
  // KEEP YOUR EXISTING INITIAL_ORDERS ARRAY HERE EXACTLY AS IT IS
];

/* ─── Zustand Store ─────────────────────────────────────────────────────────── */

interface OrderStore {
  orders: ProductionOrder[];

  addOrder: (order: ProductionOrder) => void;

  updateSubBooking: (
    orderId: string,
    subId: string,
    changes: Partial<SubBooking>,
  ) => void;

  updateOrder: (orderId: string, changes: Partial<ProductionOrder>) => void;
}

export const useOrders = create<OrderStore>((set) => ({
  orders: INITIAL_ORDERS,

  addOrder: (order) =>
    set((state) => ({
      orders: [order, ...state.orders],
    })),

  updateSubBooking: (orderId, subId, changes) =>
    set((state) => ({
      orders: state.orders.map((order) => {
        if (order.orderId !== orderId) return order;

        const updatedSubs = order.subBookings.map((sub) =>
          sub.subId === subId ? { ...sub, ...changes } : sub,
        );

        return {
          ...order,
          subBookings: updatedSubs,
          overallStatus: deriveOrderStatus(updatedSubs),
        };
      }),
    })),

  updateOrder: (orderId, changes) =>
    set((state) => ({
      orders: state.orders.map((o) =>
        o.orderId === orderId ? { ...o, ...changes } : o,
      ),
    })),
}));

/* ─── Compatibility Provider (NO BREAKING CHANGES) ─────────────────────────── */

/**
 * Keep this so existing code using <OrderProvider>
 * does NOT break.
 */
export function OrderProvider({ children }: { children: React.ReactNode }) {
  return children;
}
