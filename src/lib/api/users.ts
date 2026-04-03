// lib/api/users.ts
import apiClient from "@/lib/api-client";

export interface ProductionHouse {
  id: string;
  name: string;
  description?: string;
  email?: string;
  contact_number?: string;
  office_address?: string;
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
    try {
      console.log('📡 Fetching user profile');
      const res: any = await apiClient.get('/api/users/profile/');
      console.log('✅ User profile loaded:', res.data);
      return res.data;
    } catch (error) {
      console.error('❌ Failed to fetch user profile:', error);
      throw error;
    }
  },
};
