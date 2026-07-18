// types/newspaper.ts - Centralized newspaper and news agency types - COMPLETE WITH IMAGE SUPPORT

export interface AdFormat {
  id: string;
  name: string;
  category: string;
  dimensions?: string;
  area_sq_cm?: string | number;
  price: string | number;
  format_type?: string;
  image?: string; // ✅ ADDED: Image URL from backend
  custom_dimensions?: Array<{
    length: number;
    width: number;
    image?: string; // ✅ ADDED: Image URL for each custom dimension
    price?: number | string;
  }>;
  // Additional fields from API
  length_cm?: number;
  width_cm?: number;
  base_price?: number;
  media_type?: string;
  newspaper_id?: string;
  newspaper?: string;
  created_at?: string;
  updated_at?: string;
}

export interface AdPosition {
  id: string;
  name: string;
  price_multiplier: string | number;
}

export interface AdDay {
  id: string;
  day: string;
  price_multiplier: string | number;
}
export interface AddSpecialDay{
  id: string;
  name: string;
  price_multiplier: string;
  start_date: string;
  end_date: string;
  is_active: boolean;
}

export interface SavedMedia {
  id: string;
  name: string;
  description: string;
  language: string;
  format: string;
  circulation: string;
  readership: string;
  location: string;
  city: string;
  imageUrl: string;
  rating: number;
  price: number;
}

export interface NewsAgency {
  id: string | number;
  name: string;
  description?: string;
  language?: string;
  format?: string;
  circulation?: string;
  readership?: string;
  location?: string;
  city?: string;
  imageUrl?: string;
  rating?: number;
  price?: number;
  ad_formats?: Record<string, AdFormat[]> | string;
  ad_position?: AdPosition[] | string;
  ad_day_pricing?: AdDay[] | string;
  agency_details?:string;
}

export interface NewspaperDetails {
  id?: string;
  name?: string;
  description?: string;
  language?: string;
  format?: string;
  circulation?: string;
  readership?: string;
  location?: string;
  ad_formats?: Record<string, AdFormat[]> | string;
  ad_position?: AdPosition[] | string;
  ad_day_pricing?: AdDay[] | string;
}

// Helper function to convert NewsAgency to SavedMedia
export function newsAgencyToSavedMedia(agency: NewsAgency): SavedMedia {
  return {
    id: String(agency.id), // Convert to string to handle number IDs
    name: agency.name || '',
    description: agency.description || '',
    language: agency.language || 'English',
    format: agency.format || 'Newspaper',
    circulation: agency.circulation || 'N/A',
    readership: agency.readership || 'N/A',
    location: agency.location || '',
    city: agency.city || agency.location || '',
    imageUrl: agency.imageUrl || '/placeholder-newspaper.jpg',
    rating: agency.rating || 0,
    price: agency.price || 0,
  };
}
