"use client";

import React, { useState, useCallback, useMemo } from "react";
import {
  Search,
  Download,
  ChevronDown,
  Calendar,
  MapPin,
  Camera,
  Car,
  Shirt,
  Clapperboard,
  Package,
  AlertCircle,
  Activity,
  X,
  CreditCard,
  Banknote,
  IndianRupee,
  TrendingUp,
  Sun,
  CloudSun,
  Moon,
  Sunrise,
  ArrowUpRight,
  XCircle,
  CircleDot,
  ShoppingBag,
  Layers,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import {
  useOrders,
  ProductionOrder,
  PaymentMode as PayMode,
} from "@/store/useOrders";
import {
  BookingStatus,
  PaymentStatus,
} from "@/features/rental/studio/types/addStudio";
import { ItemType, ProducerBooking } from "../types";
import { INITIAL_BOOKINGS, STATUS_CFG } from "../config";
import { useProducerOrder } from "../api/queries";
import { ShootDayCommandCenter } from "./ShootDayCommanfCenter";
import { OrderRow } from "./OrderRow";
import { BookingRow } from "./BookingRow";

export const PAYMODE_CFG: Record<
  string,
  { badge: string; text: string; icon: React.ReactNode }
> = {
  Online: {
    badge: "bg-indigo-50 border-indigo-200",
    text: "text-indigo-700",
    icon: <CreditCard className="h-3 w-3" />,
  },
  Cash: {
    badge: "bg-orange-50 border-orange-200",
    text: "text-orange-700",
    icon: <Banknote className="h-3 w-3" />,
  },
};

export const ITEM_TYPE_CFG: Record<
  string,
  { icon: React.ReactNode; bg: string; text: string; border: string }
> = {
  Equipment: {
    icon: <Camera className="h-3.5 w-3.5" />,
    bg: "bg-blue-50",
    text: "text-blue-600",
    border: "border-blue-200",
  },
  Location: {
    icon: <MapPin className="h-3.5 w-3.5" />,
    bg: "bg-green-50",
    text: "text-green-600",
    border: "border-green-200",
  },
  Vehicle: {
    icon: <Car className="h-3.5 w-3.5" />,
    bg: "bg-orange-50",
    text: "text-orange-600",
    border: "border-orange-200",
  },
  Costume: {
    icon: <Shirt className="h-3.5 w-3.5" />,
    bg: "bg-purple-50",
    text: "text-purple-600",
    border: "border-purple-200",
  },
  Props: {
    icon: <Package className="h-3.5 w-3.5" />,
    bg: "bg-amber-50",
    text: "text-amber-600",
    border: "border-amber-200",
  },
  Studio: {
    icon: <Clapperboard className="h-3.5 w-3.5" />,
    bg: "bg-pink-50",
    text: "text-pink-600",
    border: "border-pink-200",
  },
  Stabilizer: {
    icon: <Layers className="h-3.5 w-3.5" />,
    bg: "bg-teal-50",
    text: "text-teal-600",
    border: "border-teal-200",
  },
};

export const SHIFT_ICONS: Record<string, React.ReactNode> = {
  Morning: <Sunrise className="h-3.5 w-3.5 text-amber-500" />,
  Afternoon: <CloudSun className="h-3.5 w-3.5 text-orange-500" />,
  Night: <Moon className="h-3.5 w-3.5 text-indigo-500" />,
  "Full Day": <Sun className="h-3.5 w-3.5 text-yellow-500" />,
};

export function formatINR(n: number) {
  if (n >= 100000) return "₹" + (n / 100000).toFixed(1).replace(".0", "") + "L";
  return "₹" + n.toLocaleString("en-IN");
}

/* ─── Main Component ─────────────────────────────────────────────────────────── */
export function ProducerBookings() {
  const { orders, updateOrder, updateSubBooking } = useOrders();
  const [bookings, setBookings] = useState<ProducerBooking[]>(INITIAL_BOOKINGS);
  const [activeTab, setActiveTab] = useState<"orders" | "bookings">("orders");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<BookingStatus | "All">(
    "All",
  );
  const [typeFilter, setTypeFilter] = useState<ItemType | "All">("All");
  const [payFilter, setPayFilter] = useState<PaymentStatus | "All">("All");
  const [modeFilter, setModeFilter] = useState<PayMode | "All">("All");
  const [sortBy, setSortBy] = useState<
    "newest" | "oldest" | "amount-high" | "amount-low"
  >("newest");

  const { data, isLoading, error, refetch } = useProducerOrder();

  console.log(data, "d");

  const handleUpdate = useCallback(
    (id: string, changes: Partial<ProducerBooking>) => {
      setBookings((prev) =>
        prev.map((b) => (b.id === id ? { ...b, ...changes } : b)),
      );
    },
    [],
  );

  const handleOrderUpdate = useCallback(
    (orderId: string, changes: Partial<ProductionOrder>) => {
      updateOrder(orderId, changes);
    },
    [updateOrder],
  );

  const bulkStartOrder = useCallback(
    (orderId: string) => {
      const order = orders.find((o) => o.orderId === orderId);
      if (!order) return;
      const toStart = order.subBookings.filter(
        (s) => s.status === "Confirmed" || s.status === "Pending",
      );
      toStart.forEach((sub) =>
        updateSubBooking(orderId, sub.subId, {
          status: "In Progress",
          handoverVerified: true,
        }),
      );
      toast.success(
        `🎬 ${toStart.length} session${toStart.length > 1 ? "s" : ""} started for "${order.project}" — all agencies activated!`,
      );
    },
    [orders, updateSubBooking],
  );

  const bulkCloseOrder = useCallback(
    (orderId: string) => {
      const order = orders.find((o) => o.orderId === orderId);
      if (!order) return;
      const toClose = order.subBookings.filter(
        (s) => s.status === "In Progress",
      );
      toClose.forEach((sub) =>
        updateSubBooking(orderId, sub.subId, {
          status: "Completed",
          closeVerified: true,
          paymentStatus: "Fully Paid",
        }),
      );
      toast.success(
        `✅ ${toClose.length} session${toClose.length > 1 ? "s" : ""} closed for "${order.project}" — wrap done!`,
      );
    },
    [orders, updateSubBooking],
  );

  const counts = useMemo(() => {
    const c: Record<string, number> = { All: bookings.length };
    bookings.forEach((b) => {
      c[b.status] = (c[b.status] || 0) + 1;
    });
    return c;
  }, [bookings]);

  const totalSpent = useMemo(
    () =>
      bookings
        .filter((b) => b.payment === "Paid")
        .reduce((s, b) => s + b.amount, 0),
    [bookings],
  );
  const totalOrdersValue = useMemo(
    () => orders.reduce((s, o) => s + o.advancePaid, 0),
    [orders],
  );
  const pendingCount = counts["Pending"] || 0;
  const pendingOrders = orders.filter(
    (o) => o.overallStatus === "Pending" || o.overallStatus === "Partial",
  ).length;
  const activeFilters = [
    typeFilter !== "All",
    payFilter !== "All",
    modeFilter !== "All",
  ].filter(Boolean).length;

  const filtered = useMemo(() => {
    let result = bookings.filter((b) => {
      if (statusFilter !== "All" && b.status !== statusFilter) return false;
      if (typeFilter !== "All" && b.itemType !== typeFilter) return false;
      if (payFilter !== "All" && b.payment !== payFilter) return false;
      if (modeFilter !== "All" && b.payMode !== modeFilter) return false;
      if (search) {
        const q = search.toLowerCase();
        return (
          b.id.toLowerCase().includes(q) ||
          b.agency.toLowerCase().includes(q) ||
          b.project.toLowerCase().includes(q) ||
          b.item.toLowerCase().includes(q)
        );
      }
      return true;
    });
    result.sort((a, b) => {
      if (sortBy === "amount-high") return b.amount - a.amount;
      if (sortBy === "amount-low") return a.amount - b.amount;
      if (sortBy === "oldest") return a.id.localeCompare(b.id);
      return b.id.localeCompare(a.id);
    });
    return result;
  }, [
    bookings,
    search,
    statusFilter,
    typeFilter,
    payFilter,
    modeFilter,
    sortBy,
  ]);

  const filteredOrders = useMemo(() => {
    let result = orders;
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (o) =>
          o.orderId.toLowerCase().includes(q) ||
          o.project.toLowerCase().includes(q) ||
          o.subBookings.some(
            (s) =>
              s.agencyName.toLowerCase().includes(q) ||
              s.items.some((i) => i.name.toLowerCase().includes(q)),
          ),
      );
    }
    if (statusFilter !== "All") {
      result = result.filter((o) => {
        if (statusFilter === "Pending")
          return o.overallStatus === "Pending" || o.overallStatus === "Partial";
        if (statusFilter === "Confirmed")
          return o.overallStatus === "Confirmed";
        if (statusFilter === "In Progress")
          return o.overallStatus === "In Progress";
        if (statusFilter === "Completed")
          return o.overallStatus === "Completed";
        if (statusFilter === "Cancelled")
          return o.overallStatus === "Cancelled";
        return true;
      });
    }
    return result;
  }, [orders, search, statusFilter]);

  const clearFilters = () => {
    setSearch("");
    setStatusFilter("All");
    setTypeFilter("All");
    setPayFilter("All");
    setModeFilter("All");
  };

  return (
    <>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');`}</style>

      <div
        style={{ fontFamily: "'Inter', sans-serif" }}
        className="min-h-full bg-[#f5f5fa] p-6 space-y-4"
      >
        {/* ── Page Header ── */}
        <div className="flex items-center justify-between">
          <div>
            <h1
              className="text-[20px] text-[#1a1a2e] leading-tight"
              style={{ fontWeight: 700 }}
            >
              My Bookings & Orders
            </h1>
            <p className="text-[12px] text-[#8888aa] mt-1">
              Track cart orders across agencies and individual bookings — all in
              one place
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              className="h-8 text-[11px] rounded-lg border-[#ddd] gap-1.5 text-[#555]"
              onClick={() => toast.success("Exporting as CSV…")}
            >
              <Download className="h-3.5 w-3.5" /> Export
            </Button>
            <Button
              size="sm"
              className="h-8 text-[11px] rounded-lg bg-[#1a1a2e] hover:bg-[#2a2a3e] gap-1.5 px-3.5"
            >
              <span className="text-white" style={{ fontWeight: 600 }}>
                Browse Marketplace
              </span>
              <ArrowUpRight className="h-3.5 w-3.5 text-white" />
            </Button>
          </div>
        </div>

        {/* ── Stats Cards ── */}
        <div className="grid grid-cols-4 gap-3">
          {[
            {
              label: "Total Orders Value",
              value: formatINR(totalOrdersValue + totalSpent),
              icon: <IndianRupee className="h-4 w-4 text-blue-600" />,
              iconBg: "bg-blue-50",
              trend: `${orders.length} orders + ${bookings.length} bookings`,
              trendUp: true,
            },
            {
              label: "Cart Orders",
              value: String(orders.length),
              icon: <ShoppingBag className="h-4 w-4 text-indigo-600" />,
              iconBg: "bg-indigo-50",
              trend: `${orders.reduce((s, o) => s + o.totalAgencies, 0)} total agencies`,
              trendUp: true,
            },
            {
              label: "Awaiting Confirmation",
              value: String(pendingOrders + pendingCount),
              icon: <AlertCircle className="h-4 w-4 text-amber-500" />,
              iconBg: "bg-amber-50",
              trend:
                pendingOrders > 0
                  ? `${pendingOrders} orders pending`
                  : "All orders confirmed",
              trendUp: pendingOrders === 0,
            },
            {
              label: "Active Right Now",
              value: String(
                (counts["In Progress"] || 0) +
                  orders.filter((o) => o.overallStatus === "In Progress")
                    .length,
              ),
              icon: <Activity className="h-4 w-4 text-violet-600" />,
              iconBg: "bg-violet-50",
              trend: "Sessions in progress",
              trendUp: true,
            },
          ].map((card) => (
            <div
              key={card.label}
              className="bg-white rounded-xl border border-[#ebebf5] p-4 flex items-center gap-3"
            >
              <div
                className={cn(
                  "h-10 w-10 rounded-lg flex items-center justify-center shrink-0",
                  card.iconBg,
                )}
              >
                {card.icon}
              </div>
              <div className="flex-1 min-w-0">
                <p
                  className="text-[10px] text-[#8888aa] uppercase tracking-wide"
                  style={{ fontWeight: 600 }}
                >
                  {card.label}
                </p>
                <p
                  className="text-[20px] text-[#1a1a2e] mt-0.5 leading-none"
                  style={{ fontWeight: 700 }}
                >
                  {card.value}
                </p>
                <p
                  className={cn(
                    "text-[10px] mt-1 flex items-center gap-1",
                    card.trendUp ? "text-emerald-600" : "text-amber-600",
                  )}
                >
                  {card.trendUp ? (
                    <TrendingUp className="h-3 w-3" />
                  ) : (
                    <AlertCircle className="h-3 w-3" />
                  )}
                  {card.trend}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* ── Search + Filters ── */}
        <div className="bg-white rounded-xl border border-[#ebebf5] p-3.5 space-y-3">
          <div className="flex items-center gap-2.5">
            <div className="flex-1 flex items-center gap-2 border border-[#e0e0ec] rounded-lg px-3 h-8 bg-[#fafafc] focus-within:border-[#8888bb] transition-colors">
              <Search className="h-3.5 w-3.5 text-[#9b9bac] shrink-0" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={
                  activeTab === "orders"
                    ? "Search orders, agencies, items, project…"
                    : "Search by agency, project, item, booking ID…"
                }
                className="bg-transparent text-[12px] text-[#1a1a2e] placeholder:text-[#bbbbc8] outline-none flex-1"
                style={{ fontFamily: "'Inter', sans-serif" }}
              />
              {search && (
                <button
                  onClick={() => setSearch("")}
                  className="text-[#bbb] hover:text-[#666]"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>

            {activeTab === "bookings" && (
              <>
                {(
                  [
                    {
                      label: "Inventory Type",
                      options: [
                        "All",
                        "Equipment",
                        "Location",
                        "Vehicle",
                        "Costume",
                        "Props",
                        "Studio",
                      ],
                      val: typeFilter,
                      set: setTypeFilter,
                    },
                    {
                      label: "Payment",
                      options: ["All", "Paid", "Unpaid", "Partial", "Refunded"],
                      val: payFilter,
                      set: setPayFilter,
                    },
                    {
                      label: "Pay Mode",
                      options: ["All", "Online", "Cash"],
                      val: modeFilter,
                      set: setModeFilter,
                    },
                  ] as const
                ).map((f) => (
                  <div key={f.label} className="relative">
                    <select
                      value={f.val}
                      onChange={(e) =>
                        (f.set as (v: any) => void)(e.target.value)
                      }
                      className={cn(
                        "appearance-none h-8 pl-2.5 pr-7 text-[11px] border rounded-lg bg-white outline-none cursor-pointer transition-colors",
                        f.val !== "All"
                          ? "border-[#1a1a2e] text-[#1a1a2e]"
                          : "border-[#e0e0ec] text-[#666] hover:border-[#bbbbd8]",
                      )}
                      style={{
                        fontFamily: "'Inter', sans-serif",
                        fontWeight: f.val !== "All" ? 500 : 400,
                      }}
                    >
                      {f.options.map((o) => (
                        <option key={o} value={o}>
                          {o === "All" ? f.label : o}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="h-3 w-3 text-[#9b9bac] absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                ))}
              </>
            )}

            <div className="relative">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="appearance-none h-8 pl-2.5 pr-7 text-[11px] text-[#666] border border-[#e0e0ec] rounded-lg bg-white outline-none cursor-pointer hover:border-[#bbbbd8]"
                style={{ fontFamily: "'Inter', sans-serif" }}
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="amount-high">Amount: High</option>
                <option value="amount-low">Amount: Low</option>
              </select>
              <ChevronDown className="h-3 w-3 text-[#9b9bac] absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>

            {(activeFilters > 0 || search) && (
              <button
                onClick={clearFilters}
                className="flex items-center gap-1 text-[10px] text-red-500 hover:text-red-700 transition-colors px-2 py-1 rounded-lg hover:bg-red-50"
              >
                <XCircle className="h-3 w-3" /> Clear
              </button>
            )}
          </div>

          {/* Status Tabs */}
          <div className="flex items-center gap-1">
            {(
              [
                "All",
                "Pending",
                "Confirmed",
                "In Progress",
                "Completed",
                "Cancelled",
              ] as const
            ).map((s) => {
              const cnt =
                activeTab === "orders"
                  ? s === "All"
                    ? orders.length
                    : orders.filter((o) => {
                        if (s === "Pending")
                          return (
                            o.overallStatus === "Pending" ||
                            o.overallStatus === "Partial"
                          );
                        return o.overallStatus === s;
                      }).length
                  : s === "All"
                    ? bookings.length
                    : counts[s] || 0;
              const active = statusFilter === s;
              return (
                <button
                  key={s}
                  onClick={() => setStatusFilter(s)}
                  className={cn(
                    "inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] transition-all",
                    active
                      ? "bg-[#1a1a2e] text-white shadow-sm"
                      : "text-[#666] hover:bg-[#f0f0f8]",
                  )}
                  style={{ fontWeight: active ? 600 : 400 }}
                >
                  {s !== "All" && (
                    <span
                      className={cn(
                        "h-1.5 w-1.5 rounded-full",
                        STATUS_CFG[s]?.dot,
                      )}
                    />
                  )}
                  {s}
                  <span
                    className={cn(
                      "inline-flex items-center justify-center h-4 min-w-[16px] px-1 rounded text-[9px]",
                      active
                        ? "bg-white/20 text-white"
                        : "bg-[#ebebf5] text-[#888]",
                    )}
                    style={{ fontWeight: 500 }}
                  >
                    {cnt}
                  </span>
                </button>
              );
            })}

            {(pendingOrders > 0 || pendingCount > 0) && (
              <div className="ml-auto flex items-center gap-1.5 text-[10px] text-amber-600 bg-amber-50 border border-amber-200 rounded-lg px-2 py-1">
                <CircleDot className="h-3 w-3" />
                {pendingOrders + pendingCount} awaiting confirmation
              </div>
            )}
          </div>
        </div>

        {/* ── Table (Selected Element) ── */}
        <div className="bg-white rounded-xl border border-[#ebebf5] overflow-hidden">
          {/* Tab Switcher Header */}
          <div className="px-4 py-2.5 border-b border-[#f0f0f8] flex items-center gap-3">
            <div className="flex items-center bg-[#f4f4fa] rounded-lg p-0.5 gap-0.5">
              {/* Cart Orders Tab */}
              <button
                onClick={() => setActiveTab("orders")}
                className={cn(
                  "flex items-center gap-1.5 px-3 py-1.5 rounded-md text-[11px] transition-all",
                  activeTab === "orders"
                    ? "bg-white text-[#1a1a2e] shadow-sm"
                    : "text-[#8888aa] hover:text-[#555]",
                )}
                style={{ fontWeight: activeTab === "orders" ? 600 : 400 }}
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                Cart Orders
                <span
                  className={cn(
                    "inline-flex items-center justify-center h-4 min-w-[16px] px-1 rounded text-[9px]",
                    activeTab === "orders"
                      ? "bg-[#1a1a2e] text-white"
                      : "bg-[#e8e8f5] text-[#888]",
                  )}
                  style={{ fontWeight: 600 }}
                >
                  {filteredOrders.length}
                </span>
              </button>

              {/* Single Bookings Tab */}
              <button
                onClick={() => setActiveTab("bookings")}
                className={cn(
                  "flex items-center gap-1.5 px-3 py-1.5 rounded-md text-[11px] transition-all",
                  activeTab === "bookings"
                    ? "bg-white text-[#1a1a2e] shadow-sm"
                    : "text-[#8888aa] hover:text-[#555]",
                )}
                style={{ fontWeight: activeTab === "bookings" ? 600 : 400 }}
              >
                <Calendar className="h-3.5 w-3.5" />
                Single Bookings
                <span
                  className={cn(
                    "inline-flex items-center justify-center h-4 min-w-[16px] px-1 rounded text-[9px]",
                    activeTab === "bookings"
                      ? "bg-[#1a1a2e] text-white"
                      : "bg-[#e8e8f5] text-[#888]",
                  )}
                  style={{ fontWeight: 600 }}
                >
                  {filtered.length}
                </span>
              </button>
            </div>

            {/* Description */}
            <p className="text-[10px] text-[#aaa]">
              {activeTab === "orders"
                ? "Multi-agency consolidated orders from cart checkout — with per-agency OTP & status tracking"
                : "Individual single-item bookings with agency OTP verification"}
            </p>

            <p className="ml-auto text-[11px] text-[#8888aa]">
              Showing{" "}
              <span className="text-[#1a1a2e]" style={{ fontWeight: 600 }}>
                {activeTab === "orders"
                  ? filteredOrders.length
                  : filtered.length}
              </span>{" "}
              of{" "}
              <span className="text-[#1a1a2e]" style={{ fontWeight: 600 }}>
                {activeTab === "orders" ? orders.length : bookings.length}
              </span>{" "}
              {activeTab === "orders" ? "orders" : "bookings"}
            </p>
          </div>

          {/* ── Shoot Day Command Center ── */}
          {activeTab === "orders" && (
            <ShootDayCommandCenter
              orders={filteredOrders}
              onBulkStart={bulkStartOrder}
              onBulkClose={bulkCloseOrder}
            />
          )}

          {/* ── Cart Orders Table ── */}
          {activeTab === "orders" && (
            <table className="w-full">
              <thead>
                <tr className="border-b border-[#f0f0f8] bg-[#fafafc]">
                  <th className="w-8 pl-4" />
                  {[
                    "ORDER ID",
                    "PROJECT",
                    "AGENCIES",
                    "ITEMS",
                    "DATE RANGE",
                    "TOTAL",
                    "STATUS",
                    "PAYMENT",
                    "MODE",
                  ].map((h) => (
                    <th
                      key={h}
                      className="px-3 py-2.5 text-left text-[9px] text-[#9b9bac] tracking-wider"
                      style={{ fontWeight: 600 }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredOrders.length > 0 ? (
                  filteredOrders.map((o) => (
                    <OrderRow
                      key={o.orderId}
                      order={o}
                      onUpdate={handleOrderUpdate}
                    />
                  ))
                ) : (
                  <tr>
                    <td colSpan={10} className="text-center py-20">
                      <div className="flex flex-col items-center gap-3">
                        <div className="h-12 w-12 rounded-xl bg-[#f0f0f8] flex items-center justify-center">
                          <ShoppingBag className="h-5 w-5 text-[#bbbbc8]" />
                        </div>
                        <div>
                          <p
                            className="text-[13px] text-[#666]"
                            style={{ fontWeight: 500 }}
                          >
                            No cart orders found
                          </p>
                          <p className="text-[11px] text-[#9b9bac] mt-1">
                            Add multiple items to cart and check out to create
                            an order
                          </p>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-8 text-[11px] rounded-lg mt-1"
                          onClick={clearFilters}
                        >
                          Clear filters
                        </Button>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}

          {/* ── Single Bookings Table ── */}
          {activeTab === "bookings" && (
            <table className="w-full">
              <thead>
                <tr className="border-b border-[#f0f0f8] bg-[#fafafc]">
                  <th className="w-8 pl-4" />
                  {[
                    "BOOKING ID",
                    "AGENCY",
                    "PROJECT",
                    "ITEM BOOKED",
                    "SHOOT DATE",
                    "AMOUNT",
                    "STATUS",
                    "PAYMENT",
                    "PAY MODE",
                  ].map((h) => (
                    <th
                      key={h}
                      className="px-3 py-2.5 text-left text-[9px] text-[#9b9bac] tracking-wider"
                      style={{ fontWeight: 600 }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.length > 0 ? (
                  filtered.map((b) => (
                    <BookingRow
                      key={b.id}
                      booking={b}
                      onUpdate={handleUpdate}
                    />
                  ))
                ) : (
                  <tr>
                    <td colSpan={10} className="text-center py-20">
                      <div className="flex flex-col items-center gap-3">
                        <div className="h-12 w-12 rounded-xl bg-[#f0f0f8] flex items-center justify-center">
                          <Search className="h-5 w-5 text-[#bbbbc8]" />
                        </div>
                        <div>
                          <p
                            className="text-[13px] text-[#666]"
                            style={{ fontWeight: 500 }}
                          >
                            No bookings found
                          </p>
                          <p className="text-[11px] text-[#9b9bac] mt-1">
                            Try adjusting your search or filters
                          </p>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-8 text-[11px] rounded-lg mt-1"
                          onClick={clearFilters}
                        >
                          Clear all filters
                        </Button>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </>
  );
}
