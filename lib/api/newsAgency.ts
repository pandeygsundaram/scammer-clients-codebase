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
  image?: string;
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
  [key: string]: any;
}

export interface NewspaperDetailsResponse {
  status_code: number;
  status: boolean;
  message: string;
  data: {
    ad_formats: string;
    ad_position: string;
    ad_day_pricing: string;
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
      
      if (!token) {
        console.error('❌ No authentication token found');
        throw new Error('Please login to view newspapers');
      }
      
      console.log('🔑 Using token:', token.substring(0, 20) + '...');
      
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

          console.log(`📡 Response status: ${response.status} ${response.statusText}`);

          // Handle 401 - Token expired
          if (response.status === 401) {
            console.error('❌ Authentication failed - token expired or invalid');
            const errorText = await response.text();
            console.error('❌ Error response:', errorText);
            throw new Error('Session expired. Please login again.');
          }

          if (response.status === 500) {
            console.warn(`⚠️ HTTP 500 - Server error, trying next URL...`);
            const errorText = await response.text();
            console.warn('Server error details:', errorText);
            continue;
          }

          if (response.status === 404) {
            console.warn(`⚠️ HTTP 404 - Not found, trying next URL...`);
            continue;
          }

          if (response.ok) {
            const data = await response.json();
            console.log('📡 Full API Response:', JSON.stringify(data, null, 2));

            // ✅ Parse data structure - try ALL possible paths
            let agencies: any[] = [];
            
            // Try different data structures
            if (data?.data?.results && Array.isArray(data.data.results)) {
              console.log('✅ Found data in: data.data.results');
              agencies = data.data.results;
            } else if (data?.data && Array.isArray(data.data)) {
              console.log('✅ Found data in: data.data (array)');
              agencies = data.data;
            } else if (data?.results && Array.isArray(data.results)) {
              console.log('✅ Found data in: data.results');
              agencies = data.results;
            } else if (Array.isArray(data)) {
              console.log('✅ Found data in: root array');
              agencies = data;
            } else if (data?.data && typeof data.data === 'object' && !Array.isArray(data.data)) {
              // Sometimes data is an object with newspaper IDs as keys
              console.log('✅ Found data in: data.data (object)');
              agencies = Object.values(data.data);
            } else {
              console.warn('⚠️ Unexpected data structure:', typeof data);
              console.warn('⚠️ Data keys:', Object.keys(data));
            }

            console.log(`📦 Extracted ${agencies.length} agencies from response`);

            if (agencies.length > 0) {
              console.log('📄 First agency structure:', JSON.stringify(agencies[0], null, 2));

              // ✅ Don't filter by UUID - just return all data
              const mappedAgencies = agencies.map((agency: any) => {
                // Extract starting price (handle array or single value)
                const startingPrice = Array.isArray(agency.starting_price)
                  ? agency.starting_price[0]
                  : agency.starting_price || agency.base_price || 0;

                // Map the data with all fields including image
                const mapped: NewsAgency = {
                  ...agency,
                  id: agency.id || agency.uuid || String(Math.random()),
                  name: agency.name || 'Unknown',
                  tagline: agency.tagline || '',
                  media_type: agency.media_type || 'newsagency',
                  description: agency.description || '',
                  circulation: agency.circulation || 'N/A',
                  readership: agency.readership || 'N/A',
                  editions: agency.editions || 1,
                  starting_price: agency.starting_price || [startingPrice],
                  image: agency.image || '',
                  languages: agency.languages || [],
                  ad_format: agency.ad_format || [],
                  format: agency.format || 'Not specified',
                  language: agency.language || 'Not specified',
                  location: agency.location || 'India',
                  features: agency.features || [],
                };

                console.log(`📰 Mapped: ${mapped.name} (ID: ${mapped.id})`);

                return mapped;
              });

              console.log(`✅ Successfully mapped ${mappedAgencies.length} newspapers`);
              return mappedAgencies;
            } else {
              console.warn('⚠️ No agencies found in response, trying next URL...');
            }
          } else {
            console.warn(`⚠️ HTTP ${response.status} - Unexpected status, trying next URL...`);
          }
        } catch (error) {
          console.error(`❌ Error with URL ${url}:`, error);
          // If it's an auth error, throw it immediately
          if (error instanceof Error && error.message.includes('Session expired')) {
            throw error;
          }
          // Otherwise continue to next URL
          continue;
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
   */
  async getDetails(id: string | number): Promise<NewspaperDetailsResponse> {
    try {
      const token = getAuthToken();
      
      if (!token) {
        throw new Error('Please login to view newspaper details');
      }
      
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
        if (response.status === 401) {
          throw new Error('Session expired. Please login again.');
        }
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