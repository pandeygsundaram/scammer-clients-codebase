  // lib/api/radioDayWiseRates.ts
  import { API_ENDPOINTS, apiRequest, getAuthToken } from './config';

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
      const token = await getAuthToken();
      
      const response = await fetch(API_ENDPOINTS.radio.days.create, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(
          errorData.message || `Create/Update failed: HTTP ${response.status}`
        );
      }
      
      return response.json();
    },

    // Get all day-wise rates
    getAll: async (): Promise<DayWiseRatesListResponse> => {
      return apiRequest<DayWiseRatesListResponse>(API_ENDPOINTS.radio.days.getAll, {
        method: 'GET',
      });
    },

    // Get day-wise rate by ID
    getById: async (id: string): Promise<DayWiseRateResponse> => {
      return apiRequest<DayWiseRateResponse>(API_ENDPOINTS.radio.days.getById(id), {
        method: 'GET',
      });
    },

    // Update day-wise rate
    update: async (id: string, payload: Partial<CreateDayWiseRatePayload>): Promise<DayWiseRateResponse> => {
      return apiRequest<DayWiseRateResponse>(API_ENDPOINTS.radio.days.update(id), {
        method: 'PATCH',
        body: JSON.stringify(payload),
      });
    },

    // Delete day-wise rate
    delete: async (id: string): Promise<{ status: boolean; message: string }> => {
      return apiRequest<{ status: boolean; message: string }>(API_ENDPOINTS.radio.days.delete(id), {
        method: 'DELETE',
      });
    },
  };