import type { FilterOption } from "./types";

export const ITEMS_PER_PAGE = 12;
export const COLS_DEFAULT = 4;
export const COLS_SIDEBAR = 3;
export const CARD_HEIGHT_PX = 380;
export const ROW_GAP_PX = 20;

// export const locationOptions: FilterOption[] = [
//   { label: "Mumbai", value: "Mumbai" },
//   { label: "Delhi", value: "Delhi" },
//   { label: "Bangalore", value: "Bangalore" },
//   { label: "Pune", value: "Pune" },
//   { label: "Pan India", value: "Pan India" },
// ];

export const languageOptions: FilterOption[] = [
  { label: "English", value: "English" },
  { label: "Hindi", value: "Hindi" },
  { label: "Multi-language", value: "Multi-language" },
];

export const formatOptions: FilterOption[] = [
  { label: "Full Page", value: "Full Page" },
  { label: "Half Page", value: "Half Page" },
  { label: "Quarter Page", value: "Quarter Page" },
  { label: "Jacket/Cover", value: "Jacket/Cover" },
];

export const sortOptions = [
  "Popular",
  "Price: Low to High",
  "Price: High to Low",
  "Highest Reach",
  "Newest",
];


