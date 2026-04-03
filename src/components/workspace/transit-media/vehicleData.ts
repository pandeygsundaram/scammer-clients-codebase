// Vehicle data types and constants
import type { StaticImageData } from 'next/image';

// Import vehicle images
import autoRickshaw from '@/public/assets/vehicles/auto-rickshaw.jpg';
import tricycle from '@/public/assets/vehicles/tricycle.jpg';
import mobileVan from '@/public/assets/vehicles/mobile-van.jpg';
import cab from '@/public/assets/vehicles/cab.jpg';
import busAc from '@/public/assets/vehicles/bus-ac.jpg';
import busNonAc from '@/public/assets/vehicles/bus-non-ac.jpg';
import metroTrain from '@/public/assets/vehicles/metro-train.jpg';
import centralRail from '@/public/assets/vehicles/central-rail.jpg';
import promotionTable from '@/public/assets/vehicles/promotion-table.jpg';

export interface VehicleType {
  id: string;
  name: string;
  image: StaticImageData | string;
}

export const vehicleTypes: VehicleType[] = [
  { id: 'auto-rickshaw', name: 'Auto Rickshaw', image: autoRickshaw },
  { id: 'tricycle', name: 'Tricycle', image: tricycle },
  { id: 'mobile-van', name: 'Mobile Van', image: mobileVan },
  { id: 'promotion-table', name: 'Promotion Table', image: promotionTable },
  { id: 'cab', name: 'Cab', image: cab },
  { id: 'bus-ac', name: 'Bus (AC)', image: busAc },
  { id: 'bus-non-ac', name: 'Bus (Non-AC)', image: busNonAc },
  { id: 'metro-train', name: 'Metro Train', image: metroTrain },
  { id: 'central-rail', name: 'Central Rail Express', image: centralRail },
];

export interface AdFormat {
  id: string;
  name: string;
  displayArea: string;
  totalArea: string;
  lighting: string;
  dimensions?: {
    hood?: string;
    back?: string;
    side?: string;
  };
  dailyRate: number;
  setupFee: string;
  gst: string;
  description?: string;
}

export const referenceAdFormats: AdFormat[] = [
  {
    id: 'hood-back-panel',
    name: 'Auto Hood Back panel',
    displayArea: 'Combined',
    totalArea: '27 Sqft',
    lighting: 'non illuminated',
    dimensions: { hood: '3×2', back: '2.5×2', side: '4×2' },
    dailyRate: 0,
    setupFee: 'Free',
    gst: '0%',
    description:
      'Advertisements will be printed out on a high-quality, weather-resistant material like rexine and then mounted on the hood of the auto.',
  },
  {
    id: 'back-panel-stickers',
    name: 'Auto Back Panel stickers',
    displayArea: 'Combined',
    totalArea: '12 Sqft',
    lighting: 'non illuminated',
    dailyRate: 0,
    setupFee: 'Free',
    gst: '0%',
  },
  {
    id: 'auto-backlit',
    name: 'Auto with Backlit',
    displayArea: 'Back',
    totalArea: '8 Sqft',
    lighting: 'illuminated',
    dailyRate: 0,
    setupFee: 'Free',
    gst: '0%',
  },
];

export interface Route {
  id: string;
  name: string;
  type: 'point-to-point' | 'radius-area' | 'city-circuit' | 'entire-network';
  distance: string;
  stops: number;
  locations: string[];
}

export interface OperatingSchedule {
  startTime: string;
  endTime: string;
  dailyTrips: number;
  operatingDays: string;
}

export interface VehicleFormData {
  // Step 1
  vehicleType: string;
  listingName: string;
  operationalLocation: {
    area: string;
    city: string;
    state: string;
  };
  // Step 2
  adFormats: AdFormat[];
  // Step 3
  routes: Route[];
  operatingSchedule: OperatingSchedule;
  // Step 4 - confirmation
  confirmed: boolean;
}

export const defaultFormData: VehicleFormData = {
  vehicleType: '',
  listingName: '',
  operationalLocation: {
    area: '',
    city: '',
    state: '',
  },
  adFormats: [],
  routes: [],
  operatingSchedule: {
    startTime: '06:00',
    endTime: '23:00',
    dailyTrips: 15,
    operatingDays: 'Daily (Mon-Sun)',
  },
  confirmed: false,
};
