// lib/api/radioTimeSlots.ts
import apiClient from "@/lib/api-client";
import { 
  TimeSlot, 
  CreateTimeSlotPayload, 
  TimeSlotResponse,
  TimeSlotsListResponse 
} from '@/types/radio';

/**
 * Helper to normalize time slot payload for API
 * Converts between frontend format (start_time/end_time/multiplier) 
 * and backend format (time_range/percentage_change)
 */
function normalizeTimeSlotPayload(payload: CreateTimeSlotPayload | Partial<CreateTimeSlotPayload>) {
  const normalized: Record<string, unknown> = {};

  // Required fields
  if (payload.name !== undefined) {
    normalized.name = payload.name;
  }
  
  if (payload.description !== undefined) {
    normalized.description = payload.description;
  }

  // is_active - default to true if not provided
  normalized.is_active = payload.is_active ?? true;

  // Handle time_range - API expects "HH:MM - HH:MM" format
  if (payload.time_range) {
    normalized.time_range = payload.time_range;
  } else if (payload.start_time && payload.end_time) {
    // Convert separate times to time_range
    normalized.time_range = `${payload.start_time} - ${payload.end_time}`;
  }

  // Handle percentage_change - API uses this instead of multiplier
  if (payload.percentage_change !== undefined && payload.percentage_change !== null) {
    normalized.percentage_change = payload.percentage_change;
  } else if (payload.multiplier !== undefined && payload.multiplier !== null) {
    // Convert multiplier to percentage_change if needed
    normalized.percentage_change = payload.multiplier;
  } else {
    // Default to 0 if not provided
    normalized.percentage_change = 0;
  }

  // Add media field if present (might be required by some endpoints)
  if (payload.media) {
    normalized.media = payload.media;
  }

  // Remove undefined/null values
  Object.keys(normalized).forEach(key => {
    if (normalized[key] === undefined || normalized[key] === null) {
      delete normalized[key];
    }
  });

  return normalized;
}

/**
 * Helper to normalize time slot response from API
 * Converts backend format to frontend format
 */
function normalizeTimeSlotResponse(slot: unknown): TimeSlot {
  if (typeof slot !== 'object' || slot === null) {
    throw new Error('Invalid time slot data');
  }

  const slotObj = slot as Record<string, unknown>;

  const normalized: TimeSlot = {
    id: (slotObj.id || slotObj._id || slotObj.uuid) as string,
    name: (slotObj.name || '') as string,
    description: (slotObj.description || '') as string,
    time_range: (slotObj.time_range || null) as string | null,
    percentage_change: (slotObj.percentage_change ?? null) as number | null,
    is_active: (slotObj.is_active ?? true) as boolean,
    created_at: slotObj.created_at as string | undefined,
    updated_at: slotObj.updated_at as string | undefined,
  };

  // Add media field if present
  if (slotObj.media) {
    normalized.media = slotObj.media as string;
  }

  // Add backward compatibility fields
  if (slotObj.time_range && typeof slotObj.time_range === 'string') {
    const parts = slotObj.time_range.split(' - ');
    if (parts.length === 2) {
      normalized.start_time = parts[0].trim();
      normalized.end_time = parts[1].trim();
    }
  }

  if (slotObj.percentage_change !== undefined && slotObj.percentage_change !== null) {
    normalized.multiplier = slotObj.percentage_change as number;
  }

  return normalized;
}

export const radioTimeSlotsAPI = {
  // Create new time slot
  create: async (payload: CreateTimeSlotPayload): Promise<TimeSlotResponse> => {
    const normalizedPayload = normalizeTimeSlotPayload(payload);
    
    try {
      const res = await apiClient.post('/api/radio/time-slot/', normalizedPayload) as any;
      
      const response = res.data || res;
      if (response.data) {
        response.data = normalizeTimeSlotResponse(response.data);
      }

      return response;
    } catch (error) {
      console.error('❌ Failed to create time slot:', error);
      throw error;
    }
  },

  // Get all time slots
  getAll: async (): Promise<TimeSlotsListResponse> => {
    try {
      const res = await apiClient.get('/api/radio/time-slot/') as any;
      const response = res.data || res;

      if (response.data) {
        let slots: unknown[] = [];
        const dataObj = response.data as Record<string, unknown>;
        
        if (Array.isArray(response.data)) {
          slots = response.data;
        } else if ('results' in dataObj) {
          slots = Array.isArray(dataObj.results) ? dataObj.results : [];
        }

        const normalizedSlots = slots.map(normalizeTimeSlotResponse);

        if (Array.isArray(response.data)) {
          return { ...response, data: normalizedSlots };
        } else {
          return {
            ...response,
            data: {
              ...dataObj,
              results: normalizedSlots,
            }
          };
        }
      }

      return response;
    } catch (error) {
      console.error('❌ Failed to fetch time slots:', error);
      throw error;
    }
  },

  // Get single time slot by ID
  getById: async (id: string): Promise<TimeSlotResponse> => {
    try {
      const res = await apiClient.get(`/api/radio/time-slot/${id}/`) as any;
      const response = res.data || res;

      if (response.data) {
        response.data = normalizeTimeSlotResponse(response.data);
      }

      return response;
    } catch (error) {
      console.error('❌ Failed to fetch time slot:', error);
      throw error;
    }
  },

  // Update time slot
  update: async (
    id: string, 
    payload: Partial<CreateTimeSlotPayload>
  ): Promise<TimeSlotResponse> => {
    const normalizedPayload = normalizeTimeSlotPayload(payload);
    
    try {
      const res = await apiClient.patch(`/api/radio/time-slot/${id}/`, normalizedPayload) as any;
      const response = res.data || res;

      if (response.data) {
        response.data = normalizeTimeSlotResponse(response.data);
      }

      return response;
    } catch (error) {
      console.error('❌ Failed to update time slot:', error);
      throw error;
    }
  },

  // Delete time slot
  delete: async (id: string): Promise<{ status: boolean; message: string }> => {
    try {
      const res = await apiClient.delete(`/api/radio/time-slot/${id}/`) as any;
      return res.data || res;
    } catch (error) {
      console.error('❌ Failed to delete time slot:', error);
      throw error;
    }
  },
};
