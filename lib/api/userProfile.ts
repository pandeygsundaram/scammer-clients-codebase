import { API_BASE_URL as CONFIG_API_BASE_URL } from './config';

const API_BASE_URL = CONFIG_API_BASE_URL || process.env.NEXT_PUBLIC_DJANGO_BASE_URL || '';

export interface UserAccountService { id: string; name: string; }
export interface UserAccountType    { id: string; name: string; }
export interface UserDepartment     { id: string; name: string; }
export interface UserSubDepartment  { id: string; name: string; }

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
  other_sub_department?: string | null;
  production_house: any;
  user_type: string;
  is_active: boolean;
}

export interface UserProfileResponse {
  message: string;
  data: UserProfileData;
}

export const userProfileAPI = {
  getProfile: async (token: string): Promise<UserProfileResponse> => {
    const response = await fetch(`${API_BASE_URL}/api/users/me/`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      cache: 'no-store',
    });
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    return response.json();
  },

  checkSubscription: async (token: string): Promise<boolean> => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/subscriptions/subscribe/`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        cache: 'no-store',
      });
      if (!response.ok) return false;
      const data = await response.json();
      const results = data?.data?.results;
      if (Array.isArray(results)) return results.some((s: any) => s.is_active === true);
      return !!(data?.data?.is_active);
    } catch { return false; }
  },

  updateAccountServices: async (
    token: string,
    accountTypeIds: string[],
    serviceIds: string[],
  ): Promise<UserProfileResponse> => {
    const response = await fetch(`${API_BASE_URL}/api/users/partial_update/`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ account_type: accountTypeIds, services: serviceIds }),
    });
    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err.message || `HTTP error! status: ${response.status}`);
    }
    return response.json();
  },

  updateCastCrewProfile: async (
    token: string,
    accountTypeId: string,
    departmentId: string,
    subDepartmentId: string,
    otherSubDepartmentValue?: string,
  ): Promise<UserProfileResponse> => {
    const body: Record<string, unknown> = {
      account_type:   [accountTypeId],
      department:     departmentId,
      sub_department: subDepartmentId,
    };

    if (otherSubDepartmentValue && otherSubDepartmentValue.trim()) {
      body.other_sub_department = otherSubDepartmentValue.trim();
    }

    console.log('📤 Sending Cast & Crew update:', body);

    const response = await fetch(`${API_BASE_URL}/api/users/partial_update/`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('❌ Backend error response:', errorData);
      throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
    }

    const data: UserProfileResponse = await response.json();
    console.log('✅ Cast & Crew profile updated:', data);
    return data;
  },
};

// ─── Sidebar route mapping ────────────────────────────────────────────────────
// The unified print-media hub. All flex/poster/merch/standee submenu items
// point here with a ?tab= param so the page opens on the right tab.
const FLEX_POSTERS_HUB = '/marketing/flex-posters';

export const getInventoryRoutesForServices = (
  services: UserAccountService[],
): Array<{ id: string; label: string; href: string }> => {

  const serviceRouteMap: Record<string, Array<{ id: string; label: string; href: string }>> = {
    // ── Print / digital publications ─────────────────────────────────────
    'Print Media':                [
      { id: 'news-paper', label: 'News Paper', href: '/marketing/newspaper' },
      { id: 'magazine',   label: 'Magazine',   href: '/marketing/magazines' },
    ],
    'Newspapers':                 [{ id: 'news-paper', label: 'News Paper', href: '/marketing/newspaper' }],
    'Magazines':                  [{ id: 'magazine',   label: 'Magazine',   href: '/marketing/magazines' }],
    'Web Portal News':            [{ id: 'web-portal', label: 'Web Portal', href: '/marketing/web-portal' }],

    // ── Broadcast ─────────────────────────────────────────────────────────
    'Broadcast Media':            [
      { id: 'radio', label: 'Radio', href: '/marketing/radio' },
      { id: 'tv',    label: 'TV',    href: '/marketing/tv'    },
    ],
    'Radio':                      [{ id: 'radio', label: 'Radio', href: '/marketing/radio' }],
    'Television':                 [{ id: 'tv',    label: 'TV',    href: '/marketing/tv'    }],
    'TV':                         [{ id: 'tv',    label: 'TV',    href: '/marketing/tv'    }],

    // ── Public presence ───────────────────────────────────────────────────
    'Public Presence':            [{ id: 'public-presence', label: 'Public Presence', href: '/marketing/public-presence' }],
    'Public Presence & SEO':      [{ id: 'public-presence', label: 'Public Presence', href: '/marketing/public-presence' }],

    // ── Flex & Poster Printing → unified hub with tabs ───────────────────
    // Each tab on /marketing/flex-posters is a separate submenu entry so the
    // user can jump directly to the right tab from the sidebar.
    'Flex & Poster Printing': [
      { id: 'flex-posters-poster',  label: 'Posters',  href: `${FLEX_POSTERS_HUB}?tab=poster`  },
      { id: 'flex-posters-flex',    label: 'Flex',     href: `${FLEX_POSTERS_HUB}?tab=flex`    },
      { id: 'flex-posters-merch',   label: 'Merch',    href: `${FLEX_POSTERS_HUB}?tab=merch`   },
      { id: 'flex-posters-standee', label: 'Standees', href: `${FLEX_POSTERS_HUB}?tab=standee` },
    ],

    // Keep legacy individual keys in case the backend ever sends these names
    'Flex & Poster - Posters':    [{ id: 'flex-posters-poster',  label: 'Posters',  href: `${FLEX_POSTERS_HUB}?tab=poster`  }],
    'Flex & Poster - Flex':       [{ id: 'flex-posters-flex',    label: 'Flex',     href: `${FLEX_POSTERS_HUB}?tab=flex`    }],
    'Flex & Poster - Merch':      [{ id: 'flex-posters-merch',   label: 'Merch',    href: `${FLEX_POSTERS_HUB}?tab=merch`   }],
    'Flex & Poster - Standees':   [{ id: 'flex-posters-standee', label: 'Standees', href: `${FLEX_POSTERS_HUB}?tab=standee` }],

    // ── Everything else ───────────────────────────────────────────────────
    'Transit Media':              [{ id: 'transit-media', label: 'Transit Media', href: '/marketing/transit-media' }],
    'Social Media & Influencer':  [{ id: 'social-media',  label: 'Social Media',  href: '/marketing/social-media'  }],
    'OTT Streaming':              [{ id: 'ott',           label: 'OTT Streaming', href: '/marketing/ott'           }],
    'Digital Paid Advertising':   [{ id: 'paid-ads',      label: 'Paid Ads',      href: '/marketing/paid-ads'      }],
    'Digital Paid Service':       [{ id: 'paid-ads',      label: 'Paid Ads',      href: '/marketing/paid-ads'      }],
    'Cinema Hall':                [{ id: 'cinema',        label: 'Cinema Hall',   href: '/marketing/cinema'        }],
    'Hoardings':                  [{ id: 'hoardings',     label: 'Hoardings',     href: '/marketing/hoardings'     }],
    'PRO & Ad Agency':            [{ id: 'pro-agency',    label: 'PRO & Ad Agency', href: '/marketing/pro-agency'  }],
  };

  const routes: Array<{ id: string; label: string; href: string }> = [];
  const addedIds = new Set<string>();

  services.forEach((service) => {
    const routeList = serviceRouteMap[service.name];
    if (routeList) {
      routeList.forEach((route) => {
        if (!addedIds.has(route.id)) {
          routes.push(route);
          addedIds.add(route.id);
        }
      });
    } else {
      console.warn('⚠️ No sidebar mapping for service:', service.name);
    }
  });

  return routes;
};