// lib/api/pricingRules.ts
import { API_ENDPOINTS, apiRequest, getAuthToken } from "./config";

export interface DailyPricing {
  id?: string;
  day_of_week?: string;
  day?: string;
  multiplier?: number;
  price_multiplier?: number;
  media_type?: string;
  created_at?: string;
  updated_at?: string;
}
type MediaType = "newsagency" | "magazine";

export interface FestivalPeriod {
  id?: string | number;
  name: string;
  start_date: string;
  end_date: string;
  price_increase: number;
  active: boolean;
  media_type?: string;
  created_at?: string;
  updated_at?: string;
}

export interface DailyPricingCreate {
  day_of_week: string;
  multiplier: number;
}

export interface FestivalPeriodCreate {
  name: string;
  start_date: string;
  end_date: string;
  price_increase: number;
  active?: boolean;
}

export interface DailyPricingUpdate {
  multiplier: number;
}

export interface FestivalPeriodUpdate {
  name?: string;
  start_date?: string;
  end_date?: string;
  price_increase?: number;
  active?: boolean;
}

// Fallback pricing when API fails
const FALLBACK_DAILY_PRICING: DailyPricing[] = [
  { id: '1', day_of_week: 'Monday', multiplier: 1.0 },
  { id: '2', day_of_week: 'Tuesday', multiplier: 1.0 },
  { id: '3', day_of_week: 'Wednesday', multiplier: 1.05 },
  { id: '4', day_of_week: 'Thursday', multiplier: 1.1 },
  { id: '5', day_of_week: 'Friday', multiplier: 1.15 },
  { id: '6', day_of_week: 'Saturday', multiplier: 1.25 },
  { id: '7', day_of_week: 'Sunday', multiplier: 1.4 },
];

// Day name mapping
const DAY_MAP_UI_TO_API: Record<string, string> = {
  Monday: "mon",
  Tuesday: "tue",
  Wednesday: "wed",
  Thursday: "thu",
  Friday: "fri",
  Saturday: "sat",
  Sunday: "sun",
};

const DAY_MAP_API_TO_UI: Record<string, string> = {
  mon: "Monday",
  tue: "Tuesday",
  wed: "Wednesday",
  thu: "Thursday",
  fri: "Friday",
  sat: "Saturday",
  sun: "Sunday",
};

export const pricingRulesAPI = {
  /* ------------------- DAILY PRICING ------------------- */

  async getAllDays(mediaType: MediaType = "newsagency"): Promise<DailyPricing[]> {
    try {
      const token = await getAuthToken();
      const urls = [
        `${API_ENDPOINTS.adDay.getAll}?media_type=${mediaType}&page_size=100`,
        `${API_ENDPOINTS.adDay.getAll}?media_type=${mediaType}`,
        `${API_ENDPOINTS.adDay.getAll}?page_size=100`,
        API_ENDPOINTS.adDay.getAll,
      ];

      console.log('🔍 Fetching daily pricing...');

      for (const url of urls) {
        try {
          console.log(`📅 Trying: ${url}`);

          const response = await fetch(url, {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          });

          console.log(`📡 Pricing API status: ${response.status}`);

          if (response.status === 500) {
            console.warn(`❌ HTTP 500 - Trying next URL...`);
            continue;
          }

          if (response.ok) {
            const data = await response.json();
            console.log("📅 Pricing response:", data);

            const days =
              data?.data?.results || data?.results || data?.data || data || [];

            if (Array.isArray(days) && days.length > 0) {
              console.log(`✅ Found ${days.length} pricing rules from API`);

              // Convert API format to UI format
              const normalized = days.map((d: unknown) => {
                if (typeof d !== 'object' || d === null) {
                  return { day_of_week: 'Unknown', multiplier: 1.0 };
                }
                
                const dayObj = d as Record<string, unknown>;
                const apiDay = (dayObj.day || dayObj.day_of_week) as string;
                const uiDay = DAY_MAP_API_TO_UI[apiDay] || apiDay;

                return {
                  id: dayObj.id as string,
                  day_of_week: uiDay,
                  multiplier: parseFloat(
                    String(dayObj.price_multiplier || dayObj.multiplier || 1.0)
                  ),
                  media_type: dayObj.media_type as string | undefined,
                };
              });

              return normalized;
            }
          }
        } catch (error) {
          console.error(`❌ Error with URL ${url}:`, error);
        }
      }

      console.warn('⚠️ All pricing API endpoints failed. Using fallback data.');
      return FALLBACK_DAILY_PRICING;

    } catch (error) {
      console.error("❌ Error fetching pricing:", error);
      console.warn('⚠️ Using fallback pricing.');
      return FALLBACK_DAILY_PRICING;
    }
  },

  getDailyPricing(mediaType: MediaType = "newsagency"): Promise<DailyPricing[]> {
    return this.getAllDays(mediaType);
  },

  /* ---------------- CREATE DAY ------------------ */

  async createDay(day: DailyPricingCreate, mediaType: MediaType = "newsagency"): Promise<DailyPricing> {
    const apiDay =
      DAY_MAP_UI_TO_API[day.day_of_week] ||
      day.day_of_week.substring(0, 3).toLowerCase();

    console.log(`🚀 Creating day: UI "${day.day_of_week}" → API "${apiDay}"`);

    const body = {
      day: apiDay,
      price_multiplier: day.multiplier,
    media_type: mediaType,
    };

    const result = await apiRequest<Record<string, unknown>>(API_ENDPOINTS.adDay.create, {
      method: "POST",
      body: JSON.stringify(body),
    });

    return {
      id: result.id as string,
      day_of_week: day.day_of_week,
      multiplier: day.multiplier,
      media_type: result.media_type as string | undefined,
    };
  },

  async updateDay(id: string, multiplier: number): Promise<DailyPricing> {
    console.log(`📝 Updating day ID: ${id} with multiplier: ${multiplier}`);

    const result = await apiRequest<Record<string, unknown>>(API_ENDPOINTS.adDay.update(id), {
      method: "PATCH",
      body: JSON.stringify({
        price_multiplier: multiplier,
      }),
    });

    const apiDay = (result.day || result.day_of_week) as string;
    const uiDay = DAY_MAP_API_TO_UI[apiDay] || apiDay;

    return {
      id: result.id as string,
      day_of_week: uiDay,
      multiplier: parseFloat(String(result.price_multiplier || result.multiplier)),
      media_type: result.media_type as string | undefined,
    };
  },

  updateDailyPricing(id: string, multiplier: number): Promise<DailyPricing> {
    return this.updateDay(id, multiplier);
  },

  async upsertDailyPricing(
    day: string,
    multiplier: number,
      mediaType: MediaType = "newsagency"
  ): Promise<DailyPricing> {
    return this.createDay({ day_of_week: day, multiplier });
  },

  async deleteDay(id: string): Promise<void> {
    return apiRequest<void>(API_ENDPOINTS.adDay.delete(id), {
      method: "DELETE",
    });
  },

  /* ------------------- FESTIVAL PERIODS ------------------- */

  async getAllSpecialDays(mediaType: MediaType = "newsagency"): Promise<FestivalPeriod[]> {
    try {
      const token = await getAuthToken();
      const urls = [
        `${API_ENDPOINTS.adSpecialDay.getAll}?media_type=${mediaType}&page_size=100`,
        `${API_ENDPOINTS.adSpecialDay.getAll}?media_type=${mediaType}`,
        `${API_ENDPOINTS.adSpecialDay.getAll}?page_size=100`,
        API_ENDPOINTS.adSpecialDay.getAll,
      ];

      for (const url of urls) {
        try {
          const response = await fetch(url, {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          });

          if (response.status === 500) {
            continue;
          }

          if (response.ok) {
            const data = await response.json();
            const specialDays =
              data?.data?.results || data?.results || data?.data || data || [];

            if (Array.isArray(specialDays) && specialDays.length > 0) {
              return specialDays;
            }
          }
        } catch (error) {
          console.error(`Error fetching special days:`, error);
        }
      }

      return [];
    } catch (error) {
      console.error("Error fetching special days:", error);
      return [];
    }
  },

  getFestivalPeriods(  mediaType: MediaType = "newsagency"): Promise<FestivalPeriod[]> {
    return this.getAllSpecialDays(mediaType);
  },

  createFestivalPeriod(specialDay: FestivalPeriodCreate,   mediaType: MediaType = "newsagency") {
    return apiRequest<FestivalPeriod>(API_ENDPOINTS.adSpecialDay.create, {
      method: "POST",
      body: JSON.stringify({
        name: specialDay.name,
        start_date: specialDay.start_date,
        end_date: specialDay.end_date,
        price_multiplier: 1 + specialDay.price_increase / 100,
        media_type: mediaType,
      }),
    });
  },

  updateFestivalPeriod(id: string | number, specialDay: FestivalPeriodUpdate) {
    const body: Record<string, unknown> = {};
    if (specialDay.name) body.name = specialDay.name;
    if (specialDay.start_date) body.start_date = specialDay.start_date;
    if (specialDay.end_date) body.end_date = specialDay.end_date;
    if (specialDay.price_increase !== undefined)
      body.price_multiplier = 1 + specialDay.price_increase / 100;

    return apiRequest<FestivalPeriod>(
      API_ENDPOINTS.adSpecialDay.update(id.toString()),
      {
        method: "PATCH",
        body: JSON.stringify(body),
      }
    );
  },

  toggleFestivalPeriod(id: string | number, active: boolean) {
    return apiRequest<FestivalPeriod>(
      API_ENDPOINTS.adSpecialDay.update(id.toString()),
      {
        method: "PATCH",
        body: JSON.stringify({ active }),
      }
    );
  },

  deleteFestivalPeriod(id: string | number) {
    return apiRequest<void>(API_ENDPOINTS.adSpecialDay.delete(id.toString()), {
      method: "DELETE",
    });
  },
};