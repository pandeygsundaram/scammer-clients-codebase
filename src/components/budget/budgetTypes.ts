export type BudgetDepartment = "cast-crew" | "rental" | "marketing" | "release";

export interface BudgetList {
  id: string;
  name: string;
  status: "planning" | "in-progress" | "completed";
  createdAt: string;
  agency?: string;
  designation?: string;
  collaboratorCount?: number;
}

export interface LineItem {
  id: string;
  listId: string;
  department: BudgetDepartment;
  subCategory?: string;
  name: string;
  agency?: string;
  role: string;
  rate: number;
  days: number;
  subtotal: number;
  tags?: string[];
  imageUrl?: string;
}

export interface ShootingDay {
  id: string;
  listId: string;
  dayNo: number;
  shootDate: string;
  locationName: string;
  sceneNumbers: number[];
  callSheetAdded: boolean;
  productionNote: string;
  totalCost: number;
  resources: DayResource[];
  isUnitMove?: boolean;
}

export interface DayResource {
  id: string;
  shootingRequirement: string;
  role: string;
  qty: number;
  rate: number;
  unit: string;
  totalAmt: number;
  note: string;
}

export type BudgetView =
  | "home"
  | "line-items"
  | "day-wise"
  | "cast-crew"
  | "marketing"
  | "rental"
  | "compare";

export type LineItemCategory = "all" | BudgetDepartment;

export interface CastCrewMember {
  id: string;
  name: string;
  type: "Cast" | "Crew";
  role: string;
  location: string;
  pincode: string;
  about: string;
  imageUrl: string;
}

export interface RentalListing {
  id: string;
  name: string;
  category: string;
  description: string;
  imageUrl: string;
  minRate: number | null;
  city: string;
}

export interface SeoListing {
  id: string;
  name: string;
  platform: string;
  basePackageName: string;
  basePackagePrice: number;
  imageUrl: string;
  mediaName: string;
}
