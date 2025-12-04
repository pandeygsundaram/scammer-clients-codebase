import { API_ENDPOINTS, apiRequest } from "./config";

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

const hardcodedToken =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ0b2tlbl90eXBlIjoiYWNjZXNzIiwiZXhwIjoxNzcyMzQ3MzUyLCJpYXQiOjE3NjQ1NzEzNTIsImp0aSI6IjQ2YmFiYzlkZWQ3MTRhMzRhMTIyMzk2NzM4OWU3MGY1IiwidXNlcl9pZCI6IjgyZGFjZmJjLWNiZmUtNGJhNi1hY2I1LTAxNmYzZGQ2NmJjYSJ9.8d_w1uaITczjdwwHkrdYZQyAT-uSQWfABltXC_8aW8s";

// Fallback formats matching original mock data design
const FALLBACK_FORMATS: AdFormat[] = [
  { 
    id: 'custom', 
    name: 'Custom Sized Ad', 
    category: 'Custom',
    dimensions: 'Flexible', 
    price: 450, 
    format_type: 'standard' 
  },
  { 
    id: 'quarter', 
    name: 'Quarter Page', 
    category: 'Standard',
    dimensions: '25cm × 18cm', 
    area_sq_cm: 450, 
    price: 125000, 
    format_type: 'standard' 
  },
  { 
    id: 'half', 
    name: 'Half Page', 
    category: 'Standard',
    dimensions: '36cm × 25cm', 
    area_sq_cm: 900, 
    price: 245000, 
    format_type: 'standard' 
  },
  { 
    id: 'full', 
    name: 'Full Page', 
    category: 'Standard',
    dimensions: '36cm × 50cm', 
    area_sq_cm: 1800, 
    price: 485000, 
    format_type: 'standard' 
  },
  { 
    id: 'jacket-front', 
    name: 'Jacket Front', 
    category: 'Premium',
    dimensions: 'Front cover wrap', 
    price: 750000, 
    format_type: 'standard' 
  },
  { 
    id: 'jacket-back', 
    name: 'Jacket Back', 
    category: 'Premium',
    dimensions: 'Back cover wrap', 
    price: 650000, 
    format_type: 'standard' 
  },
  { 
    id: 'jacket-both', 
    name: 'Jacket Both Sides', 
    category: 'Premium',
    dimensions: 'Full wrap coverage', 
    price: 1200000, 
    format_type: 'standard' 
  },
  { 
    id: 'pointer', 
    name: 'Pointer Ad', 
    category: 'Special',
    dimensions: '5cm × 10cm', 
    price: 45000, 
    format_type: 'custom' 
  },
  { 
    id: 'skybus', 
    name: 'Skybus Banner', 
    category: 'Special',
    dimensions: '8cm × 25cm', 
    price: 85000, 
    format_type: 'custom' 
  },
  { 
    id: 'display', 
    name: 'Display Classified', 
    category: 'Special',
    dimensions: 'Editorial-style ad', 
    price: 3500, 
    format_type: 'custom' 
  },
  { 
    id: 'advertorial', 
    name: 'Advertorial', 
    category: 'Special',
    dimensions: 'Editorial-style ad', 
    price: 125000, 
    format_type: 'custom' 
  },
  { 
    id: 'obituary', 
    name: 'Obituary Ad', 
    category: 'Special',
    dimensions: 'Per sq cm', 
    price: 8500, 
    format_type: 'custom' 
  },
  { 
    id: 'notice', 
    name: 'Public Notice', 
    category: 'Special',
    dimensions: 'Per sq cm', 
    price: 4500, 
    format_type: 'custom' 
  },
];

export const adFormatsAPI = {
  async getAll(): Promise<AdFormat[]> {
    try {
      const urls = [
        `${API_ENDPOINTS.adFormat.getAll}?media_type=newsagency&page_size=100`,
        `${API_ENDPOINTS.adFormat.getAll}?media_type=newsagency`,
        `${API_ENDPOINTS.adFormat.getAll}?page_size=100`,
        API_ENDPOINTS.adFormat.getAll,
      ];

      console.log('🔍 Fetching ad formats...');

      for (const url of urls) {
        try {
          console.log(`📋 Trying: ${url}`);

          const response = await fetch(url, {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${hardcodedToken}`,
            },
          });

          console.log(`📡 Format API status: ${response.status}`);

          // Handle 401 (Unauthorized) - token expired
          if (response.status === 401) {
            console.warn(`❌ HTTP 401 - Token expired, using fallback data`);
            continue;
          }

          if (response.status === 500) {
            console.warn(`❌ HTTP 500 - Trying next URL...`);
            continue;
          }

          if (response.ok) {
            const data = await response.json();
            console.log('📋 Format response:', data);

            let formats: AdFormat[] = [];
            
            if (data?.data?.results && Array.isArray(data.data.results)) {
              formats = data.data.results;
            } else if (data?.results && Array.isArray(data.results)) {
              formats = data.results;
            } else if (Array.isArray(data?.data)) {
              formats = data.data;
            } else if (Array.isArray(data)) {
              formats = data;
            }

            if (formats.length > 0) {
              console.log(`✅ Found ${formats.length} formats from API`);
              
              // Process dimensions
              return formats.map((format) => {
                if (format.dimensions && !format.length_cm && !format.width_cm) {
                  const parts = format.dimensions.split("*");
                  if (parts.length === 2) {
                    const [length, width] = parts.map((v) => parseFloat(v.trim()));
                    return { ...format, length_cm: length, width_cm: width };
                  }
                }
                return format;
              });
            }
          }
        } catch (error) {
          console.error(`❌ Error with URL ${url}:`, error);
        }
      }

      console.warn('⚠️ All format API endpoints failed. Using fallback data.');
      return FALLBACK_FORMATS;

    } catch (error) {
      console.error("❌ Error fetching formats:", error);
      console.warn('⚠️ Using fallback formats.');
      return FALLBACK_FORMATS;
    }
  },

  async getById(id: string | number): Promise<AdFormat | null> {
    try {
      const response = await apiRequest<any>(
        API_ENDPOINTS.adFormat.getById(id),
        { method: "GET" }
      );
      return response?.data || response;
    } catch (error) {
      // Return from fallback
      const fallback = FALLBACK_FORMATS.find(f => f.id.toString() === id.toString());
      return fallback || null;
    }
  },

  async create(format: AdFormatCreate): Promise<AdFormat> {
    const formData = new FormData();
    const mediaType = "newsagency";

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
      headers: { Authorization: `Bearer ${hardcodedToken}` },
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