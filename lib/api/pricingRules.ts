import { API_ENDPOINTS, apiRequest } from "./config";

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

const hardcodedToken =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ0b2tlbl90eXBlIjoiYWNjZXNzIiwiZXhwIjoxNzcxMjE3NDAxLCJpYXQiOjE3NjM0NDE0MDEsImp0aSI6IjE1MjZmY2M5NjljODQ0ZDlhN2RjYTY3MmJhYjA0NDcwIiwidXNlcl9pZCI6IjgyZGFjZmJjLWNiZmUtNGJhNi1hY2I1LTAxNmYzZGQ2NmJjYSJ9.RHyeYMV4LKQb_1nzYWW8oGYxGC-4Olgt9kqp9BOjVBw";

// CRITICAL: Day name mapping between UI and API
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

  async getAllDays(): Promise<DailyPricing[]> {
    try {
      const urls = [
        `${API_ENDPOINTS.adDay.getAll}?media_type=newsagency&page_size=100`,
        `${API_ENDPOINTS.adDay.getAll}?media_type=newsagency`,
        `${API_ENDPOINTS.adDay.getAll}?page_size=100`,
        API_ENDPOINTS.adDay.getAll,
      ];

      for (const url of urls) {
        console.log(`Trying ad day URL: ${url}`);

        const response = await fetch(url, {
          headers: {
            Authorization: `Bearer ${hardcodedToken}`,
            "Content-Type": "application/json",
          },
        });

        if (response.ok) {
          const data = await response.json();
          console.log("Ad day response:", data);

          const days =
            data?.data?.results || data?.results || data?.data || data || [];

          if (Array.isArray(days) && days.length > 0) {
            console.log(`Found ${days.length} existing ad days`);

            // CRITICAL: Convert API day format to UI format
            const normalized = days.map((d: any) => {
              const apiDay = d.day || d.day_of_week;
              const uiDay = DAY_MAP_API_TO_UI[apiDay] || apiDay;

              console.log(`📝 Mapping: API "${apiDay}" → UI "${uiDay}"`);

              return {
                id: d.id,
                day_of_week: uiDay, // UI uses full name
                multiplier: parseFloat(
                  d.price_multiplier || d.multiplier || 1.0
                ),
                media_type: d.media_type,
              };
            });

            return normalized;
          }
        }
      }

      console.log("⚠️ No existing days found");
      return [];
    } catch (error) {
      console.error("Error fetching ad days:", error);
      return [];
    }
  },

  getDailyPricing(): Promise<DailyPricing[]> {
    return this.getAllDays();
  },

  /* ---------------- CREATE DAY ------------------ */

  async createDay(day: DailyPricingCreate): Promise<DailyPricing> {
    // Convert UI day name to API format
    const apiDay =
      DAY_MAP_UI_TO_API[day.day_of_week] ||
      day.day_of_week.substring(0, 3).toLowerCase();

    console.log(`🚀 Creating day: UI "${day.day_of_week}" → API "${apiDay}"`);

    const body = {
      day: apiDay, // API expects: "mon", "tue", etc.
      price_multiplier: day.multiplier,
      media_type: "newsagency",
    };

    console.log("   Sending:", body);

    const result = await apiRequest<any>(API_ENDPOINTS.adDay.create, {
      method: "POST",
      body: JSON.stringify(body),
    });

    return {
      id: result.id,
      day_of_week: day.day_of_week, // Return UI format
      multiplier: day.multiplier,
      media_type: result.media_type,
    };
  },

  async updateDay(id: string, multiplier: number): Promise<DailyPricing> {
    console.log(`📝 Updating day ID: ${id} with multiplier: ${multiplier}`);

    const result = await apiRequest<any>(API_ENDPOINTS.adDay.update(id), {
      method: "PATCH",
      body: JSON.stringify({
        price_multiplier: multiplier,
      }),
    });

    const apiDay = result.day || result.day_of_week;
    const uiDay = DAY_MAP_API_TO_UI[apiDay] || apiDay;

    return {
      id: result.id,
      day_of_week: uiDay,
      multiplier: parseFloat(result.price_multiplier || result.multiplier),
      media_type: result.media_type,
    };
  },

  updateDailyPricing(id: string, multiplier: number): Promise<DailyPricing> {
    return this.updateDay(id, multiplier);
  },

  async upsertDailyPricing(
    day: string,
    multiplier: number
  ): Promise<DailyPricing> {
    return this.createDay({ day_of_week: day, multiplier });
  },

  async deleteDay(id: string): Promise<void> {
    return apiRequest<void>(API_ENDPOINTS.adDay.delete(id), {
      method: "DELETE",
    });
  },

  /* ------------------- FESTIVAL PERIODS ------------------- */

  async getAllSpecialDays(): Promise<FestivalPeriod[]> {
    try {
      const urls = [
        `${API_ENDPOINTS.adSpecialDay.getAll}?media_type=newsagency&page_size=100`,
        `${API_ENDPOINTS.adSpecialDay.getAll}?media_type=newsagency`,
        `${API_ENDPOINTS.adSpecialDay.getAll}?page_size=100`,
        API_ENDPOINTS.adSpecialDay.getAll,
      ];

      for (const url of urls) {
        console.log(`Trying special day URL: ${url}`);

        const response = await fetch(url, {
          headers: {
            Authorization: `Bearer ${hardcodedToken}`,
            "Content-Type": "application/json",
          },
        });

        if (response.ok) {
          const data = await response.json();
          console.log(`Special day response:`, data);

          const specialDays =
            data?.data?.results || data?.results || data?.data || data || [];

          if (Array.isArray(specialDays) && specialDays.length > 0) {
            console.log(` Found ${specialDays.length} special days`);
            return specialDays;
          }
        }
      }

      console.log("⚠️ No special days found");
      return [];
    } catch (error) {
      console.error("Error fetching special days:", error);
      return [];
    }
  },

  getFestivalPeriods(): Promise<FestivalPeriod[]> {
    return this.getAllSpecialDays();
  },

  createFestivalPeriod(specialDay: FestivalPeriodCreate) {
    return apiRequest<FestivalPeriod>(API_ENDPOINTS.adSpecialDay.create, {
      method: "POST",
      body: JSON.stringify({
        name: specialDay.name,
        start_date: specialDay.start_date,
        end_date: specialDay.end_date,
        price_multiplier: 1 + specialDay.price_increase / 100,
        media_type: "newsagency",
      }),
    });
  },

  updateFestivalPeriod(id: string | number, specialDay: FestivalPeriodUpdate) {
    const body: any = {};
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
