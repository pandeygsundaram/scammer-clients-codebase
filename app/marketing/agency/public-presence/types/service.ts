export interface Service {
  id: string;
  name: string;
  description: string;
  category: "Public Reputation" | "SEO" | "Database Profiles";
  platform: string;
  price: number;
  deliveryTime: string;
  addOns: number;
  isActive: boolean;
  isManual?: boolean;
  createdAt: string;
  imageUrl?: string;
  verificationStatus?: string;
  estimatedReach?: string;
  processSteps?: ProcessStep[];
  keyFeatures?: string[];
  packageName?: string;
  packageDescription?: string;
  includeGST?: boolean;
  gstRate?: number;
}

export interface ProcessStep {
  id: string;
  title: string;
  description: string;
}

export interface AddOn {
  id: string;
  name: string;
  price: number;
  type: "fixed" | "perUnit";
  description?: string;
}

export type TabType = "services" | "packages" | "bundles";
export type ViewMode = "grid" | "list";
