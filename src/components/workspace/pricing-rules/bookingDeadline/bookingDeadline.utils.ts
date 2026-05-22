import {
  DAYS_OF_WEEK,
  DayKey,
  DeadlineItem,
  LeadTime,
} from "@/lib/api/bookingDeadline";

export const DEFAULT_TIME = "17:00";

export function getDefaultDeadline(): DeadlineItem[] {
  return DAYS_OF_WEEK.map((day) => ({
    publication_day: day.key,
    lead_time:
      day.key === "sat" || day.key === "sun"
        ? "2_day_before"
        : "1_day_before",
    cutoff_time:
      day.key === "sat" || day.key === "sun" ? "14:00" : DEFAULT_TIME,
  }));
}

export function getLeadDays(leadTime: LeadTime) {
  const map: Record<LeadTime, number> = {
    same_day: 0,
    "1_day_before": 1,
    "2_day_before": 2,
    "3_day_before": 3,
    "4_day_before": 4,
    "5_day_before": 5,
    "1_week_before": 7,
  };

  return map[leadTime] ?? 1;
}

export function formatLeadLabel(leadTime: LeadTime) {
  const map: Record<LeadTime, string> = {
    same_day: "Same day",
    "1_day_before": "1 day before",
    "2_day_before": "2 days before",
    "3_day_before": "3 days before",
    "4_day_before": "4 days before",
    "5_day_before": "5 days before",
    "1_week_before": "1 week before",
  };

  return map[leadTime] ?? "1 day before";
}

export function formatTime(time: string) {
  if (!time) return "";

  const [hour, minute] = time.split(":").map(Number);
  const date = new Date();
  date.setHours(hour, minute);

  return date.toLocaleTimeString("en-IN", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

export function getSubmitByDay(publicationDay: DayKey, leadTime: LeadTime) {
  const index = DAYS_OF_WEEK.findIndex((day) => day.key === publicationDay);
  const submitIndex = (index - getLeadDays(leadTime) + 7) % 7;

  return DAYS_OF_WEEK[submitIndex];
}