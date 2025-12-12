// lib/api/radioAdFormat.ts

import { 
  AdFormat, 
  CreateAdFormatPayload, 
  AdFormatResponse,
  AdFormatsListResponse 
} from '@/types/radio';

const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000';

export const radioAdFormatAPI = {
  // Create new ad format
  create: async (payload: CreateAdFormatPayload): Promise<AdFormatResponse> => {
    const response = await fetch(`${BASE_URL}/api/broadcast-media/ad-format/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to create ad format');
    }

    return response.json();
  },

  // Get all ad formats
  getAll: async (): Promise<AdFormatsListResponse> => {
    const response = await fetch(`${BASE_URL}/api/broadcast-media/ad-format/`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error('Failed to fetch ad formats');
    }

    return response.json();
  },

  // Get single ad format by ID
  getById: async (id: string): Promise<AdFormatResponse> => {
    const response = await fetch(`${BASE_URL}/api/broadcast-media/ad-format/${id}/`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error('Failed to fetch ad format');
    }

    return response.json();
  },

  // Update ad format
  update: async (id: string, payload: Partial<CreateAdFormatPayload>): Promise<AdFormatResponse> => {
    const response = await fetch(`${BASE_URL}/api/broadcast-media/ad-format/${id}/`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to update ad format');
    }

    return response.json();
  },

  // Delete ad format
  delete: async (id: string): Promise<{ status: boolean; message: string }> => {
    const response = await fetch(`${BASE_URL}/api/broadcast-media/ad-format/${id}/`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error('Failed to delete ad format');
    }

    return response.json();
  },
};