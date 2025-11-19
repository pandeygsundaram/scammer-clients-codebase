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
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ0b2tlbl90eXBlIjoiYWNjZXNzIiwiZXhwIjoxNzcxMjE3NDAxLCJpYXQiOjE3NjM0NDE0MDEsImp0aSI6IjE1MjZmY2M5NjljODQ0ZDlhN2RjYTY3MmJhYjA0NDcwIiwidXNlcl9pZCI6IjgyZGFjZmJjLWNiZmUtNGJhNi1hY2I1LTAxNmYzZGQ2NmJjYSJ9.RHyeYMV4LKQb_1nzYWW8oGYxGC-4Olgt9kqp9BOjVBw";

export const adFormatsAPI = {
  async getAll(): Promise<AdFormat[]> {
    try {
      // Try with media_type=newsagency as suggested by backend
      const urls = [
        `${API_ENDPOINTS.adFormat.getAll}?media_type=newsagency&page_size=100`,
        `${API_ENDPOINTS.adFormat.getAll}?media_type=newsagency`,
        `${API_ENDPOINTS.adFormat.getAll}?page_size=100`,
        API_ENDPOINTS.adFormat.getAll,
      ];

      let formats: AdFormat[] = [];

      for (const url of urls) {
        console.log(`🔍 Trying: ${url}`);

        const response = await fetch(url, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${hardcodedToken}`,
          },
        });

        if (!response.ok) {
          console.warn(`❌ HTTP ${response.status}`);
          continue;
        }

        const data = await response.json();

        if (data?.data?.results && Array.isArray(data.data.results)) {
          formats = data.data.results;
        } else if (data?.results && Array.isArray(data.results)) {
          formats = data.results;
        } else if (Array.isArray(data?.data)) {
          formats = data.data;
        } else if (Array.isArray(data)) {
          formats = data;
        }

        const count = data?.data?.count || data?.count || 0;
        console.log(`Count: ${count}, Results: ${formats.length}`);

        if (formats.length > 0) {
          console.log(
            `✅ SUCCESS! Found ${formats.length} formats from: ${url}`
          );
          break;
        }
      }

      console.log(`📈 Final total: ${formats.length} formats`);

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
    } catch (error) {
      console.error("❌ Error:", error);
      return [];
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
      return null;
    }
  },

  async create(format: AdFormatCreate): Promise<AdFormat> {
    const formData = new FormData();

    // Use media_type=newsagency instead of newspaper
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
