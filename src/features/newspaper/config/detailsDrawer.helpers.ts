import type { AdFormat } from '@/types/newspaper';
import type { AdFormat as APIAdFormat } from '@/lib/api/adFormats';
import { CUSTOM_SENTINEL, EnrichedAdFormat, FormatGroup, PublicationDeadline } from './types';

export const getCategoryName = (category: any): string => {
  if (!category) return '';
  if (typeof category === 'string') return category;
  if (typeof category === 'object') return category.name || category.label || category.title || '';
  return String(category);
};

export const getCategoryLower = (category: any): string => getCategoryName(category).toLowerCase();

export const formatDimStr = (dim: string | undefined): string => {
  if (!dim) return '';
  const normalized = dim.replace(/\s*[x×*]\s*/gi, ' × ');
  const parts = normalized.split('×').map((p) => p.trim());
  if (parts.length === 2) return `${parts[0]} cm × ${parts[1]} cm`;
  return normalized;
};

export const isCustomFmt = (fmt: AdFormat | APIAdFormat | EnrichedAdFormat) =>
  fmt.format_type === 'custom' || !!(fmt.custom_dimensions?.length);


  type SampleImage = {
  id:string;
  image: string;
};
export function getFormatImages(format: AdFormat | APIAdFormat | EnrichedAdFormat | undefined): SampleImage[] {
  if (!format) return [];

  if (Array.isArray((format as any).images) && (format as any).images.length > 0) {
    return (format as any).images.filter(Boolean);
  }

  if (Array.isArray((format as any).ad_format_image) && (format as any).ad_format_image.length > 0) {
    return (format as any).ad_format_image.filter(Boolean);
  }

  if (format.image) return [{ id: 'default', image: format.image }];
  return [];
}

export const getFormatDisplayName = (format: AdFormat | EnrichedAdFormat): string => {
  if (format.id === CUSTOM_SENTINEL) return 'Custom Sized Ad';
  if (format.name?.trim()) return format.name;
  if (isCustomFmt(format)) return 'Custom Dimensions';
  return getCategoryName(format.category) || 'Standard Format';
};

export const getShortDayName = (dayName: string): string => {
  const map: Record<string, string> = {
    Monday: 'Mon',
    Tuesday: 'Tue',
    Wednesday: 'Wed',
    Thursday: 'Thu',
    Friday: 'Fri',
    Saturday: 'Sat',
    Sunday: 'Sun',
  };
  return map[dayName] || dayName.substring(0, 3);
};

export const parseBackendJSON = <T,>(value: unknown, fallback: T): T => {
  if (value === null || value === undefined || value === "") {
    return fallback;
  }

  try {
    if (typeof value === "string") {
      const normalizedValue = value
        // datetime.date(2026, 3, 8) -> "2026-03-08"
        .replace(
          /datetime\.date\(\s*(\d{4})\s*,\s*(\d{1,2})\s*,\s*(\d{1,2})\s*\)/g,
          (_, year: string, month: string, day: string) =>
            `"${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}"`,
        )
        // Python values -> JSON values
        .replace(/\bNone\b/g, "null")
        .replace(/\bTrue\b/g, "true")
        .replace(/\bFalse\b/g, "false")
        // Python single quotes -> JSON double quotes
        .replace(/'/g, '"');

      return JSON.parse(normalizedValue) as T;
    }

    return value as T;
  } catch (error) {
    console.error("Error parsing backend JSON:", error, value);
    return fallback;
  }
};

export const buildFormatGroups = ({
  nonCustomByCategory,
  hasCustomDimensions,
  customSentinelFormat,
}: {
  nonCustomByCategory: Record<string, EnrichedAdFormat[]>;
  hasCustomDimensions: boolean;
  customSentinelFormat?: EnrichedAdFormat;
}): FormatGroup[] => {
  const groups: FormatGroup[] = [];
  const allCategories = Object.keys(nonCustomByCategory);
  const standardKey = allCategories.find((key) => key.toLowerCase() === 'standard') || allCategories[0];

  allCategories.forEach((category) => {
    const items: FormatGroup['items'] = [];

    if (category === standardKey && hasCustomDimensions && customSentinelFormat) {
      items.push('custom');
    }

    items.push(...nonCustomByCategory[category]);
    groups.push({ label: category, items });
  });

  if (!standardKey && hasCustomDimensions && customSentinelFormat) {
    groups.unshift({ label: 'Standard', items: ['custom'] });
  }

  return groups;
};


export function getNextSevenPublicationDays(): PublicationDateItem[] {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() + index);

    const dayLabel = date.toLocaleDateString('en-US', {
      weekday: 'long',
    });

    return {
      date,
      isoDate: `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`,
      dayLabel,
      dayKey: normalizeDayName(dayLabel),
      dateLabel: date.toLocaleDateString('en-US', {
        day: 'numeric',
        month: 'short',
      }),
    };
  });
}
export function normalizeDayName(day: string) {
  return day.trim().toLowerCase();
}

export function formatDateRange(days: ReturnType<typeof getNextSevenPublicationDays>) {
  if (!days.length) return '';

  const first = days[0].date;
  const last = days[days.length - 1].date;

  const firstLabel = first.toLocaleDateString('en-US', {
    day: 'numeric',
    month: 'short',
  });

  const lastLabel = last.toLocaleDateString('en-US', {
    day: 'numeric',
    month: 'short',
  });

  return `${firstLabel} – ${lastLabel}`;
}

export function formatCompactPrice(price: number) {
  if (price >= 100000) {
    return `${(price / 100000).toFixed(price % 100000 === 0 ? 0 : 1)}L`;
  }

  if (price >= 1000) {
    return `${Math.round(price / 1000)}k`;
  }

  return String(Math.round(price));
}

export function getCalendarMonthDays(monthDate: Date) {
  const year = monthDate.getFullYear();
  const month = monthDate.getMonth();

  const firstDayOfMonth = new Date(year, month, 1);
  const startDay = firstDayOfMonth.getDay();

  const calendarStartDate = new Date(year, month, 1 - startDay);

  return Array.from({ length: 42 }, (_, index) => {
    const date = new Date(calendarStartDate);
    date.setDate(calendarStartDate.getDate() + index);

    return {
      date,
      key: date.toISOString(),
      isCurrentMonth: date.getMonth() === month,
    };
  });
}

export function isSameDate(first: Date, second: Date) {
  return (
    first.getFullYear() === second.getFullYear() &&
    first.getMonth() === second.getMonth() &&
    first.getDate() === second.getDate()
  );
}

export type PublicationDateItem = {
  date: Date;
  isoDate: string;
  dayLabel: string;
  dayKey: string;
  dateLabel: string;
};



export function groupPublicationDaysByRollingWeek(days: PublicationDateItem[]) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const thisWeekStart = getStartOfWeek(today);

  const thisWeekDays: PublicationDateItem[] = [];
  const nextWeekDays: PublicationDateItem[] = [];

  days.forEach((day) => {
    const dayWeekStart = getStartOfWeek(day.date);

    if (isSameDate(dayWeekStart, thisWeekStart)) {
      thisWeekDays.push(day);
    } else {
      nextWeekDays.push(day);
    }
  });

  const groups = [];

  if (thisWeekDays.length > 0) {
    groups.push({
      key: 'this-week',
      label: 'This Week',
      rangeLabel: `${formatShortDate(thisWeekDays[0].date)} – ${formatShortDate(
        thisWeekDays[thisWeekDays.length - 1].date,
      )}`,
      days: thisWeekDays,
    });
  }

  if (nextWeekDays.length > 0) {
    groups.push({
      key: 'next-week',
      label: 'Next Week',
      rangeLabel: `${formatShortDate(nextWeekDays[0].date)} – ${formatShortDate(
        nextWeekDays[nextWeekDays.length - 1].date,
      )}`,
      days: nextWeekDays,
    });
  }

  return groups;
}

function isSameCalendarWeek(first: Date, second: Date) {
  return isSameDate(getStartOfWeek(first), getStartOfWeek(second));
}
export function getNextSevenBookingDatesForSelectedDays(selectedDays: string[]) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() + index);

    const dayName = date.toLocaleDateString('en-US', {
      weekday: 'long',
    });

    const isSelected = selectedDays.some(
      (selectedDay) =>
        selectedDay.trim().toLowerCase() === dayName.trim().toLowerCase(),
    );

    if (!isSelected) return null;

    return formatBookingDate(date);
  }).filter((date): date is string => Boolean(date));
}


export function getStartOfWeek(date: Date) {
  const copy = new Date(date);
  copy.setHours(0, 0, 0, 0);

  const day = copy.getDay();
  const diff = day === 0 ? -6 : 1 - day;

  copy.setDate(copy.getDate() + diff);
  return copy;
}



export function formatShortDate(date: Date) {
  return date.toLocaleDateString('en-US', {
    day: 'numeric',
    month: 'short',
  });
}

export function getDeadlineForPublicationDay(
  deadlines: PublicationDeadline[],
  publicationDayLabel: string,
) {
  return deadlines.find(
    (item) =>
      normalizeDayName(item.publication_day_label) ===
      normalizeDayName(publicationDayLabel),
  );
}

export function getDeadlineStatusForDate(
  publicationDate: Date,
  deadline?: PublicationDeadline,
) {
  if (!deadline) {
    return {
      isPassed: false,
      submitByDate: publicationDate,
      submitByLabel: formatShortDate(publicationDate),
      cutoffLabel: 'deadline time',
    };
  }

  const submitByDate = getSubmitByDate(publicationDate, deadline);
  const deadlineDateTime = applyCutoffTime(submitByDate, deadline.cutoff_time);
  const now = new Date();

  return {
    isPassed: now.getTime() > deadlineDateTime.getTime(),
    submitByDate,
    submitByLabel: formatShortDate(submitByDate),
    cutoffLabel: formatCutoffTime(deadline.cutoff_time),
  };
}

export function getSubmitByDate(publicationDate: Date, deadline: PublicationDeadline) {
  const date = new Date(publicationDate);
  date.setHours(0, 0, 0, 0);

  const leadTime = deadline.lead_time;

  if (leadTime === 'same_day') {
    return date;
  }

  const match = leadTime.match(/^(\d+)_days?$/);
  if (match) {
    date.setDate(date.getDate() - Number(match[1]));
    return date;
  }

  const publicationDay = normalizeDayName(deadline.publication_day_label);
  const submitByDay = normalizeDayName(deadline.submit_by_day_label);

  if (publicationDay !== submitByDay) {
    const submitDayIndex = getDayIndex(submitByDay);

    if (submitDayIndex >= 0) {
      while (date.getDay() !== submitDayIndex) {
        date.setDate(date.getDate() - 1);
      }
    }
  }

  return date;
}

export function applyCutoffTime(date: Date, cutoffTime?: string) {
  const copy = new Date(date);

  const [hours = '23', minutes = '59', seconds = '59'] =
    cutoffTime?.split(':') ?? [];

  copy.setHours(Number(hours), Number(minutes), Number(seconds), 0);

  return copy;
}

export function formatCutoffTime(cutoffTime?: string) {
  if (!cutoffTime) return 'cutoff time';

  const [hours = '0', minutes = '0'] = cutoffTime.split(':');
  const date = new Date();

  date.setHours(Number(hours), Number(minutes), 0, 0);

  return date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function getDayIndex(dayName: string) {
  return [
    'sunday',
    'monday',
    'tuesday',
    'wednesday',
    'thursday',
    'friday',
    'saturday',
  ].indexOf(normalizeDayName(dayName));
}

export function formatBookingDate(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

export function parseLocalDate(dateString: string) {
  const [year, month, day] = dateString.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function getFirstUpcomingBookingDateForDay(dayName: string) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (let index = 0; index < 7; index += 1) {
    const date = new Date(today);
    date.setDate(today.getDate() + index);

    const currentDayName = date.toLocaleDateString('en-US', {
      weekday: 'long',
    });

    if (normalizeDayName(currentDayName) === normalizeDayName(dayName)) {
      return formatBookingDate(date);
    }
  }

  return '';
}