// lib/api/webPortal/adType.ts
import apiClient from '@/lib/api-client';
import { 
  CreateAdTypePayload,
  AdTypeResponse,
  AdTypesListResponse,
  WebPortalCategory
} from '@/types/webPortal';

const BASE_URL = '/api/web-portals/ad-type/';

export const adTypeAPI = {
  // CREATE
  create: async (payload: CreateAdTypePayload): Promise<AdTypeResponse> => {
    console.log('🔧 Creating ad type:', payload);
    return await apiClient.post(BASE_URL, payload);
  },

  // GET ALL (with optional category filter)
  getAll: async (category?: WebPortalCategory): Promise<AdTypesListResponse> => {
    console.log('🔍 Fetching ad types', category ? `for category: ${category}` : '');
    return await apiClient.get(BASE_URL, {
      params: category ? { category } : {}
    });
  },

  // GET BY ID
  getById: async (id: string): Promise<AdTypeResponse> => {
    console.log('🔍 Fetching ad type:', id);
    return await apiClient.get(`${BASE_URL}${id}/`);
  },

  // UPDATE
  update: async (id: string, payload: Partial<CreateAdTypePayload>): Promise<AdTypeResponse> => {
    console.log('🔧 Updating ad type:', id, payload);
    return await apiClient.patch(`${BASE_URL}${id}/`, payload);
  },

  // DELETE
  delete: async (id: string): Promise<{ status: boolean; message: string }> => {
    console.log('🗑️ Deleting ad type:', id);
    await apiClient.delete(`${BASE_URL}${id}/`);
    return { status: true, message: 'Ad type deleted successfully' };
  },
};
