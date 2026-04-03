// lib/api/compareMedia.ts
import apiClient from "../api-client";

export interface MediaComparison {
  newspapers?: Array<{
    id: string | number;
    name: string;
    circulation?: number;
    reach?: number;
    ad_pricing?: Record<string, unknown>;
  }>;
  comparison?: {
    [key: string]: unknown;
  };
  [key: string]: unknown;
}

export const compareMediaAPI = {
  async get(params?: Record<string, unknown>): Promise<MediaComparison> {
    try {
      const res = await apiClient.get('/api/newspaper/compare-media/', {
        params
      }) as any;
      return res.data || res;
    } catch (error) {
      console.error('❌ Error comparing media:', error);
      throw error;
    }
  },
};
