// lib/api/adPositions.ts
import apiClient from "../api-client";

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
  async getAll(mediaType: MediaType = "newsagency"): Promise<AdPosition[]> {
    try {
      const res = await apiClient.get('/api/newspaper/ad-position/', {
        params: { media_type: mediaType, page_size: 100 }
      }) as any;
      
      const data = res.data || res;
      let positions: AdPosition[] = [];
      
      if (data?.results && Array.isArray(data.results)) {
        positions = data.results;
      } else if (Array.isArray(data)) {
        positions = data;
      }

      if (positions.length > 0) {
        return positions;
      }
      
      return FALLBACK_POSITIONS;
    } catch (error) {
      console.error("❌ Error fetching positions:", error);
      return FALLBACK_POSITIONS;
    }
  },

  async getById(id: string): Promise<AdPosition | null> {
    try {
      const res = await apiClient.get(`/api/newspaper/ad-position/${id}/`) as any;
      return (res.data || res) as AdPosition;
    } catch (error) {
      console.error(`❌ Error fetching position ${id}:`, error);
      throw error;
    }
  },

  async create(position: AdPositionCreate, mediaType: MediaType = "newsagency"): Promise<AdPosition> {
    const res = await apiClient.post('/api/newspaper/ad-position/', {
      ...position,
      media_type: mediaType,
    }) as any;
    return (res.data || res) as AdPosition;
  },

  async update(id: string, position: AdPositionUpdate): Promise<AdPosition> {
    const res = await apiClient.patch(`/api/newspaper/ad-position/${id}/`, position) as any;
    return (res.data || res) as AdPosition;
  },

  async delete(id: string): Promise<void> {
    await apiClient.delete(`/api/newspaper/ad-position/${id}/`);
  },
};
