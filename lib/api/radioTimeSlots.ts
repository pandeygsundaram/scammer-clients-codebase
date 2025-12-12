// lib/api/radioTimeSlots.ts 
import { API_ENDPOINTS, apiRequest } from './config';

export interface TimeSlot {
  id: string;
  name: string;
  start_time: string;
  end_time: string;
  multiplier: number;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface CreateTimeSlotPayload {
  name: string;
  start_time: string;
  end_time: string;
  multiplier: number;
  is_active: boolean;
}

export interface TimeSlotResponse {
  status: boolean;
  message: string;
  data: TimeSlot;
}

export interface TimeSlotsListResponse {
  status: boolean;
  message?: string;
  data: TimeSlot[] | {
    results?: TimeSlot[];
    time_slots?: TimeSlot[];
    count?: number;
  };
}

export const radioTimeSlotsAPI = {
  // Create new time slot
  create: async (payload: CreateTimeSlotPayload): Promise<TimeSlotResponse> => {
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
    return apiRequest<TimeSlotResponse>(API_ENDPOINTS.radio.timeSlots.update(id), {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  // Delete time slot
  delete: async (id: string): Promise<{ status: boolean; message: string }> => {
    return apiRequest<{ status: boolean; message: string }>(API_ENDPOINTS.radio.timeSlots.delete(id), {
      method: 'DELETE',
    });
  },
};