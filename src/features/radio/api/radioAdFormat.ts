// lib/api/radioAdFormat.ts
import apiClient from "@/lib/api-client";
import { 
  CreateAdFormatPayload, 
  AdFormatResponse,
  AdFormatsListResponse 
} from '@/types/radio';

export const radioAdFormatAPI = {
  create: async (payload: CreateAdFormatPayload): Promise<AdFormatResponse> => {
    const { media, ...payloadWithoutMedia } = payload;
    const finalPayload = {
      ...payloadWithoutMedia,
      media_type: 'radio',
    };
    
    const res = await apiClient.post('/api/radio/ad-format/', finalPayload, {
      params: { media_type: 'radio' }
    }) as any;
    return res.data || res;
  },

  getAll: async (): Promise<AdFormatsListResponse> => {
    const res = await apiClient.get('/api/radio/ad-format/', {
      params: { media_type: 'radio' }
    }) as any;
    return res.data || res;
  },

  getAllUnfiltered: async (): Promise<any> => {
    const res = await apiClient.get('/api/radio/ad-format/') as any;
    return res.data || res;
  },

  getAllByMediaId: async (mediaId: string): Promise<AdFormatsListResponse> => {
    const res = await apiClient.get('/api/radio/ad-format/', {
      params: { media_type: 'radio', media: mediaId }
    }) as any;
    return res.data || res;
  },

  getById: async (id: string): Promise<AdFormatResponse> => {
    const res = await apiClient.get(`/api/radio/ad-format/${id}/`, {
      params: { media_type: 'radio' }
    }) as any;
    return res.data || res;
  },

  update: async (id: string, payload: Partial<CreateAdFormatPayload>): Promise<AdFormatResponse> => {
    const { media, ...payloadWithoutMedia } = payload;
    const updatePayload = {
      ...payloadWithoutMedia,
      media_type: 'radio',
    };
    
    const res = await apiClient.patch(`/api/radio/ad-format/${id}/`, updatePayload, {
      params: { media_type: 'radio' }
    }) as any;
    return res.data || res;
  },

  delete: async (id: string): Promise<{ status: boolean; message: string }> => {
    const res = await apiClient.delete(`/api/radio/ad-format/${id}/`, {
      params: { media_type: 'radio' }
    }) as any;
    
    if (res.status === 204) {
      return { status: true, message: 'Ad format deleted successfully' };
    }
    return res.data || res;
  },
};
