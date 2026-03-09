// lib/api/userProfile.ts - SPLIT BROADCAST MEDIA INTO RADIO & TV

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
// SPECIAL: "Broadcast Media" expands into BOTH Radio AND TV
export const getInventoryRoutesForServices = (services: UserAccountService[]): Array<{
  id: string;
  label: string;
  href: string;
}> => {
  const serviceRouteMap: { [key: string]: { id: string; label: string; href: string }[] } = {
    // Print Media
    // Print Media - EXPANDS TO BOTH NEWSPAPER AND MAGAZINE (same as Broadcast Media)
'Print Media': [
  { id: 'news-paper', label: 'News Paper', href: '/marketing/agency/newspaper' },
  { id: 'magazine', label: 'Magazine', href: '/marketing/agency/magazines' },
],

    'Newspapers': [{ id: 'news-paper', label: 'News Paper', href: '/marketing/agency/newspaper' }],
    'Magazines': [{ id: 'magazine', label: 'Magazine', href: '/marketing/agency/magazines' }],

    // Web Portal
    'Web Portal News': [{ id: 'web-portal', label: 'Web Portal', href: '/marketing/agency/web-portal' }],

    // Broadcast - EXPANDS TO BOTH RADIO AND TV
    'Broadcast Media': [
      { id: 'radio', label: 'Radio', href: '/marketing/agency/radio' },
      { id: 'tv', label: 'TV', href: '/marketing/agency/tv' },
    ],
    'Radio': [{ id: 'radio', label: 'Radio', href: '/marketing/agency/radio' }],
    'Television': [{ id: 'tv', label: 'TV', href: '/marketing/agency/tv' }],
    'TV': [{ id: 'tv', label: 'TV', href: '/marketing/agency/tv' }],
    // ✅ Public Presence
  'Public Presence': [{ id: 'public-presence', label: 'Public Presence', href: '/marketing/agency/public-presence' }],
  'Public Presence & SEO': [{ id: 'public-presence', label: 'Public Presence', href: '/marketing/agency/public-presence' }],

  // ✅ Posters
  'Flex & Poster Printing': [{ id: 'posters', label: 'Posters', href: '/marketing/agency/posters' }],

    // Transit Media
    'Transit Media': [{ id: 'transit-media', label: 'Transit Media', href: '/marketing/agency/transit-media' }],

    // Social Media
    'Social Media & Influencer': [{ id: 'social-media', label: 'Social Media', href: '/marketing/agency/social-media' }],

    // OTT Streaming
    'OTT Streaming': [{ id: 'ott', label: 'OTT Streaming', href: '/marketing/agency/ott' }],

    // ✅ CHANGED: Digital Paid Service → /marketing/agency/paid-ads (was /marketing/agency/digital)
    'Digital Paid Service': [{ id: 'paid-ads', label: 'Paid Ads', href: '/marketing/agency/paid-ads' }],

    // Cinema Hall
    'Cinema Hall': [{ id: 'cinema', label: 'Cinema Hall', href: '/marketing/agency/cinema' }],

    // Hoardings
    'Hoardings': [{ id: 'hoardings', label: 'Hoardings', href: '/marketing/agency/hoardings' }],
  };

  const routes: Array<{ id: string; label: string; href: string }> = [];
  const addedIds = new Set<string>();

  services.forEach(service => {
    const routeList = serviceRouteMap[service.name];
      console.log('🔍 Mapping service:', service.name, '->', routeList);
    if (routeList) {
      // Add all routes from this service (important for Broadcast Media which has 2)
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