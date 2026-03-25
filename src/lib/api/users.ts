// lib/api/users.ts - COMPLETE FILE

import { API_ENDPOINTS, apiRequest } from './config';

export interface ProductionHouse {
  id: string;
  name: string;
  description?: string;
  email?: string;
  contact_number?: string;
  office_address?: string;
  // Add other fields as needed
}

export interface UserProfile {
  id: string;
  email: string;
  username?: string;
  first_name?: string;
  last_name?: string;
  full_name?: string;
  mobile?: string;
  user_type?: string;
  production_house: ProductionHouse | null;
  // Add other fields as needed
}

export interface UserProfileResponse {
  status: boolean;
  data: UserProfile;
}

export const userAPI = {
  /**
   * Get current user's profile including production house (agency)
   */
  getProfile: async (): Promise<UserProfile> => {
    console.log('📡 Fetching user profile');
    
    try {
      const response = await apiRequest<UserProfileResponse>(
        API_ENDPOINTS.auth.getProfile,
        { method: 'GET' }
      );
      
      console.log('✅ User profile loaded:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Failed to fetch user profile:', error);
      throw error;
    }
  },
};