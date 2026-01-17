// lib/api/webportals.ts
import { apiRequest, API_BASE_URL } from './config';

const WEB_PORTALS_BASE = `${API_BASE_URL}/api/web-portals`;

// ============================================
// TYPES
// ============================================

export interface WebPortalLanguage {
  id: string;
  name: string;
}

export interface WebPortal {
  id: string;
  name: string;
  impact: string;
  est_view: string;
  languages: WebPortalLanguage[];
  image: string;
}

export interface ContentPriority {
  id: string;
  name: string;
  category: 'sponsored_article' | 'display_ads';
  price_multiplier: string;
  description: string;
  is_active: boolean;
}

export interface ContentRequirement {
  id: string;
  name: string;
  description: string;
  is_active: boolean;
}

export interface AdType {
  id: string;
  name: string;
  category: 'sponsored_article' | 'display_ads';
  description: string;
  word_count: string;
  duration: string;
  estimate_reach: string;
  base_price: string;
  dimensions?: string;
  content_requirement: Array<{
    id: number;
    name: string;
  }>;
  features: string;
  use_case: string;
  is_active: boolean;
}

export interface AdPrice {
  id: string;
  name: string;
  category: 'sponsored_article' | 'display_ads';
  description: string;
  price_multiplier: string;
  is_active: boolean;
}

export interface Targeting {
  id: string;
  name: string;
  category: 'sponsored_article' | 'display_ads';
  price_multiplier: string;
  description: string;
  targeting_type: 'geographic' | 'demographic' | 'device';
  is_active: boolean;
}

export interface CampaignDuration {
  id: string;
  category: 'display_ads' | 'sponsored_article';
  days: number;
  discount: string;
  is_active: boolean;
}

export interface PremiumAdOn {
  id: string;
  name: string;
  category: 'sponsored_article' | 'display_ads';
  price_multiplier: string;
  description: string;
  is_active: boolean;
}

// API Response wrapper
interface ApiResponse<T> {
  status_code: number;
  status: boolean;
  message: string;
  data: T;
}

interface ListResponse<T> {
  status_code: number;
  status: boolean;
  message: string;
  data: {
    links: {
      next: string;
      previous: string;
    };
    page: {
      previous: number | null;
      next: number | null;
    };
    count: number;
    total_count: number;
    results: T[];
  };
}

// ============================================
// WEB PORTAL LISTING API
// ============================================

export const webPortalAPI = {
  /**
   * Get all web portals
   */
  async getAll(): Promise<WebPortal[]> {
    const response = await apiRequest<ListResponse<WebPortal>>(
      `${WEB_PORTALS_BASE}/web-portal/`
    );
    return response.data.results;
  },

  /**
   * Get web portal by ID
   */
  async getById(id: string): Promise<WebPortal> {
    const response = await apiRequest<ApiResponse<WebPortal>>(
      `${WEB_PORTALS_BASE}/web-portal/${id}/`
    );
    return response.data;
  },
};

// ============================================
// CONTENT PRIORITY API
// ============================================

export const contentPriorityAPI = {
  /**
   * Get all content priorities
   */
  async getAll(category?: 'sponsored_article' | 'display_ads'): Promise<ContentPriority[]> {
    const url = category 
      ? `${WEB_PORTALS_BASE}/content-priority/?category=${category}`
      : `${WEB_PORTALS_BASE}/content-priority/`;
    
    const response = await apiRequest<ListResponse<ContentPriority>>(url);
    return response.data.results;
  },

  /**
   * Get content priority by ID
   */
  async getById(id: string): Promise<ContentPriority> {
    const response = await apiRequest<ApiResponse<ContentPriority>>(
      `${WEB_PORTALS_BASE}/content-priority/${id}/`
    );
    return response.data;
  },

  /**
   * Create content priority
   */
  async create(data: {
    name: string;
    category: 'sponsored_article' | 'display_ads';
    price_multiplier: number;
    description: string;
  }): Promise<ContentPriority> {
    const response = await apiRequest<ApiResponse<ContentPriority>>(
      `${WEB_PORTALS_BASE}/content-priority/`,
      {
        method: 'POST',
        body: JSON.stringify(data),
      }
    );
    return response.data;
  },
};

// ============================================
// CONTENT REQUIREMENTS API
// ============================================

export const contentRequirementsAPI = {
  /**
   * Get all content requirements
   */
  async getAll(category?: 'sponsored_article' | 'display_ads'): Promise<ContentRequirement[]> {
    const url = category 
      ? `${WEB_PORTALS_BASE}/content-requirements/?category=${category}`
      : `${WEB_PORTALS_BASE}/content-requirements/`;
    
    const response = await apiRequest<ListResponse<ContentRequirement>>(url);
    return response.data.results;
  },

  /**
   * Create content requirement
   */
  async create(data: {
    name: string;
    category: 'sponsored_article' | 'display_ads';
    description: string;
    word_count: string;
    duration: string;
    estimate_reach: string;
    base_price: string;
  }): Promise<ContentRequirement> {
    const response = await apiRequest<ApiResponse<ContentRequirement>>(
      `${WEB_PORTALS_BASE}/content-requirements/`,
      {
        method: 'POST',
        body: JSON.stringify(data),
      }
    );
    return response.data;
  },
};

// ============================================
// AD TYPE API
// ============================================

export const adTypeAPI = {
  /**
   * Get all ad types
   */
  async getAll(category?: 'sponsored_article' | 'display_ads'): Promise<AdType[]> {
    const url = category 
      ? `${WEB_PORTALS_BASE}/ad-type/?category=${category}`
      : `${WEB_PORTALS_BASE}/ad-type/`;
    
    const response = await apiRequest<ListResponse<AdType>>(url);
    return response.data.results;
  },

  /**
   * Get ad type by ID
   */
  async getById(id: string): Promise<AdType> {
    const response = await apiRequest<ApiResponse<AdType>>(
      `${WEB_PORTALS_BASE}/ad-type/${id}/`
    );
    return response.data;
  },

  /**
   * Create ad type
   */
  async create(data: {
    name: string;
    category: 'sponsored_article' | 'display_ads';
    description: string;
    word_count: string;
    duration: string;
    estimate_reach: string;
    base_price: string;
    dimensions?: string;
    content_requirement: string[];
    features: string;
    use_case: string;
  }): Promise<AdType> {
    const response = await apiRequest<ApiResponse<AdType>>(
      `${WEB_PORTALS_BASE}/ad-type/`,
      {
        method: 'POST',
        body: JSON.stringify(data),
      }
    );
    return response.data;
  },
};

// ============================================
// AD PRICE API
// ============================================

export const adPriceAPI = {
  /**
   * Get all ad prices
   */
  async getAll(category?: 'sponsored_article' | 'display_ads'): Promise<AdPrice[]> {
    const url = category 
      ? `${WEB_PORTALS_BASE}/ad-price/?category=${category}`
      : `${WEB_PORTALS_BASE}/ad-price/`;
    
    const response = await apiRequest<ListResponse<AdPrice>>(url);
    return response.data.results;
  },

  /**
   * Create ad price
   */
  async create(data: {
    name: string;
    category: 'sponsored_article' | 'display_ads';
    description: string;
    price_multiplier: number;
  }): Promise<AdPrice> {
    const response = await apiRequest<ApiResponse<AdPrice>>(
      `${WEB_PORTALS_BASE}/ad-price/`,
      {
        method: 'POST',
        body: JSON.stringify(data),
      }
    );
    return response.data;
  },
};

// ============================================
// TARGETING API
// ============================================

export const targetingAPI = {
  /**
   * Get all targeting options
   */
  async getAll(params?: {
    category?: 'sponsored_article' | 'display_ads';
    targeting_type?: 'geographic' | 'demographic' | 'device';
  }): Promise<Targeting[]> {
    let url = `${WEB_PORTALS_BASE}/targeting/`;
    
    if (params) {
      const queryParams = new URLSearchParams();
      if (params.category) queryParams.append('category', params.category);
      if (params.targeting_type) queryParams.append('targeting_type', params.targeting_type);
      
      if (queryParams.toString()) {
        url += `?${queryParams.toString()}`;
      }
    }
    
    const response = await apiRequest<ListResponse<Targeting>>(url);
    return response.data.results;
  },

  /**
   * Create targeting option
   */
  async create(data: {
    name: string;
    category: 'sponsored_article' | 'display_ads';
    price_multiplier: number;
    description: string;
    targeting_type: 'geographic' | 'demographic' | 'device';
  }): Promise<Targeting> {
    const response = await apiRequest<ApiResponse<Targeting>>(
      `${WEB_PORTALS_BASE}/targeting/`,
      {
        method: 'POST',
        body: JSON.stringify(data),
      }
    );
    return response.data;
  },
};

// ============================================
// CAMPAIGN DURATION API
// ============================================

export const campaignDurationAPI = {
  /**
   * Get all campaign durations
   */
  async getAll(category?: 'display_ads' | 'sponsored_article'): Promise<CampaignDuration[]> {
    const url = category 
      ? `${WEB_PORTALS_BASE}/campaign-duration/?category=${category}`
      : `${WEB_PORTALS_BASE}/campaign-duration/`;
    
    const response = await apiRequest<ListResponse<CampaignDuration>>(url);
    return response.data.results;
  },

  /**
   * Create campaign duration
   */
  async create(data: {
    category: 'display_ads' | 'sponsored_article';
    days: number;
    discount: number;
  }): Promise<CampaignDuration> {
    const response = await apiRequest<ApiResponse<CampaignDuration>>(
      `${WEB_PORTALS_BASE}/campaign-duration/`,
      {
        method: 'POST',
        body: JSON.stringify(data),
      }
    );
    return response.data;
  },
};

// ============================================
// PREMIUM AD-ON API
// ============================================

export const premiumAdOnAPI = {
  /**
   * Get all premium add-ons
   */
  async getAll(category?: 'sponsored_article' | 'display_ads'): Promise<PremiumAdOn[]> {
    const url = category 
      ? `${WEB_PORTALS_BASE}/premium-ad-on/?category=${category}`
      : `${WEB_PORTALS_BASE}/premium-ad-on/`;
    
    const response = await apiRequest<ListResponse<PremiumAdOn>>(url);
    return response.data.results;
  },

  /**
   * Get premium add-on by ID
   */
  async getById(id: string): Promise<PremiumAdOn> {
    const response = await apiRequest<ApiResponse<PremiumAdOn>>(
      `${WEB_PORTALS_BASE}/premium-ad-on/${id}/`
    );
    return response.data;
  },

  /**
   * Create premium add-on
   */
  async create(data: {
    name: string;
    category: 'sponsored_article' | 'display_ads';
    price_multiplier: string;
    description: string;
  }): Promise<PremiumAdOn> {
    const response = await apiRequest<ApiResponse<PremiumAdOn>>(
      `${WEB_PORTALS_BASE}/premium-ad-on/`,
      {
        method: 'POST',
        body: JSON.stringify(data),
      }
    );
    return response.data;
  },
};