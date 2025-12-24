// lib/api/accountType.ts
const API_BASE_URL = process.env.NEXT_PUBLIC_DJANGO_BASE_URL || 'https://django-backend-to6oqnny4a-el.a.run.app';

export interface AccountType {
  id: string;
  name: string;
  description: string;
  is_active: boolean;
  tags: string[];
  group: number;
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
          headers: {
            'Content-Type': 'application/json',
          },
          cache: 'no-store',
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data: AccountTypeResponse = await response.json();
      return data;
    } catch (error) {
      console.error('Error fetching account types:', error);
      throw error;
    }
  },
};

// Helper function to format tags
export const formatTags = (tags: string[]): string => {
  return tags.join(' | ');
};

// Map account type names to their onboarding routes
export const getOnboardingRouteForAccountType = (accountTypeName: string): string => {
  const routeMap: { [key: string]: string } = {
    'Cast & Crew': '/onboarding/cast-crew',
    'Marketing': '/onboarding/marketing',
    'Rentals': '/onboarding/rentals',
    'Content Acquisition': '/onboarding/content-acquisition',
    'Production': '/onboarding/production',
    'Movie Networks': '/onboarding/movie-networks',
  };

  return routeMap[accountTypeName] || '/onboarding/default';
};

// Map account type names to their workspace routes AFTER onboarding
export const getWorkspaceRouteForAccountType = (accountTypeName: string): string => {
  const normalizedName = accountTypeName.toLowerCase().trim();
  
  const routeMap: { [key: string]: string } = {
    'cast & crew': '/workspace',
    'marketing': '/workspace',
    'rentals': '/workspace',
    'content acquisition': '/workspace',
    'production': '/workspace',
    'movie networks': '/workspace',
    'web portal': '/workspace/web-portal',
    'webportal': '/workspace/web-portal',
    'agency': '/workspace',
  };

  // Return specific route if found, otherwise default to /workspace
  return routeMap[normalizedName] || '/workspace';
};