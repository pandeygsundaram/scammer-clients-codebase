import { API_BASE_URL as CONFIG_API_BASE_URL } from './config';

// Use the validated API_BASE_URL from config (throws if not set)
// Fallback only for files that import this directly without config
const API_BASE_URL = CONFIG_API_BASE_URL || process.env.NEXT_PUBLIC_DJANGO_BASE_URL || '';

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

  // Check if user has an active subscription
  // Returns true if subscription exists and is active
  // Returns false on any error or if no active subscription
  // Used to gate the settings skip — user must have PAID before
  // we can skip them past settings to their workspace
  checkSubscription: async (token: string): Promise<boolean> => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/subscriptions/subscribe/`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
          cache: 'no-store',
        }
      );

      // 404 or 401 = no subscription
      if (!response.ok) {
        console.log(`ℹ️ Subscription check: HTTP ${response.status} — treating as no active subscription`);
        return false;
      }

      const data = await response.json();

      // Handle both paginated and direct response shapes
      // Paginated: { data: { results: [...] } }
      // Direct:    { data: { is_active: true } }
      const results = data?.data?.results;
      if (Array.isArray(results)) {
        // Paginated — check if any active subscription exists
        const hasActive = results.some((s: any) => s.is_active === true);
        console.log(`ℹ️ Subscription check (paginated): hasActive=${hasActive}, count=${results.length}`);
        return hasActive;
      }

      // Direct object
      const isActive = !!(data?.data?.is_active);
      console.log(`ℹ️ Subscription check (direct): isActive=${isActive}`);
      return isActive;
    } catch (error) {
      console.error('❌ Error checking subscription:', error);
      // On network error — return false so user is routed back to pricing
      // This is safer than assuming they have a subscription
      return false;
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
  updateCastCrewProfile: async (
    token: string,
    accountTypeId: string,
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
            account_type: [accountTypeId],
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
  const serviceRouteMap: { [key: string]: { id: string; label: string; href: string }[] } = {
    'Print Media': [
      { id: 'news-paper', label: 'News Paper', href: '/marketing/newspaper' },
      { id: 'magazine', label: 'Magazine', href: '/marketing/magazines' },
    ],
    'Newspapers': [{ id: 'news-paper', label: 'News Paper', href: '/marketing/newspaper' }],
    'Magazines': [{ id: 'magazine', label: 'Magazine', href: '/marketing/magazines' }],
    'Web Portal News': [{ id: 'web-portal', label: 'Web Portal', href: '/marketing/web-portal' }],
    'Broadcast Media': [
      { id: 'radio', label: 'Radio', href: '/marketing/radio' },
      { id: 'tv', label: 'TV', href: '/marketing/tv' },
    ],
    'Radio': [{ id: 'radio', label: 'Radio', href: '/marketing/radio' }],
    'Television': [{ id: 'tv', label: 'TV', href: '/marketing/tv' }],
    'TV': [{ id: 'tv', label: 'TV', href: '/marketing/tv' }],
    'Public Presence': [{ id: 'public-presence', label: 'Public Presence', href: '/marketing/public-presence' }],
    'Public Presence & SEO': [{ id: 'public-presence', label: 'Public Presence', href: '/marketing/public-presence' }],
    'Flex & Poster Printing': [{ id: 'posters', label: 'Posters', href: '/marketing/posters' }],
    'Transit Media': [{ id: 'transit-media', label: 'Transit Media', href: '/marketing/transit-media' }],
    'Social Media & Influencer': [{ id: 'social-media', label: 'Social Media', href: '/marketing/social-media' }],
    'OTT Streaming': [{ id: 'ott', label: 'OTT Streaming', href: '/marketing/ott' }],
    'Digital Paid Service': [{ id: 'paid-ads', label: 'Paid Ads', href: '/marketing/paid-ads' }],
    'Cinema Hall': [{ id: 'cinema', label: 'Cinema Hall', href: '/marketing/cinema' }],
    'Hoardings': [{ id: 'hoardings', label: 'Hoardings', href: '/marketing/hoardings' }],
  };

  const routes: Array<{ id: string; label: string; href: string }> = [];
  const addedIds = new Set<string>();

  services.forEach(service => {
    const routeList = serviceRouteMap[service.name];
    console.log('🔍 Mapping service:', service.name, '->', routeList);
    if (routeList) {
      routeList.forEach(route => {
        if (!addedIds.has(route.id)) {
          routes.push(route);
          addedIds.add(route.id);
        }
      });
    } else {
      console.warn('⚠️ No mapping for:', service.name);
    }
  });

  return routes;
};