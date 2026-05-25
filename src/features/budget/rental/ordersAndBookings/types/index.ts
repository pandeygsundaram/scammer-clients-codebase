import { BookingStatus } from "@/features/rental/studio/types/addStudio";
import { PaymentMode } from "@/store/useOrders";

export type PaymentStatus = "Paid" | "Unpaid" | "Partial" | "Refunded";

export type ItemType =
  | "Equipment"
  | "Location"
  | "Vehicle"
  | "Costume"
  | "Props"
  | "Studio";

export interface CallSheet {
  shift: "Morning" | "Afternoon" | "Night" | "Full Day";
  reportingTime: string;
  wrapTime: string;
  location: string;
  notes?: string;
}

export interface ProducerBooking {
  id: string;
  bookingType: "Online Booking" | "Manual";
  agency: string;
  agencyContact: string;
  agencyEmail: string;
  agencyPhone: string;
  project: string;
  item: string;
  itemType: ItemType;
  itemSubType: string;
  itemId: string;
  sessionDate: string;
  sessionTime: string;
  sessionHours: number;
  amount: number;
  status: BookingStatus;
  payment: PaymentStatus;
  payMode: PaymentMode;
  location: string;
  notes: string;
  callSheet: CallSheet;
  orderDate: string;
  invoiceGenerated: boolean;
  bookingOTPVerified: boolean;
  closeOTPPending: boolean;
  bookingOTP: string;
  closeOTP: string;
  rating?: number;
}
