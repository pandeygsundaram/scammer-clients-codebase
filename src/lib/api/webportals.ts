import apiClient from "../api-client";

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

// ============================================
// WEB PORTAL LISTING API
// ============================================

export const webPortalAPI = {
  async getAll(): Promise<WebPortal[]> {
    const res = await apiClient.get('/api/web-portals/web-portal/') as any;
    return res.data.results;
  },

  async getById(id: string): Promise<WebPortal> {
    const res = await apiClient.get(`/api/web-portals/web-portal/${id}/`) as any;
    return res.data;
  },
};

// ============================================
// CONTENT PRIORITY API
// ============================================

export const contentPriorityAPI = {
  async getAll(category?: 'sponsored_article' | 'display_ads'): Promise<ContentPriority[]> {
    const res = await apiClient.get('/api/web-portals/content-priority/', {
      params: { category }
    }) as any;
    return res.data.results;
  },

  async getById(id: string): Promise<ContentPriority> {
    const res = await apiClient.get(`/api/web-portals/content-priority/${id}/`) as any;
    return res.data;
  },

  async create(data: {
    name: string;
    category: 'sponsored_article' | 'display_ads';
    price_multiplier: number;
    description: string;
  }): Promise<ContentPriority> {
    const res = await apiClient.post('/api/web-portals/content-priority/', data) as any;
    return res.data;
  },
};

// ============================================
// CONTENT REQUIREMENTS API
// ============================================

export const contentRequirementsAPI = {
  async getAll(category?: 'sponsored_article' | 'display_ads'): Promise<ContentRequirement[]> {
    const res = await apiClient.get('/api/web-portals/content-requirements/', {
      params: { category }
    }) as any;
    return res.data.results;
  },

  async create(data: {
    name: string;
    category: 'sponsored_article' | 'display_ads';
    description: string;
    word_count: string;
    duration: string;
    estimate_reach: string;
    base_price: string;
  }): Promise<ContentRequirement> {
    const res = await apiClient.post('/api/web-portals/content-requirements/', data) as any;
    return res.data;
  },
};

// ============================================
// AD TYPE API
// ============================================

export const adTypeAPI = {
  async getAll(category?: 'sponsored_article' | 'display_ads'): Promise<AdType[]> {
    const res = await apiClient.get('/api/web-portals/ad-type/', {
      params: { category }
    }) as any;
    return res.data.results;
  },

  async getById(id: string): Promise<AdType> {
    const res = await apiClient.get(`/api/web-portals/ad-type/${id}/`) as any;
    return res.data;
  },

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
    const res = await apiClient.post('/api/web-portals/ad-type/', data) as any;
    return res.data;
  },
};

// ============================================
// AD PRICE API
// ============================================

export const adPriceAPI = {
  async getAll(category?: 'sponsored_article' | 'display_ads'): Promise<AdPrice[]> {
    const res = await apiClient.get('/api/web-portals/ad-price/', {
      params: { category }
    }) as any;
    return res.data.results;
  },

  async create(data: {
    name: string;
    category: 'sponsored_article' | 'display_ads';
    description: string;
    price_multiplier: number;
  }): Promise<AdPrice> {
    const res = await apiClient.post('/api/web-portals/ad-price/', data) as any;
    return res.data;
  },
};

// ============================================
// TARGETING API
// ============================================

export const targetingAPI = {
  async getAll(params?: {
    category?: 'sponsored_article' | 'display_ads';
    targeting_type?: 'geographic' | 'demographic' | 'device';
  }): Promise<Targeting[]> {
    const res = await apiClient.get('/api/web-portals/targeting/', {
      params
    }) as any;
    return res.data.results;
  },

  async create(data: {
    name: string;
    category: 'sponsored_article' | 'display_ads';
    price_multiplier: number;
    description: string;
    targeting_type: 'geographic' | 'demographic' | 'device';
  }): Promise<Targeting> {
    const res = await apiClient.post('/api/web-portals/targeting/', data) as any;
    return res.data;
  },
};

// ============================================
// CAMPAIGN DURATION API
// ============================================

export const campaignDurationAPI = {
  async getAll(category?: 'display_ads' | 'sponsored_article'): Promise<CampaignDuration[]> {
    const res = await apiClient.get('/api/web-portals/campaign-duration/', {
      params: { category }
    }) as any;
    return res.data.results;
  },

  async create(data: {
    category: 'display_ads' | 'sponsored_article';
    days: number;
    discount: number;
  }): Promise<CampaignDuration> {
    const res = await apiClient.post('/api/web-portals/campaign-duration/', data) as any;
    return res.data;
  },
};

// ============================================
// PREMIUM AD-ON API
// ============================================

export const premiumAdOnAPI = {
  async getAll(category?: 'sponsored_article' | 'display_ads'): Promise<PremiumAdOn[]> {
    const res = await apiClient.get('/api/web-portals/premium-ad-on/', {
      params: { category }
    }) as any;
    return res.data.results;
  },

  async getById(id: string): Promise<PremiumAdOn> {
    const res = await apiClient.get(`/api/web-portals/premium-ad-on/${id}/`) as any;
    return res.data;
  },

  async create(data: {
    name: string;
    category: 'sponsored_article' | 'display_ads';
    price_multiplier: string;
    description: string;
  }): Promise<PremiumAdOn> {
    const res = await apiClient.post('/api/web-portals/premium-ad-on/', data) as any;
    return res.data;
  },
};
