// lib/api/adFormats.ts - UPDATED WITH BETTER LOGGING

import { API_ENDPOINTS, apiRequest, getAuthToken } from "./config";

export interface AdFormat {
  id: string | number;
  name?: string;
  category: string | { id: string; name: string };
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
    price?: number | string; // ✅ Backend returns pre-calculated price for each dimension
  }>;
  created_at?: string;
  updated_at?: string;
}
type MediaType = "newsagency" | "magazine";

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
  async getAll(mediaType: MediaType = "newsagency"): Promise<AdFormat[]> {
    try {
      const token = await getAuthToken();
      if (!token) {
        console.error('❌ No authentication token found');
        throw new Error('Authentication required. Please log in again.');
      }

      console.log('🔍 Fetching ad formats...');

      const urls = [
         `${API_ENDPOINTS.adFormat.getAll}?media_type=${mediaType}&page_size=100`,
  `${API_ENDPOINTS.adFormat.getAll}?media_type=${mediaType}`,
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

          // Log detailed format info
          if (formats.length > 0) {
            console.log('📦 First format full structure:', JSON.stringify(formats[0], null, 2));
            console.log('📦 Format details:');
            formats.forEach((f, i) => {
              console.log(`  ${i + 1}. ${f.name || 'Unnamed'} - type: ${f.format_type || 'none'}, media_type: ${f.media_type || 'none'}, has_custom_dims: ${!!f.custom_dimensions}`);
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

  async create(format: AdFormatCreate, mediaType: MediaType = "newsagency"): Promise<AdFormat> {
    const token = await getAuthToken();
    const formData = new FormData();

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

      console.log('📤 Creating standard format:', {
        name: format.name,
        category: format.category,
        dimensions: format.dimensions,
        area_sq_cm: format.area_sq_cm,
        price: format.price,
        format_type: format.format_type,
        media_type: "newsagency",
        has_image: !!format.image,
      });
    } else {
      formData.append("category", format.category);
      formData.append("price", format.price.toString());
      formData.append("format_type", format.format_type);
      formData.append("media_type", "newsagency");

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
        media_type: "newsagency",
        custom_dimensions_count: format.custom_dimensions.length,
        custom_dimensions: format.custom_dimensions.map(d => ({ length: d.length, width: d.width })),
      });
    }

    console.log('🚀 Sending request to:', API_ENDPOINTS.adFormat.create);
    
    const response = await fetch(API_ENDPOINTS.adFormat.create, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    });

    console.log('📡 Response status:', response.status, response.statusText);

    if (!response.ok) {
      let error;
      const contentType = response.headers.get('content-type');
      
      if (contentType && contentType.includes('application/json')) {
        error = await response.json().catch(() => ({ 
          message: `HTTP ${response.status}: ${response.statusText}` 
        }));
      } else {
        const textError = await response.text();
        error = { 
          message: textError || `HTTP ${response.status}: ${response.statusText}` 
        };
      }

      console.error('❌ Format creation failed:', {
        status: response.status,
        statusText: response.statusText,
        error: error,
        url: API_ENDPOINTS.adFormat.create,
      });

      let errorMessage = error.message || `HTTP ${response.status}`;

      if (error.errors && typeof error.errors === 'object') {
        const validationErrors: string[] = [];
        for (const [field, messages] of Object.entries(error.errors)) {
          if (Array.isArray(messages)) {
            validationErrors.push(`${field}: ${messages.join(', ')}`);
          } else if (typeof messages === 'string') {
            validationErrors.push(`${field}: ${messages}`);
          }
        }
        if (validationErrors.length > 0) {
          errorMessage = `Validation Error: ${validationErrors.join('; ')}`;
        }
      } else if (typeof error === 'object' && !error.message) {
        const validationErrors: string[] = [];
        for (const [field, messages] of Object.entries(error)) {
          if (field !== 'status' && field !== 'status_code') {
            if (Array.isArray(messages)) {
              validationErrors.push(`${field}: ${messages.join(', ')}`);
            } else if (typeof messages === 'string') {
              validationErrors.push(`${field}: ${messages}`);
            }
          }
        }
        if (validationErrors.length > 0) {
          errorMessage = `Validation Error: ${validationErrors.join('; ')}`;
        }
      }

      throw new Error(errorMessage);
    }

    const result = await response.json();
    console.log("✅ Format created successfully!");
    console.log("📦 Full response structure:", JSON.stringify(result, null, 2));

    // Check what the backend actually returned
    if (result?.data) {
      console.log("📦 Response data type:", typeof result.data);
      console.log("📦 Response data keys:", Object.keys(result.data || {}));
      
      if (Object.keys(result.data).length > 0) {
        console.log("📦 Created format details:", {
          id: result.data.id,
          name: result.data.name,
          format_type: result.data.format_type,
          media_type: result.data.media_type,
          newspaper_id: result.data.newspaper_id,
          category: result.data.category,
          custom_dimensions: result.data.custom_dimensions,
          price: result.data.price,
        });
      } else {
        console.warn("⚠️ Backend returned empty data object - format created but details not returned");
      }
    } else {
      console.warn("⚠️ No 'data' field in response:", Object.keys(result));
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