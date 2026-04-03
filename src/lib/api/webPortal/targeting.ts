// lib/api/webPortal/targeting.ts
import apiClient from '@/lib/api-client';
import { 
  CreateTargetingPayload,
  TargetingResponse,
  TargetingsListResponse,
  WebPortalCategory,
  TargetingType
} from '@/types/webPortal';

const BASE_URL = '/api/web-portals/targeting/';

export const targetingAPI = {
  // CREATE
  create: async (payload: CreateTargetingPayload): Promise<TargetingResponse> => {
    console.log('🔧 Creating targeting:', payload);
    return await apiClient.post(BASE_URL, payload);
  },

  // GET ALL (with optional filters)
  getAll: async (category?: WebPortalCategory, targetingType?: TargetingType): Promise<TargetingsListResponse> => {
    console.log('🔍 Fetching targetings');
    const params: Record<string, string> = {};
    if (category) params.category = category;
    if (targetingType) params.targeting_type = targetingType;
    
    return await apiClient.get(BASE_URL, { params });
  },

  // GET BY ID
  getById: async (id: string): Promise<TargetingResponse> => {
    console.log('🔍 Fetching targeting:', id);
    return await apiClient.get(`${BASE_URL}${id}/`);
  },

  // UPDATE
  update: async (id: string, payload: Partial<CreateTargetingPayload>): Promise<TargetingResponse> => {
    console.log('🔧 Updating targeting:', id, payload);
    return await apiClient.patch(`${BASE_URL}${id}/`, payload);
  },

  // DELETE
  delete: async (id: string): Promise<{ status: boolean; message: string }> => {
    console.log('🗑️ Deleting targeting:', id);
    await apiClient.delete(`${BASE_URL}${id}/`);
    return { status: true, message: 'Targeting deleted successfully' };
  },
};
