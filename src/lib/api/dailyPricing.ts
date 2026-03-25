// lib/api/dailyPricing.ts
import { API_ENDPOINTS, apiRequest, getAuthToken } from "./config";



type MediaType = "newsagency" | "magazine";

export interface DailyPricing {
  id?: string;
  day: string;
  price_multiplier: number;
  media_type?: string;
}

export interface DailyPricingCreate {
  day: string;
  price_multiplier: number;
  media_type: string;
}

export interface DailyPricingUpdate {
  price_multiplier: number;
}

export interface DailyPricingResponse {
  status_code: number;
  status: boolean;
  message: string;
  data: {
    links?: {
      next: string;
      previous: string;
    };
    page?: {
      previous: number | null;
      next: number | null;
    };
    count?: number;
    total_count?: number;
    results?: DailyPricing[];
  } | DailyPricing;
}

export const dailyPricingAPI = {
  /**
   * Get all daily pricing rules
   */
  async getAll(mediaType: MediaType = "newsagency"): Promise<DailyPricing[]> {
    try {
      const token = await getAuthToken();

      if (!token) {
        console.error("❌ No authentication token found");
        throw new Error("Authentication required. Please log in again.");
      }

      console.log("🔍 Fetching daily pricing from API...");

 const url = `${API_ENDPOINTS.adDay.getAll}?media_type=${mediaType}`;
      console.log(`📍 URL: ${url}`);

      const response = await fetch(url, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      console.log(`📡 Daily Pricing API status: ${response.status}`);

      if (response.status === 401) {
        console.error(`❌ HTTP 401 - Unauthorized`);
        throw new Error("Authentication failed. Please log in again.");
      }

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data: DailyPricingResponse = await response.json();
      console.log("📍 Daily Pricing response:", data);

      // Handle response structure
      if (data.data) {
        // Check if data is an object with results array (list response)
        if (typeof data.data === 'object' && 'results' in data.data && Array.isArray(data.data.results)) {
          console.log(`✅ Found ${data.data.results.length} daily pricing rules`);
          return data.data.results;
        }
      }

      console.log("✅ No daily pricing rules found");
      return [];
    } catch (error) {
      console.error("❌ Error fetching daily pricing:", error);
      throw error;
    }
  },

  /**
   * Get daily pricing by ID
   */
  async getById(id: string): Promise<DailyPricing | null> {
    try {
      const response: DailyPricingResponse = await apiRequest(
        API_ENDPOINTS.adDay.getById(id),
        { method: "GET" }
      );

      if (response.data && !Array.isArray(response.data)) {
        return response.data as DailyPricing;
      }

      return null;
    } catch (error) {
      console.error(`❌ Error fetching daily pricing ${id}:`, error);
      throw error;
    }
  },

  /**
   * Create new daily pricing rule
   */
  async create(pricing: DailyPricingCreate,  mediaType: MediaType = "newsagency"): Promise<DailyPricing> {
    try {
      console.log("Creating daily pricing:", pricing);

      const response: DailyPricingResponse = await apiRequest(
        API_ENDPOINTS.adDay.create,
        {
          method: "POST",
          body: JSON.stringify(
            {
            ...pricing,
            media_type: mediaType
          }),
        }
      );

      console.log("Daily pricing created:", response);

      // Return the created pricing with the id
      return {
        id: response.data && typeof response.data === 'object' && 'id' in response.data 
          ? (response.data as DailyPricing).id 
          : undefined,
        day: pricing.day,
        price_multiplier: pricing.price_multiplier,
        media_type: pricing.media_type,
      };
    } catch (error) {
      console.error("❌ Error creating daily pricing:", error);
      throw error;
    }
  },

  /**
   * Update daily pricing rule
   */
  async update(
    id: string,
    pricing: DailyPricingUpdate
    
  ): Promise<DailyPricing> {
    try {
      console.log(`Updating daily pricing ${id}:`, pricing);

      const response: DailyPricingResponse = await apiRequest(
        API_ENDPOINTS.adDay.update(id),
        {
          method: "PATCH",
          body: JSON.stringify(pricing),
        }
      );

      console.log("Daily pricing updated:", response);

      if (response.data && !Array.isArray(response.data)) {
        return response.data as DailyPricing;
      }

      throw new Error("Invalid response format");
    } catch (error) {
      console.error("❌ Error updating daily pricing:", error);
      throw error;
    }
  },

  /**
   * Delete daily pricing rule
   */
  async delete(id: string): Promise<void> {
    try {
      console.log(`Deleting daily pricing ${id}`);

      await apiRequest(API_ENDPOINTS.adDay.delete(id), {
        method: "DELETE",
      });

      console.log("Daily pricing deleted successfully");
    } catch (error) {
      console.error("❌ Error deleting daily pricing:", error);
      throw error;
    }
  },

  /**
   * Upsert daily pricing (create if doesn't exist, update if exists)
   * This handles the duplicate key constraint by checking first
   */
  async upsert(day: string, multiplier: number,  mediaType: MediaType = "newsagency"): Promise<DailyPricing> {
    try {
      console.log(`🔄 Upserting pricing for day: ${day}, multiplier: ${multiplier}`);
      
      // First, try to get all pricing rules to find if this day exists
      const allPricing = await this.getAll();
      const existing = allPricing.find((p) => p.day === day);

      if (existing && existing.id) {
        // Update existing
        console.log(`✏️ Found existing record (ID: ${existing.id}), updating...`);
        return await this.update(existing.id, {
          price_multiplier: multiplier,
        }, 
      );
      } else {
        // Create new
        console.log(`➕ No existing record found, creating new...`);
        return await this.create({
          day,
          price_multiplier: multiplier,
          media_type: mediaType
        },
       mediaType
      );
      }
    } catch (error) {
      console.error("❌ Error upserting daily pricing:", error);
      
      // If we get a duplicate key error, it means the record was created
      // between our check and our create. Retry by fetching and updating.
      if (error instanceof Error && error.message.includes("duplicate key")) {
        console.log("⚠️ Duplicate key detected, retrying with update...");
        const allPricing = await this.getAll();
        const existing = allPricing.find((p) => p.day === day);
        
        if (existing && existing.id) {
          return await this.update(existing.id, {
            price_multiplier: multiplier,
          });
        }
      }
      
      throw error;
    }
  },
};