// lib/api/webPortal/adPrice.ts
import apiClient from '@/lib/api-client';
import { 
  CreateAdPricePayload,
  AdPriceResponse,
  AdPricesListResponse,
  WebPortalCategory
} from '@/types/webPortal';

const BASE_URL = '/api/web-portals/ad-price/';

export const adPriceAPI = {
  // CREATE
  create: async (payload: CreateAdPricePayload): Promise<AdPriceResponse> => {
    console.log('🔧 Creating ad price:', payload);
    return await apiClient.post(BASE_URL, payload);
  },

  // GET ALL (with optional category filter)
  getAll: async (category?: WebPortalCategory): Promise<AdPricesListResponse> => {
    console.log('🔍 Fetching ad prices', category ? `for category: ${category}` : '');
    return await apiClient.get(BASE_URL, {
      params: category ? { category } : {}
    });
  },

  // GET BY ID
  getById: async (id: string): Promise<AdPriceResponse> => {
    console.log('🔍 Fetching ad price:', id);
    return await apiClient.get(`${BASE_URL}${id}/`);
  },

  // UPDATE
  update: async (id: string, payload: Partial<CreateAdPricePayload>): Promise<AdPriceResponse> => {
    console.log('🔧 Updating ad price:', id, payload);
    return await apiClient.patch(`${BASE_URL}${id}/`, payload);
  },

  // DELETE
  delete: async (id: string): Promise<{ status: boolean; message: string }> => {
    console.log('🗑️ Deleting ad price:', id);
    await apiClient.delete(`${BASE_URL}${id}/`);
    return { status: true, message: 'Ad price deleted successfully' };
  },
};
