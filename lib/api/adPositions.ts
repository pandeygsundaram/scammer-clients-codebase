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
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ0b2tlbl90eXBlIjoiYWNjZXNzIiwiZXhwIjoxNzcxMjE3NDAxLCJpYXQiOjE3NjM0NDE0MDEsImp0aSI6IjE1MjZmY2M5NjljODQ0ZDlhN2RjYTY3MmJhYjA0NDcwIiwidXNlcl9pZCI6IjgyZGFjZmJjLWNiZmUtNGJhNi1hY2I1LTAxNmYzZGQ2NmJjYSJ9.RHyeYMV4LKQb_1nzYWW8oGYxGC-4Olgt9kqp9BOjVBw";

export const adPositionsAPI = {
  async getAll(): Promise<AdPosition[]> {
    try {
      const urls = [
        `${API_ENDPOINTS.adPosition.getAll}?media_type=newsagency&page_size=100`,
        `${API_ENDPOINTS.adPosition.getAll}?media_type=newsagency`,
        `${API_ENDPOINTS.adPosition.getAll}?page_size=100`,
        API_ENDPOINTS.adPosition.getAll,
      ];

      for (const url of urls) {
        console.log(`🔍 Trying position URL: ${url}`);

        const response = await fetch(url, {
          headers: {
            Authorization: `Bearer ${hardcodedToken}`,
            "Content-Type": "application/json",
          },
        });

        if (response.ok) {
          const data = await response.json();
          console.log(`📦 Position response:`, data);

          const positions =
            data?.data?.results || data?.results || data?.data || data || [];

          if (Array.isArray(positions) && positions.length > 0) {
            console.log(`✅ Found ${positions.length} positions`);
            return positions;
          }
        } else {
          console.warn(`❌ Failed: ${response.status}`);
        }
      }

      console.log("No positions found");
      return [];
    } catch (error) {
      console.error("Error fetching positions:", error);
      return [];
    }
  },

  async getById(id: string): Promise<AdPosition | null> {
    return apiRequest<AdPosition>(API_ENDPOINTS.adPosition.getById(id), {
      method: "GET",
    });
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
