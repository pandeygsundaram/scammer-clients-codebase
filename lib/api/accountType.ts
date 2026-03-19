// lib/api/accountType.ts
const API_BASE_URL = process.env.NEXT_PUBLIC_DJANGO_BASE_URL || 'https://django-backend-to6oqnny4a-el.a.run.app';

export interface AccountType {
  id: string;
  name: string;
  code?: string;
  description: string;
  // Richer description shown in the onboarding step 1 list (from API)
  detailed_description?: string;
  is_active: boolean;
  have_service?: boolean;
  tags: string[];
  group: number;
  // Canonical sort order from the backend — use this, not `group`
  order: number;
}

export interface AccountTypeResponse {
  status_code: number;
  data: AccountType[];
  message: string;
  pagination_data: {
    total_count: number;
    current_page_number: number;
    next_page: string | null;
    previous_page: string | null;
  };
}

export const accountTypeAPI = {
  getAccountTypes: async (): Promise<AccountTypeResponse> => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/account-type`,
        {
          method: 'GET',
          headers: { 'Content-Type': 'application/json' },
          cache: 'no-store',
        }
      );
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      const data: AccountTypeResponse = await response.json();
      return data;
    } catch (error) {
      console.error('Error fetching account types:', error);
      throw error;
    }
  },
};

export const formatTags = (tags: string[]): string => tags.join(' | ');

export const getOnboardingRouteForAccountType = (accountTypeName: string): string => {
  const n = accountTypeName.toLowerCase().trim();
  const routeMap: Record<string, string> = {
    // New names (from current API)
    'cast & crew talents':            '/onboarding/cast-crew',
    'film/ ad/ corporate companies':  '/onboarding/production',
    'rental vendors':                 '/onboarding/rentals',
    'marketing & publicity platform': '/onboarding/marketing',
    // Legacy names
    'cast & crew': '/onboarding/cast-crew',
    'cast and crew': '/onboarding/cast-crew',
    'production': '/onboarding/production',
    'rental your gear easily': '/onboarding/rentals',
    'marketing, publicity & promotion': '/onboarding/marketing',
    'marketing': '/onboarding/marketing',
    'movie distribution network': '/onboarding/movie-networks',
    'content acquisition': '/onboarding/content-acquisition',
  };
  return routeMap[n] || '/onboarding/default';
};

export const getWorkspaceRouteForAccountType = (accountTypeName: string): string => {
  const n = accountTypeName.toLowerCase().trim();
  const routeMap: Record<string, string> = {
    'cast & crew talents':            '/marketing',
    'film/ ad/ corporate companies':  '/marketing',
    'rental vendors':                 '/marketing',
    'marketing & publicity platform': '/marketing',
    // Legacy
    'cast & crew': '/marketing',
    'production': '/marketing',
    'rental your gear easily': '/marketing',
    'marketing, publicity & promotion': '/marketing',
    'movie distribution network': '/marketing',
    'content acquisition': '/marketing',
  };
  return routeMap[n] || '/marketing';
};