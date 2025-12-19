// lib/api/compareMedia.ts

import { API_ENDPOINTS, apiRequest } from './config';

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
    let url = API_ENDPOINTS.compareMedia.compare;

    if (params) {
      const queryParams = new URLSearchParams();
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          queryParams.append(key, String(value));
        }
      });
      url = `${url}?${queryParams.toString()}`;
    }

    return apiRequest<MediaComparison>(url, {
      method: 'GET',
    });
  },
};