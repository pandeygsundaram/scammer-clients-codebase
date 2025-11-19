import { API_ENDPOINTS, apiRequest } from './config';

export interface LivePreviewFields {
  formats?: any[];
  positions?: any[];
  days?: any[];
  [key: string]: any;
}

export interface LivePreviewRequest {
  format_id?: string | number;
  position_id?: string | number;
  day?: string;
  date?: string;
  [key: string]: any;
}

export interface LivePreviewResponse {
  base_price?: number;
  position_multiplier?: number;
  day_multiplier?: number;
  special_day_increase?: number;
  total_price?: number;
  breakdown?: {
    format: string;
    position: string;
    day: string;
    calculations: any;
  };
  [key: string]: any;
}

export const livePreviewAPI = {
  async getFields(): Promise<LivePreviewFields> {
    return apiRequest<LivePreviewFields>(API_ENDPOINTS.livePreview.getFields, {
      method: 'GET',
    });
  },

  async calculatePrice(params: LivePreviewRequest): Promise<LivePreviewResponse> {
    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        queryParams.append(key, String(value));
      }
    });

    const url = `${API_ENDPOINTS.livePreview.get}?${queryParams.toString()}`;

    return apiRequest<LivePreviewResponse>(url, {
      method: 'GET',
    });
  },
};
