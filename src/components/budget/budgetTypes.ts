export type BudgetDepartment = "cast-crew" | "rental" | "marketing" | "release";

export interface CallSheet {
  id: string;
  name: string;
  code: string;
  from_time: string;
  to_time: string;
}

export interface BreakdownScene {
  id: string;
  scene_number: number;
  scene_label: string;
  description: string;
  int_ext: string;
  day_night: string;
  pages: string;
}

export interface LocationInput {
  id?: string;
  location_name: string;
  full_addres: string;
  maplink: string;
  details: string;
}

export interface BudgetList {
  id: string;
  name: string;
  status: "planning" | "in-progress" | "completed";
  createdAt: string;
  /** Last modification timestamp from the backend (if provided). */
  updatedAt?: string;
  agency?: string;
  designation?: string;
  collaboratorCount?: number;
  imageUrl?: string;
  totalBudget?: string;
  memberPhotos?: string[];
  /** Whether the list is locked from editing. */
  locked?: boolean;
  /** Total line-items count (aggregated by the backend, if provided). */
  itemsCount?: number;
  /** Total shooting-days count (aggregated by the backend, if provided). */
  shootingDaysCount?: number;
  /** Per-department sub-totals (backend-aggregated, if provided). */
  castCrewAmount?: string | number;
  rentalAmount?: string | number;
  marketingAmount?: string | number;
}

export interface LineItem {
  id: string;
  listId: string;
  department: BudgetDepartment;
  categoryCode: string;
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

export interface DayItem {
  id: string;
  category: string;
  item_details: {
    id: string;
    name: string;
    image: string | null;
    role?: string;
    price_per_day?: number | null;
    total_amount?: string;
  };
}

export interface DayItemsMap {
  [category: string]: DayItem[];
  item_total?: any;
}

export interface ShootingDay {
  id: string;
  listId: string;
  dayNo: number;
  shootDate: string;
  locationName: string;
  locations: LocationInput[];
  sceneIds: string[];
  callSheetIds: string[];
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
  userId: string;
  name: string;
  type: "Cast" | "Crew";
  department: string;
  role: string;
  location: string;
  pincode: string;
  about: string;
  imageUrl: string;
  contactPerson: string;
  ethnicity: string;
  playingAgeMin: number | null;
  playingAgeMax: number | null;
  experienceLevel: string;
  totalExperience: number | null;
  actingLevel: { name: string; experience: string }[];
  languageSkills: { name: string; experience: string }[];
  specialSkills: Record<string, { name: string; experience: string }[]>;
  billRates: {
    id: string;
    billingType: string;
    dailyRate: number | null;
    totalProjectFee: number | null;
    durationDays: number | null;
    dailyAllowance: number | null;
  }[];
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
