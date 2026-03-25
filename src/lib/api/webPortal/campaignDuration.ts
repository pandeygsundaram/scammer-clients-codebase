// lib/api/webPortal/campaignDuration.ts - COMPLETE CRUD

import { 
  CreateCampaignDurationPayload,
  CampaignDurationResponse,
  CampaignDurationsListResponse,
  WebPortalCategory
} from '@/types/webPortal';
import { WEB_PORTAL_ENDPOINTS, fetchWithAuth } from '../webPortalConfig';

export const campaignDurationAPI = {
  // CREATE
  create: async (payload: CreateCampaignDurationPayload): Promise<CampaignDurationResponse> => {
    console.log('🔧 Creating campaign duration:', payload);
    
    const response = await fetchWithAuth(WEB_PORTAL_ENDPOINTS.campaignDuration.base, {
      method: 'POST',
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Create campaign duration error:', errorText);
      throw new Error(`Failed to create campaign duration: HTTP ${response.status}`);
    }

    const result = await response.json();
    console.log('✅ Campaign duration created:', result);
    return result;
  },

  // GET ALL (with optional category filter)
  getAll: async (category?: WebPortalCategory): Promise<CampaignDurationsListResponse> => {
    const url = category 
      ? `${WEB_PORTAL_ENDPOINTS.campaignDuration.base}?category=${category}`
      : WEB_PORTAL_ENDPOINTS.campaignDuration.base;
    
    console.log('🔍 Fetching campaign durations:', url);
    
    const response = await fetchWithAuth(url);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Fetch campaign durations error:', errorText);
      throw new Error(`Failed to fetch campaign durations: HTTP ${response.status}`);
    }

    const result = await response.json();
    console.log('✅ Campaign durations loaded:', result);
    return result;
  },

  // GET BY ID
  getById: async (id: string): Promise<CampaignDurationResponse> => {
    console.log('🔍 Fetching campaign duration:', id);
    
    const response = await fetchWithAuth(WEB_PORTAL_ENDPOINTS.campaignDuration.byId(id));

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Fetch campaign duration error:', errorText);
      throw new Error(`Failed to fetch campaign duration: HTTP ${response.status}`);
    }

    return response.json();
  },

  // UPDATE
  update: async (id: string, payload: Partial<CreateCampaignDurationPayload>): Promise<CampaignDurationResponse> => {
    console.log('🔧 Updating campaign duration:', id, payload);
    
    const response = await fetchWithAuth(WEB_PORTAL_ENDPOINTS.campaignDuration.byId(id), {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Update campaign duration error:', errorText);
      throw new Error(`Failed to update campaign duration: HTTP ${response.status}`);
    }

    const result = await response.json();
    console.log('✅ Campaign duration updated:', result);
    return result;
  },

  // DELETE
  delete: async (id: string): Promise<{ status: boolean; message: string }> => {
    console.log('🗑️ Deleting campaign duration:', id);
    
    const response = await fetchWithAuth(WEB_PORTAL_ENDPOINTS.campaignDuration.byId(id), {
      method: 'DELETE',
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Delete campaign duration error:', errorText);
      throw new Error(`Failed to delete campaign duration: HTTP ${response.status}`);
    }

    // Handle 204 No Content
    if (response.status === 204) {
      return { status: true, message: 'Campaign duration deleted successfully' };
    }

    return response.json();
  },
};