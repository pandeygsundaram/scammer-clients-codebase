// lib/api/accountServices.ts

const API_BASE_URL = process.env.NEXT_PUBLIC_DJANGO_BASE_URL || 'https://django-backend-to6oqnny4a-el.a.run.app';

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
          cache: 'no-store', // Disable caching for fresh data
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