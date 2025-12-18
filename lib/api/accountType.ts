// lib/api/accountType.ts

const API_BASE_URL = process.env.NEXT_PUBLIC_DJANGO_BASE_URL || 'https://django-backend-to6oqnny4a-el.a.run.app';

export interface AccountType {
  id: string;
  name: string;
  description: string;
  tags: string[];
  is_active: boolean;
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
  // Get all account types
  getAccountTypes: async (): Promise<AccountTypeResponse> => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/account-type`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        cache: 'no-store', // Disable caching for fresh data
      });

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

// Helper function to map account type to route
export const getRouteForAccountType = (accountTypeName: string): string => {
  const nameMap: Record<string, string> = {
    'Cast & Crew': '/onboarding/cast-crew',
    'Production': '/onboarding/production',
    'Rental your Gear Easily': '/onboarding/rentals',
    'Marketing,Publicity & Promotion': '/onboarding/marketing',
    'Movie Distribution Network': '/onboarding/movie-networks',
    'Content Acquisition': '/onboarding/content-acquisition',
  };

  return nameMap[accountTypeName] || '/onboarding';
};

// Helper function to format tags as subtitle
export const formatTags = (tags: string[]): string => {
  return tags.join(' | ');
};