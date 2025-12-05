import { API_ENDPOINTS, apiRequest } from './config';

const hardcodedToken =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ0b2tlbl90eXBlIjoiYWNjZXNzIiwiZXhwIjoxNzcyMzQ3MzUyLCJpYXQiOjE3NjQ1NzEzNTIsImp0aSI6IjQ2YmFiYzlkZWQ3MTRhMzRhMTIyMzk2NzM4OWU3MGY1IiwidXNlcl9pZCI6IjgyZGFjZmJjLWNiZmUtNGJhNi1hY2I1LTAxNmYzZGQ2NmJjYSJ9.8d_w1uaITczjdwwHkrdYZQyAT-uSQWfABltXC_8aW8s";

export interface NewsAgency {
  id: string | number;
  name: string;
  description?: string;
  location?: string;
  contact?: string;
  email?: string;
  language?: string;
  format?: string;
  readership?: string;
  circulation?: string;
  starting_price?: number;
  base_price?: number;
  features?: string[];
  category?: string;
  newspapers?: any[];
  ad_formats?: AdFormat[];
  ad_positions?: AdPosition[];
  special_days?: SpecialDay[];
  created_at?: string;
  updated_at?: string;
  [key: string]: any;
}

export interface AdFormat {
  id: string | number;
  name: string;
  dimensions?: string;
  price: number;
  base_price?: number;
  format_type?: string;
  description?: string;
}

export interface AdPosition {
  id: string | number;
  name: string;
  price_multiplier: number;
  multiplier?: number;
  description?: string;
}

export interface SpecialDay {
  id: string | number;
  name: string;
  price_multiplier: number;
  description?: string;
}

export interface AdDay {
  id: string;
  name: string;
  multiplier: number;
}

// Mock/Fallback data for when API fails
const MOCK_NEWSPAPERS: NewsAgency[] = [
  {
    id: '1',
    name: 'The Times of India',
    description: 'India\'s leading English daily newspaper with nationwide circulation',
    language: 'English, Hindi',
    format: 'Broadsheet',
    readership: '7.5M',
    circulation: '3.14M',
    location: 'Mumbai, Delhi, Bangalore',
    starting_price: 120000,
    base_price: 120000,
    features: ['Popular', 'High Reach', 'National Coverage'],
    category: 'Print - Newspaper',
  },
  {
    id: '2',
    name: 'Hindustan Times',
    description: 'Premium English newspaper with strong presence in North India',
    language: 'English, Hindi',
    format: 'Broadsheet',
    readership: '4.5M',
    circulation: '1.16M',
    location: 'Delhi, Mumbai, Chandigarh',
    starting_price: 95000,
    base_price: 95000,
    features: ['High Reach', 'Premium Audience'],
    category: 'Print - Newspaper',
  },
  {
    id: '3',
    name: 'Dainik Jagran',
    description: 'India\'s most widely read Hindi newspaper',
    language: 'Hindi',
    format: 'Broadsheet',
    readership: '16.3M',
    circulation: '2.5M',
    location: 'UP, Bihar, Uttarakhand',
    starting_price: 85000,
    base_price: 85000,
    features: ['Highest Readership', 'Hindi Belt'],
    category: 'Print - Newspaper',
  },
  {
    id: '4',
    name: 'The Hindu',
    description: 'India\'s national newspaper with credible journalism',
    language: 'English',
    format: 'Berliner',
    readership: '2.2M',
    circulation: '0.48M',
    location: 'Chennai, Bangalore, Delhi',
    starting_price: 75000,
    base_price: 75000,
    features: ['Quality Journalism', 'South Focus'],
    category: 'Print - Newspaper',
  },
  {
    id: '5',
    name: 'Amar Ujala',
    description: 'Leading Hindi daily in North and Central India',
    language: 'Hindi',
    format: 'Broadsheet',
    readership: '9.1M',
    circulation: '1.8M',
    location: 'UP, Uttarakhand, Haryana',
    starting_price: 70000,
    base_price: 70000,
    features: ['Popular', 'Regional Strength'],
    category: 'Print - Newspaper',
  },
  {
    id: '6',
    name: 'Deccan Chronicle',
    description: 'South India\'s premier English newspaper',
    language: 'English',
    format: 'Broadsheet',
    readership: '1.8M',
    circulation: '0.42M',
    location: 'Hyderabad, Bangalore, Chennai',
    starting_price: 65000,
    base_price: 65000,
    features: ['South Focus', 'Regional Leader'],
    category: 'Print - Newspaper',
  },
];

export const newsAgencyAPI = {
  async getListing(): Promise<NewsAgency[]> {
    try {
      // Try different URL patterns
      const urls = [
        `${API_ENDPOINTS.newsAgency.getListing}`,
        `${API_ENDPOINTS.newsAgency.getListing}?page_size=100`,
      ];

      console.log('🔍 Attempting to fetch newspapers from API...');

      for (const url of urls) {
        try {
          console.log(`🔍 Trying URL: ${url}`);

          const response = await fetch(url, {
            method: 'GET',
            headers: {
              Authorization: `Bearer ${hardcodedToken}`,
              'Content-Type': 'application/json',
            },
          });

          console.log(`📡 Response status: ${response.status}`);

          // If we get a 500 error, try next URL
          if (response.status === 500) {
            console.warn(`❌ HTTP 500 (Server Error) - Trying next URL...`);
            continue;
          }

          if (response.ok) {
            const data = await response.json();
            console.log('📡 API Response:', data);

            // Try different response structures
            const agencies =
              data?.data?.results || 
              data?.results || 
              data?.data || 
              data || 
              [];

            if (Array.isArray(agencies) && agencies.length > 0) {
              console.log(`✅ Found ${agencies.length} newspapers from API`);

              return agencies.map((agency) => ({
                ...agency,
                starting_price: agency.starting_price || agency.base_price || 45000,
                features: agency.features || [],
                readership: agency.readership || 'N/A',
                circulation: agency.circulation || 'N/A',
                language: agency.language || 'Not specified',
                format: agency.format || 'Not specified',
                location: agency.location || 'India',
              }));
            }
          }
        } catch (error) {
          console.error(`❌ Error with URL ${url}:`, error);
          // Continue to next URL
        }
      }

      // If all API attempts fail, use mock data
      console.warn('⚠️ All API endpoints failed. Using fallback data.');
      return MOCK_NEWSPAPERS;

    } catch (error) {
      console.error('❌ Error fetching news agencies:', error);
      console.warn('⚠️ Using fallback data due to error.');
      return MOCK_NEWSPAPERS;
    }
  },

  async getDetails(id: string | number): Promise<NewsAgency | null> {
    try {
      const url = API_ENDPOINTS.newsAgency.getDetails(id);
      console.log(`🔍 Fetching details from: ${url}`);

      const response = await fetch(url, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${hardcodedToken}`,
          'Content-Type': 'application/json',
        },
      });

      // If 500 error, return mock data
      if (response.status === 500) {
        console.warn('❌ HTTP 500 on details endpoint, using mock data');
        const mockNewspaper = MOCK_NEWSPAPERS.find(n => n.id.toString() === id.toString());
        return mockNewspaper || null;
      }

      if (response.ok) {
        const data = await response.json();
        console.log('📡 Details response:', data);
        const details = data?.data || data;

        return {
          ...details,
          starting_price: details.starting_price || details.base_price || 0,
          ad_formats: details.ad_formats || [],
          ad_positions: details.ad_positions || [],
          special_days: details.special_days || [],
        };
      }

      // Fallback to mock data
      const mockNewspaper = MOCK_NEWSPAPERS.find(n => n.id.toString() === id.toString());
      return mockNewspaper || null;

    } catch (error) {
      console.error('❌ Error fetching news agency details:', error);
      // Return mock data
      const mockNewspaper = MOCK_NEWSPAPERS.find(n => n.id.toString() === id.toString());
      return mockNewspaper || null;
    }
  },
};