// types/hoarding-producer.ts
// Normalized types used by the producer-side hoarding UI

import { StaticImageData } from 'next/image';

/** Normalized hoarding item for cards & detail drawer */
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
