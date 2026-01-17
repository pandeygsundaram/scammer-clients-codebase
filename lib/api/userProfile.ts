// lib/api/userProfile.ts - NEW FILE

const API_BASE_URL = process.env.NEXT_PUBLIC_DJANGO_BASE_URL;
export interface UserAccountService {
  id: string;
  name: string;
}

export interface UserAccountType {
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

  // Update user's account type and services (PATCH)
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
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data: UserProfileResponse = await response.json();
      return data;
    } catch (error) {
      console.error('Error updating account services:', error);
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