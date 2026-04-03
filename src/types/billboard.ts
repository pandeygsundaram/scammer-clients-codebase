// types/billboard.ts

export type BillboardStatus = 'available' | 'booked' | 'maintenance';

export interface Billboard {
  id: string;
  code: string;
  name: string;
  description: string;          // ✅ added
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
  totalArea: number;
  type: string;
  litType: string;
  mediaType?: string;             // ✅ added
  heightFromGround: number;
  viewsPerDay: string;           // formatted string e.g. "250K"
  dailyImpression: number;       // ✅ raw number from location_details.daily_impression
  monthlyImpression: number;     // ✅ raw number from location_details.monthly_impression
  yearlyImpression: number;      // ✅ raw number from location_details.yearly_impression
  pricePerDay: number;
  pricePerMonth: number;
  discount: number;
  gstRate: number;
  grandTotal: number;
  status: BillboardStatus;
  createdAt: string;
  imageUrl?: string;
  images?: string[];             // ✅ all media_files urls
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

// ─── API → Billboard mapper ───────────────────────────────────────────────────
// Call this wherever you transform raw API results into Billboard objects

function formatImpressions(n: number): string {
  if (!n) return '0';
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${Math.round(n / 1_000)}K`;
  return n.toLocaleString();
}

function mapStatus(raw: string): BillboardStatus {
  const lower = raw?.toLowerCase() ?? '';
  if (lower === 'available') return 'available';
  if (lower.includes('maintenance')) return 'maintenance';
  return 'booked';
}

export function mapApiBillboard(item: any): Billboard {
  const loc = item.location_details ?? {};
  const price = item.price_details ?? {};
  const dailyImpression: number = loc.daily_impression ?? 0;
  const monthlyImpression: number = loc.monthly_impression ?? 0;
  const yearlyImpression: number = loc.yearly_impression ?? 0;

  // ✅ Extract all media_files URLs directly from the list item
  const images: string[] = (item.media_files ?? [])
    .map((f: any) => f.file)
    .filter(Boolean);

  const width = parseFloat(item.width ?? '0');
  const height = parseFloat(item.height ?? '0');

  return {
    id: item.id,
    code: item.id.slice(0, 8).toUpperCase(),
    name: item.name,
    description: item.description ?? '',
    location: `${loc.address_1 ?? ''}, ${loc.city?.name ?? ''}`,
    address: loc.address_1 ?? '',
    city: loc.city?.name ?? '',
    state: loc.state?.name ?? '',
    pinCode: loc.pincode ?? '',
    latitude: parseFloat(loc.latitude ?? '0'),
    longitude: parseFloat(loc.longitude ?? '0'),
    width,
    height,
    totalArea: parseFloat(item.total_area ?? '0'),
    size: `${width}×${height} ft`,
    type: loc.area_type?.name ?? '',
   litType: item.media?.name ?? '',
mediaType: item.media?.name ?? '',
    heightFromGround: 0,
    dailyImpression,
    monthlyImpression,
    yearlyImpression,
    viewsPerDay: formatImpressions(dailyImpression),   // ✅ formatted from real data
    pricePerDay: parseFloat(item.base_price ?? '0'),
    pricePerMonth: price.base_rental_total ?? 0,
    discount: price.discount_percentage ?? 0,
    gstRate: price.tax_percentage ?? 18,
    grandTotal: price.grand_total ?? 0,
    status: mapStatus(item.current_status),
    createdAt: item.created_at,
    imageUrl: images[0],
    images,                                            // ✅ full array
  };
}
