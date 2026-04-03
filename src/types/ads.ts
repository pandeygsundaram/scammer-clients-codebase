// ─────────────────────────────────────────────
// src/app/script/[id]/paid-ads/types/ads.ts
// ─────────────────────────────────────────────

export type PricingModel = 'CPC' | 'CPM' | 'CPI' | 'CPA' | 'CPE' | 'CPV' | 'Fixed';
export type AdPlatform = 'Google' | 'Apple' | 'Meta' | 'YouTube' | 'Display' | 'Email' | 'WhatsApp' | 'Mobile';
export type AdCategory = 'Search' | 'Social' | 'Misc';

export interface AdMetric {
  name: string;
  value: number;
  unit: string;
}

export interface AdPackage {
  id: string;
  platform: AdPlatform;
  category: AdCategory;
  adType: string;
  title: string;
  description: string;
  pricingModel: PricingModel;
  baseRate: number;
  metrics: AdMetric[];
  durationOptions: number[];
  regions: string[];
  languages: string[];
  offer?: string;
  agency: string;
  badges?: string[];
  imageUrl?: string;
}

export interface CartItem {
  package: AdPackage;
  duration: number;
  quantity: number;
  selectedMetrics?: Record<string, number>;
  totalPrice: number;
  startDate?: Date;
  endDate?: Date;
  targetRegion?: string;
  targetState?: string;
  languages?: string[];
  audienceTargets?: string[];
}

export interface FilterState {
  platform: AdPlatform[];
  adType: string[];
  pricingModel: PricingModel[];
  duration: number[];
  region: string[];
  budgetRange: [number, number];
  sort: string;
  search: string;
}
