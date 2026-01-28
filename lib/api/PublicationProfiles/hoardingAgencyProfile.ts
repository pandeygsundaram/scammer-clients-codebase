// lib/api/PublicationProfiles/hoardingAgencyProfile.ts

import { API_BASE_URL, getAuthToken } from '../config';
import type {
  HoardingAgencyProfile,
  HoardingAgencyProfileResponse,
  HoardingAgencyDetailsData,
  convertDetailsDataToPayload,
} from '../../../types/hoarding';

const HOARDING_AGENCY_PROFILE_ENDPOINTS = {
  get: `${API_BASE_URL}/api/hoarding/agency-profile/`,
  update: `${API_BASE_URL}/api/hoarding/agency-profile/`,
};

/**
 * Hoarding Agency Profile API
 * Manages agency profile configuration for hoarding workspace
 */
export const hoardingAgencyProfileAPI = {
  /**
   * Get hoarding agency profile
   * Returns null if no profile exists (404)
   */
  async getProfile(): Promise<HoardingAgencyProfile | null> {
    console.log('📡 Fetching hoarding agency profile...');
    
    try {
      const token = await getAuthToken();
      if (!token) {
        throw new Error('Not authenticated');
      }

      const response = await fetch(HOARDING_AGENCY_PROFILE_ENDPOINTS.get, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      // Handle 404 - no profile exists yet
      if (response.status === 404) {
        console.log('⚠️ No hoarding agency profile found');
        return null;
      }

      // Handle other errors
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error('❌ Failed to fetch hoarding agency profile:', errorData);
        throw new Error(
          errorData.message || 
          errorData.error || 
          `Failed to fetch profile: HTTP ${response.status}`
        );
      }

      const data: HoardingAgencyProfileResponse = await response.json();
      console.log('✅ Hoarding agency profile loaded:', data.data);
      
      return data.data;

    } catch (error: any) {
      // Don't throw on 404, return null
      if (error.message && error.message.includes('404')) {
        return null;
      }
      
      console.error('❌ Error fetching hoarding agency profile:', error);
      throw error;
    }
  },

  /**
   * Update hoarding agency profile (creates if doesn't exist)
   */
  async updateProfile(
    payload: Partial<HoardingAgencyProfile>
  ): Promise<HoardingAgencyProfile> {
    console.log('📡 Updating hoarding agency profile...');
    console.log('📦 Payload:', payload);
    
    try {
      const token = await getAuthToken();
      if (!token) {
        throw new Error('Not authenticated');
      }

      const response = await fetch(HOARDING_AGENCY_PROFILE_ENDPOINTS.update, {
        method: 'POST', // Backend uses POST for both create and update
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error('❌ Failed to update hoarding agency profile:', errorData);
        
        // Parse error messages
        let errorMessage = 'Failed to update profile';
        if (errorData.message) {
          errorMessage = errorData.message;
        } else if (errorData.error) {
          errorMessage = errorData.error;
        } else if (errorData.errors) {
          const errors = Object.entries(errorData.errors)
            .map(([field, msgs]) => `${field}: ${Array.isArray(msgs) ? msgs.join(', ') : msgs}`)
            .join('; ');
          errorMessage = `Validation Error: ${errors}`;
        }
        
        throw new Error(errorMessage);
      }

      const data: HoardingAgencyProfileResponse = await response.json();
      console.log('✅ Hoarding agency profile updated:', data.data);
      
      return data.data;

    } catch (error: any) {
      console.error('❌ Error updating hoarding agency profile:', error);
      throw error;
    }
  },

  /**
   * Update agency details (convenience method)
   */
  async updateAgencyDetails(
    details: HoardingAgencyDetailsData
  ): Promise<HoardingAgencyProfile> {
    const { convertDetailsDataToPayload } = await import('../../../types/hoarding');
    const payload = convertDetailsDataToPayload(details);
    return this.updateProfile(payload);
  },
};