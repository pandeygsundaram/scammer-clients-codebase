import { API_ENDPOINTS, apiRequest } from "./config";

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

export interface AdPositionUpdate {
  name?: string;
  description?: string | null;
  price_multiplier?: number;
  label?: string | null;
}

const hardcodedToken =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ0b2tlbl90eXBlIjoiYWNjZXNzIiwiZXhwIjoxNzcyMzQ3MzUyLCJpYXQiOjE3NjQ1NzEzNTIsImp0aSI6IjQ2YmFiYzlkZWQ3MTRhMzRhMTIyMzk2NzM4OWU3MGY1IiwidXNlcl9pZCI6IjgyZGFjZmJjLWNiZmUtNGJhNi1hY2I1LTAxNmYzZGQ2NmJjYSJ9.8d_w1uaITczjdwwHkrdYZQyAT-uSQWfABltXC_8aW8s";

// Fallback positions when API fails
const FALLBACK_POSITIONS: AdPosition[] = [
  {
    id: '1',
    name: 'Front Page',
    description: 'Premium front page placement',
    price_multiplier: 1.5,
    label: '+50%',
  },
  {
    id: '2',
    name: 'Back Page',
    description: 'Back page placement',
    price_multiplier: 1.3,
    label: '+30%',
  },
  {
    id: '3',
    name: 'Main Section',
    description: 'Main section placement',
    price_multiplier: 1.0,
    label: 'Base',
  },
  {
    id: '4',
    name: 'Sports Section',
    description: 'Sports section placement',
    price_multiplier: 1.1,
    label: '+10%',
  },
  {
    id: '5',
    name: 'Business Section',
    description: 'Business section placement',
    price_multiplier: 1.1,
    label: '+10%',
  },
  {
    id: '6',
    name: 'Supplement',
    description: 'Supplement section',
    price_multiplier: 0.85,
    label: '-15%',
  },
];

export const adPositionsAPI = {
  async getAll(): Promise<AdPosition[]> {
    try {
      const urls = [
        `${API_ENDPOINTS.adPosition.getAll}?media_type=newsagency&page_size=100`,
        `${API_ENDPOINTS.adPosition.getAll}?media_type=newsagency`,
        `${API_ENDPOINTS.adPosition.getAll}?page_size=100`,
        API_ENDPOINTS.adPosition.getAll,
      ];

      console.log('🔍 Fetching ad positions...');

      for (const url of urls) {
        try {
          console.log(`📍 Trying: ${url}`);

          const response = await fetch(url, {
            headers: {
              Authorization: `Bearer ${hardcodedToken}`,
              "Content-Type": "application/json",
            },
          });

          console.log(`📡 Position API status: ${response.status}`);

          if (response.status === 500) {
            console.warn(`❌ HTTP 500 - Trying next URL...`);
            continue;
          }

          if (response.ok) {
            const data = await response.json();
            console.log(`📍 Position response:`, data);

            const positions =
              data?.data?.results || data?.results || data?.data || data || [];

            if (Array.isArray(positions) && positions.length > 0) {
              console.log(`✅ Found ${positions.length} positions from API`);
              return positions;
            }
          }
        } catch (error) {
          console.error(`❌ Error with URL ${url}:`, error);
        }
      }

      console.warn('⚠️ All position API endpoints failed. Using fallback data.');
      return FALLBACK_POSITIONS;

    } catch (error) {
      console.error("❌ Error fetching positions:", error);
      console.warn('⚠️ Using fallback positions.');
      return FALLBACK_POSITIONS;
    }
  },

  async getById(id: string): Promise<AdPosition | null> {
    try {
      return apiRequest<AdPosition>(API_ENDPOINTS.adPosition.getById(id), {
        method: "GET",
      });
    } catch (error) {
      const fallback = FALLBACK_POSITIONS.find(p => p.id === id);
      return fallback || null;
    }
  },

  async create(position: AdPositionCreate): Promise<AdPosition> {
    return apiRequest<AdPosition>(API_ENDPOINTS.adPosition.create, {
      method: "POST",
      body: JSON.stringify({
        ...position,
        media_type: "newsagency",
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