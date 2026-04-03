// types/hoarding.ts - Hoarding Agency Profile Types
import { StaticImageData } from 'next/image';
export interface City {
  id: string;
  name: string;
}

export interface State {
  id: string;
  name: string;
}

export interface ProducerHoardingUI {
  id: string;
  name: string;
  description: string;
  type: string;           // area_type.name or "Hoarding"
  litType: string;        // hoarding_details.lighting_type
  category: string;       // mapped from media_type / area_type
  mediaTypeId: string;    // media_type.id from API
  mediaTypeName: string;  // media_type.name from API (e.g. "Hoarding", "Bus Shelter")
  location: string;       // "area, city"
  city: string;
  cityId: string;
  state: string;
  stateId: string;
  address: string;
  landmark: string;
  latitude: number;
  longitude: number;
  areaType: string;
  company: string;        // media.name
  companyImage: string | null;
  companyShort: string;
  verified: boolean;
  size: string;           // "40x20 ft"
  width: number;
  height: number;
  totalArea: number;
  impressions: string;    // "250K/day"
  dailyImpressions: number;
  monthlyImpressions: number;
  yearlyImpressions: number;
  trafficDensity: string;
  price: number;          // base_price per day
  priceDetails: {
    exampleDays: number;
    baseRental: number;
    baseRentalTotal: number;
    discountPercentage: number;
    discount: number;
    printingAmount: number;
    printingTotal: number;
    installation: number;
    maintenance: number;
    subTotal: number;
    taxPercentage: number;
    taxAmount: number;
    grandTotal: number;
    durationPricing?: {
      id: string;
      days: number;
      discountPercentage: number;
    }[];
    hasError: boolean;
    errorMessage?: string;
  };
  available: boolean;
  status: string;
  image: string | StaticImageData;
  mediaFiles: { id: string; file: string }[];
  createdAt: string;
  // Detail-only fields (loaded on demand)
  materialType?: string;
  frameType?: string;
  specialFeatures?: string[];
  hoardingDetails?: {
    lightingType: string;
    hoardingType: string;
    lightType: string;
    heightFromGround: number;
    viewingDistance: number;
    viewingAngle: string;
  };
}

// ============================================
// HOARDING AGENCY PROFILE
// ============================================

export interface HoardingAgencyProfile {
  id: string;
  name: string;
  campaign_tax: string; // Backend sends as string
  image: string | null;
  portfolio_value: string;
  is_active: boolean;
  coverage_city: City[];
  coverage_state: State[];
}

export interface HoardingAgencyDetailsData {
  agencyName: string;
  gstRate: number;
  logo: string;
  portfolioValue: string;
  isActive: boolean;
  cities: City[];
  states: State[];
}

// ============================================
// API RESPONSE TYPES
// ============================================

export interface HoardingAgencyProfileResponse {
  status_code: number;
  status: boolean;
  message: string;
  data: HoardingAgencyProfile;
}

// ============================================
// HELPER FUNCTIONS
// ============================================

/**
 * Convert API response to form data
 */
export function convertProfileToDetailsData(
  profile: HoardingAgencyProfile
): HoardingAgencyDetailsData {
  return {
    agencyName: profile.name,
    gstRate: parseFloat(profile.campaign_tax) || 18,
    logo: profile.image || '',
    portfolioValue: profile.portfolio_value || '',
    isActive: profile.is_active,
    cities: profile.coverage_city || [],
    states: profile.coverage_state || [],
  };
}

/**
 * Convert form data to API payload
 */
export function convertDetailsDataToPayload(
  data: HoardingAgencyDetailsData
): Partial<HoardingAgencyProfile> {
  return {
    name: data.agencyName,
    campaign_tax: data.gstRate.toString(),
    image: data.logo || null,
    portfolio_value: data.portfolioValue,
    is_active: data.isActive,
    coverage_city: data.cities.map(c => c.id) as any,
    coverage_state: data.states.map(s => s.id) as any,
  };
}

/**
 * Validate agency profile data
 */
export function validateAgencyProfile(
  data: HoardingAgencyDetailsData
): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!data.agencyName || data.agencyName.trim().length === 0) {
    errors.push('Agency name is required');
  }

  if (data.gstRate < 0 || data.gstRate > 100) {
    errors.push('GST rate must be between 0 and 100');
  }

  if (data.cities.length === 0 && data.states.length === 0) {
    errors.push('At least one city or state must be selected');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Format coverage area display text
 */
export function formatCoverageArea(profile: HoardingAgencyProfile): string {
  const cityCount = profile.coverage_city?.length || 0;
  const stateCount = profile.coverage_state?.length || 0;

  if (cityCount === 0 && stateCount === 0) {
    return 'No coverage area set';
  }

  const parts: string[] = [];
  if (cityCount > 0) {
    parts.push(`${cityCount} ${cityCount === 1 ? 'city' : 'cities'}`);
  }
  if (stateCount > 0) {
    parts.push(`${stateCount} ${stateCount === 1 ? 'state' : 'states'}`);
  }

  return parts.join(', ');
}

/**
 * Calculate total coverage locations
 */
export function calculateCoverageCount(profile: HoardingAgencyProfile): number {
  return (profile.coverage_city?.length || 0) + (profile.coverage_state?.length || 0);
}

/**
 * Type guard to check if profile is complete
 */
export function isHoardingAgencyProfileComplete(
  profile: HoardingAgencyProfile | null
): boolean {
  if (!profile) return false;
  
  return !!(
    profile.id &&
    profile.name &&
    (profile.coverage_city?.length > 0 || profile.coverage_state?.length > 0)
  );
}

// ============================================
// DEFAULT VALUES
// ============================================

export const DEFAULT_HOARDING_AGENCY_DATA: HoardingAgencyDetailsData = {
  agencyName: '',
  gstRate: 18,
  logo: '',
  portfolioValue: '',
  isActive: true,
  cities: [],
  states: [],
};
