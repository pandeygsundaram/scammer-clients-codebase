// lib/api/userAccount.ts

import { API_BASE_URL, getAuthToken } from './config';

// ============================================
// TYPES
// ============================================

export interface UserAccountData {
  registered_name: string;
  brand_name: string;
  established_year: string;
  about_company: string;
  image: string | null;
  location: string;
  city: string;
  address: string;
  pincode: string;
  state: string;
  contact_person: string;
  contact_person_designation: string;
  contact_person_email: string;
  contact_person_phone: string;
  website: string;
  linkedin_page: string;
  instagram: string;
  facebook_page: string;
  twitter: string;
  youtube_channel: string;
  behance_dribbble: string;
  agency_showreel: string;
  other_link: string;
  profile_completion_percentage: number | null;
  user: {
    email: string;
    designation: string;
    mobile: string;
    full_name: string;
  };
  payment_gateway: string[];
}

export interface UserAccountResponse {
  status_code: number;
  status: boolean;
  message: string;
  data: UserAccountData;
}

export interface UpdateUserAccountPayload {
  registered_name?: string;
  brand_name?: string;
  established_year?: string;
  about_company?: string;
  image?: string | null;
  location?: string;
  city?: string;
  address?: string;
  pincode?: string;
  state?: string;
  contact_person?: string;
  contact_person_designation?: string;
  contact_person_email?: string;
  contact_person_phone?: string;
  website?: string;
  linkedin_page?: string;
  instagram?: string;
  facebook_page?: string;
  twitter?: string;
  youtube_channel?: string;
  behance_dribbble?: string;
  agency_showreel?: string;
  other_link?: string;
}

// ============================================
// API CLIENT
// ============================================

export const userAccountAPI = {
  /**
   * Get user account profile
   */
  async getProfile(): Promise<UserAccountData> {
    try {
      const token = await getAuthToken();
      if (!token) {
        throw new Error('Not authenticated. Please login first.');
      }

      console.log('🔍 Fetching user account profile...');
      console.log('🔑 Using token:', token.substring(0, 20) + '...');

      const response = await fetch(`${API_BASE_URL}/api/accounts/user-account/`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        cache: 'no-store', // Disable caching to always get fresh data
      });

      console.log('📥 Response status:', response.status);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error('❌ Error fetching user account:', errorData);
        throw new Error(errorData.message || 'Failed to fetch user account profile');
      }

      const result: UserAccountResponse = await response.json();
      console.log('✅ User account profile loaded:', result.data);
      console.log('📊 Profile has data:', {
        registered_name: !!result.data.registered_name,
        brand_name: !!result.data.brand_name,
        city: !!result.data.city,
        email: !!result.data.contact_person_email,
      });
      return result.data;
    } catch (error) {
      console.error('❌ Error in getProfile:', error);
      throw error;
    }
  },

  /**
   * Update user account profile
   */
  async updateProfile(payload: UpdateUserAccountPayload): Promise<UserAccountData> {
    try {
      const token = await getAuthToken();
      if (!token) {
        throw new Error('Not authenticated. Please login first.');
      }

      console.log('💾 Updating user account profile...', payload);

      // Convert payload to FormData to match backend expectations
      const formData = new FormData();
      
      for (const [key, value] of Object.entries(payload)) {
        if (value !== null && value !== undefined) {
          // Handle image field
          if (key === 'image') {
            if (typeof value === 'string' && value === '') {
              // Empty string means remove image
              formData.append('image', '');
            } else if (typeof value === 'string') {
              // Skip if it's a URL (already uploaded)
              continue;
            } else {
              // It's a File object
              formData.append('image', value);
            }
          } else {
            formData.append(key, String(value));
          }
        }
      }

      const response = await fetch(`${API_BASE_URL}/api/accounts/user-account/`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
          // Don't set Content-Type - let browser set it with boundary for FormData
        },
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error('❌ Error updating user account:', errorData);
        
        // Format validation errors
        if (response.status === 400 && errorData) {
          const validationErrors: string[] = [];
          
          if (errorData.errors && typeof errorData.errors === 'object') {
            for (const [field, errors] of Object.entries(errorData.errors)) {
              if (Array.isArray(errors)) {
                validationErrors.push(`${field}: ${errors.join(', ')}`);
              } else if (typeof errors === 'string') {
                validationErrors.push(`${field}: ${errors}`);
              }
            }
          }
          
          if (validationErrors.length > 0) {
            throw new Error(`Validation Error: ${validationErrors.join('; ')}`);
          }
        }

        throw new Error(errorData.message || 'Failed to update user account profile');
      }

      const result: UserAccountResponse = await response.json();
      console.log('✅ User account profile updated:', result.data);
      
      // Wait a moment to ensure backend has persisted the data
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Force refresh to verify data was saved
      console.log('🔄 Verifying saved data...');
      const verifyResponse = await fetch(`${API_BASE_URL}/api/accounts/user-account/`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        cache: 'no-store',
      });
      
      if (verifyResponse.ok) {
        const verifyResult: UserAccountResponse = await verifyResponse.json();
        console.log('✅ Verified saved data:', verifyResult.data);
        return verifyResult.data;
      }
      
      return result.data;
    } catch (error) {
      console.error('❌ Error in updateProfile:', error);
      throw error;
    }
  },

  /**
   * Upload profile logo/image
   */
  async uploadImage(file: File): Promise<string> {
    try {
      const token = await getAuthToken();
      if (!token) {
        throw new Error('Not authenticated. Please login first.');
      }

      console.log('📤 Uploading profile image...', file.name);

      const formData = new FormData();
      formData.append('image', file);

      const response = await fetch(`${API_BASE_URL}/api/accounts/user-account/`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
          // Don't set Content-Type - let browser set it with boundary for FormData
        },
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error('❌ Error uploading image:', errorData);
        
        // Handle specific error messages
        if (errorData.image && Array.isArray(errorData.image)) {
          throw new Error(errorData.image[0]);
        }
        
        throw new Error(errorData.message || errorData.detail || 'Failed to upload image');
      }

      const result: UserAccountResponse = await response.json();
      console.log('✅ Image uploaded successfully:', result.data.image);
      return result.data.image || '';
    } catch (error) {
      console.error('❌ Error in uploadImage:', error);
      throw error;
    }
  },

  /**
   * Check if profile is complete
   */
  isProfileComplete(profile: UserAccountData): boolean {
    const requiredFields = [
      profile.registered_name,
      profile.brand_name,
      profile.city,
      profile.address,
      profile.pincode,
      profile.state,
      profile.contact_person_email,
      profile.contact_person_phone,
    ];

    return requiredFields.every(field => field && field.trim() !== '');
  },

  /**
   * Calculate profile completion percentage
   */
  calculateCompletionPercentage(profile: UserAccountData): number {
    const allFields = [
      profile.registered_name,
      profile.brand_name,
      profile.established_year,
      profile.about_company,
      profile.image,
      profile.location,
      profile.city,
      profile.address,
      profile.pincode,
      profile.state,
      profile.contact_person,
      profile.contact_person_designation,
      profile.contact_person_email,
      profile.contact_person_phone,
      profile.website,
      profile.linkedin_page,
      profile.instagram,
      profile.facebook_page,
      profile.twitter,
      profile.youtube_channel,
    ];

    const filledFields = allFields.filter(field => field && field.trim() !== '').length;
    return Math.round((filledFields / allFields.length) * 100);
  },
};