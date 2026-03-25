// lib/api/festivalPeriods.ts
import { API_ENDPOINTS, apiRequest, getAuthToken } from "./config";

// Backend response fields (what API returns)
interface FestivalPeriodBackend {
  id?: string | number;
  name: string;
  price_multiplier: number | string; // Backend uses multiplier (e.g., 1.30)
  start_date: string;
  end_date: string;
  is_active?: boolean | number | string; // Backend uses is_active
  media_type?: string;
  created_at?: string;
  updated_at?: string;
}

// Frontend fields (what we use in UI)
export interface FestivalPeriod {
  id?: string | number;
  name: string;
  start_date: string;
  end_date: string;
  price_increase: number; // UI uses percentage (e.g., 30 for 30%)
  active?: boolean;
  media_type?: string;
  created_at?: string;
  updated_at?: string;
}
type MediaType = "newsagency" | "magazine";
export interface FestivalPeriodCreate {
  name: string;
  start_date: string;
  end_date: string;
  price_increase: number;
  active?: boolean;
  media_type: string;
}

export interface FestivalPeriodUpdate {
  name?: string;
  start_date?: string;
  end_date?: string;
  price_increase?: number;
  active?: boolean;
}

export interface FestivalPeriodResponse {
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
    results?: FestivalPeriodBackend[]; // Backend returns FestivalPeriodBackend
  } | FestivalPeriodBackend;
}

export const festivalPeriodsAPI = {
  /**
   * Helper function to normalize active status
   */
  normalizeActive(active: boolean | number | string | undefined): boolean {
    if (active === undefined || active === null) return false;
    if (typeof active === 'boolean') return active;
    if (typeof active === 'number') return active === 1;
    if (typeof active === 'string') return active === 'true' || active === '1';
    return false;
  },

  /**
   * Get all festival periods
   */
  async getAll(mediaType: MediaType = "newsagency"): Promise<FestivalPeriod[]> {
    try {
      const token = await getAuthToken();

      if (!token) {
        console.error("❌ No authentication token found");
        throw new Error("Authentication required. Please log in again.");
      }

      console.log("🔍 Fetching festival periods from API...");

     const url = `${API_ENDPOINTS.adSpecialDay.getAll}?media_type=${mediaType}`;
      console.log(`📍 URL: ${url}`);

      const response = await fetch(url, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      console.log(`📡 Festival Periods API status: ${response.status}`);

      if (response.status === 401) {
        console.error(`❌ HTTP 401 - Unauthorized`);
        throw new Error("Authentication failed. Please log in again.");
      }

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data: FestivalPeriodResponse = await response.json();
      console.log("📍 Festival Periods raw response:", JSON.stringify(data, null, 2));

      // Handle response structure
      if (data.data) {
        console.log("✓ data.data exists, type:", typeof data.data);
        console.log("✓ data.data content:", JSON.stringify(data.data, null, 2));
        
        // Check if data is an object with results array (list response)
        if (typeof data.data === 'object' && 'results' in data.data && Array.isArray(data.data.results)) {
          console.log(`✅ Found ${data.data.results.length} festival periods in results array`);
          
          const normalized = data.data.results.map((period, index) => {
            // Backend returns price_multiplier, we need to convert to price_increase percentage
            const priceMultiplier = typeof period.price_multiplier === 'string' 
              ? parseFloat(period.price_multiplier) 
              : period.price_multiplier || 1.0;
            
            // Convert multiplier to percentage: 1.20 -> 20, 1.50 -> 50, 1.00 -> 0
            const priceIncrease = Math.round((priceMultiplier - 1) * 100);
            
            console.log(`Period ${index}:`, {
              id: period.id,
              name: period.name,
              price_multiplier: period.price_multiplier,
              calculated_price_increase: priceIncrease,
              start_date: period.start_date,
              end_date: period.end_date,
              is_active: period.is_active, // Note: backend uses is_active
            });
            
            const frontendPeriod: FestivalPeriod = {
              id: period.id,
              name: period.name,
              price_increase: priceIncrease, // Convert to percentage
              start_date: period.start_date,
              end_date: period.end_date,
              active: this.normalizeActive(period.is_active), // Backend uses is_active
            };
            
            return frontendPeriod;
          });
          
          console.log("Normalized periods:", normalized);
          return normalized;
        }
      }

      console.log("✅ No festival periods found");
      return [];
    } catch (error) {
      console.error("❌ Error fetching festival periods:", error);
      throw error;
    }
  },

  /**
   * Get festival period by ID
   */
  async getById(id: string | number): Promise<FestivalPeriod | null> {
    try {
      const response: FestivalPeriodResponse = await apiRequest(
        API_ENDPOINTS.adSpecialDay.getById(String(id)),
        { method: "GET" }
      );

      if (response.data) {
        // Check if it's a single FestivalPeriod object (not the paginated response)
        if (typeof response.data === 'object' && !('results' in response.data)) {
          const period = response.data as FestivalPeriodBackend;
          
          // Backend returns price_multiplier, convert to price_increase percentage
          const priceMultiplier = typeof period.price_multiplier === 'string' 
            ? parseFloat(period.price_multiplier) 
            : period.price_multiplier || 1.0;
          
          const priceIncrease = Math.round((priceMultiplier - 1) * 100);
          
          const frontendPeriod: FestivalPeriod = {
            id: period.id,
            name: period.name,
            price_increase: priceIncrease,
            start_date: period.start_date,
            end_date: period.end_date,
            active: this.normalizeActive(period.is_active), // Backend uses is_active
          };
          
          return frontendPeriod;
        }
      }

      return null;
    } catch (error) {
      console.error(`❌ Error fetching festival period ${id}:`, error);
      throw error;
    }
  },

  /**
   * Create new festival period
   */
  async create(period: FestivalPeriodCreate, mediaType: MediaType = "newsagency"): Promise<FestivalPeriod> {
    try {
      console.log("Creating festival period (input):", period);

      // Backend expects price_multiplier, not price_increase
      // Convert percentage to multiplier: 30 -> 1.30, 50 -> 1.50
      const priceMultiplier = 1 + (period.price_increase / 100);
      
      const requestBody = {
        name: period.name,
        start_date: period.start_date,
        end_date: period.end_date,
        price_multiplier: priceMultiplier, // Send as multiplier
        is_active: period.active !== false, // Backend uses is_active
     media_type: mediaType,
      };
      
      console.log("📤 Sending to backend:", requestBody);

      const response: FestivalPeriodResponse = await apiRequest(
        API_ENDPOINTS.adSpecialDay.create,
        {
          method: "POST",
          body: JSON.stringify(requestBody),
        }
      );

      console.log("📥 Festival period created - Full response:", JSON.stringify(response, null, 2));

      // Backend returns empty data object, so we need to fetch the list to get the created item
      if (response.status && response.status_code === 200) {
        console.log("✓ Creation successful, fetching updated list...");
        
        // Fetch the updated list
        const allPeriods = await this.getAll();
        
        // Find the most recently created period (should be the one we just created)
        // Match by name, start_date, and end_date
        const created = allPeriods.find(p => 
          p.name === period.name && 
          p.start_date === period.start_date && 
          p.end_date === period.end_date &&
          p.price_increase === period.price_increase
        );
        
        if (created) {
          console.log("✓ Found created period in list:", created);
          return created;
        }
        
        // If we can't find it, return the last item (most recently created)
        if (allPeriods.length > 0) {
          console.log("⚠️ Could not match created period, returning latest:", allPeriods[allPeriods.length - 1]);
          return allPeriods[allPeriods.length - 1];
        }
      }

      // Fallback: construct from input (shouldn't reach here if backend is working)
      console.warn("⚠️ Could not get created object from backend, using input data");
      return {
        id: undefined,
        name: period.name,
        start_date: period.start_date,
        end_date: period.end_date,
        price_increase: period.price_increase,
        active: period.active !== false,
      };
    } catch (error) {
      console.error("❌ Error creating festival period:", error);
      throw error;
    }
  },

  /**
   * Update festival period
   */
  async update(
    id: string | number,
    period: FestivalPeriodUpdate
  ): Promise<FestivalPeriod> {
    try {
      console.log(`Updating festival period ${id}:`, period);

      // Convert price_increase to price_multiplier if provided
      const requestBody: any = {};
      
      if (period.name !== undefined) requestBody.name = period.name;
      if (period.start_date !== undefined) requestBody.start_date = period.start_date;
      if (period.end_date !== undefined) requestBody.end_date = period.end_date;
      
      if (period.price_increase !== undefined) {
        // Convert percentage to multiplier: 30 -> 1.30
        requestBody.price_multiplier = 1 + (period.price_increase / 100);
      }
      
      if (period.active !== undefined) {
        requestBody.is_active = period.active; // Backend uses is_active
      }
      
      console.log("📤 Sending update to backend:", requestBody);

      const response: FestivalPeriodResponse = await apiRequest(
        API_ENDPOINTS.adSpecialDay.update(String(id)),
        {
          method: "PATCH",
          body: JSON.stringify(requestBody),
        }
      );

      console.log("Festival period updated:", response);

      // Backend might return empty data, so fetch to get the updated item
      if (response.status && response.status_code === 200) {
        console.log("✓ Update successful, fetching updated item...");
        
        // Fetch the updated item by ID
        const updated = await this.getById(id);
        
        if (updated) {
          console.log("✓ Found updated period:", updated);
          return updated;
        }
      }

      throw new Error("Failed to retrieve updated festival period");
    } catch (error) {
      console.error("❌ Error updating festival period:", error);
      throw error;
    }
  },

  /**
   * Toggle festival period active status
   */
  async toggle(id: string | number, active: boolean): Promise<FestivalPeriod> {
    // Backend uses is_active, so we need to map it
    return this.update(id, { active });
  },

  /**
   * Delete festival period
   */
  async delete(id: string | number): Promise<void> {
    try {
      console.log(`Deleting festival period ${id}`);

      await apiRequest(API_ENDPOINTS.adSpecialDay.delete(String(id)), {
        method: "DELETE",
      });

      console.log("Festival period deleted successfully");
    } catch (error) {
      console.error("❌ Error deleting festival period:", error);
      throw error;
    }
  },
};