import { BulkDayPayload } from "@/components/workspace/pricing-rules/pricing.types";
import apiClient from "../api-client";
import { DAYS_OF_WEEK } from "@/components/workspace/pricing-rules/pricing.constants";

type MediaType = "newsagency" | "magazine";

export interface DailyPricing {
  id?: string;
  day: string;
  price_multiplier: number;
  media_type?: string;
}

export interface DailyPricingCreate {
  day: string;
  price_multiplier: number;
  media_type: string;
}

export interface DailyPricingUpdate {
  price_multiplier: number;
}

export interface DailyPricingResponse {
  status_code: number;
  status: boolean;
  message: string;
  data: {
    links?: {
      next: string;
      previous: string;
    };
    page?: {
      previous: number | null;
      next: number | null;
    };
    count?: number;
    total_count?: number;
    results?: DailyPricing[];
  } | DailyPricing;
}

export const dailyPricingAPI = {
  async getAll(mediaType: MediaType = "newsagency"): Promise<DailyPricing[]> {
    try {
      const res = await apiClient.get('/api/newspaper/ad-day/', {
        params: { media_type: mediaType }
      }) as any;
      const data = res.data || res;

      if (data?.results && Array.isArray(data.results)) {
        return data.results;
      }
      return [];
    } catch (error) {
      console.error("❌ Error fetching daily pricing:", error);
      throw error;
    }
  },

  async getById(id: string): Promise<DailyPricing | null> {
    const res = await apiClient.get(`/api/hoarding/ad-day/${id}/`) as any;
    return res.data || res;
  },

  async create(pricing: DailyPricingCreate, mediaType: MediaType = "newsagency"): Promise<DailyPricing> {
    const res = await apiClient.post('/api/hoarding/ad-day/', {
      ...pricing,
      media_type: mediaType
    }) as any;
    const result = res.data || res;

    return {
      id: result.id,
      day: pricing.day,
      price_multiplier: pricing.price_multiplier,
      media_type: pricing.media_type,
    };
  },

  async update(id: string, pricing: DailyPricingUpdate): Promise<DailyPricing> {
    const res = await apiClient.patch(`/api/hoarding/ad-day/${id}/`, pricing) as any;
    return res.data || res;
  },

  async delete(id: string): Promise<void> {
    await apiClient.delete(`/api/hoarding/ad-day/${id}/`);
  },

  async upsert(day: string, multiplier: number, mediaType: MediaType = "newsagency"): Promise<DailyPricing> {
    try {
      const allPricing = await this.getAll(mediaType);
      const existing = allPricing.find((p) => p.day === day);

      if (existing && existing.id) {
        return await this.update(existing.id, {
          price_multiplier: multiplier,
        });
      } else {
        return await this.create({
          day,
          price_multiplier: multiplier,
          media_type: mediaType
        }, mediaType);
      }
    } catch (error) {
      console.error("❌ Error upserting daily pricing:", error);
      throw error;
    }
  },
    async createBulk(payload: BulkDayPayload) {
    const res = (await apiClient.post(
      "/api/newspaper/bulk-day/",
      payload,
    )) as any;

    return res.data || res;
  },

  async bulkUpdate(payload: BulkDayPayload) {
    const res = (await apiClient.patch(
      "/api/newspaper/bulk-day/bulk-update/",
      payload,
    )) as any;

    return res.data || res;
  },

  async ensureDefaults(mediaType: MediaType = "newsagency") {
    const existing = await this.getAll(mediaType);

    if (existing.length) return existing;

    await this.createBulk({
      media_type: mediaType,
      days: DAYS_OF_WEEK.map((day) => ({
        day: day.backendKey,
        price_multiplier: "1",
      })),
    });

    return this.getAll(mediaType);
  },
};






