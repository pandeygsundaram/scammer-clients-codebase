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

// Map account type names to their marketing/agency routes AFTER onboarding
export const getWorkspaceRouteForAccountType = (accountTypeName: string): string => {
  const normalizedName = accountTypeName.toLowerCase().trim();
  
  console.log('Getting marketing/agency route for:', accountTypeName, '→ normalized:', normalizedName);
  
  const routeMap: { [key: string]: string } = {
    // Cast & Crew
    'cast & crew': '/marketing/agency',
    'cast and crew': '/marketing/agency',
    'cast&crew': '/marketing/agency',
    
    // Marketing - ACTUAL BACKEND NAME
    'marketing,publicity & promotion': '/marketing/agency',
    'marketing': '/marketing/agency',
    'marketing services': '/marketing/agency',
    'marketing, publicity & promotion': '/marketing/agency',
    
    // Rentals - ACTUAL BACKEND NAME  
    'rental your gear easily': '/marketing/agency',
    'rentals': '/marketing/agency',
    'rental services': '/marketing/agency',
    'rental': '/marketing/agency',
    
    // Content Acquisition
    'content acquisition': '/marketing/agency',
    'contentacquisition': '/marketing/agency',
    
    // Production
    'production': '/marketing/agency',
    'production workflow': '/marketing/agency',
    
    // Movie Networks - ACTUAL BACKEND NAME
    'movie distribution network': '/marketing/agency',
    'movie networks': '/marketing/agency',
    'movie network': '/marketing/agency',
    'movienetworks': '/marketing/agency',
    'moviedistributionnetwork': '/marketing/agency',
    
    // Web Portal
    'web portal': '/marketing/agency/web-portal',
    'webportal': '/marketing/agency/web-portal',
    'web-portal': '/marketing/agency/web-portal',
    
    // Agency
    'agency': '/marketing/agency',
  };

  const route = routeMap[normalizedName] || '/marketing/agency';
  console.log('Returning marketing/agency route:', route);
  return route;
};