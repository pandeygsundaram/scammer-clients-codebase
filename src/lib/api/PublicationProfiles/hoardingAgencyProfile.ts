// lib/api/PublicationProfiles/hoardingAgencyProfile.ts - UPDATED WITH PUBLICATION DETAILS
import apiClient from '../../api-client';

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
    try {
      const res = await apiClient.get('/api/hoarding/agency-profile/') as any;
      const json = res.data || res;
      
      if (!json.status) {
        return null;
      }
      
      return json.data;

    } catch (error: any) {
      const errorData = error.response?.data || {};
      
      // Handle 404 - no profile exists yet
      if (error.response?.status === 404) {
        return null;
      }

      // Handle 400 - might be "no agency found"
      if (
        error.response?.status === 400 && 
        errorData.errors?.agency?.[0] === "No agency found for this user"
      ) {
        return null;
      }
      
      console.error('❌ Error fetching hoarding agency profile:', error);
      return null;
    }
  },

  /**
   * Update hoarding agency profile (creates if doesn't exist)
   */
  async updateProfile(
    payload: UpdateProfilePayload
  ): Promise<HoardingAgencyProfile> {
    try {
      const res = await apiClient.post('/api/hoarding/agency-profile/', payload) as any;
      const json = res.data || res;
      
      return json.data;

    } catch (error: any) {
      console.error('❌ Error updating hoarding agency profile:', error);
      const errorData = error.response?.data || {};
      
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
      } else {
        errorMessage = error.message;
      }
      
      throw new Error(errorMessage);
    }
  },

  /**
   * Update GST rate
   */
  async updateGST(gstRate: number): Promise<HoardingAgencyProfile> {
    try {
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

      return await this.updateProfile(payload);
    } catch (error: any) {
      console.error("❌ Error updating publication details:", error);
      throw error;
    }
  },
};
