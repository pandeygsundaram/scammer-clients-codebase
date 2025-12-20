// lib/api/auth.ts

import { API_ENDPOINTS, setAuthToken, setRefreshToken, setUserProfile } from './config';

export interface SendOTPResponse {
  success: boolean;
  message: string;
  status_code: number;
  data: {
    is_registered_user: boolean;
    is_new_user: boolean;
  };
}

export interface UserProfile {
  id: string;
  username: string;
  first_name: string;
  last_name: string;
  email: string | null;
  mobile: string;
  full_name: string | null;
  user_type: string;
  is_active: boolean;
  profile_image: string | null;
  department: string | null;
  groups: unknown[];
  languages: string | null;
  description: string | null;
  chamber_name: string | null;
  dob: string | null;
  gender: string | null;
  designation: string | null;
  address: string | null;
  is_staff: boolean;
  is_superuser: boolean;
  recruit_slug: string | null;
  is_phone_verified: boolean;
  is_email_verified: boolean;
  date_joined: string | null;
  linkedin_url: string | null;
  mobile_verified: boolean;
  actor_awards: string | null;
  sub_department: string | null;
  production_house: string | null;
  age_group: string | null;
  user_permissions: unknown[];
  skills: unknown[];
  has_subscription: boolean;
  subscription: unknown;
  all_subscriptions: unknown[];
  [key: string]: unknown; // Index signature for Record<string, unknown> compatibility
}

export interface VerifyOTPResponse {
  success: boolean;
  message: string;
  status_code: number;
  data: {
    profile_data: UserProfile;
    token: string;
    refresh_token: string;
  };
}

export const authAPI = {
  /**
   * Send OTP to mobile number
   */
  async sendOTP(mobile: string): Promise<SendOTPResponse> {
    try {
      console.log('📤 Sending OTP to:', mobile);

      const response = await fetch(API_ENDPOINTS.auth.sendOTP, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ mobile }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'Failed to send OTP');
      }

      const data: SendOTPResponse = await response.json();
      console.log('✅ OTP sent successfully');
      return data;

    } catch (error) {
      console.error('❌ Error sending OTP:', error);
      throw error;
    }
  },

  /**
   * Verify OTP and login
   */
  async verifyOTP(mobile: string, otp: string): Promise<VerifyOTPResponse> {
    try {
      console.log('📤 Verifying OTP for:', mobile);

      const response = await fetch(API_ENDPOINTS.auth.verifyOTP, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ mobile, otp }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'Invalid OTP');
      }

      const data: VerifyOTPResponse = await response.json();
      
      // Store auth data in localStorage
      setAuthToken(data.data.token);
      setRefreshToken(data.data.refresh_token);
      setUserProfile(data.data.profile_data as Record<string, unknown>);

      console.log('✅ Login successful');
      return data;

    } catch (error) {
      console.error('❌ Error verifying OTP:', error);
      throw error;
    }
  },
};