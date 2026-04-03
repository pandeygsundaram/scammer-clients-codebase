// lib/api/radioFields.ts
import apiClient from '../api-client';

// ============================================
// RADIO FIELDS TYPE DEFINITIONS
// ============================================

export interface RadioAdFormat {
  id: string;
  name: string;
  description: string;
  duration_option: 'fixed' | 'range' | 'flexible';
  duration_unit: 'second' | 'minute';
  base_duration?: number;
  price?: number;
  min_duration?: number;
  max_duration?: number;
  is_active: boolean;

  // pricing option
  adformat_fixed_price?: Array<{
    duration: number;
    price: number;
  }>;
}

export interface RadioTimeSlot {
  id: string;
  name: string;
  description: string;
  time_range: string;
  percentage_change: number;
  is_active: boolean;
  start_time?: string;
  end_time?: string;
}

export interface RadioDay {
  id: string;
  name: string;
  short_name: string;
  day_of_week: number; // 0-6 (Sunday-Saturday)
  is_weekend: boolean;
  is_active: boolean;
}

export interface RadioStationFields {
  media_id: string;
  media_name: string;
  media_type: 'radio' | 'tv';
  base_rate: number;

  // Available options
  ad_formats: RadioAdFormat[];
  time_slots: RadioTimeSlot[];
  days: RadioDay[];

  // Additional metadata
  total_slots?: number;
  available_days?: string[];
}

export interface RadioFieldsResponse {
  status: boolean;
  status_code: number;
  message: string;
  data: RadioStationFields;
}

// ============================================
// API FUNCTIONS
// ============================================

/**
 * Fetch available fields (ad formats, time slots, days) for a specific radio station
 * 
 * @param mediaId - The radio station ID
 * @returns RadioFieldsResponse with all available options
 */
export async function fetchRadioFields(mediaId: string): Promise<RadioFieldsResponse> {
  try {
    const res = await apiClient.get('/api/radio/fields-list/', {
      params: { media: mediaId }
    }) as any;
    return res.data || res;
  } catch (error) {
    console.error('❌ Error fetching radio fields:', error);
    throw error;
  }
}

/**
 * Fetch multiple radio stations' fields in parallel
 * 
 * @param mediaIds - Array of radio station IDs
 * @returns Array of RadioFieldsResponse
 */
export async function fetchMultipleRadioFields(
  mediaIds: string[]
): Promise<RadioFieldsResponse[]> {
  try {
    const promises = mediaIds.map(id => fetchRadioFields(id));
    const results = await Promise.allSettled(promises);

    const successful = results
      .filter((result): result is PromiseFulfilledResult<RadioFieldsResponse> =>
        result.status === 'fulfilled'
      )
      .map(result => result.value);

    return successful;

  } catch (error) {
    console.error('❌ Error fetching multiple radio fields:', error);
    throw error;
  }
}

// ============================================
// HELPER FUNCTIONS
// ============================================

/**
 * Get active ad formats only
 */
export function getActiveAdFormats(fields: RadioStationFields): RadioAdFormat[] {
  return fields.ad_formats?.filter(format => format.is_active) || [];
}

/**
 * Get active time slots only
 */
export function getActiveTimeSlots(fields: RadioStationFields): RadioTimeSlot[] {
  return fields.time_slots?.filter(slot => slot.is_active) || [];
}

/**
 * Get active days only
 */
export function getActiveDays(fields: RadioStationFields): RadioDay[] {
  return fields.days?.filter(day => day.is_active) || [];
}

/**
 * Get weekdays only
 */
export function getWeekdays(fields: RadioStationFields): RadioDay[] {
  return fields.days?.filter(day => !day.is_weekend && day.is_active) || [];
}

/**
 * Get weekends only
 */
export function getWeekends(fields: RadioStationFields): RadioDay[] {
  return fields.days?.filter(day => day.is_weekend && day.is_active) || [];
}

/**
 * Get ad format by ID
 */
export function getAdFormatById(
  fields: RadioStationFields,
  formatId: string
): RadioAdFormat | undefined {
  return fields.ad_formats?.find(format => format.id === formatId);
}

/**
 * Get time slot by ID
 */
export function getTimeSlotById(
  fields: RadioStationFields,
  slotId: string
): RadioTimeSlot | undefined {
  return fields.time_slots?.find(slot => slot.id === slotId);
}

/**
 * Get day by ID
 */
export function getDayById(
  fields: RadioStationFields,
  dayId: string
): RadioDay | undefined {
  return fields.days?.find(day => day.id === dayId);
}

/**
 * Calculate price for a specific ad format and duration
 */
export function calculateAdFormatPrice(
  adFormat: RadioAdFormat,
  duration?: number
): number {
  if (adFormat.adformat_fixed_price && adFormat.adformat_fixed_price.length > 0) {
    if (duration) {
      const pricing = adFormat.adformat_fixed_price.find(p => p.duration === duration);
      return pricing?.price || adFormat.price || 0;
    }
    return adFormat.adformat_fixed_price[0].price;
  }
  return adFormat.price || 0;
}

/**
 * Format time slot display
 */
export function formatTimeSlot(timeSlot: RadioTimeSlot): string {
  if (timeSlot.time_range) {
    return timeSlot.time_range;
  }

  if (timeSlot.start_time && timeSlot.end_time) {
    return `${timeSlot.start_time} - ${timeSlot.end_time}`;
  }

  return timeSlot.name;
}

/**
 * Get day name by day_of_week number
 */
export function getDayName(dayOfWeek: number): string {
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  return days[dayOfWeek] || 'Unknown';
}

/**
 * Group time slots by time of day
 */
export function groupTimeSlotsByPeriod(timeSlots: RadioTimeSlot[]) {
  const morning = timeSlots.filter(slot => {
    const time = slot.time_range || slot.start_time || '';
    const hour = parseInt(time.split(':')[0]);
    return hour >= 6 && hour < 12;
  });

  const afternoon = timeSlots.filter(slot => {
    const time = slot.time_range || slot.start_time || '';
    const hour = parseInt(time.split(':')[0]);
    return hour >= 12 && hour < 17;
  });

  const evening = timeSlots.filter(slot => {
    const time = slot.time_range || slot.start_time || '';
    const hour = parseInt(time.split(':')[0]);
    return hour >= 17 && hour < 22;
  });

  const night = timeSlots.filter(slot => {
    const time = slot.time_range || slot.start_time || '';
    const hour = parseInt(time.split(':')[0]);
    return hour >= 22 || hour < 6;
  });

  return { morning, afternoon, evening, night };
}

/**
 * Check if fields data is valid
 */
export function isValidFieldsData(data: RadioFieldsResponse): boolean {
  return (
    data &&
    data.status &&
    data.data &&
    Array.isArray(data.data.ad_formats) &&
    Array.isArray(data.data.time_slots) &&
    Array.isArray(data.data.days)
  );
}
