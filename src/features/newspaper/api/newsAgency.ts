import apiClient from "@/lib/api-client";
import { FilterOption } from "../config/types";

export interface NewsAgency {
  id: string | number;
  name: string;
  tagline?: string;
  media_type?: string;
  description?: string;
  circulation?: string;
  readership?: string;
  editions?: number;
  starting_price?: number | number[];
  image?: string;  // ← Image URL from backend
  languages?: string[];
  ad_format?: string[];
  location?: string;
  contact?: string;
  email?: string;
  format?: string;
  language?: string;
  base_price?: number;
  features?: string[];
  category?: string;
  created_at?: string;
  updated_at?: string;
  [key: string]: unknown;
}

// Types for the details API response
export interface NewspaperDetailsResponse {
  status_code: number;
  status: boolean;
  message: string;
  data: {
    ad_formats: string;  // Python dict as string
    ad_position: string;  // Array as string
    ad_day_pricing: string;  // Array as string
    id?: string;
    name?: string;
    tagline?: string;
    description?: string;
    language?: string;
    format?: string;
    circulation?: string;
    readership?: string;
    location?: string;
    image?: string;
    editions?: number;
  };
}

export const newsAgencyAPI = {
  /**
   * Get list of all newspapers
   */
  async getListing(): Promise<NewsAgency[]> {
    try {
      console.log('🔍 Fetching newspapers from API...');
      
      const res: any = await apiClient.get('/api/newspaper/newsagency-listing/', {
        params: { media_type: 'newsagency' }
      });

      console.log('📡 API Response:', res);

      const agencies = res.data?.results || res.results || res.data || res || [];

      if (!Array.isArray(agencies)) {
          console.error('❌ Expected array of agencies, got:', agencies);
          return [];
      }

      // Filter and map
      return agencies
        .filter((agency: any) => {
          const id = String(agency.id);
          const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
          return uuidRegex.test(id);
        })
        .map((agency: any) => {
          const startingPrice = Array.isArray(agency.starting_price)
            ? agency.starting_price[0]
            : agency.starting_price || agency.base_price || 0;

          return {
            ...agency,
            id: agency.id,
            name: agency.name,
            tagline: agency.tagline || '',
            media_type: agency.media_type || 'newsagency',
            description: agency.description || '',
            circulation: agency.circulation || 'N/A',
            readership: agency.readership || 'N/A',
            editions: agency.editions || 1,
            starting_price: Array.isArray(agency.starting_price) ? agency.starting_price : [startingPrice],
            image: agency.image || '',
            languages: agency.languages || [],
            ad_format: agency.ad_format || [],
            format: agency.format || 'Not specified',
            language: agency.language || 'Not specified',
            location: agency.location || 'India',
            features: agency.features || [],
          } as NewsAgency;
        });

    } catch (error) {
      console.error('❌ Error fetching news agencies:', error);
      throw error;
    }
  },

  /**
   * Get list of all newspapers with pagination and search
   */
  async getListingDetails(params: URLSearchParams): Promise<any> {
    try {
      return await apiClient.get('/api/newspaper/newsagency-listing/', { params });
    } catch (error) {
      console.error('❌ Error fetching news agency listing details:', error);
      throw error;
    }
  },


  /**
   * Get details for a specific newspaper
   */
  async getDetails(id: string | number): Promise<NewspaperDetailsResponse> {
    try {
      console.log(`🔍 Fetching details for newspaper: ${id}`);
      return await apiClient.get(`/api/newspaper/live-preview-fields/${id}/`);
    } catch (error) {
      console.error('❌ Error fetching news agency details:', error);
      throw error;
    }
  },
};

// publicationFilter.api.
type ApiListItem = {
  id: string;
  name: string;
};

async function fetchFilterOptions(url: string): Promise<FilterOption[]> {
  const res = (await apiClient.get(url)) as any;
  const data = res
  console.log(`📡 API Response for ${url}:`, data);
  const results: ApiListItem[] = data?.data?.results || [];

  return results.map((item) => ({
    label: item.name,
    value: item.id, // sending name in API param
    id: item.id,
  }));
}

export const publicationFilterAPI = {
  getCities() {
    return fetchFilterOptions("/api/hoarding/city-list/");
  },

  getLanguages() {
    return fetchFilterOptions("/api/hoarding/language-list/");
  },
};