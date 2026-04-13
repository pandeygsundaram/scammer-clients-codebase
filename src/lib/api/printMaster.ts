// lib/api/printMaster.ts
import apiClient from '../api-client';

// ============================================
// TYPE DEFINITIONS
// ============================================

export interface DeliveryOption {
  id: string;
  code: string | null;
  name: string | null;
}

export interface PriceRuleItem {
  id: string;
  rule_type: RuleType;
  name: string | null;
  price_multiplier: string;
  delivery_option: {
    id: string;
    code: string;
    name: string;
  } | null;
}

export interface AdFormatMaterial {
  id: string;
  rule_type: 'material';
  name: string;
  price_multiplier: string;
  delivery_option: null;
}

export interface AdFormatSize {
  id: string;
  rule_type: 'size';
  name: string;
  price_multiplier: string;
  delivery_option: null;
}

export interface AdFormat {
  id: string;
  name: string;
  width: string | null;
  height: string | null;
  images: string[];
  base_cost: string | null;
  description: string | null;
  area: string | null;
  material: AdFormatMaterial[];
  size: AdFormatSize[];
}

export interface AdDimension {
  id: string;
  name: string;
  width: string;
  height: string;
  area: string;
}

export interface GarmentColor {
  id: string;
  name: string;
  hex_code: string;
}

export interface Discount {
  id: string;
  quantity: number;
  price_multiplier: string;
}

export interface PosterDetailsRequest {
  type: 'poster' | 'flex' | 'standee' | 'merch';
  category?: 'clothing' | 'awards' | 'id-card' | null;
  ad_format: AdFormat[];
  price_rule: PriceRule[];
  discount?: Discount[];
  ad_dimension?: AdDimension[];
  garment_color?: GarmentColor[];
  tax?: number;
  min_quantity?: number;
}

export interface PosterDetailsResponse {
  message: string;
  data: {
    id: string;
    type: string;
    category: string | null;
    ad_format: AdFormat[];
    price_rule: {
      material?: PriceRule[];
      addon?: PriceRule[];
      delivery?: PriceRule[];
      position?: PriceRule[];
      print_color?: PriceRule[];
    };
    discount: Discount[];
    ad_dimension: AdDimension[];
    garment_color: GarmentColor[];
    tax: number;
    min_quantity: number | null;
  };
}

export interface BasicDetailsRequest {
  tax: number;
  min_quantity: number;
  type: string;
}

// ============================================
// API FUNCTIONS
// ============================================

/**
 * Get all delivery options
 */
export async function getDeliveryOptions(): Promise<DeliveryOption[]> {
  try {
    const res = await apiClient.get('/api/print-master/delivery-option/') as any;
    const data = res.data || res;
    return data?.results || [];
  } catch (error) {
    console.error('❌ Error fetching delivery options:', error);
    throw error;
  }
}

/**
 * Create poster/flex/standee/merch details
 */
export async function createPosterDetails(
  data: PosterDetailsRequest
): Promise<PosterDetailsResponse> {
  try {
    const formData = new FormData();

    // Add basic fields
    formData.append('type', data.type);
    if (data.category) {
      formData.append('category', data.category);
    }
    if (data.tax !== undefined) {
      formData.append('tax', data.tax.toString());
    }
    if (data.min_quantity !== undefined) {
      formData.append('min_quantity', data.min_quantity.toString());
    }

    // Add ad_format array
    data.ad_format.forEach((format, index) => {
      formData.append(`ad_format[${index}][name]`, format.name);
      
      if (format.width !== null && format.width !== undefined) {
        formData.append(`ad_format[${index}][width]`, format.width.toString());
      }
      if (format.height !== null && format.height !== undefined) {
        formData.append(`ad_format[${index}][height]`, format.height.toString());
      }
      if (format.base_cost !== null && format.base_cost !== undefined) {
        formData.append(`ad_format[${index}][base_cost]`, format.base_cost.toString());
      }
      if (format.description) {
        formData.append(`ad_format[${index}][description]`, format.description);
      }

      // Add images if present
      if (format.images && format.images.length > 0) {
        format.images.forEach((image, imgIndex) => {
          if (image instanceof File) {
            formData.append(`ad_format[${index}][images][${imgIndex}]`, image);
          }
        });
      }

      // Add materials for this format (nested structure)
      if (format.material && format.material.length > 0) {
        format.material.forEach((mat, matIndex) => {
          formData.append(`ad_format[${index}][material][${matIndex}][name]`, mat.name);
          formData.append(
            `ad_format[${index}][material][${matIndex}][price_multiplier]`,
            mat.price_multiplier.toString()
          );
        });
      }

      // Add sizes for this format (for merch)
      if (format.size && format.size.length > 0) {
        format.size.forEach((size, sizeIndex) => {
          formData.append(`ad_format[${index}][size][${sizeIndex}][name]`, size.name);
          formData.append(
            `ad_format[${index}][size][${sizeIndex}][price_multiplier]`,
            size.price_multiplier.toString()
          );
        });
      }
    });

    // Add price_rule array
    data.price_rule.forEach((rule, index) => {
      formData.append(`price_rule[${index}][rule_type]`, rule.rule_type);
      formData.append(`price_rule[${index}][name]`, rule.name);
      formData.append(
        `price_rule[${index}][price_multiplier]`,
        rule.price_multiplier.toString()
      );
      if (rule.delivery_option) {
        formData.append(`price_rule[${index}][delivery_option]`, rule.delivery_option);
      }
    });

    // Add discount array
    if (data.discount && data.discount.length > 0) {
      data.discount.forEach((disc, index) => {
        formData.append(`discount[${index}][quantity]`, disc.quantity.toString());
        formData.append(
          `discount[${index}][price_multiplier]`,
          disc.price_multiplier.toString()
        );
      });
    }

    // Add ad_dimension array (for standee)
    if (data.ad_dimension && data.ad_dimension.length > 0) {
      data.ad_dimension.forEach((dim, index) => {
        formData.append(`ad_dimension[${index}][name]`, dim.name);
        formData.append(`ad_dimension[${index}][width]`, dim.width.toString());
        formData.append(`ad_dimension[${index}][height]`, dim.height.toString());
      });
    }

    // Add garment_color array (for merch)
    if (data.garment_color && data.garment_color.length > 0) {
      data.garment_color.forEach((color, index) => {
        formData.append(`garment_color[${index}][name]`, color.name);
        formData.append(`garment_color[${index}][hex_code]`, color.hex_code);
      });
    }

    const res = await apiClient.post('/api/print-master/poster-details/', formData) as any;
    return res.data || res;
  } catch (error) {
    console.error('❌ Error creating poster details:', error);
    throw error;
  }
}

/**
 * Get poster details by ID
 */
export async function getPosterDetails(id: string): Promise<PosterDetailsResponse> {
  try {
    const res = await apiClient.get(`/api/print-master/poster-details/${id}/`) as any;
    return res.data || res;
  } catch (error) {
    console.error('❌ Error fetching poster details:', error);
    throw error;
  }
}

/** PATCH /api/print-master/garment-color/{id}/ */
export async function updateGarmentColor(
  id: string,
  data: Partial<PosterDetailsRequest>
): Promise<PosterDetailsResponse> {
  try {
    const formData = new FormData();

    if (data.type) formData.append('type', data.type);
    if (data.category) formData.append('category', data.category);
    if (data.tax !== undefined) formData.append('tax', data.tax.toString());
    if (data.min_quantity !== undefined) {
      formData.append('min_quantity', data.min_quantity.toString());
    }

    // Note: for brevity, full form data mapping is omitted in this partial update helper 
    // but should follow same pattern as create if adding more fields.

    const res = await apiClient.patch(`/api/print-master/poster-details/${id}/`, formData) as any;
    return res.data || res;
  } catch (error) {
    console.error('❌ Error updating poster details:', error);
    throw error;
  }
}

/**
 * Update basic details (tax and min_quantity)
 */
export async function updateBasicDetails(
  data: BasicDetailsRequest
): Promise<PosterDetailsResponse> {
  try {
    const res = await apiClient.post('/api/print-master/basic-details/', data) as any;
    return res.data || res;
  } catch (error) {
    console.error('❌ Error updating basic details:', error);
    throw error;
  }
}

// ============================================
// STUBS FOR MISSING FUNCTIONS
// ============================================
export async function getPosterList(type: string): Promise<any[]> { return []; }
export async function deletePosterDetails(id: string): Promise<void> {}
export function buildPosterFlexPayload(data: any): any { return data; }
export async function updatePosterDetails(id: string, data: any): Promise<any> { return {}; }
export async function createAdFormat(id: string, data: any): Promise<any> { return {}; }
export async function updateAdFormat(id: string, formatId: string, data: any): Promise<any> { return {}; }
export async function deleteAdFormat(id: string, formatId: string): Promise<void> {}
export async function createPriceRule(id: string, data: any): Promise<any> { return {}; }
export async function deletePriceRule(id: string, ruleId: string): Promise<void> {}
export async function createDiscount(id: string, data: any): Promise<any> { return {}; }
export async function deleteDiscount(id: string, discId: string): Promise<void> {}
export function buildMerchClothingPayload(data: any): any { return data; }
export async function createGarmentColor(id: string, data: any): Promise<any> { return {}; }
export function buildStandeePayload(data: any): any { return data; }
