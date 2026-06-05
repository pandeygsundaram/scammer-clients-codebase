import { MediaType } from "@/lib/api/bookingDeadline";

export type DayKey = "mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun";

export type DailyPricing = {
  id?: string;
  day: string;
  price_multiplier:  number;
};

export type BulkDayPayload = {
  media_type: MediaType;
  days: {
    id?: string;
    day: string;
    price_multiplier: string;
  }[];
};

export interface FestivalFormState {
  name: string;
  start_date: string;
  end_date: string;
  price_increase: string;
}

export interface UIScheduleEntry {
  id: string;
  name: string;
  start_date: string;
  end_date: string | null;
  price_multiplier: number;
  deadline_date: string | null;
  is_expired: boolean;
  is_active: boolean;
  status: "upcoming" | "expired" | "archived";
  isOptimistic?: boolean;
}

export interface SpecialSurcharge {
  id: string;
  label: string;
  startDate: string;
  endDate: string;
  multiplier: number;
  active: boolean;
}

export type DurationType =
  | "Weekly"
  | "Bi-Weekly"
  | "Monthly"
  | "Bi-Monthly"
  | "Quarterly"
  | "Half Yearly"
  | "Annual/Yearbook";

  import type { BookingDeadlineConfig } from '@/lib/api/issuePricing';
import { PublicationDetailsData } from "../newspaper/PublicationDetails";



export interface UIScheduleEntry {
  id: string;
  name: string;
  start_date: string;
  end_date: string | null;
  price_multiplier: number;
  deadline_date: string | null;
  is_expired: boolean;
  is_active: boolean;
  status: 'upcoming' | 'expired' | 'archived';
  isOptimistic?: boolean;
}

export interface SpecialSurcharge {
  id: string;
  label: string;
  startDate: string;
  endDate: string;
  multiplier: number;
  active: boolean;
}

export interface DeadlineInfo {
  str: string;
  isPast: boolean;
}

export interface MagazinePricingRulesProps {
  agencyReady?: boolean;
  publicationData?:PublicationDetailsData
}

export interface EditionFormState {
  name: string;
  date: Date | undefined;
  multiplier: string;
}

export interface EditionEditState {
  id: string | null;
  name: string;
  date: Date | undefined;
  multiplier: string;
}

export interface SurchargeFormState {
  label: string;
  start: Date | undefined;
  end: Date | undefined;
  multiplier: number | 1;
  startOpen: boolean;
  endOpen: boolean;
}

export type BookingDeadlineState = BookingDeadlineConfig | null;
