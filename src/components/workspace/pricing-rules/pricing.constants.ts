import type { DayKey, DurationType } from "./pricing.types";
import type {  SpecialSurcharge } from './pricing.types';
export const DAYS_OF_WEEK: {
  key: DayKey;
  backendKey: DayKey;
  label: string;
  short: string;
}[] = [
  { key: "mon", backendKey: "mon", label: "Monday", short: "Mon" },
  { key: "tue", backendKey: "tue", label: "Tuesday", short: "Tue" },
  { key: "wed", backendKey: "wed", label: "Wednesday", short: "Wed" },
  { key: "thu", backendKey: "thu", label: "Thursday", short: "Thu" },
  { key: "fri", backendKey: "fri", label: "Friday", short: "Fri" },
  { key: "sat", backendKey: "sat", label: "Saturday", short: "Sat" },
  { key: "sun", backendKey: "sun", label: "Sunday", short: "Sun" },
];






export const MEDIA_TYPE = 'magazine' as const;

export const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

export const DURATION_OPTIONS: {
  value: DurationType;
  label: string;
  desc: string;
  description: string;
}[] = [
  {
    value: 'Weekly',
    label: 'Weekly',
    desc: '52 issues/year',
    description: '52 issues per year, every 7 days',
  },
  {
    value: 'Bi-Weekly',
    label: 'Bi-Weekly',
    desc: '26 issues/year',
    description: '26 issues per year, every 14 days',
  },
  {
    value: 'Monthly',
    label: 'Monthly',
    desc: '12 issues/year',
    description: '12 issues per year, one per calendar month',
  },
  {
    value: 'Bi-Monthly',
    label: 'Bi-Monthly',
    desc: '6 issues/year',
    description: '6 issues per year, every 2 months',
  },
  {
    value: 'Quarterly',
    label: 'Quarterly',
    desc: '4 issues/year',
    description: '4 issues per year, every 3 months',
  },
  {
    value: 'Half Yearly',
    label: 'Half Yearly',
    desc: '2 issues/year',
    description: '2 issues per year, every 6 months',
  },
  {
    value: 'Annual/Yearbook',
    label: 'Annual / Yearbook',
    desc: '1 issue/year',
    description: '1 special edition per year',
  },
];

export const DEFAULT_DURATION_TYPE: DurationType = 'Monthly';



export const BASE_EXAMPLE_PRICE = 100000;

export const PUBLICATION_SCHEDULE_OPTIONS = [
  {
    value: "daily",
    label: "Daily",
    desc: "365 issues/year",
    description: "Published every day",
  },
  {
    value: "daily_morning",
    label: "Daily Morning",
    desc: "365 morning issues/year",
    description: "Morning edition published daily",
  },
  {
    value: "daily_evening",
    label: "Daily Evening",
    desc: "365 evening issues/year",
    description: "Evening edition published daily",
  },
  {
    value: "weekly",
    label: "Weekly",
    desc: "52 issues/year",
    description: "52 issues per year, every 7 days",
  },
  {
    value: "bi_weekly",
    label: "Bi-Weekly",
    desc: "26 issues/year",
    description: "26 issues per year, every 14 days",
  },
  {
    value: "fortnightly",
    label: "Fortnightly",
    desc: "24 issues/year",
    description: "24 issues per year, every 15 days",
  },
  {
    value: "monthly",
    label: "Monthly",
    desc: "12 issues/year",
    description: "12 issues per year, one per calendar month",
  },
  {
    value: "bi_monthly",
    label: "Bi-Monthly",
    desc: "6 issues/year",
    description: "6 issues per year, every 2 months",
  },
  {
    value: "quaterly",
    label: "Quarterly",
    desc: "4 issues/year",
    description: "4 issues per year, every 3 months",
  },
  {
    value: "half_yearly",
    label: "Half Yearly",
    desc: "2 issues/year",
    description: "2 issues per year, every 6 months",
  },
  {
    value: "annual",
    label: "Annual",
    desc: "1 issue/year",
    description: "1 issue per year",
  },
  {
    value: "special",
    label: "Special Edition",
    desc: "Event-based",
    description: "Special or event-based publication schedule",
  },
] as const;
export const NEWSPAPER_SCHEDULE_OPTIONS = [
  {
    value: "daily",
    label: "Daily",
    desc: "365 Edition/year",
    description: "Published every day",
  },
  {
    value: "weekly",
    label: "Weekly",
    desc: "52 Edition/year",
    description: "52 editions per year, every 7 days",
  },
  {
    value: "bi_weekly",
    label: "Bi-Weekly (Every 2)",
    desc: "26 Edition/year",
    description: "26 editions per year, every 2 weeks",
  },
  {
    value: "monthly",
    label: "Monthly",
    desc: "12 Edition/year",
    description: "12 editions per year, one per calendar month",
  },
  {
    value: "bi_monthly",
    label: "Bi monthly (Every 2)",
    desc: "6 Edition/year",
    description: "6 editions per year, every 2 months",
  },
  {
    value: "quaterly",
    label: "Quarterly",
    desc: "4 Edition/year",
    description: "4 editions per year, every 3 months",
  },
  {
    value: "half_yearly",
    label: "Half Yearly",
    desc: "2 Edition/year",
    description: "2 editions per year, every 6 months",
  },
  {
    value: "annual",
    label: "Annual/yearbook",
    desc: "1 Edition/year",
    description: "1 edition per year",
  },
] as const;

export type PublicationSchedule =
  (typeof PUBLICATION_SCHEDULE_OPTIONS)[number]["value"];