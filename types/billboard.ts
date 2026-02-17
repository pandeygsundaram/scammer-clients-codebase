// types/billboard.ts

export type BillboardStatus = 'available' | 'booked' | 'maintenance';

export interface Billboard {
  id: string;
  code: string;
  name: string;
  location: string;
  address: string;
  city: string;
  state: string;
  pinCode: string;
  latitude: number;
  longitude: number;
  size: string;
  width: number;
  height: number;
  totalArea: number;       // total_area from backend
  type: string;            // area_type name (Mall/Shopping Complex, etc.)
  litType: string;         // lighting type (not in list API)
  heightFromGround: number;
  viewsPerDay: string;
  pricePerDay: number;
  pricePerMonth: number;
  discount: number;
  gstRate: number;         // tax_percentage from price_details
  grandTotal: number;      // grand_total from price_details
  status: BillboardStatus;
  createdAt: string;
  imageUrl?: string;
}

export interface BillboardFormData {
  // Step 1: Basic Information
  billboardId: string;
  name: string;
  description: string;
  ownershipType: 'company' | 'partner';
  primaryUse: string[];
  specialFeatures: string[];
  status: BillboardStatus;
  availableFrom: string;

  // Step 2: Specifications & Media
  width: number;
  height: number;
  mediaType: string;
  litType: string;
  numberOfLights?: number;
  lightType?: string;
  lightSource?: string;
  colorTemperature?: string;
  resolution?: string;
  pixelPitch?: string;
  materialType: string;
  frameType: string;
  heightFromGround: number;
  viewingDistance: number;
  viewingAngle: string;

  // Step 3: Location Details
  streetAddress1: string;
  streetAddress2?: string;
  areaLocality: string;
  landmarkReference?: string;
  city: string;
  state: string;
  pinCode: string;
  latitude: number;
  longitude: number;
  areaType: string;
  vehicleCountPerDay: number;
  pedestrianCountPerDay: number;

  // Step 4: Pricing & Availability
  pricePerDay: number;
  pricePerMonth: number;
  discount: number;
  minimumBookingDays: number;

  // Step 5: Photos & AR View
  photos: File[];
  arModelUrl?: string;

  // Step 6: Review & Publish
  termsAccepted: boolean;
}

export const BILLBOARD_STATUS_CONFIG = {
  available: {
    label: 'Available',
    bgClass: 'bg-green-100',
    textClass: 'text-green-700',
    dotClass: 'bg-green-500',
  },
  booked: {
    label: 'Booked',
    bgClass: 'bg-blue-100',
    textClass: 'text-blue-700',
    dotClass: 'bg-blue-500',
  },
  maintenance: {
    label: 'Maintenance',
    bgClass: 'bg-amber-100',
    textClass: 'text-amber-700',
    dotClass: 'bg-amber-500',
  },
} as const;