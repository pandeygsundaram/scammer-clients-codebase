// lib/api/webPortal/contentPriority.ts
import apiClient from '@/lib/api-client';
import { 
  CreateContentPriorityPayload,
  ContentPriorityResponse,
  ContentPrioritiesListResponse,
  WebPortalCategory
} from '@/types/webPortal';

const BASE_URL = '/api/web-portals/content-priority/';

export const contentPriorityAPI = {
  // CREATE
  create: async (payload: CreateContentPriorityPayload): Promise<ContentPriorityResponse> => {
    console.log('🔧 Creating content priority:', payload);
    return await apiClient.post(BASE_URL, payload);
  },

  // GET ALL (with optional category filter)
  getAll: async (category?: WebPortalCategory): Promise<ContentPrioritiesListResponse> => {
    console.log('🔍 Fetching content priorities', category ? `for category: ${category}` : '');
    return await apiClient.get(BASE_URL, {
      params: category ? { category } : {}
    });
  },

  // GET BY ID
  getById: async (id: string): Promise<ContentPriorityResponse> => {
    console.log('🔍 Fetching content priority:', id);
    return await apiClient.get(`${BASE_URL}${id}/`);
  },

  // UPDATE
  update: async (id: string, payload: Partial<CreateContentPriorityPayload>): Promise<ContentPriorityResponse> => {
    console.log('🔧 Updating content priority:', id, payload);
    return await apiClient.patch(`${BASE_URL}${id}/`, payload);
  },

  // DELETE
  delete: async (id: string): Promise<{ status: boolean; message: string }> => {
    console.log('🗑️ Deleting content priority:', id);
    await apiClient.delete(`${BASE_URL}${id}/`);
    return { status: true, message: 'Content priority deleted successfully' };
  },
};
