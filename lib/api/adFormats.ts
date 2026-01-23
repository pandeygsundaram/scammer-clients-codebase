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
}

export const adFormatsAPI = {
  async getAll(): Promise<AdFormat[]> {
    try {
      const token = await getAuthToken();
      if (!token) {
        console.error('❌ No authentication token found');
        throw new Error('Authentication required. Please log in again.');
      }

      console.log('🔍 Fetching ad formats...');

      // ✅ FIX: Remove media_type filter - it's preventing formats from showing
      const urls = [
        `${API_ENDPOINTS.adFormat.getAll}?page_size=100`,
        API_ENDPOINTS.adFormat.getAll,
      ];

      for (const url of urls) {
        try {
          console.log(`📋 Trying: ${url}`);

          const response = await fetch(url, {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
              "Authorization": `Bearer ${token}`,
            },
          });

          console.log(`📡 Format API status: ${response.status}`);

          if (response.status === 401) {
            console.error(`❌ HTTP 401 - Unauthorized`);
            throw new Error('Authentication failed. Please log in again.');
          }

          if (!response.ok) {
            console.warn(`⚠️ HTTP ${response.status} - Trying next URL...`);
            continue;
          }

          const data = await response.json();
          console.log('📋 Format response:', data);

          let formats: AdFormat[] = [];

          // Handle different response structures
          if (data?.data?.results && Array.isArray(data.data.results)) {
            formats = data.data.results;
            console.log('✅ Found formats in data.data.results:', formats.length);
          } else if (data?.results && Array.isArray(data.results)) {
            formats = data.results;
            console.log('✅ Found formats in data.results:', formats.length);
          } else if (Array.isArray(data?.data)) {
            formats = data.data;
            console.log('✅ Found formats in data array:', formats.length);
          } else if (Array.isArray(data)) {
            formats = data;
            console.log('✅ Found formats in root array:', formats.length);
          }

          // Log each format's details
          if (formats.length > 0) {
            console.log('📦 Format details:');
            formats.forEach((f, i) => {
              console.log(`  ${i + 1}. ${f.name || 'Unnamed'} - media_type: ${f.media_type || 'none'}, newspaper_id: ${f.newspaper_id || 'none'}`);
            });
          }

          // Process dimensions
          const processedFormats = formats.map((format) => {
            if (format.dimensions && !format.length_cm && !format.width_cm) {
              const parts = format.dimensions.split("*");
              if (parts.length === 2) {
                const [length, width] = parts.map((v) => parseFloat(v.trim()));
                return { ...format, length_cm: length, width_cm: width };
              }
            }
            return format;
          });

          console.log(`✅ Returning ${processedFormats.length} processed formats`);
          return processedFormats;

        } catch (error) {
          console.error(`❌ Error with URL ${url}:`, error);
          if (error instanceof Error && error.message.includes('Authentication')) {
            throw error;
          }
          continue;
        }
      }

      console.log('ℹ️ No formats found in any endpoint');
      return [];

    } catch (error) {
      console.error("❌ Error fetching formats:", error);
      if (error instanceof Error && error.message.includes('Authentication')) {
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

    if (format.format_type === "standard") {
      formData.append("name", format.name);
      formData.append("category", format.category);
      formData.append("dimensions", format.dimensions);
      formData.append("area_sq_cm", format.area_sq_cm.toString());
      formData.append("price", format.price.toString());
      formData.append("format_type", format.format_type);

      if (format.image) {
        formData.append("image", format.image);
      }

      console.log('📤 Creating standard format:', {
        name: format.name,
        category: format.category,
        dimensions: format.dimensions,
        area_sq_cm: format.area_sq_cm,
        price: format.price,
        format_type: format.format_type,
        has_image: !!format.image,
      });
    } else {
      formData.append("category", format.category);
      formData.append("price", format.price.toString());
      formData.append("format_type", format.format_type);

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

      console.log('📤 Creating custom format:', {
        category: format.category,
        price: format.price,
        format_type: format.format_type,
        custom_dimensions_count: format.custom_dimensions.length,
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
      console.error('❌ Format creation failed:', error);
      throw new Error(error.message || `HTTP ${response.status}`);
    }

    const result = await response.json();
    console.log("✅ Format created successfully!", result);
    
    // Log the created format details (if available)
    if (result?.data && typeof result.data === 'object' && Object.keys(result.data).length > 0) {
      console.log("📦 Created format details:", {
        id: result.data.id,
        name: result.data.name,
        media_type: result.data.media_type,
        newspaper_id: result.data.newspaper_id,
        category: result.data.category,
      });
    } else {
      console.warn("⚠️ Backend returned empty data object - format created but details not returned");
    }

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