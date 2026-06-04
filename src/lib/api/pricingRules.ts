import apiClient from "../api-client";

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

const FALLBACK_DAILY_PRICING: DailyPricing[] = [
  { id: '1', day_of_week: 'Monday', multiplier: 1.0 },
  { id: '2', day_of_week: 'Tuesday', multiplier: 1.0 },
  { id: '3', day_of_week: 'Wednesday', multiplier: 1.05 },
  { id: '4', day_of_week: 'Thursday', multiplier: 1.1 },
  { id: '5', day_of_week: 'Friday', multiplier: 1.15 },
  { id: '6', day_of_week: 'Saturday', multiplier: 1.25 },
  { id: '7', day_of_week: 'Sunday', multiplier: 1.4 },
];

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
      const res = await apiClient.get('/api/newspaper/ad-day/', {
        params: { media_type: mediaType, page_size: 100 }
      }) as any;
      
      const data = res.data || res;
      const days = data?.results || data || [];

      if (Array.isArray(days) && days.length > 0) {
        return days.map((dayObj: any) => {
          const apiDay = dayObj.day || dayObj.day_of_week;
          const uiDay = DAY_MAP_API_TO_UI[apiDay] || apiDay;
          return {
            id: dayObj.id,
            day_of_week: uiDay,
            multiplier: parseFloat(String(dayObj.price_multiplier || dayObj.multiplier || 1.0)),
            media_type: dayObj.media_type,
          };
        });
      }
      return FALLBACK_DAILY_PRICING;
    } catch (error) {
      console.error("❌ Error fetching pricing:", error);
      return FALLBACK_DAILY_PRICING;
    }
  },

  getDailyPricing(mediaType: MediaType = "newsagency"): Promise<DailyPricing[]> {
    return this.getAllDays(mediaType);
  },

  async createDay(day: DailyPricingCreate, mediaType: MediaType = "newsagency"): Promise<DailyPricing> {
    const apiDay = DAY_MAP_UI_TO_API[day.day_of_week] || day.day_of_week.substring(0, 3).toLowerCase();
    const body = {
      day: apiDay,
      price_multiplier: day.multiplier,
      media_type: mediaType,
    };

    const res = await apiClient.post('/api/newspaper/ad-day/', body) as any;
    const result = res.data || res;

    return {
      id: result.id,
      day_of_week: day.day_of_week,
      multiplier: day.multiplier,
      media_type: result.media_type,
    };
  },

  async updateDay(id: string, multiplier: number): Promise<DailyPricing> {
    const res = await apiClient.patch(`/api/newspaper/ad-day/${id}/`, {
      price_multiplier: multiplier,
    }) as any;
    const result = res.data || res;

    const apiDay = result.day || result.day_of_week;
    const uiDay = DAY_MAP_API_TO_UI[apiDay] || apiDay;

    return {
      id: result.id,
      day_of_week: uiDay,
      multiplier: parseFloat(String(result.price_multiplier || result.multiplier)),
      media_type: result.media_type,
    };
  },

  updateDailyPricing(id: string, multiplier: number): Promise<DailyPricing> {
    return this.updateDay(id, multiplier);
  },

  async upsertDailyPricing(day: string, multiplier: number, mediaType: MediaType = "newsagency"): Promise<DailyPricing> {
    return this.createDay({ day_of_week: day, multiplier }, mediaType);
  },

  async deleteDay(id: string): Promise<void> {
    await apiClient.delete(`/api/newspaper/ad-day/${id}/`);
  },

  /* ------------------- FESTIVAL PERIODS ------------------- */

  async getAllSpecialDays(mediaType: MediaType = "newsagency"): Promise<FestivalPeriod[]> {
    try {
      const res = await apiClient.get('/api/newspaper/ad-special-day/', {
        params: { media_type: mediaType, page_size: 100 }
      }) as any;
      
      const data = res.data || res;
      return data?.results || data || [];
    } catch (error) {
      console.error("Error fetching special days:", error);
      return [];
    }
  },

  getFestivalPeriods(mediaType: MediaType = "newsagency"): Promise<FestivalPeriod[]> {
    return this.getAllSpecialDays(mediaType);
  },

  async createFestivalPeriod(specialDay: FestivalPeriodCreate, mediaType: MediaType = "newsagency") {
    const res = await apiClient.post('/api/newspaper/ad-special-day/', {
      name: specialDay.name,
      start_date: specialDay.start_date,
      end_date: specialDay.end_date,
      price_multiplier: 1 + specialDay.price_increase / 100,
      media_type: mediaType,
    }) as any;
    return res.data || res;
  },

  async updateFestivalPeriod(id: string | number, specialDay: FestivalPeriodUpdate) {
    const body: Record<string, any> = {};
    if (specialDay.name) body.name = specialDay.name;
    if (specialDay.start_date) body.start_date = specialDay.start_date;
    if (specialDay.end_date) body.end_date = specialDay.end_date;
    if (specialDay.price_increase !== undefined)
      body.price_multiplier = 1 + specialDay.price_increase / 100;

    const res = await apiClient.patch(`/api/newspaper/ad-special-day/${id}/`, body) as any;
    return res.data || res;
  },

  async toggleFestivalPeriod(id: string | number, active: boolean) {
    const res = await apiClient.patch(`/api/newspaper/ad-special-day/${id}/`, { active }) as any;
    return res.data || res;
  },

  async deleteFestivalPeriod(id: string | number) {
    await apiClient.delete(`/api/newspaper/ad-special-day/${id}/`);
  },
};
