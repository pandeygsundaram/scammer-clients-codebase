// lib/api/adPositions.ts
import { API_ENDPOINTS, apiRequest, getAuthToken } from "./config";

export interface AdPosition {
  id: string;
  name: string;
  description?: string | null;
  price_multiplier: number;
  label?: string | null;
  media_type?: string;
  created_at?: string;
  updated_at?: string;
}

export interface AdPositionCreate {
  name: string;
  description?: string | null;
  price_multiplier: number;
  label?: string | null;
}
type MediaType = "newsagency" | "magazine";
export interface AdPositionUpdate {
  name?: string;
  description?: string | null;
  price_multiplier?: number;
  label?: string | null;
}

// Fallback positions when API fails
const FALLBACK_POSITIONS: AdPosition[] = [
  {
    id: '1',
    name: 'Standard',
    description: 'Standard position in the newspaper',
    price_multiplier: 1.0,
    label: 'standard',
    media_type: 'newsagency',
  },
  {
    id: '2',
    name: 'Front Page',
    description: 'Front page premium position',
    price_multiplier: 2.0,
    label: 'premium',
    media_type: 'newsagency',
  },
  {
    id: '3',
    name: 'Back Page',
    description: 'Back page premium position',
    price_multiplier: 1.8,
    label: 'premium',
    media_type: 'newsagency',
  },
];

export const adPositionsAPI = {
  async getAll(mediaType: MediaType = "newsagency"): Promise<AdPosition[]>
 {
    try {
      const token = await getAuthToken();
      
      if (!token) {
        console.error('❌ No authentication token found');
        throw new Error('Authentication required. Please log in again.');
      }

      console.log('🔍 Fetching ad positions from API...');

      // Try different URL variations
      const urls = [
        `${API_ENDPOINTS.adPosition.getAll}?media_type=${mediaType}&page_size=100`,
  `${API_ENDPOINTS.adPosition.getAll}?media_type=${mediaType}`,
        `${API_ENDPOINTS.adPosition.getAll}?page_size=100`,
        API_ENDPOINTS.adPosition.getAll,
      ];

      for (const url of urls) {
        try {
          console.log(`📍 Trying: ${url}`);

          const response = await fetch(url, {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
              "Authorization": `Bearer ${token}`,
            },
          });

          console.log(`📡 Position API status: ${response.status}`);

          if (response.status === 401) {
            console.error(`❌ HTTP 401 - Unauthorized`);
            throw new Error('Authentication failed. Please log in again.');
          }

          if (response.status === 404 || response.status === 500) {
            console.warn(`⚠️ HTTP ${response.status} - Trying next URL...`);
            continue;
          }

          if (response.ok) {
            const data = await response.json();
            console.log('📍 Position response:', data);

            let positions: AdPosition[] = [];
            
            // Handle different response structures
            if (data?.data?.results && Array.isArray(data.data.results)) {
              positions = data.data.results;
            } else if (data?.results && Array.isArray(data.results)) {
              positions = data.results;
            } else if (Array.isArray(data?.data)) {
              positions = data.data;
            } else if (Array.isArray(data)) {
              positions = data;
            }

            console.log(`✅ Found ${positions.length} positions from API`);
            
            if (positions.length > 0) {
              return positions;
            }
            
            // If we got a successful response but no positions, return empty array
            console.log('✅ API call successful but no positions found');
            return [];
          }
        } catch (error) {
          console.error(`❌ Error with URL ${url}:`, error);
          if (error instanceof Error && error.message.includes('Authentication')) {
            throw error;
          }
          // Continue to next URL
          continue;
        }
      }

      // If all URLs failed, return fallback positions instead of throwing
      console.warn('⚠️ All position API endpoints returned no data, using fallback positions');
      return FALLBACK_POSITIONS;

    } catch (error) {
      console.error("❌ Error fetching positions:", error);
      // Return fallback positions instead of throwing to prevent UI from breaking
      if (error instanceof Error && error.message.includes('Authentication')) {
        throw error;
      }
      console.warn('⚠️ Using fallback positions due to error');
      return FALLBACK_POSITIONS;
    }
  },

  async getById(id: string): Promise<AdPosition | null> {
    try {
      const response = await apiRequest<Record<string, unknown>>(
        API_ENDPOINTS.adPosition.getById(id),
        { method: "GET" }
      );
      return (response?.data || response) as AdPosition;
    } catch (error) {
      console.error(`❌ Error fetching position ${id}:`, error);
      throw error;
    }
  },

  async create(position: AdPositionCreate,   mediaType: MediaType = "newsagency"): Promise<AdPosition> {
    return apiRequest<AdPosition>(API_ENDPOINTS.adPosition.create, {
      method: "POST",
      body: JSON.stringify({
        ...position,
      media_type: mediaType,
      }),
    });
  },

  async update(id: string, position: AdPositionUpdate): Promise<AdPosition> {
    return apiRequest<AdPosition>(API_ENDPOINTS.adPosition.update(id), {
      method: "PATCH",
      body: JSON.stringify(position),
    });
  },

  async delete(id: string): Promise<void> {
    return apiRequest<void>(API_ENDPOINTS.adPosition.delete(id), {
      method: "DELETE",
    });
  },
};