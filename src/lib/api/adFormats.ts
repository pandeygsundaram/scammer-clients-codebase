import apiClient from "../api-client";

export interface AdFormatImage {
  id: string;
  image: string;
}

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
  format_type: "regular" | "custom";
  image?: string;
  images?: string[]; // Normalized URLs used only for display
  ad_format_image?: Array<string | AdFormatImage>; // Raw backend value, including IDs
  tagline?: string | null;
  media_type?: string;
  newspaper_id?: string;
  newspaper?: string;
  custom_dimensions?: Array<{
    id?: string;
    length: number;
    width: number;
    image?: string;
    ad_format_image?: Array<string | AdFormatImage>;
    price?: number | string;
  }>;
  created_at?: string;
  updated_at?: string;
}

type MediaType = "newsagency" | "magazine";

export interface AdFormatCreateNormal {
  name: string;
  tagline?: string;
  category: string;
  dimensions: string;
  area_sq_cm: number;
  price: string;
  format_type: "regular";
  images?: File[];
}

export interface AdFormatCreateCustom {
  category: string;
  price: number;
  format_type: "custom";
  images?: File[];
  custom_dimensions: Array<{
    length: number;
    width: number;
    images?: File[];
  }>;
}

export type AdFormatCreate = AdFormatCreateNormal | AdFormatCreateCustom;

export interface AdFormatUpdate {
  name?: string;
  tagline?: string;
  category?: string;
  dimensions?: string;
  area_sq_cm?: number;
  price?: number;
  format_type?: "regular" | "custom";
  images?: File[];
}

function normalizeImages(format: any): string[] {
  const urls: string[] = [];

  if (
    Array.isArray(format.ad_format_image) &&
    format.ad_format_image.length > 0
  ) {
    format.ad_format_image.forEach((entry: string | AdFormatImage) => {
      const url = typeof entry === "string" ? entry : entry?.image;
      if (url) urls.push(url);
    });

    if (urls.length > 0) return urls;
  }

  if (format.image) urls.push(format.image);

  return urls;
}

export const adFormatsAPI = {
  async getAll(
    mediaType: MediaType = "newsagency",
  ): Promise<AdFormat[]> {
    try {
      const res = (await apiClient.get("/api/newspaper/ad-format/", {
        params: { media_type: mediaType, page_size: 200 },
      })) as any;

      const json = res.data || res;
      let formats: AdFormat[] = [];

      if (Array.isArray(json?.data?.results)) {
        formats = json.data.results;
      } else if (Array.isArray(json?.results)) {
        formats = json.results;
      } else if (Array.isArray(json?.data)) {
        formats = json.data;
      } else if (Array.isArray(json)) {
        formats = json;
      }

      return formats.map((format: any) => {
        const normalizedType =
          (format.format_type?.toLowerCase() as "regular" | "custom") ||
          "regular";

        let length_cm = format.length_cm;
        let width_cm = format.width_cm;

        if (format.dimensions && !length_cm && !width_cm) {
          const parts = format.dimensions.split("*");

          if (parts.length === 2) {
            length_cm = parseFloat(parts[0]);
            width_cm = parseFloat(parts[1]);
          }
        }

        return {
          ...format,
          format_type: normalizedType,
          length_cm,
          width_cm,
          // This is only for preview. Raw ad_format_image remains intact,
          // so the edit form can read each existing image ID.
          images: normalizeImages(format),
        };
      });
    } catch (error) {
      console.error("❌ Error fetching formats:", error);
      return [];
    }
  },

  async getById(id: string | number): Promise<AdFormat | null> {
    const res = (await apiClient.get(
      `/api/newspaper/ad-format/${id}/`,
    )) as any;

    const format = res.data || res;

    if (!format) return null;

    return {
      ...format,
      format_type:
        (format.format_type?.toLowerCase() as "regular" | "custom") ||
        "regular",
      images: normalizeImages(format),
    };
  },

  async create(
    format: AdFormatCreate,
    mediaType: MediaType = "newsagency",
  ): Promise<AdFormat> {
    const formData = new FormData();
    formData.append("media_type", mediaType);

    if (format.format_type === "regular") {
      formData.append("name", format.name);
      if (format.tagline) formData.append("tagline", format.tagline);
      formData.append("category", format.category);
      formData.append("dimensions", format.dimensions);
      formData.append("area_sq_cm", format.area_sq_cm.toString());
      formData.append("price", format.price.toString());
      formData.append("format_type", format.format_type);

      format.images?.forEach((image, index) => {
        if (image) formData.append(`images[${index}]`, image);
      });
    } else {
      formData.append("category", format.category);
      formData.append("price", format.price.toString());
      formData.append("format_type", format.format_type);

      format.images?.forEach((image, index) => {
        if (image) formData.append(`images[${index}]`, image);
      });

      format.custom_dimensions.forEach((dimension, dimensionIndex) => {
        formData.append(
          `custom_dimensions[${dimensionIndex}][length]`,
          dimension.length.toString(),
        );
        formData.append(
          `custom_dimensions[${dimensionIndex}][width]`,
          dimension.width.toString(),
        );

        dimension.images?.forEach((image, imageIndex) => {
          formData.append(
            `custom_dimensions[${dimensionIndex}][images][${imageIndex}]`,
            image,
          );
        });
      });
    }

    const res = (await apiClient.post(
      "/api/newspaper/ad-format/",
      formData,
      {
        headers: { "Content-Type": "multipart/form-data" },
      },
    )) as any;

    return res.data || res;
  },

  async update(
    id: string | number,
    formData: FormData,
  ): Promise<AdFormat> {
    const res = (await apiClient.patch(
      `/api/newspaper/ad-format/${id}/`,
      formData,
      {
        headers: { "Content-Type": "multipart/form-data" },
      },
    )) as any;

    return res.data || res;
  },

  async updateStatus(
    id: string | number,
    isActive: boolean,
  ): Promise<AdFormat> {
    const formData = new FormData();
    formData.append("is_active", isActive.toString());

    const res = (await apiClient.patch(
      `/api/newspaper/ad-format/${id}/`,
      formData,
    )) as any;

    return res.data || res;
  },

  async delete(id: string | number): Promise<void> {
    await apiClient.delete(`/api/newspaper/ad-format/${id}/`);
  },

  async getRecent(
    limit: number = 10,
    mediaType: MediaType = "newsagency",
  ): Promise<AdFormat[]> {
    const all = await this.getAll(mediaType);

    return all
      .sort((a, b) => {
        const dateA = a.created_at ? new Date(a.created_at).getTime() : 0;
        const dateB = b.created_at ? new Date(b.created_at).getTime() : 0;
        return dateB - dateA;
      })
      .slice(0, limit);
  },

  async getCategories(
    mediaType: MediaType = "newsagency",
  ): Promise<any[]> {
    const res: any = await apiClient.get("/api/newspaper/ad-category/", {
      params: { media_type: mediaType, page_size: 100 },
    });

    return (
      res.data?.results ??
      res.results ??
      res.data ??
      (Array.isArray(res) ? res : [])
    );
  },
};
