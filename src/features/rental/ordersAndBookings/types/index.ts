import { BookingStatus, PaymentStatus } from "../../studio/types/addStudio";

export type InventoryType =
  | "Studio"
  | "Equipment"
  | "Vehicle"
  | "Location"
  | "Prop"
  | "Costume";

export type PaymentMethod = "Online" | "Cash";

export interface BookingLineItem {
  id: string;
  type: InventoryType;
  name: string;
  location: string;
  rate: string;
  rateNum: number;
}

export interface OrderBooking {
  id: string;
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  clientCompany: string;
  projectName: string;
  inventoryType: InventoryType;
  inventoryId: string;
  inventoryName: string;
  inventoryLocation: string;
  date: string;
  endDate?: string;
  startTime: string;
  endTime: string;
  duration: string;
  amount: string;
  amountNum: number;
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  paymentMethod: PaymentMethod;
  bookingOTP: string;
  closeOTP: string;
  bookingOTPVerified: boolean;
  closeOTPVerified: boolean;
  notes: string;
  createdAt: string;
  engineer?: string;
  source?: "manual" | "online";
  sessionStartedAt?: string;
  callShift?: string;
  callShifts?: string[];
  items?: BookingLineItem[];
}
