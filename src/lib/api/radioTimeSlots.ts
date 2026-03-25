// lib/api/radioTimeSlots.ts
import { API_ENDPOINTS, apiRequest } from './config';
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

  console.log('🔄 Normalized payload:', normalized);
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
    console.log('🔵 Creating time slot - original payload:', payload);
    const normalizedPayload = normalizeTimeSlotPayload(payload);
    console.log('🔵 Creating time slot - normalized payload:', normalizedPayload);
    
    try {
      const response = await apiRequest<TimeSlotResponse>(
        API_ENDPOINTS.radio.timeSlots.create, 
        {
          method: 'POST',
          body: JSON.stringify(normalizedPayload),
        }
      );

      // Normalize response
      if (response.data) {
        response.data = normalizeTimeSlotResponse(response.data);
      }

      console.log('✅ Time slot created successfully:', response);
      return response;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      console.error('❌ Failed to create time slot:', errorMessage);
      
      // If error mentions specific fields, log them
      if (errorMessage.includes(':')) {
        console.error('🔴 Field errors detected in:', errorMessage);
      }
      
      throw error;
    }
  },

  // Get all time slots
  getAll: async (): Promise<TimeSlotsListResponse> => {
    console.log('🔵 Fetching all time slots');
    
    try {
      const response = await apiRequest<TimeSlotsListResponse>(
        API_ENDPOINTS.radio.timeSlots.getAll, 
        {
          method: 'GET',
        }
      );

      // Normalize response data
      if (response.data) {
        let slots: unknown[] = [];
        
        const dataObj = response.data as Record<string, unknown>;
        
        if (Array.isArray(response.data)) {
          slots = response.data;
        } else if ('results' in dataObj) {
          slots = Array.isArray(dataObj.results) ? dataObj.results : [];
        } else if ('time_slots' in dataObj) {
          slots = Array.isArray(dataObj.time_slots) ? dataObj.time_slots : [];
        }

        // Normalize each slot
        const normalizedSlots = slots.map(normalizeTimeSlotResponse);

        console.log(`✅ Fetched ${normalizedSlots.length} time slots`);

        // Return in expected format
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
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      console.error('❌ Failed to fetch time slots:', errorMessage);
      throw error;
    }
  },

  // Get single time slot by ID
  getById: async (id: string): Promise<TimeSlotResponse> => {
    console.log('🔵 Fetching time slot:', id);
    
    try {
      const response = await apiRequest<TimeSlotResponse>(
        API_ENDPOINTS.radio.timeSlots.getById(id), 
        {
          method: 'GET',
        }
      );

      // Normalize response
      if (response.data) {
        response.data = normalizeTimeSlotResponse(response.data);
      }

      console.log('✅ Time slot fetched successfully:', response.data);
      return response;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      console.error('❌ Failed to fetch time slot:', errorMessage);
      throw error;
    }
  },

  // Update time slot
  update: async (
    id: string, 
    payload: Partial<CreateTimeSlotPayload>
  ): Promise<TimeSlotResponse> => {
    console.log('🔵 Updating time slot:', id, '- original payload:', payload);
    const normalizedPayload = normalizeTimeSlotPayload(payload);
    console.log('🔵 Updating time slot:', id, '- normalized payload:', normalizedPayload);
    
    try {
      const response = await apiRequest<TimeSlotResponse>(
        API_ENDPOINTS.radio.timeSlots.update(id), 
        {
          method: 'PATCH',
          body: JSON.stringify(normalizedPayload),
        }
      );

      // Normalize response
      if (response.data) {
        response.data = normalizeTimeSlotResponse(response.data);
      }

      console.log('✅ Time slot updated successfully:', response);
      return response;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      console.error('❌ Failed to update time slot:', errorMessage);
      throw error;
    }
  },

  // Delete time slot
  delete: async (id: string): Promise<{ status: boolean; message: string }> => {
    console.log('🔵 Deleting time slot:', id);
    
    try {
      const response = await apiRequest<{ status: boolean; message: string }>(
        API_ENDPOINTS.radio.timeSlots.delete(id), 
        {
          method: 'DELETE',
        }
      );
      
      console.log('✅ Time slot deleted successfully');
      return response;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      console.error('❌ Failed to delete time slot:', errorMessage);
      throw error;
    }
  },
};