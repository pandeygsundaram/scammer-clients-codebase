// lib/api/newsAgency.ts
import { API_ENDPOINTS, getAuthToken } from './config';

export interface NewsAgency {
  id: string | number;
  name: string;
  tagline?: string;
  media_type?: string;
  description?: string;
  circulation?: string;
  readership?: string;
  editions?: number;
  starting_price?: number | number[];
  image?: string;  // ← Image URL from backend
  languages?: string[];
  ad_format?: string[];
  location?: string;
  contact?: string;
  email?: string;
  format?: string;
  language?: string;
  base_price?: number;
  features?: string[];
  category?: string;
  created_at?: string;
  updated_at?: string;
  [key: string]: unknown;
}

// Types for the details API response
export interface NewspaperDetailsResponse {
  status_code: number;
  status: boolean;
  message: string;
  data: {
    ad_formats: string;  // Python dict as string
    ad_position: string;  // Array as string
    ad_day_pricing: string;  // Array as string
    id?: string;
    name?: string;
    tagline?: string;
    description?: string;
    language?: string;
    format?: string;
    circulation?: string;
    readership?: string;
    location?: string;
    image?: string;
    editions?: number;
  };
}

export const newsAgencyAPI = {
  /**
   * Get list of all newspapers
   */
  async getListing(): Promise<NewsAgency[]> {
    try {
      const token = getAuthToken();
      
      const urls = [
        `${API_ENDPOINTS.newsAgency.getListing}?media_type=newsagency`,
        `${API_ENDPOINTS.newsAgency.getListing}?media_type=newspaper`,
        `${API_ENDPOINTS.newsAgency.getListing}`,
      ];

      console.log('🔍 Fetching newspapers from API...');

      for (const url of urls) {
        try {
          console.log(`🔍 Trying URL: ${url}`);

          const response = await fetch(url, {
            method: 'GET',
            headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'application/json',
            },
          });

          console.log(`📡 Response status: ${response.status}`);

          if (response.status === 500 || response.status === 404 || response.status === 401) {
            console.warn(`❌ HTTP ${response.status} - Trying next URL...`);
            continue;
          }

          if (response.ok) {
            const data = await response.json();
            console.log('📡 API Response:', data);

            const agencies =
              data?.data?.results || 
              data?.results || 
              data?.data || 
              data || 
              [];

            if (Array.isArray(agencies) && agencies.length > 0) {
              console.log(`✅ Found ${agencies.length} newspapers from API`);

              // Log first item to see structure
              console.log('📄 First newspaper from API:', agencies[0]);

              // Validate that IDs are UUIDs
              const validAgencies = agencies.filter((agency: unknown) => {
                if (typeof agency !== 'object' || agency === null) return false;
                
                const agencyObj = agency as Record<string, unknown>;
                const id = String(agencyObj.id);
                const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
                const isValid = uuidRegex.test(id);
                if (!isValid) {
                  console.warn(`⚠️ Skipping agency with invalid UUID: ${id}`);
                }
                return isValid;
              });

              if (validAgencies.length > 0) {
                return validAgencies.map((agency: unknown) => {
                  if (typeof agency !== 'object' || agency === null) {
                    throw new Error('Invalid agency data');
                  }
                  
                  const agencyObj = agency as Record<string, unknown>;
                  
                  // Extract starting price (handle array or single value)
                  const startingPrice = Array.isArray(agencyObj.starting_price)
                    ? agencyObj.starting_price[0]
                    : agencyObj.starting_price || agencyObj.base_price || 0;

                  // Map the data with all fields including image
                  const mapped: NewsAgency = {
                    ...agencyObj,
                    id: agencyObj.id as string | number,
                    name: agencyObj.name as string,
                    tagline: (agencyObj.tagline as string) || '',
                    media_type: (agencyObj.media_type as string) || 'newsagency',
                    description: (agencyObj.description as string) || '',
                    circulation: (agencyObj.circulation as string) || 'N/A',
                    readership: (agencyObj.readership as string) || 'N/A',
                    editions: (agencyObj.editions as number) || 1,
                    starting_price: agencyObj.starting_price as number | number[] || [startingPrice as number],
                    image: (agencyObj.image as string) || '',  // ← Map image field
                    languages: (agencyObj.languages as string[]) || [],
                    ad_format: (agencyObj.ad_format as string[]) || [],
                    format: (agencyObj.format as string) || 'Not specified',
                    language: (agencyObj.language as string) || 'Not specified',
                    location: (agencyObj.location as string) || 'India',
                    features: (agencyObj.features as string[]) || [],
                  };

                  // Log to verify image is being mapped
                  console.log(`📰 ${mapped.name} - Image: ${mapped.image}`);

                  return mapped;
                });
              }
            }
          }
        } catch (error) {
          console.error(`❌ Error with URL ${url}:`, error);
        }
      }

      console.error('❌ All API endpoints failed or returned no valid data');
      throw new Error('Unable to fetch newspapers from API. Please check your connection or contact support.');

    } catch (error) {
      console.error('❌ Error fetching news agencies:', error);
      throw error;
    }
  },

  /**
   * Get details for a specific newspaper
   * Returns formats, positions, and days specific to THIS newspaper
   */
  async getDetails(id: string | number): Promise<NewspaperDetailsResponse> {
    try {
      const token = getAuthToken();
      const url = API_ENDPOINTS.newsAgency.getDetails(id);
      console.log(`🔍 Fetching details from: ${url}`);

      const response = await fetch(url, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        console.error(`❌ HTTP ${response.status} on details endpoint`);
        throw new Error(`Failed to fetch newspaper details: HTTP ${response.status}`);
      }

      const data: NewspaperDetailsResponse = await response.json();
      console.log('📡 Details response:', data);

      return data;

    } catch (error) {
      console.error('❌ Error fetching news agency details:', error);
      throw error;
    }
  },
};