// lib/api/livePreview.ts
import apiClient from "../api-client";

export interface LivePreviewParams {
  newspaper_id: string | number;
  ad_format_id: string | number;
  ad_position_id: string | number;
  ad_category_id?: string | number;
  ad_days: string[];
  insertions: number;
}

export interface LivePreviewResponse {
  status: boolean;
  message: string;
  data: {
    preview_url: string;
    total_price: number;
    gst_amount: number;
    grand_total: number;
  };
}

export const livePreviewAPI = {
  // Get live preview for newspaper ads
  getPreview: async (params: LivePreviewParams): Promise<LivePreviewResponse> => {
    try {
      const res = await apiClient.post('/api/newspaper/live-preview/', params) as any;
      return res.data || res;
    } catch (error) {
      console.error('❌ Error getting live preview:', error);
      throw error;
    }
  },

  // Get preview fields/options
  getFields: async (newspaperId: string | number) => {
    try {
      const res = await apiClient.get('/api/newspaper/live-preview-fields/', {
        params: { newspaper: newspaperId }
      }) as any;
      return res.data || res;
    } catch (error) {
      console.error('❌ Error fetching preview fields:', error);
      throw error;
    }
  }
};
