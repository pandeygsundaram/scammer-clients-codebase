// lib/api/radioDayWiseRates.ts
import apiClient from "@/lib/api-client";

export interface DayWiseRate {
  id: string;
  ad_format: string;
  day: string;
  slot: string;
  percentage_change: number;
}

export interface CreateDayWiseRatePayload {
  ad_format: string;
  day: string;
  slot: string;
  percentage_change: number;
}

export interface DayWiseRateResponse {
  status: boolean;
  message: string;
  data: DayWiseRate;
}

export interface DayWiseRatesListResponse {
  status: boolean;
  message?: string;
  data: DayWiseRate[] | {
    results?: DayWiseRate[];
  };
}

export const radioDayWiseRatesAPI = {
  // Create or update day-wise rate
  createOrUpdate: async (payload: CreateDayWiseRatePayload): Promise<DayWiseRateResponse> => {
    const res = await apiClient.post('/api/radio/day/', payload) as any;
    return res.data || res;
  },

  // Get all day-wise rates
  getAll: async (): Promise<DayWiseRatesListResponse> => {
    const res = await apiClient.get('/api/radio/day/') as any;
    return res.data || res;
  },

  // Get day-wise rate by ID
  getById: async (id: string): Promise<DayWiseRateResponse> => {
    const res = await apiClient.get(`/api/radio/day/${id}/`) as any;
    return res.data || res;
  },

  // Update day-wise rate
  update: async (id: string, payload: Partial<CreateDayWiseRatePayload>): Promise<DayWiseRateResponse> => {
    const res = await apiClient.patch(`/api/radio/day/${id}/`, payload) as any;
    return res.data || res;
  },

  // Delete day-wise rate
  delete: async (id: string): Promise<{ status: boolean; message: string }> => {
    const res = await apiClient.delete(`/api/radio/day/${id}/`) as any;
    return res.data || res;
  },
};
