// lib/api/webPortal/contentRequirements.ts
import apiClient from '@/lib/api-client';
import { 
  CreateContentRequirementPayload,
  ContentRequirementResponse,
  ContentRequirementsListResponse
} from '@/types/webPortal';

const BASE_URL = '/api/web-portals/content-requirements/';

export const contentRequirementsAPI = {
  // CREATE
  create: async (payload: CreateContentRequirementPayload): Promise<ContentRequirementResponse> => {
    console.log('🔧 Creating content requirement:', payload);
    return await apiClient.post(BASE_URL, payload);
  },

  // GET ALL
  getAll: async (): Promise<ContentRequirementsListResponse> => {
    console.log('🔍 Fetching all content requirements');
    return await apiClient.get(BASE_URL);
  },

  // GET BY ID
  getById: async (id: string): Promise<ContentRequirementResponse> => {
    console.log('🔍 Fetching content requirement:', id);
    return await apiClient.get(`${BASE_URL}${id}/`);
  },

  // UPDATE
  update: async (id: string, payload: Partial<CreateContentRequirementPayload>): Promise<ContentRequirementResponse> => {
    console.log('🔧 Updating content requirement:', id, payload);
    return await apiClient.patch(`${BASE_URL}${id}/`, payload);
  },

  // DELETE
  delete: async (id: string): Promise<{ status: boolean; message: string }> => {
    console.log('🗑️ Deleting content requirement:', id);
    await apiClient.delete(`${BASE_URL}${id}/`);
    return { status: true, message: 'Content requirement deleted successfully' };
  },
};
