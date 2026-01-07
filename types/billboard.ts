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
  type: string;
  litType: string;
  heightFromGround: number;
  viewsPerDay: string;
  pricePerDay: number;
  pricePerMonth: number;
  discount: number;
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
    bgClass: 'bg-status-available-bg',
    textClass: 'text-status-available',
    dotClass: 'bg-status-available',
  },
  booked: {
    label: 'Booked',
    bgClass: 'bg-status-booked-bg',
    textClass: 'text-status-booked',
    dotClass: 'bg-status-booked',
  },
  maintenance: {
    label: 'Maint.',
    bgClass: 'bg-status-maintenance-bg',
    textClass: 'text-status-maintenance',
    dotClass: 'bg-status-maintenance',
  },
} as const;

export const MOCK_BILLBOARDS: Billboard[] = [
  {
    id: '1',
    code: 'BB-001',
    name: 'MG Road Signal',
    location: 'MG Road',
    address: '12 MG Road, Near Metro Station',
    city: 'Bangalore',
    state: 'Karnataka',
    pinCode: '560001',
    latitude: 12.9716,
    longitude: 77.5946,
    size: '35x18 ft',
    width: 35,
    height: 18,
    type: 'Front LIT',
    litType: 'Front LIT',
    heightFromGround: 20,
    viewsPerDay: '180K/day',
    pricePerDay: 4000,
    pricePerMonth: 108000,
    discount: 10,
    status: 'available',
    createdAt: '31 DEC 2025',
  },
  {
    id: '2',
    code: 'BB-002',
    name: 'Brigade Road Junction',
    location: 'Brigade Road',
    address: 'Brigade Road Junction',
    city: 'Bangalore',
    state: 'Karnataka',
    pinCode: '560001',
    latitude: 12.9716,
    longitude: 77.5946,
    size: '40x20 ft',
    width: 40,
    height: 20,
    type: 'LED',
    litType: 'LED',
    heightFromGround: 28,
    viewsPerDay: '320K/day',
    pricePerDay: 6500,
    pricePerMonth: 175500,
    discount: 10,
    status: 'booked',
    createdAt: '30 DEC 2025',
  },
  {
    id: '3',
    code: 'BB-003',
    name: 'Indiranagar Metro',
    location: 'Indiranagar',
    address: '100 Feet Road, Indiranagar',
    city: 'Bangalore',
    state: 'Karnataka',
    pinCode: '560038',
    latitude: 12.9784,
    longitude: 77.6408,
    size: '45x22 ft',
    width: 45,
    height: 22,
    type: 'Back LIT',
    litType: 'Back LIT',
    heightFromGround: 30,
    viewsPerDay: '350K/day',
    pricePerDay: 6000,
    pricePerMonth: 162000,
    discount: 10,
    status: 'available',
    createdAt: '28 DEC 2025',
  },
  {
    id: '4',
    code: 'BB-004',
    name: 'Koramangala Forum',
    location: 'Koramangala',
    address: 'Near Forum Mall, Koramangala',
    city: 'Bangalore',
    state: 'Karnataka',
    pinCode: '560034',
    latitude: 12.9352,
    longitude: 77.6245,
    size: '40x20 ft',
    width: 40,
    height: 20,
    type: 'Front LIT',
    litType: 'Front LIT',
    heightFromGround: 24,
    viewsPerDay: '220K/day',
    pricePerDay: 4800,
    pricePerMonth: 129600,
    discount: 10,
    status: 'booked',
    createdAt: '25 DEC 2025',
  },
  {
    id: '5',
    code: 'BB-005',
    name: 'HSR Layout Signal',
    location: 'HSR Layout',
    address: '27th Main Road, HSR Layout',
    city: 'Bangalore',
    state: 'Karnataka',
    pinCode: '560102',
    latitude: 12.9116,
    longitude: 77.6389,
    size: '35x18 ft',
    width: 35,
    height: 18,
    type: 'Front LIT',
    litType: 'Front LIT',
    heightFromGround: 20,
    viewsPerDay: '180K/day',
    pricePerDay: 4000,
    pricePerMonth: 108000,
    discount: 10,
    status: 'available',
    createdAt: '20 DEC 2025',
  },
  {
    id: '6',
    code: 'BB-006',
    name: 'Whitefield Tech Park',
    location: 'Whitefield',
    address: 'ITPL Main Road, Whitefield',
    city: 'Bangalore',
    state: 'Karnataka',
    pinCode: '560066',
    latitude: 12.9698,
    longitude: 77.7500,
    size: '40x20 ft',
    width: 40,
    height: 20,
    type: 'LED',
    litType: 'LED',
    heightFromGround: 28,
    viewsPerDay: '320K/day',
    pricePerDay: 6500,
    pricePerMonth: 175500,
    discount: 10,
    status: 'booked',
    createdAt: '15 DEC 2025',
  },
  {
    id: '7',
    code: 'BB-007',
    name: 'Airport Road Plaza',
    location: 'Airport Road',
    address: 'Kempegowda Int Airport Road',
    city: 'Bangalore',
    state: 'Karnataka',
    pinCode: '560017',
    latitude: 12.9941,
    longitude: 77.6978,
    size: '45x22 ft',
    width: 45,
    height: 22,
    type: 'Back LIT',
    litType: 'Back LIT',
    heightFromGround: 30,
    viewsPerDay: '350K/day',
    pricePerDay: 6000,
    pricePerMonth: 162000,
    discount: 10,
    status: 'available',
    createdAt: '10 DEC 2025',
  },
  {
    id: '8',
    code: 'BB-008',
    name: 'Electronic City Gate',
    location: 'Electronic City',
    address: 'Hosur Road, Electronic City Phase 1',
    city: 'Bangalore',
    state: 'Karnataka',
    pinCode: '560100',
    latitude: 12.8456,
    longitude: 77.6603,
    size: '40x20 ft',
    width: 40,
    height: 20,
    type: 'Front LIT',
    litType: 'Front LIT',
    heightFromGround: 24,
    viewsPerDay: '220K/day',
    pricePerDay: 4800,
    pricePerMonth: 129600,
    discount: 10,
    status: 'maintenance',
    createdAt: '05 DEC 2025',
  },
];
