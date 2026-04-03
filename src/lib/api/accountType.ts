import apiClient from "../api-client";

export interface AccountType {
  id: string;
  name: string;
  code?: string;
  description: string;
  detailed_description?: string;
  is_active: boolean;
  have_service?: boolean;
  tags: string[];
  group: number;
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
      return await apiClient.get('/api/account-type/');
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
