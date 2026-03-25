// lib/api/PublicationProfiles/hoardingAgencyProfile.ts - UPDATED WITH PUBLICATION DETAILS

import { API_BASE_URL, getAuthToken } from '../config';

export interface City {
  id: string;
  name: string;
}

export interface State {
  id: string;
  name: string;
}

export interface HoardingAgencyProfile {
  id: string;
  name: string;
  description: string;
  portfolio_value: string;
  is_active: boolean;
  image: string | null;
  campaign_tax: number;
  coverage_city: City[];
  coverage_state: State[];
  estd_year: string | null;
}

export interface HoardingAgencyProfileResponse {
  status_code: number;
  status: boolean;
  message: string;
  data: HoardingAgencyProfile;
}

export interface UpdateProfilePayload {
  name?: string;
  description?: string;
  portfolio_value?: string;
  estd_year?: string | null;
  campaign_tax?: number;
  coverage_city?: string[];
  coverage_state?: string[];
  is_active?: boolean;
  image?: string;
}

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

      console.log(`📡 Hoarding Agency Profile API status: ${response.status}`);

      // Handle 404 - no profile exists yet
      if (response.status === 404) {
        console.log('⚠️ No hoarding agency profile found');
        return null;
      }

      // Handle 400 - might be "no agency found"
      if (response.status === 400) {
        const errorData = await response.json().catch(() => ({}));
        console.log('📍 Hoarding Agency error response:', errorData);
        
        // Check if error is "No agency found"
        if (errorData.errors?.agency?.[0] === "No agency found for this user") {
          console.log('ℹ️ No agency profile exists yet - new user');
          return null;
        }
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
      
      // Check status field in response
      if (!data.status) {
        console.log('ℹ️ API returned status: false - no profile exists');
        return null;
      }
      
      console.log('✅ Hoarding agency profile loaded:', data.data);
      
      return data.data;

    } catch (error: any) {
      // Don't throw on "no profile" scenarios
      if (error.message && (
        error.message.includes('404') ||
        error.message.includes('No agency found')
      )) {
        console.log('ℹ️ Treating error as "no profile exists"');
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
    payload: UpdateProfilePayload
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
   * Update GST rate
   */
  async updateGST(gstRate: number): Promise<HoardingAgencyProfile> {
    try {
      console.log(`📤 Updating GST rate to: ${gstRate}%`);

      return await this.updateProfile({
        campaign_tax: gstRate,
      });
    } catch (error: any) {
      console.error("❌ Error updating GST rate:", error);
      throw error;
    }
  },

  /**
   * Update publication details (convenience method)
   */
  async updatePublicationDetails(details: {
    name: string;
    description: string;
    portfolio_value: string;
    estd_year: string;
    campaign_tax: number;
    is_active: boolean;
    coverage_city: string[];
    coverage_state: string[];
  }): Promise<HoardingAgencyProfile> {
    try {
      console.log(`📤 Updating hoarding agency publication details:`, details);

      const payload: UpdateProfilePayload = {
        name: details.name,
        description: details.description,
        portfolio_value: details.portfolio_value,
        estd_year: details.estd_year || null,
        campaign_tax: details.campaign_tax,
        is_active: details.is_active,
        coverage_city: details.coverage_city,
        coverage_state: details.coverage_state,
      };

      console.log(`📤 Final payload:`, payload);

      return await this.updateProfile(payload);
    } catch (error: any) {
      console.error("❌ Error updating publication details:", error);
      throw error;
    }
  },
};