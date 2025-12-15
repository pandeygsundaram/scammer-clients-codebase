// lib/api/radioTimeSlots.ts
import { API_ENDPOINTS, apiRequest } from './config';
import { 
  TimeSlot, 
  CreateTimeSlotPayload, 
  TimeSlotResponse,
  TimeSlotsListResponse 
} from '@/types/radio';

export const radioTimeSlotsAPI = {
  // Create new time slot
  create: async (payload: CreateTimeSlotPayload): Promise<TimeSlotResponse> => {
    console.log('Creating time slot:', payload);
    return apiRequest<TimeSlotResponse>(API_ENDPOINTS.radio.timeSlots.create, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  // Get all time slots
  getAll: async (): Promise<TimeSlotsListResponse> => {
    return apiRequest<TimeSlotsListResponse>(API_ENDPOINTS.radio.timeSlots.getAll, {
      method: 'GET',
    });
  },

  // Get single time slot by ID
  getById: async (id: string): Promise<TimeSlotResponse> => {
    return apiRequest<TimeSlotResponse>(API_ENDPOINTS.radio.timeSlots.getById(id), {
      method: 'GET',
    });
  },

  // Update time slot
  update: async (id: string, payload: Partial<CreateTimeSlotPayload>): Promise<TimeSlotResponse> => {
    console.log('Updating time slot:', id, payload);
    return apiRequest<TimeSlotResponse>(API_ENDPOINTS.radio.timeSlots.update(id), {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  // Delete time slot
  delete: async (id: string): Promise<{ status: boolean; message: string }> => {
    console.log('Deleting time slot:', id);
    return apiRequest<{ status: boolean; message: string }>(API_ENDPOINTS.radio.timeSlots.delete(id), {
      method: 'DELETE',
    });
  },
};