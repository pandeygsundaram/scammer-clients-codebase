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
  // Normalize the name: lowercase and remove extra spaces
  const normalizedName = accountTypeName.toLowerCase().trim();
  
  console.log('Getting onboarding route for:', accountTypeName, '→ normalized:', normalizedName);
  
  const routeMap: { [key: string]: string } = {
    // Cast & Crew
    'cast & crew': '/onboarding/cast-crew',
    'cast and crew': '/onboarding/cast-crew',
    'cast&crew': '/onboarding/cast-crew',
    
    // Marketing - ACTUAL BACKEND NAME
    'marketing,publicity & promotion': '/onboarding/marketing',
    'marketing': '/onboarding/marketing',
    'marketing services': '/onboarding/marketing',
    'marketing, publicity & promotion': '/onboarding/marketing',
    
    // Rentals - ACTUAL BACKEND NAME
    'rental your gear easily': '/onboarding/rentals',
    'rentals': '/onboarding/rentals',
    'rental services': '/onboarding/rentals',
    'rental': '/onboarding/rentals',
    
    // Content Acquisition
    'content acquisition': '/onboarding/content-acquisition',
    'contentacquisition': '/onboarding/content-acquisition',
    
    // Production
    'production': '/onboarding/production',
    'production workflow': '/onboarding/production',
    
    // Movie Networks - ACTUAL BACKEND NAME
    'movie distribution network': '/onboarding/movie-networks',
    'movie networks': '/onboarding/movie-networks',
    'movie network': '/onboarding/movie-networks',
    'movienetworks': '/onboarding/movie-networks',
    'moviedistributionnetwork': '/onboarding/movie-networks',
  };

  const route = routeMap[normalizedName] || '/onboarding/default';
  console.log('Returning route:', route);
  return route;
};

// Map account type names to their workspace routes AFTER onboarding
export const getWorkspaceRouteForAccountType = (accountTypeName: string): string => {
  const normalizedName = accountTypeName.toLowerCase().trim();
  
  console.log('Getting workspace route for:', accountTypeName, '→ normalized:', normalizedName);
  
  const routeMap: { [key: string]: string } = {
    // Cast & Crew
    'cast & crew': '/workspace',
    'cast and crew': '/workspace',
    'cast&crew': '/workspace',
    
    // Marketing - ACTUAL BACKEND NAME
    'marketing,publicity & promotion': '/workspace',
    'marketing': '/workspace',
    'marketing services': '/workspace',
    'marketing, publicity & promotion': '/workspace',
    
    // Rentals - ACTUAL BACKEND NAME  
    'rental your gear easily': '/workspace',
    'rentals': '/workspace',
    'rental services': '/workspace',
    'rental': '/workspace',
    
    // Content Acquisition
    'content acquisition': '/workspace',
    'contentacquisition': '/workspace',
    
    // Production
    'production': '/workspace',
    'production workflow': '/workspace',
    
    // Movie Networks - ACTUAL BACKEND NAME
    'movie distribution network': '/workspace',
    'movie networks': '/workspace',
    'movie network': '/workspace',
    'movienetworks': '/workspace',
    'moviedistributionnetwork': '/workspace',
    
    // Web Portal
    'web portal': '/workspace/web-portal',
    'webportal': '/workspace/web-portal',
    'web-portal': '/workspace/web-portal',
    
    // Agency
    'agency': '/workspace',
  };

  const route = routeMap[normalizedName] || '/workspace';
  console.log('Returning workspace route:', route);
  return route;
};