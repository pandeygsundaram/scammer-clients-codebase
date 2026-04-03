// types/webPortal.ts - COMPLETE TYPE DEFINITIONS

export type WebPortalCategory = 'sponsored_article' | 'display_ads';
export type TargetingType = 'device' | 'daypart' | 'geo';

// ============================================
// CONTENT REQUIREMENT TYPES
// ============================================

export interface ContentRequirement {
  id: string;
  name: string;
  description: string;
  is_active: boolean;
}

export interface CreateContentRequirementPayload {
  name: string;
  description: string;
}

export interface ContentRequirementResponse {
  status: boolean;
  message: string;
  data: ContentRequirement;
}

export interface ContentRequirementsListResponse {
  status: boolean;
  message?: string;
  data: ContentRequirement[] | {
    results?: ContentRequirement[];
    count?: number;
  };
}

// ============================================
// AD TYPE TYPES
// ============================================

export interface AdType {
  id: string;
  name: string;
  category: WebPortalCategory;
  description: string;
  word_count?: string;
  duration?: string;
  estimate_reach?: string;
  base_price: string;
  dimensions?: string;
  content_requirement?: Array<{
    id: number;
    name: string;
  }>;
  features?: string;
  use_case?: string;
  is_active: boolean;
}

export interface CreateAdTypePayload {
  name: string;
  category: WebPortalCategory;
  description: string;
  word_count?: string;
  duration?: string;
  estimate_reach?: string;
  base_price: string;
  dimensions?: string;
  content_requirement?: string[];
  features?: string;
  use_case?: string;
}

export interface AdTypeResponse {
  status_code: number;
  status: boolean;
  message: string;
  data: AdType;
}

export interface AdTypesListResponse {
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
    results: AdType[];
  };
}

// ============================================
// AD PRICE TYPES
// ============================================

export interface AdPrice {
  id: string;
  name: string;
  category: WebPortalCategory;
  description: string;
  price_multiplier: string;
  is_active: boolean;
}

export interface CreateAdPricePayload {
  name: string;
  category: WebPortalCategory;
  description: string;
  price_multiplier: string | number;
}

export interface AdPriceResponse {
  status_code: number;
  status: boolean;
  message: string;
  data: AdPrice;
}

export interface AdPricesListResponse {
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
    results: AdPrice[];
  };
}

// ============================================
// PREMIUM AD-ON TYPES
// ============================================

export interface PremiumAdOn {
  id: string;
  name: string;
  category: WebPortalCategory;
  price_multiplier: string;
  description: string;
  is_active: boolean;
}

export interface CreatePremiumAdOnPayload {
  name: string;
  category: WebPortalCategory;
  price_multiplier: string | number;
  description: string;
}

export interface PremiumAdOnResponse {
  status: boolean;
  message: string;
  data: PremiumAdOn;
}

export interface PremiumAdOnsListResponse {
  status: boolean;
  message?: string;
  data: {
    results?: PremiumAdOn[];
    count?: number;
  } | PremiumAdOn[];
}

// ============================================
// CONTENT PRIORITY TYPES
// ============================================

export interface ContentPriority {
  id: string;
  name: string;
  category: WebPortalCategory;
  price_multiplier: string;
  description: string;
  is_active: boolean;
}

export interface CreateContentPriorityPayload {
  name: string;
  category: WebPortalCategory;
  price_multiplier: string | number;
  description: string;
}

export interface ContentPriorityResponse {
  status: boolean;
  message: string;
  data: ContentPriority;
}

export interface ContentPrioritiesListResponse {
  status: boolean;
  message?: string;
  data: {
    results?: ContentPriority[];
    count?: number;
  } | ContentPriority[];
}

// ============================================
// TARGETING TYPES
// ============================================

export interface Targeting {
  id: string;
  name: string;
  targeting_type: TargetingType;
  category: WebPortalCategory;
  price_multiplier: string;
  description: string;
  is_active: boolean;
}

export interface CreateTargetingPayload {
  name: string;
  targeting_type: TargetingType;
  category: WebPortalCategory;
  price_multiplier: string | number;
  description: string;
}

export interface TargetingResponse {
  status: boolean;
  message: string;
  data: Targeting;
}

export interface TargetingsListResponse {
  status: boolean;
  message?: string;
  data: {
    results?: Targeting[];
    count?: number;
  } | Targeting[];
}

// ============================================
// CAMPAIGN DURATION TYPES
// ============================================

export interface CampaignDuration {
  id: string;
  category: WebPortalCategory;
  days: number;
  discount: string;
  is_active: boolean;
}

export interface CreateCampaignDurationPayload {
  category: WebPortalCategory;
  days: number;
  discount: string | number;
}

export interface CampaignDurationResponse {
  status: boolean;
  message: string;
  data: CampaignDuration;
}

export interface CampaignDurationsListResponse {
  status: boolean;
  message?: string;
  data: {
    results?: CampaignDuration[];
    count?: number;
  } | CampaignDuration[];
}
