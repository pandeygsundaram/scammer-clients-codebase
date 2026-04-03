// lib/api/webPortal/premiumAdOn.ts
import apiClient from '@/lib/api-client';
import { 
  CreatePremiumAdOnPayload,
  PremiumAdOnResponse,
  PremiumAdOnsListResponse,
  WebPortalCategory
} from '@/types/webPortal';

const BASE_URL = '/api/web-portals/premium-ad-on/';

export const premiumAdOnAPI = {
  // CREATE
  create: async (payload: CreatePremiumAdOnPayload): Promise<PremiumAdOnResponse> => {
    console.log('🔧 Creating premium ad-on:', payload);
    return await apiClient.post(BASE_URL, payload);
  },

  // GET ALL (with optional category filter)
  getAll: async (category?: WebPortalCategory): Promise<PremiumAdOnsListResponse> => {
    console.log('🔍 Fetching premium ad-ons', category ? `for category: ${category}` : '');
    return await apiClient.get(BASE_URL, {
      params: category ? { category } : {}
    });
  },

  // GET BY ID
  getById: async (id: string): Promise<PremiumAdOnResponse> => {
    console.log('🔍 Fetching premium ad-on:', id);
    return await apiClient.get(`${BASE_URL}${id}/`);
  },

  // UPDATE
  update: async (id: string, payload: Partial<CreatePremiumAdOnPayload>): Promise<PremiumAdOnResponse> => {
    console.log('🔧 Updating premium ad-on:', id, payload);
    return await apiClient.patch(`${BASE_URL}${id}/`, payload);
  },

  // DELETE
  delete: async (id: string): Promise<{ status: boolean; message: string }> => {
    console.log('🗑️ Deleting premium ad-on:', id);
    await apiClient.delete(`${BASE_URL}${id}/`);
    return { status: true, message: 'Premium ad-on deleted successfully' };
  },
};
