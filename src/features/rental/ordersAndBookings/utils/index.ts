import { BookingStatus, PaymentStatus } from "../../studio/types/addStudio";
import {
  amounts,
  clients,
  dates,
  engineers,
  EQUIPMENT_BUNDLES,
  inventoryItems,
  notesArr,
  payStatuses,
  projects,
  statuses,
  timeSlots,
} from "../config";
import { BookingLineItem, OrderBooking, PaymentMethod } from "../types";

export function generateAllBookings(): OrderBooking[] {
  const bookings: OrderBooking[] = [];
  let counter = 1;

  for (let i = 0; i < 42; i++) {
    const inv = inventoryItems[i % inventoryItems.length];
    const client = clients[i % clients.length];
    const ts = timeSlots[i % timeSlots.length];
    const seed = i * 7 + 13;

    const status: BookingStatus =
      i < 3
        ? "In Progress"
        : i < 8
          ? "Confirmed"
          : i < 14
            ? "Pending"
            : i < 28
              ? "Completed"
              : i < 35
                ? "Confirmed"
                : statuses[seed % statuses.length];

    const payStat: PaymentStatus =
      status === "Cancelled"
        ? "Refunded"
        : status === "Completed"
          ? "Paid"
          : status === "In Progress"
            ? "Paid"
            : payStatuses[seed % payStatuses.length];

    let amt = amounts[(seed + i) % amounts.length];

    // Multi-item Equipment bundle (every 3rd equipment booking)
    let bundleItems: BookingLineItem[] | undefined;
    if (inv.type === "Equipment" && i % 3 === 0) {
      const bundleIdx = seed % EQUIPMENT_BUNDLES.length;
      bundleItems = EQUIPMENT_BUNDLES[bundleIdx];
      const hasMD = i % 4 === 0;
      const days = hasMD ? 2 + (seed % 4) + 1 : 1;
      amt = bundleItems.reduce((s, b) => s + b.rateNum, 0) * days;
    }
    const invId = bundleItems ? bundleItems[0].id : inv.id;
    const invName = bundleItems ? bundleItems[0].name : inv.name;
    const invLoc = bundleItems ? bundleItems[0].location : inv.location;

    // Assign payment method — roughly 40% cash, 60% online
    const payMethod: PaymentMethod = (seed + i) % 5 < 2 ? "Cash" : "Online";

    // Generate 6-digit OTPs for cash payments
    const genOTP = (s: number) =>
      String(100000 + ((s * 9301 + 49297) % 900000));
    const bOTP = payMethod === "Cash" ? genOTP(seed + i * 3) : "";
    const cOTP = payMethod === "Cash" ? genOTP(seed + i * 7 + 1) : "";

    // For completed cash orders, both OTPs are verified
    const bOTPVerified =
      payMethod === "Cash" &&
      (status === "Completed" ||
        status === "In Progress" ||
        status === "Confirmed");
    const cOTPVerified = payMethod === "Cash" && status === "Completed";

    bookings.push({
      id: `ORD-${String(counter).padStart(4, "0")}`,
      clientName: client.name,
      clientEmail: client.email,
      clientPhone: client.phone,
      clientCompany: client.company,
      projectName: projects[i % projects.length],
      inventoryType: inv.type,
      inventoryId: invId,
      inventoryName: invName,
      inventoryLocation: invLoc,
      date: dates[i % dates.length],
      // ~25% of bookings are multi-day (2-5 days), mainly Studios/Equipment/Vehicles
      endDate:
        i % 4 === 0 &&
        (inv.type === "Studio" ||
          inv.type === "Equipment" ||
          inv.type === "Vehicle")
          ? (() => {
              const d = new Date(dates[i % dates.length]);
              d.setDate(d.getDate() + (2 + (seed % 4))); // 2–5 days later
              return d.toISOString().split("T")[0];
            })()
          : undefined,
      startTime: ts.start,
      endTime: ts.end,
      duration:
        i % 4 === 0 &&
        (inv.type === "Studio" ||
          inv.type === "Equipment" ||
          inv.type === "Vehicle")
          ? `${2 + (seed % 4) + 1} days`
          : ts.dur,
      amount: `₹${amt.toLocaleString("en-IN")}`,
      amountNum: amt,
      items: bundleItems,
      status,
      paymentStatus: payStat,
      paymentMethod: payMethod,
      bookingOTP: bOTP,
      closeOTP: cOTP,
      bookingOTPVerified: bOTPVerified,
      closeOTPVerified: cOTPVerified,
      notes: notesArr[i % notesArr.length],
      createdAt: dates[Math.max(0, (i % dates.length) - 3)] || "2026-01-10",
      engineer: i % 3 === 0 ? engineers[i % engineers.length] : undefined,
      source: (seed + i) % 3 === 0 ? "manual" : "online",
      // Equipment bookings: every 4th (i%4===0) gets a split double-shift, rest get single round-robin
      callShift:
        inv.type === "Equipment" && i % 4 !== 0
          ? (["regular", "afternoon", "night", "early"] as const)[i % 4]
          : undefined,
      callShifts:
        inv.type === "Equipment" && i % 4 === 0
          ? ["regular", "night"]
          : undefined,
    });
    counter++;
  }

  return bookings;
}
