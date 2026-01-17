// lib/api/adFormats.ts
import { API_ENDPOINTS, apiRequest, getAuthToken } from "./config";

export interface AdFormat {
  id: string | number;
  name?: string;
  category: string;
  dimensions?: string;
  area_sq_cm?: number;
  length_cm?: number;
  width_cm?: number;
  base_price?: number;
  price: number;
  format_type: "standard" | "custom";
  image?: string;
  media_type?: string;
  newspaper_id?: string;
  newspaper?: string;
  custom_dimensions?: Array<{
    length: number;
    width: number;
    image?: string;
  }>;
  created_at?: string;
  updated_at?: string;
}

export interface AdFormatCreateNormal {
  name: string;
  category: string;
  dimensions: string;
  area_sq_cm: number;
  price: number;
  format_type: "standard";
  image?: File | null;
  media_type?: string;
}

export interface AdFormatCreateCustom {
  category: string;
  price: number;
  format_type: "custom";
  custom_dimensions: Array<{
    length: number;
    width: number;
    image?: File | null;
  }>;
  media_type?: string;
}

export type AdFormatCreate = AdFormatCreateNormal | AdFormatCreateCustom;

export interface AdFormatUpdate {
  name?: string;
  category?: string;
  dimensions?: string;
  area_sq_cm?: number;
  price?: number;
  format_type?: "standard" | "custom";
  image?: File | null;
  media_type?: string;
}

export const adFormatsAPI = {
  async getAll(): Promise<AdFormat[]> {
    try {
      const token = await getAuthToken();

      if (!token) {
        console.error("❌ No authentication token found");
        throw new Error("Authentication required. Please log in again.");
      }

      // Get the user's account type to determine media_type
      const selectedAccountType = sessionStorage.getItem("selectedAccountType");
      let mediaType = "newsagency"; // default

      if (selectedAccountType) {
        try {
          const accountTypeData = JSON.parse(selectedAccountType);
          // Map account types to media types
          const accountName = accountTypeData.name?.toLowerCase() || "";

          if (accountName.includes("web") || accountName.includes("portal")) {
            mediaType = "webportal";
          } else if (
            accountName.includes("marketing") ||
            accountName.includes("promotion")
          ) {
            mediaType = "newsagency";
          }
          // Add more mappings as needed
        } catch (e) {
          console.error("Error parsing account type:", e);
        }
      }

      console.log("🔍 Fetching ad formats with media_type:", mediaType);

      // Try different URL combinations
      const urls = [
        `${API_ENDPOINTS.adFormat.getAll}?media_type=${mediaType}`,
        `${API_ENDPOINTS.adFormat.getAll}`,
      ];

      for (const url of urls) {
        try {
          console.log(`📋 Trying: ${url}`);

          const response = await fetch(url, {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
          });

          console.log(`📡 Format API status: ${response.status}`);

          if (response.status === 401) {
            console.error(`❌ HTTP 401 - Unauthorized`);
            throw new Error("Authentication failed. Please log in again.");
          }

          if (response.status === 404 || response.status === 500) {
            console.warn(`⚠️ HTTP ${response.status} - Trying next URL...`);
            continue;
          }

          if (response.ok) {
            const data = await response.json();
            console.log("📋 Format response structure:", Object.keys(data));

            let formats: AdFormat[] = [];

            // Handle different response structures
            if (data?.data?.results && Array.isArray(data.data.results)) {
              formats = data.data.results;
            } else if (data?.results && Array.isArray(data.results)) {
              formats = data.results;
            } else if (Array.isArray(data?.data)) {
              formats = data.data;
            } else if (Array.isArray(data)) {
              formats = data;
            }

            console.log(`✅ Found ${formats.length} formats from API`);

            if (formats.length > 0) {
              // Process dimensions
              const processedFormats = formats.map((format) => {
                if (
                  format.dimensions &&
                  !format.length_cm &&
                  !format.width_cm
                ) {
                  const parts = format.dimensions.split("*");
                  if (parts.length === 2) {
                    const [length, width] = parts.map((v) =>
                      parseFloat(v.trim())
                    );
                    return { ...format, length_cm: length, width_cm: width };
                  }
                }
                return format;
              });

              return processedFormats;
            }

            // If we got a successful response but no formats, return empty array
            console.log("✅ API call successful but no formats found");
            return [];
          }
        } catch (error) {
          console.error(`❌ Error with URL ${url}:`, error);
          if (
            error instanceof Error &&
            error.message.includes("Authentication")
          ) {
            throw error;
          }
          // Continue to next URL
          continue;
        }
      }

      // If all URLs failed, return empty array instead of throwing
      console.warn(
        "⚠️ All format API endpoints returned no data, returning empty array"
      );
      return [];
    } catch (error) {
      console.error("❌ Error fetching formats:", error);
      // Return empty array instead of throwing to prevent UI from breaking
      if (error instanceof Error && error.message.includes("Authentication")) {
        throw error;
      }
      return [];
    }
  },

  async getById(id: string | number): Promise<AdFormat | null> {
    try {
      const response = await apiRequest<Record<string, unknown>>(
        API_ENDPOINTS.adFormat.getById(id),
        { method: "GET" }
      );
      return (response?.data || response) as AdFormat;
    } catch (error) {
      console.error(`❌ Error fetching format ${id}:`, error);
      throw error;
    }
  },

  async create(format: AdFormatCreate): Promise<AdFormat> {
    const token = await getAuthToken();
    const formData = new FormData();

    // Get media type from account type
    const selectedAccountType = sessionStorage.getItem("selectedAccountType");
    let mediaType = "newsagency"; // default

    if (selectedAccountType) {
      try {
        const accountTypeData = JSON.parse(selectedAccountType);
        const accountName = accountTypeData.name?.toLowerCase() || "";

        if (accountName.includes("web") || accountName.includes("portal")) {
          mediaType = "webportal";
        } else if (
          accountName.includes("marketing") ||
          accountName.includes("promotion")
        ) {
          mediaType = "newsagency";
        }
      } catch (e) {
        console.error("Error parsing account type:", e);
      }
    }

    if (format.format_type === "standard") {
      formData.append("name", format.name);
      formData.append("category", format.category);
      formData.append("dimensions", format.dimensions);
      formData.append("area_sq_cm", format.area_sq_cm.toString());
      formData.append("price", format.price.toString());
      formData.append("format_type", format.format_type);
      formData.append("media_type", mediaType);

      if (format.image) {
        formData.append("image", format.image);
      }
    } else {
      formData.append("category", format.category);
      formData.append("price", format.price.toString());
      formData.append("format_type", format.format_type);
      formData.append("media_type", mediaType);

      format.custom_dimensions.forEach((dim, index) => {
        formData.append(
          `custom_dimensions[${index}][length]`,
          dim.length.toString()
        );
        formData.append(
          `custom_dimensions[${index}][width]`,
          dim.width.toString()
        );
        if (dim.image) {
          formData.append(`custom_dimensions[${index}][image]`, dim.image);
        }
      });
    }

    const response = await fetch(API_ENDPOINTS.adFormat.create, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    });

    if (!response.ok) {
      const error = await response
        .json()
        .catch(() => ({ message: "Request failed" }));
      throw new Error(error.message || `HTTP ${response.status}`);
    }

    const result = await response.json();
    console.log("✅ Format created successfully!");

    const createdFormat = result?.data || result;
    return createdFormat;
  },

  async update(id: string | number, format: AdFormatUpdate): Promise<AdFormat> {
    return apiRequest<AdFormat>(API_ENDPOINTS.adFormat.update(id), {
      method: "PATCH",
      body: JSON.stringify(format),
    });
  },

  async delete(id: string | number): Promise<void> {
    return apiRequest<void>(API_ENDPOINTS.adFormat.delete(id), {
      method: "DELETE",
    });
  },

  async getRecent(limit: number = 10): Promise<AdFormat[]> {
    const all = await this.getAll();
    const sorted = all.sort((a, b) => {
      const dateA = a.created_at ? new Date(a.created_at).getTime() : 0;
      const dateB = b.created_at ? new Date(b.created_at).getTime() : 0;
      return dateB - dateA;
    });
    return sorted.slice(0, limit);
  },
};
