import apiClient from "../api-client";

export type IssuePricingStatus = "upcoming" | "expired" | "archived";

export interface IssuePricingItem {
  id: string;
  name: string;
  start_date: string;
  end_date: string | null;
  price_multiplier: string;
  deadline_date: string | null;
  is_expired: boolean;
  status: IssuePricingStatus;
  is_active: boolean;
}

export interface IssuePricingListResponse {
  status_code: number;
  status: boolean;
  message: string;
  data: {
    links: { next: string; previous: string };
    page: { previous: number | null; next: number | null };
    count: number;
    total_count: number;
    results: IssuePricingItem[];
  };
}

export interface IssuePricingCreatePayload {
  media_type: "magazine" | "newsagency";
  name: string;
  start_date: string;
  end_date?: string | null;
  price_multiplier: number;
}

export interface IssuePricingUpdatePayload {
  media_type?: "magazine" | "newsagency";
  name?: string;
  start_date?: string;
  end_date?: string | null;
  price_multiplier?: number;
  is_active?: boolean;
}

export interface BookingDeadlineConfig {
  id: string;
  schedule: string;
  booking_deadline: number;
}

export interface BookingDeadlineResponse {
  status_code: number;
  status: boolean;
  message: string;
  data: BookingDeadlineConfig;
}

export interface BookingDeadlineUpdatePayload {
  booking_deadline: number;
  schedule?: string;
}

// ─── Issue Pricing API ────────────────────────────────────────────────────────

export const issuePricingAPI = {
  async getAll(mediaType: "magazine" | "newsagency" = "magazine"): Promise<IssuePricingItem[]> {
    try {
      const res = await apiClient.get('/api/newspaper/issue-pricing/', {
        params: { media_type: mediaType, page_size: 200 }
      }) as any;
      const data = res.data || res;
      return data?.results ?? [];
    } catch (error) {
      console.error("❌ Error fetching issue pricing list:", error);
      return [];
    }
  },

  async getExpired(mediaType: "magazine" | "newsagency" = "magazine"): Promise<IssuePricingItem[]> {
    try {
      const res = await apiClient.get('/api/newspaper/issue-pricing/expired/', {
        params: { media_type: mediaType }
      }) as any;
      const data = res.data || res;
      if (Array.isArray(data)) return data;
      return data?.results ?? [];
    } catch (error) {
      console.warn("⚠️ Could not fetch expired issues:", error);
      return [];
    }
  },

  async create(payload: IssuePricingCreatePayload): Promise<IssuePricingItem | null> {
    const res = await apiClient.post('/api/newspaper/issue-pricing/', payload) as any;
    const data = res.data || res;
    return (data && Object.keys(data).length > 0) ? (data as IssuePricingItem) : null;
  },

  async update(id: string, payload: IssuePricingUpdatePayload): Promise<IssuePricingItem | null> {
    const body = { media_type: "magazine" as const, ...payload };
    const res = await apiClient.patch(`/api/newspaper/issue-pricing/${id}/`, body) as any;
    const data = res.data || res;
    return (data && Object.keys(data).length > 0) ? (data as IssuePricingItem) : null;
  },

  async delete(id: string): Promise<void> {
    await apiClient.delete(`/api/newspaper/issue-pricing/${id}/`);
  },
};

// ─── Booking Deadline API ─────────────────────────────────────────────────────

export const bookingDeadlineAPI = {
  async get(mediaType: "magazine" | "newsagency" = "newsagency"): Promise<BookingDeadlineConfig | null> {
    try {
      const res = await apiClient.get('/api/newspaper/deadline/', {
        params: { media_type: "newsagency" }
      }) as any;
      
      const json = res.data || res;

      // Shape A: { data: BookingDeadlineConfig }
      if (json?.data && !Array.isArray(json.data) && json.data.booking_deadline !== undefined) {
        return json.data as BookingDeadlineConfig;
      }
      // Shape B: paginated list
      if (json?.results && Array.isArray(json.results) && json.results.length > 0) {
        return json.results[0] as BookingDeadlineConfig;
      }
      // paginated list wrapped in data
      if (json?.data?.results && Array.isArray(json.data.results) && json.data.results.length > 0) {
        return json.data.results[0] as BookingDeadlineConfig;
      }
      // Shape C: bare array
      if (Array.isArray(json) && json.length > 0) {
        return json[0] as BookingDeadlineConfig;
      }
      
      return null;
    } catch (error) {
      console.warn("⚠️ Could not fetch booking deadline:", error);
      return null;
    }
  },

  async update(id: string, payload: BookingDeadlineUpdatePayload): Promise<BookingDeadlineConfig | null> {
    const bodyWithMediaType = { ...payload, schedule: payload.schedule ?? "newsagency" };
    const res = await apiClient.patch(`/api/newspaper/deadline/${id}/`, bodyWithMediaType) as any;
    const data = res.data || res;
    return data ?? null;
  },
};
