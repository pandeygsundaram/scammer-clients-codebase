import type { NewsAgency } from "@/features/newspaper/api/newsAgency";

export type ViewMode = "grid" | "list";

export type MediaType = "newsagency" | "magazine";

export interface PublicationPageClientProps {
  movieId?: string;
  movieName?: string;
  userName?: string;
  userEmail?: string;
}

export interface FilterOption {
  label: string;
  value: string;
    id?: string;
}

export interface PublicationListingConfig {
  mediaType: MediaType;
  title: string;
  subtitle: string;
  searchPlaceholder: string;
  emptyLabel: string;

  CardComponent: React.ComponentType<{
    newspaper: NewsAgency;
    onViewDetails: (item: NewsAgency) => void;
    viewMode: ViewMode;
  }>;

  DetailsDrawerComponent: React.ComponentType<any>;
  detailsPropName: "newspaper" | "magazine";
}


export type FilterType = "location" | "language" | "format";

export interface PublicationPageClientProps {
  movieId?: string;
  movieName?: string;
  userName?: string;
  userEmail?: string;
}





export interface PublicationListingPageProps extends PublicationPageClientProps {
  config: PublicationListingConfig;
}

import type { AdFormat, AdDay } from '@/types/newspaper';

export const CUSTOM_SENTINEL = '__custom__';

export type EnrichedAdFormat = AdFormat & {
  tagline?: string | null;
  images?: string[];
};

export type CustomDimension = {
  id?: string;
  length?: string | number;
  width?: string | number;
  price?: string | number;
  _sourceFormatId?: string;
  _sourcePricePerSqCm?: number;
};

export type DayPriceResult = {
  price: number;
  multiplier: number;
};

export type PriceSummary = {
  baseAmount: number;
  gstAmount: number;
  totalWithGst: number;
};

export type DetailsDrawerSelection = {
  selectedFormat: string;
  selectedPosition: string;
  selectedDays: string[];
  selectedCustomDimIdx: number;
};

export type DetailsDrawerActions = {
  setSelectedFormat: (value: string) => void;
  setSelectedPosition: (value: string) => void;
  setSelectedCustomDimIdx: (value: number) => void;
  handleDayToggle: (dayName: string) => void;
};

export type PricingHelpers = {
  getEffectiveBasePrice: () => number;
  getDayPrice: (dayName: string) => DayPriceResult;
  calculateTotalPrice: () => number;
};

export type FormatGroup = {
  label: string;
  items: ('custom' | EnrichedAdFormat)[];
};
export type PublicationDeadline = {
  id: string;
  publication_day_label: string;
  submit_by_day_label: string;
  cutoff_time: string;
  lead_time: string;
};