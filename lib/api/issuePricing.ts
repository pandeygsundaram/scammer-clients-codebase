/**
 * lib/api/issuePricing.ts
 *
 */

import { getAuthToken } from "./config";

// ─── Constants ────────────────────────────────────────────────────────────────

const API_BASE_URL = process.env.NEXT_PUBLIC_DJANGO_BASE_URL;

if (!API_BASE_URL) {
  throw new Error(
    "NEXT_PUBLIC_DJANGO_BASE_URL is not configured. Please set it in your .env file."
  );
}

export const ISSUE_PRICING_ENDPOINTS = {
  list: `${API_BASE_URL}/api/newspaper/issue-pricing/`,
  expired: `${API_BASE_URL}/api/newspaper/issue-pricing/expired/`,
  detail: (id: string) => `${API_BASE_URL}/api/newspaper/issue-pricing/${id}/`,
  deadline: `${API_BASE_URL}/api/newspaper/deadline/`,
  deadlineDetail: (id: string) => `${API_BASE_URL}/api/newspaper/deadline/${id}/`,
} as const;

// ─── Types ────────────────────────────────────────────────────────────────────

export type IssuePricingStatus = "upcoming" | "expired" | "archived";

export interface IssuePricingItem {
  id: string;
  name: string;
  start_date: string;           // ISO date string — e.g. "2026-04-01"
  end_date: string | null;
  price_multiplier: string;     // Backend returns string — e.g. "1.05"
  deadline_date: string | null;
  is_expired: boolean;
  status: IssuePricingStatus;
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
  start_date: string;           // ISO date string — "YYYY-MM-DD"
  end_date?: string | null;
  price_multiplier: number;
}

export interface IssuePricingUpdatePayload {
  name?: string;
  start_date?: string;
  end_date?: string | null;
  price_multiplier?: number;
}

export interface BookingDeadlineConfig {
  id: string;
  schedule: string;
  booking_deadline: number;     // number of days before issue date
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

// ─── Helpers ──────────────────────────────────────────────────────────────────

/**
 * Shared fetch wrapper — attaches Bearer token, handles non-OK responses.
 * Returns the parsed JSON response body.
 */
async function authorizedFetch<T>(
  url: string,
  options: RequestInit = {}
): Promise<T> {
  const token = await getAuthToken();

  if (!token) {
    throw new Error("Authentication required. Please log in again.");
  }

  const isFormData = options.body instanceof FormData;

  const headers: HeadersInit = {
    Authorization: `Bearer ${token}`,
    ...(isFormData ? {} : { "Content-Type": "application/json" }),
    ...options.headers,
  };

  const response = await fetch(url, { ...options, headers });

  if (!response.ok) {
    let errorData: Record<string, unknown> = {};
    try {
      errorData = await response.json();
    } catch {
      errorData = { message: `HTTP ${response.status}: ${response.statusText}` };
    }

    if (response.status === 401) {
      console.error("🔒 Unauthorized — session may have expired");
      throw new Error("Session expired. Please log in again.");
    }

    const message =
      (errorData.message as string) ||
      (errorData.detail as string) ||
      `HTTP ${response.status}: ${response.statusText}`;

    console.error("❌ API error:", { url, status: response.status, errorData });
    throw new Error(message);
  }

  // 204 No Content
  if (response.status === 204) {
    return null as T;
  }

  return response.json() as Promise<T>;
}

// ─── Issue Pricing API ────────────────────────────────────────────────────────

export const issuePricingAPI = {
  /**
   * Fetch all active (non-expired) issue pricing entries for the given media type.
   */
  async getAll(mediaType: "magazine" | "newsagency" = "magazine"): Promise<IssuePricingItem[]> {
    const url = `${ISSUE_PRICING_ENDPOINTS.list}?media_type=${mediaType}&page_size=200`;

    console.log("🔍 Fetching issue pricing list:", url);

    const response = await authorizedFetch<IssuePricingListResponse>(url, {
      method: "GET",
    });

    const results = response?.data?.results ?? [];
    console.log(`✅ Fetched ${results.length} issue pricing entries`);
    return results;
  },

  /**
   * Fetch expired issue pricing entries.
   */
  async getExpired(mediaType: "magazine" | "newsagency" = "magazine"): Promise<IssuePricingItem[]> {
    const url = `${ISSUE_PRICING_ENDPOINTS.expired}?media_type=${mediaType}`;

    console.log("🔍 Fetching expired issues:", url);

    try {
      // Backend may return [] directly for empty expired list
      const response = await authorizedFetch<IssuePricingItem[] | IssuePricingListResponse>(url, {
        method: "GET",
      });

      // Handle both array and wrapped response formats
      if (Array.isArray(response)) return response;
      if ((response as IssuePricingListResponse)?.data?.results) {
        return (response as IssuePricingListResponse).data.results;
      }
      return [];
    } catch (error) {
      console.warn("⚠️ Could not fetch expired issues:", error);
      return [];
    }
  },

  /**
   * Create a new issue pricing entry.
   */
  async create(payload: IssuePricingCreatePayload): Promise<IssuePricingItem | null> {
    console.log("📤 Creating issue pricing:", payload);

    const response = await authorizedFetch<{
      status_code: number;
      status: boolean;
      message: string;
      data: IssuePricingItem | Record<string, never>;
    }>(ISSUE_PRICING_ENDPOINTS.list, {
      method: "POST",
      body: JSON.stringify(payload),
    });

    console.log("✅ Issue pricing created:", response.message);

    // Backend returns empty data {} on success — return null and let caller refresh
    return (response?.data && Object.keys(response.data).length > 0)
      ? (response.data as IssuePricingItem)
      : null;
  },

  /**
   * Update an existing issue pricing entry.
   */
  async update(id: string, payload: IssuePricingUpdatePayload): Promise<IssuePricingItem | null> {
    console.log(`📤 Updating issue pricing [${id}]:`, payload);

    const response = await authorizedFetch<{
      status_code: number;
      status: boolean;
      message: string;
      data: IssuePricingItem | Record<string, never>;
    }>(ISSUE_PRICING_ENDPOINTS.detail(id), {
      method: "PATCH",
      body: JSON.stringify(payload),
    });

    console.log("✅ Issue pricing updated:", response.message);

    return (response?.data && Object.keys(response.data).length > 0)
      ? (response.data as IssuePricingItem)
      : null;
  },

  /**
   * Delete an issue pricing entry.
   */
  async delete(id: string): Promise<void> {
    console.log(`🗑️ Deleting issue pricing [${id}]`);

    await authorizedFetch<null>(ISSUE_PRICING_ENDPOINTS.detail(id), {
      method: "DELETE",
    });

    console.log(`✅ Issue pricing [${id}] deleted`);
  },
} as const;

// ─── Booking Deadline API ─────────────────────────────────────────────────────

export const bookingDeadlineAPI = {
  /**
   * Fetch the booking deadline configuration for the given media type.
   */
  async get(mediaType: "magazine" | "newsagency" = "magazine"): Promise<BookingDeadlineConfig | null> {
    const url = `${ISSUE_PRICING_ENDPOINTS.deadline}?media_type=${mediaType}`;

    console.log("🔍 Fetching booking deadline config:", url);

    try {
      const response = await authorizedFetch<BookingDeadlineResponse>(url, {
        method: "GET",
      });

      console.log("✅ Booking deadline config:", response?.data);
      return response?.data ?? null;
    } catch (error) {
      console.warn("⚠️ Could not fetch booking deadline:", error);
      return null;
    }
  },

  /**
   * Update the booking deadline configuration.
   */
  async update(
    id: string,
    payload: BookingDeadlineUpdatePayload
  ): Promise<BookingDeadlineConfig | null> {
    console.log(`📤 Updating booking deadline [${id}]:`, payload);

    const response = await authorizedFetch<BookingDeadlineResponse>(
      ISSUE_PRICING_ENDPOINTS.deadlineDetail(id),
      {
        method: "PATCH",
        body: JSON.stringify(payload),
      }
    );

    console.log("✅ Booking deadline updated:", response?.data);
    return response?.data ?? null;
  },
} as const;