// lib/api/webPortal/campaignDuration.ts
import apiClient from '@/lib/api-client';
import { 
  CreateCampaignDurationPayload,
  CampaignDurationResponse,
  CampaignDurationsListResponse,
  WebPortalCategory
} from '@/types/webPortal';

const BASE_URL = '/api/web-portals/campaign-duration/';

export const campaignDurationAPI = {
  // CREATE
  create: async (payload: CreateCampaignDurationPayload): Promise<CampaignDurationResponse> => {
    console.log('🔧 Creating campaign duration:', payload);
    return await apiClient.post(BASE_URL, payload);
  },

  // GET ALL (with optional category filter)
  getAll: async (category?: WebPortalCategory): Promise<CampaignDurationsListResponse> => {
    console.log('🔍 Fetching campaign durations', category ? `for category: ${category}` : '');
    return await apiClient.get(BASE_URL, {
      params: category ? { category } : {}
    });
  },

  // GET BY ID
  getById: async (id: string): Promise<CampaignDurationResponse> => {
    console.log('🔍 Fetching campaign duration:', id);
    return await apiClient.get(`${BASE_URL}${id}/`);
  },

  // UPDATE
  update: async (id: string, payload: Partial<CreateCampaignDurationPayload>): Promise<CampaignDurationResponse> => {
    console.log('🔧 Updating campaign duration:', id, payload);
    return await apiClient.patch(`${BASE_URL}${id}/`, payload);
  },

  // DELETE
  delete: async (id: string): Promise<{ status: boolean; message: string }> => {
    console.log('🗑️ Deleting campaign duration:', id);
    await apiClient.delete(`${BASE_URL}${id}/`);
    return { status: true, message: 'Campaign duration deleted successfully' };
  },
};
