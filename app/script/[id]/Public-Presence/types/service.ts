import { StaticImageData } from "next/image";

export type ServiceCategory = 'reputation' | 'seo' | 'profiles';

export interface ServiceAddOn {
  id: string;
  name: string;
  description: string;
  price: number;
  priceUnit?: string;
  minQuantity?: number;
  maxQuantity?: number;
  volumeDiscounts?: VolumeDiscount[];
}

export interface VolumeDiscount {
  minQuantity: number;
  maxQuantity?: number;
  label: string;
  discount: string;
}

export interface ServiceFeature {
  text: string;
}

export interface ServicePhase {
  phase: number;
  title: string;
  description: string;
}

export interface Service {
  id: string;
  category: ServiceCategory;
  title: string;
  vendor: string;
  rating: number;
  reviewCount: number;
  description: string;
 image: string | StaticImageData; // ✅ Accept both types
  images: (string | StaticImageData)[]; // ✅ Accept both types
  deliveryDays: number;
  hasSupport: boolean;
  basePrice: number;
  badge?: string;
  
  // Details
  aboutService: string;
  deliveryTime: string;
  features: ServiceFeature[];
  addOns: ServiceAddOn[];
  phases?: ServicePhase[];
  seoKeywords?: string[];
}

export interface CartItem {
  service: Service;
  addOns: {
    addOn: ServiceAddOn;
    quantity: number;
  }[];
  totalPrice: number;
}
