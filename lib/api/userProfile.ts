// lib/api/userProfile.ts - COMPLETE WITH DYNAMIC CAST & CREW SUPPORT

const API_BASE_URL = process.env.NEXT_PUBLIC_DJANGO_BASE_URL || 'https://django-backend-to6oqnny4a-el.a.run.app';

export interface UserAccountService {
  id: string;
  name: string;
}

export interface UserAccountType {
  id: string;
  name: string;
}

export interface UserDepartment {
  id: string;
  name: string;
}

export interface UserSubDepartment {
  id: string;
  name: string;
}

export interface UserProfileData {
  id: string;
  username: string;
  full_name: string;
  email: string;
  mobile: string;
  account_type: UserAccountType[];
  account_service: UserAccountService[];
  department?: UserDepartment;
  sub_department?: UserSubDepartment;
  production_house: any;
  user_type: string;
  is_active: boolean;
}

export interface UserProfileResponse {
  message: string;
  data: UserProfileData;
}

export const userProfileAPI = {
  // Get current user's profile
  getProfile: async (token: string): Promise<UserProfileResponse> => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/users/me/`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
          cache: 'no-store',
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data: UserProfileResponse = await response.json();
      return data;
    } catch (error) {
      console.error('Error fetching user profile:', error);
      throw error;
    }
  },

  // Update user's account services (for Marketing, Production, Content Acquisition, etc.)
  updateAccountServices: async (
    token: string,
    accountTypeIds: string[],
    serviceIds: string[]
  ): Promise<UserProfileResponse> => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/users/partial_update/`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
          body: JSON.stringify({
            account_type: accountTypeIds,
            services: serviceIds,
          }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }

      const data: UserProfileResponse = await response.json();
      return data;
    } catch (error) {
      console.error('Error updating account services:', error);
      throw error;
    }
  },

  // Update Cast & Crew user profile (account_type + department + subdepartment)
  // DYNAMIC - No hardcoded account type ID
  updateCastCrewProfile: async (
    token: string,
    accountTypeId: string,  // DYNAMIC - passed from the frontend
    departmentId: string,
    subDepartmentId: string
  ): Promise<UserProfileResponse> => {
    try {
      console.log('📤 Sending Cast & Crew update:', {
        account_type: [accountTypeId],
        department: departmentId,
        sub_department: subDepartmentId,
      });

      const response = await fetch(
        `${API_BASE_URL}/api/users/partial_update/`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
          body: JSON.stringify({
            account_type: [accountTypeId],  // DYNAMIC - from parameter
            department: departmentId,
            sub_department: subDepartmentId,
          }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error('❌ Backend error response:', errorData);
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }

      const data: UserProfileResponse = await response.json();
      console.log('✅ Cast & Crew profile updated successfully:', data);
      return data;
    } catch (error) {
      console.error('❌ Error updating Cast & Crew profile:', error);
      throw error;
    }
  },
};

// Helper: Map service names to sidebar routes
export const getInventoryRoutesForServices = (services: UserAccountService[]): Array<{
  id: string;
  label: string;
  href: string;
}> => {
  const serviceRouteMap: { [key: string]: { id: string; label: string; href: string } } = {
    // Print Media
    'Print Media': { id: 'news-paper', label: 'News Paper', href: '/workspace/newspaper' },
    'Newspapers': { id: 'news-paper', label: 'News Paper', href: '/workspace/newspaper' },
    'Magazines': { id: 'magazine', label: 'Magazine', href: '/workspace/magazine' },
    
    // Web Portal
    'Web Portal News': { id: 'web-portal', label: 'Web Portal', href: '/workspace/web-portal' },
    
    // Broadcast
    'Broadcast Media': { id: 'radio', label: 'Radio', href: '/workspace/radio' },
    'Radio': { id: 'radio', label: 'Radio', href: '/workspace/radio' },
    'Television': { id: 'tv', label: 'TV', href: '/workspace/tv' },
    
    // Transit Media
    'Transit Media': { id: 'transit-media', label: 'Transit Media', href: '/workspace/transit-media' },
    
    // Social Media
    'Social Media & Influencer': { id: 'social-media', label: 'Social Media', href: '/workspace/social-media' },
    
    // OTT Streaming
    'OTT Streaming': { id: 'ott', label: 'OTT Streaming', href: '/workspace/ott' },
    
    // Digital Services
    'Digital Paid Service': { id: 'digital', label: 'Digital Ads', href: '/workspace/digital' },
    
    // Cinema Hall
    'Cinema Hall': { id: 'cinema', label: 'Cinema Hall', href: '/workspace/cinema' },
    
    // Hoardings
    'Hoardings': { id: 'hoardings', label: 'Hoardings', href: '/workspace/hoardings' },
  };

  const routes: Array<{ id: string; label: string; href: string }> = [];
  const addedIds = new Set<string>();

  services.forEach(service => {
    const route = serviceRouteMap[service.name];
    if (route && !addedIds.has(route.id)) {
      routes.push(route);
      addedIds.add(route.id);
    }
  });

  return routes;
};