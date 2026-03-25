// lib/api/accountServices.ts

const API_BASE_URL = process.env.NEXT_PUBLIC_DJANGO_BASE_URL || 'https://django-backend-to6oqnny4a-el.a.run.app';
import { userProfileAPI } from './userProfile';

export interface AccountService {
  id: string;
  is_active: boolean;
  name: string;
  tags: string[];
  description: string | null;
  created_by: string | null;
  modified_by: string | null;
  account_type: string;
}

export interface AccountServicesResponse {
  status_code: number;
  data: AccountService[];
  message: string;
  pagination_data: {
    total_count: number;
    current_page_number: number;
    next_page: string | null;
    previous_page: string | null;
  };
}

export const accountServicesAPI = {
  // Get account services by account type ID
  getAccountServices: async (accountTypeId: string): Promise<AccountServicesResponse> => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/account-services?account_type=${accountTypeId}`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
          cache: 'no-store',
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data: AccountServicesResponse = await response.json();
      return data;
    } catch (error) {
      console.error('Error fetching account services:', error);
      throw error;
    }
  },
};

// Helper function to format tags as subtitle
export const formatServiceTags = (tags: string[]): string => {
  return tags.join(' | ');
};

// Account Type IDs mapping
export const ACCOUNT_TYPE_IDS = {
  MARKETING: 'dc212b09-755d-4143-ad9f-4672ec56076d',
  RENTALS: '0c6d9596-ae54-48cf-9f31-611af738fa75',
  CONTENT_ACQUISITION: '6abda683-9acf-4fb5-825d-3538da389397',
  PRODUCTION: '3bc096b3-ec41-4057-937d-d137a64656cf',
  MOVIE_NETWORK: 'd3a60cfe-70cf-4792-b25a-5ad018952be1',
};

/**
 * Map service names/tags to their corresponding marketing routes.
 * This determines where users go after completing onboarding.
 *
 * Flow:
 *   Newspaper selected  → /marketing  (newspaper marketing)
 *   Hoarding selected   → /workspace/hoardings  (hoarding workspace)
 */
export const getWorkspaceRouteForService = (serviceName: string, tags: string[] = []): string => {
  const normalizedName = serviceName.toLowerCase().trim();
  const normalizedTags = tags.map(tag => tag.toLowerCase().trim());

  console.log('Getting workspace route for service:', serviceName);
  console.log('Normalized name:', normalizedName);
  console.log('Tags:', tags);

  // ─── Check tags first ──────────────────────────────

  // PRO = Web Portal workspace
  if (normalizedTags.includes('pro')) {
    console.log('Service has PRO tag → routing to web-portal marketing');
    return '/marketing/web-portal';
  }

  // AD = Agency marketing
  if (normalizedTags.includes('ad') || normalizedTags.includes('agency')) {
    console.log('Service has AD/Agency tag → routing to agency marketing');
    return '/marketing/agency';
  }

  // Hoarding / Billboard / Outdoor tags
  if (
    normalizedTags.includes('hoarding') ||
    normalizedTags.includes('billboard') ||
    normalizedTags.includes('outdoor') ||
    normalizedTags.includes('ooh')
  ) {
    console.log('Service has hoarding/outdoor tag → routing to hoarding marketing');
    return '/marketing/hoardings';
  }

  // ─── Check service name patterns ───────────────────

  const serviceRouteMap: { [key: string]: string } = {
    // ── Hoarding / Billboard / Outdoor services ──
    'hoarding': '/marketing/hoardings',
    'hoardings': '/marketing/hoardings',
    'billboard': '/marketing/hoardings',
    'billboards': '/marketing/hoardings',
    'outdoor advertising': '/marketing/hoardings',
    'outdoor marketing': '/marketing/hoardings',
    'outdoor media': '/marketing/hoardings',
    'ooh': '/marketing/hoardings',
    'ooh media': '/marketing/hoardings',
    'out of home': '/marketing/hoardings',
    'transit media': '/marketing/transit-media',

    // ── Web Portal / PRO services ──
    'pro ad agency': '/marketing/web-portal',
    'pro ad': '/marketing/web-portal',
    'web portal': '/marketing/web-portal',
    'webportal': '/marketing/web-portal',
    'digital marketing': '/marketing/web-portal',

    // ── Agency services ──
    'ad agency': '/marketing/agency',
    'advertising agency': '/marketing/agency',
    'marketing agency': '/marketing/agency',

    // ── Traditional / Newspaper (default marketing) ──
    'newspaper': '/marketing',
    'print marketing': '/marketing',
    'broadcast marketing': '/marketing',

    // ── Social media ──
    'social media': '/marketing/social-media',
    'influencer': '/marketing',

    // ── Fallback ──
    'marketing': '/marketing',
  };

  // Try exact match first
  if (serviceRouteMap[normalizedName]) {
    console.log('Exact match found → routing to:', serviceRouteMap[normalizedName]);
    return serviceRouteMap[normalizedName];
  }

  // Try partial match (check if the service name contains any key)
  for (const [key, route] of Object.entries(serviceRouteMap)) {
    if (normalizedName.includes(key)) {
      console.log(`Partial match found (${key}) → routing to:`, route);
      return route;
    }
  }

  // Default route
  console.log('No specific match → routing to default marketing');
  return '/marketing';
};

/**
 * Get marketing route based on service tags
 */
export const getWorkspaceRouteByTags = (tags: string[]): string => {
  const normalizedTags = tags.map(tag => tag.toLowerCase().trim());

  console.log('Getting marketing route by tags:', tags);

  if (normalizedTags.includes('pro')) {
    return '/marketing/web-portal';
  }

  if (normalizedTags.includes('ad') || normalizedTags.includes('agency')) {
    return '/marketing/agency';
  }

  if (
    normalizedTags.includes('hoarding') ||
    normalizedTags.includes('billboard') ||
    normalizedTags.includes('outdoor') ||
    normalizedTags.includes('ooh')
  ) {
    return '/marketing/hoardings';
  }

  if (normalizedTags.includes('digital') || normalizedTags.includes('webportal')) {
    return '/marketing/web-portal';
  }

  if (normalizedTags.includes('print') || normalizedTags.includes('broadcast')) {
    return '/marketing';
  }

  return '/marketing';
};

export { userProfileAPI };