"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Search,
  Filter,
  Star,
  MapPin,
  SlidersHorizontal,
  ArrowRight,
  ChevronRight,
  LayoutGrid,
  List,
  Store,
  Camera,
  Video,
  Aperture,
  Sun,
  Plane,
  Mic,
  Monitor,
  Scissors,
  Film,
  Palette,
  Truck,
  Car,
  TreePine,
  Building,
  Warehouse,
  Drama,
  Move,
  Package,
  Shirt,
  Sparkles,
  Zap,
  ChevronDown,
  Plus,
  Wind,
  X,
  type LucideIcon,
  ChevronLeft,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ImageWithFallback } from "./ImageWithFallback";
import { cn } from "@/lib/utils";
import { ImageCarousel } from "./ImageCarousel";
import { MarketplaceListCard } from "./MarketplaceListCard";
import { getAssetsListingProducer, getRentCategories } from "../api";
import { UI_CATEGORY_TO_API, parseRentalListingResponse, resolveListingCategory, matchesListingSubCategory } from "../utils";
// import cutshotImage from "figma:asset/5d6a65bbe8c386e5127f7d493b0d1f6b3c991db9.png";

interface MarketplaceViewProps {
  onProductSelect: (product: any) => void;
}

type Item = {
  id: string;
  type: string;
  subType: string;
  title: string;
  description?: string;
  location: string;
  images?: string[];
  rating: number;
  image: string;
  price: string;
  unit: string;
  tags: string[];
  featured?: boolean;
  agencyLogo?: string;
  category?: string;
  categoryCode?: string;
  agencyName?: string;
};

type DataMap = Record<string, Item[]>;

function listingLocation(item: any): string {
  const agencyCity =
    item.agency_details?.city?.name ||
    (typeof item.agency_details?.city === "string" ? item.agency_details.city : "");
  const agencyState =
    item.agency_details?.state?.name ||
    (typeof item.agency_details?.state === "string" ? item.agency_details.state : "");

  const city =
    item.city?.name ||
    (typeof item.city === "string" && item.city ? item.city : null) ||
    item.rental_item?.city?.name ||
    agencyCity;
  const state =
    item.state?.name ||
    (typeof item.state === "string" && item.state ? item.state : null) ||
    item.rental_item?.state?.name ||
    agencyState;
  return [city, state].filter(Boolean).join(", ");
}

function listingTags(item: any): string[] {
  const raw = item.tags ?? item.sub_types ?? item.services ?? [];
  let entries: unknown[] = [];

  if (typeof raw === "string") {
    const trimmed = raw.trim();
    if (trimmed.startsWith("[")) {
      try {
        const parsed = JSON.parse(trimmed);
        entries = Array.isArray(parsed) ? parsed : [trimmed];
      } catch {
        entries = trimmed ? [trimmed] : [];
      }
    } else if (trimmed) {
      entries = [trimmed];
    }
  } else if (Array.isArray(raw)) {
    entries = raw;
  }

  return entries
    .map((t) => (typeof t === "string" ? t : (t as { name?: string })?.name))
    .filter(Boolean)
    .slice(0, 5) as string[];
}

const transformData = (data: any[]): Item[] => {
  return data.map((item) => {
    const images = item.images?.map((img: any) => img.image) || [];
    const { categoryCode, type, subType, categoryName } =
      resolveListingCategory(item);
    const minRate = item.min_rate != null ? Number(item.min_rate) : NaN;

    return {
      id: item.id,
      agency_details_id: item.agency_details?.id || "",

      // Main classification
      type,
      subType,

      // Core info
      title: item.name,
      description: item.description || "",

      // Location
      location: listingLocation(item),

      // Images
      images: images,
      image: images[0] || `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300"><rect width="100%" height="100%" fill="%23f4f4f5"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-family="system-ui" font-size="14" fill="%23a1a1aa">No Image Available</text></svg>`,

      // UI fields
      rating: Number(item.rating ?? item.average_rating) || 0,
      price:
        Number.isFinite(minRate) && minRate > 0
          ? `₹${minRate.toLocaleString("en-IN")}`
          : "Contact",
      unit: Number.isFinite(minRate) && minRate > 0 ? (type === "Equipment" ? "/day" : "/hr") : "",

      tags: listingTags(item),

      // Optional
      featured: Boolean(item.featured ?? item.is_promoted),
      agencyLogo:
        item.agency_details?.image ||
        item.agency_details?.logo ||
        item.agency?.logo ||
        item.agency?.image ||
        item.agency_logo ||
        "",
      category: categoryName,
      categoryCode,
      agencyName:
        item.agency_details?.brand_name ||
        item.agency_details?.registered_name ||
        item.agency?.name ||
        item.agency_name ||
        "",
    };
  });
};





const CATEGORY_SUBCATEGORIES: Record<string, string[]> = {
  Studio: ["Audio", "Video"],
  Equipment: [
    "Camera",
    "Lenses",
    "Lighting & Grip",
    "Stabilizers & Movement",
    "Generator",
    "Audio",
    "Drone",
  ],
  "Production Vehicle": [
    "Vanity & Caravans",
    "Production Cars & Buses",
    "Light Trucks (LCV)",
    "Medium Trucks (MCV)",
    "Heavy Trucks (HCV)",
  ],
  Location: [
    "Outdoor Locations",
    "Indoor Spaces",
    "Film Studios",
    "Pre-Built / Standing Sets",
    "Set-Design & Modular",
    "Tech-Enabled Spaces",
  ],
  Stabilizer: [
    "Handheld & Mechanical",
    "Motorized Gimbals",
    "Professional Support",
    "Specialty & Vehicle",
  ],
  Props: [
    "Hero & Handheld",
    "Set Dressing & Decor",
    "Action & Functional",
    "Restricted & Uniforms",
    "Vehicle Props",
    "Food & Consumables",
  ],
  Costume: [
    "Period & Historical",
    "Cultural & Traditional",
    "Uniforms & Professional",
    "Wedding & Luxury",
    "Fantasy & Sci-Fi",
    "Stunt & Protective",
    "Accessories & Wigs",
  ],
};

const CATEGORIES = [
  "All",
  "Studio",
  "Equipment",
  "Production Vehicle",
  "Location",
  "Props",
  "Costume",
] as const;

const SUBCATEGORY_ICONS: Record<string, LucideIcon> = {
  // Studio
  VFX: Monitor,
  Recording: Mic,
  Editing: Scissors,
  "Post-Production": Film,
  "DI/Color": Palette,
  // Equipment
  Camera: Video,
  Lenses: Aperture,
  "Lighting & Grip": Sun,
  "Stabilizers & Movement": Move,
  Generator: Zap,
  Audio: Mic,
  Video: Video,
  Drone: Wind,
  // Production Vehicle
  "Vanity & Caravans": Truck,
  "Production Cars & Buses": Car,
  "Light Trucks (LCV)": Truck,
  "Medium Trucks (MCV)": Truck,
  "Heavy Trucks (HCV)": Truck,
  // Location
  "Outdoor Locations": TreePine,
  "Indoor Spaces": Building,
  "Film Studios": Film,
  "Pre-Built / Standing Sets": Package,
  "Set-Design & Modular": Sparkles,
  "Tech-Enabled Spaces": Monitor,
  // Stabilizer
  "Handheld & Mechanical": Move,
  "Motorized Gimbals": Move,
  "Professional Support": Move,
  "Specialty & Vehicle": Car,
  // Props
  "Hero & Handheld": Package,
  "Set Dressing & Decor": Sparkles,
  "Action & Functional": Zap,
  "Restricted & Uniforms": Shirt,
  "Vehicle Props": Car,
  "Food & Consumables": Package,
  // Costume
  "Period & Historical": Shirt,
  "Cultural & Traditional": Shirt,
  "Uniforms & Professional": Shirt,
  "Wedding & Luxury": Sparkles,
  "Fantasy & Sci-Fi": Sparkles,
  "Stunt & Protective": Zap,
  "Accessories & Wigs": Scissors,
};

const SUBCATEGORY_FILTERS: Record<
  string,
  { label: string; options: string[] }[]
> = {
  // Equipment subcategories
  Camera: [
    {
      label: "Type",
      options: ["Mirrorless", "Cinema Camera", "DSLR", "Action Camera"],
    },
    {
      label: "Brand",
      options: ["ARRI", "Sony", "RED", "Canon", "Blackmagic", "Panasonic"],
    },
    {
      label: "Sensor",
      options: ["Full Frame", "Super 35", "Large Format", "Micro 4/3", "APS-C"],
    },
    { label: "Resolution", options: ["4K", "6K", "8K", "12K"] },
    {
      label: "Frame Rate",
      options: ["24fps", "30fps", "60fps", "120fps", "240fps"],
    },
  ],
  Lenses: [
    {
      label: "Type",
      options: ["Prime", "Zoom", "Anamorphic", "Macro", "Tilt-Shift"],
    },
    {
      label: "Brand",
      options: ["Cooke", "Zeiss", "Canon", "ARRI/Zeiss", "Panavision", "Sigma"],
    },
    { label: "Mount", options: ["PL", "EF", "E-Mount", "RF", "LPL"] },
    {
      label: "Focal Length",
      options: [
        "Wide (14–24mm)",
        "Standard (25–50mm)",
        "Telephoto (85–200mm)",
        "Super Tele (300mm+)",
      ],
    },
  ],
  "Lighting & Grip": [
    {
      label: "Type",
      options: [
        "LED Panel",
        "Fresnel",
        "HMI",
        "Tungsten",
        "Fluorescent",
        "Practical",
      ],
    },
    {
      label: "Wattage",
      options: ["< 300W", "300–600W", "600–1200W", "1200W+"],
    },
    {
      label: "Brand",
      options: [
        "ARRI",
        "Aputure",
        "Litepanels",
        "Kino Flo",
        "Godox",
        "Mole-Richardson",
      ],
    },
    {
      label: "Color Temp",
      options: ["Daylight (5600K)", "Tungsten (3200K)", "Bi-Color", "RGBW"],
    },
  ],
  "Stabilizers & Movement": [
    {
      label: "Type",
      options: [
        "Gimbal",
        "Steadicam",
        "Dolly",
        "Slider",
        "Crane",
        "Vehicle Mount",
        "Shoulder Rig",
      ],
    },
    { label: "Payload", options: ["< 5 kg", "5–10 kg", "10–20 kg", "20 kg+"] },
    {
      label: "Brand",
      options: ["DJI", "Tilta", "Chapman", "Tiffen", "Zhiyun", "Sachtler"],
    },
  ],
  Generator: [
    {
      label: "Power",
      options: ["< 50 kVA", "50–100 kVA", "100–200 kVA", "200 kVA+"],
    },
    { label: "Fuel Type", options: ["Diesel", "Petrol", "Hybrid", "Battery"] },
    {
      label: "Brand",
      options: ["Cummins", "Mahindra Powerol", "Kirloskar", "Ashok Leyland"],
    },
    {
      label: "Feature",
      options: ["Silent", "Towable", "Weather-Proof", "Auto Start"],
    },
  ],
  Audio: [
    {
      label: "Type",
      options: [
        "Shotgun Mic",
        "Lavalier",
        "Boom Kit",
        "Field Recorder",
        "Wireless System",
      ],
    },
    {
      label: "Brand",
      options: [
        "Sennheiser",
        "Sound Devices",
        "Rode",
        "Zoom",
        "Lectrosonics",
        "DPA",
      ],
    },
    {
      label: "Connectivity",
      options: ["XLR", "Wireless", "3.5mm", "USB-C", "Dante"],
    },
    {
      label: "Channels",
      options: ["Mono", "2-Channel", "8-Channel", "16-Channel", "32-Channel"],
    },
  ],
  Drone: [
    {
      label: "Type",
      options: ["Quadcopter", "Hexacopter", "Octocopter", "FPV"],
    },
    { label: "Payload", options: ["< 2 kg", "2–5 kg", "5–10 kg", "10 kg+"] },
    { label: "Brand", options: ["DJI", "Freefly", "Autel", "Skydio"] },
    {
      label: "Flight Time",
      options: ["< 20 min", "20–30 min", "30–45 min", "45 min+"],
    },
    {
      label: "Camera",
      options: [
        "Built-in 4K",
        "Built-in 8K",
        "Interchangeable Lens",
        "No Camera",
      ],
    },
  ],
  // Production Vehicle subcategories
  "Vanity Vans & Caravans": [
    {
      label: "Type",
      options: ["Single Door", "Double Door", "Caravan", "Luxury RV"],
    },
    { label: "Capacity", options: ["1–2 Rooms", "3–4 Rooms", "5+ Rooms"] },
    {
      label: "Amenities",
      options: [
        "Full AC",
        "Restroom",
        "Makeup Station",
        "Kitchenette",
        "Shower",
        "Generator",
      ],
    },
    {
      label: "Class",
      options: [
        "A-Class (Star)",
        "B-Class (Senior Crew)",
        "C-Class (Standard)",
      ],
    },
  ],
  "SUV Cars": [
    { label: "Type", options: ["SUV", "Sedan", "MUV", "Luxury"] },
    { label: "Seating", options: ["5 Seater", "7 Seater", "8+ Seater"] },
    {
      label: "Brand",
      options: ["Toyota", "Mahindra", "Hyundai", "Mercedes", "BMW", "Tata"],
    },
    { label: "Fuel", options: ["Diesel", "Petrol", "Electric", "CNG"] },
  ],
  "Bus Travels": [
    {
      label: "Type",
      options: [
        "Mini Bus (12–15)",
        "Tempo Traveller (17–26)",
        "Big Bus (40–55)",
      ],
    },
    { label: "AC", options: ["AC", "Non-AC"] },
    { label: "Seating", options: ["Pushback", "Standard", "Sleeper"] },
    {
      label: "Brand",
      options: ["Force", "BharatBenz", "Volvo", "Ashok Leyland", "Tata"],
    },
  ],
  Trucks: [
    { label: "Type", options: ["LCV (< 3.5T)", "MCV (3.5–12T)", "HCV (12T+)"] },
    {
      label: "Body",
      options: ["Open Body", "Closed Container", "Flatbed", "Refrigerated"],
    },
    {
      label: "Payload",
      options: ["< 1 Ton", "1–4 Ton", "4–10 Ton", "10–16 Ton", "16 Ton+"],
    },
    {
      label: "Brand",
      options: ["Tata", "Mahindra", "Ashok Leyland", "Eicher", "BharatBenz"],
    },
  ],
  "Heavy Support Vehicle": [
    {
      label: "Type",
      options: [
        "Telescopic Crane",
        "Hydraulic Crane",
        "Cherry Picker",
        "Boom Lift",
      ],
    },
    {
      label: "Lift Capacity",
      options: ["< 5 Ton", "5–15 Ton", "15–30 Ton", "30 Ton+"],
    },
    {
      label: "Boom Length",
      options: ["< 20 ft", "20–40 ft", "40–60 ft", "60 ft+"],
    },
    { label: "Power", options: ["Diesel", "Electric", "Hybrid"] },
  ],
};

const MAIN_CATEGORY_ICONS: Record<string, LucideIcon> = {
  Studio: Drama,
  Equipment: Camera,
  "Production Vehicle": Truck,
  Location: MapPin,
  Stabilizer: Move,
  Props: Package,
  Costume: Shirt,
};

const CATEGORY_LABELS: Record<string, string> = {
  All: "All Categories",
  Studio: "Studio",
  Equipment: "Equipment",
  "Production Vehicle": "Production Vehicle",
  Location: "Location",
  Stabilizer: "Stabilizers & Movement",
  Props: "Props",
  Costume: "Costume",
};

const GROUP_TO_CATEGORY_TAB: Record<string, string> = {
  "Studios & Sound Stages": "Studio",
  "Professional Film Equipment": "Equipment",
  "Production & Specialty Vehicles": "Production Vehicle",
  "Locations & Shooting Venues": "Location",
  "Props & Production Design": "Props",
  "Costumes & Wardrobe Services": "Costume",
};

const UI_SUB_TO_API_SUB: Record<string, string> = {
  // studio
  "Audio": "audio_studio",
  "Video": "video_studio",
  // equipment
  "Camera": "camera",
  "Lenses": "lens",
  "Lighting & Grip": "light",
  "Stabilizers & Movement": "stabilizer_movement",
  "Generator": "generator",
  "Drones": "drone",
  "Drone": "drone",
  // vehicle
  "Vanity Vans & Caravans": "vanity_caravan",
  "SUV Cars": "suv_cars",
  "Bus Travels": "production_buses",
  "Trucks": "production_trucks",
  "Heavy Support Vehicle": "heavy_support_vehicles",
  // location
  "Outdoor Locations": "outdoor_locations",
  "Indoor Spaces": "indoor_location",
  "Film Studios": "film_studios",
  "Pre-Built / Standing Sets": "prebuilt_sets",
  "Set-Design & Modular": "set_design_modular",
  "Tech-Enabled Spaces": "tech_enables_spaces",
  // props
  "Hero & Handheld": "hero_handheld",
  "Set Dressing & Decor": "set_dressing_decor",
  "Action & Functional": "action_functional",
  "Restricted & Uniforms": "restricted_uniforms",
  "Vehicle Props": "vehicle_props",
  "Food & Consumables": "food_consumables",
  // costumes
  "Period & Historical": "period_historical",
  "Cultural & Traditional": "cultural_traditional",
  "Uniforms & Professional": "uniform_professional",
  "Wedding & Luxury": "wedding_luxury",
  "Fantasy & Sci-Fi": "fantasy",
  "Stunt & Protective": "stunt_protective",
  "Accessories & Wigs": "accessories_wigs",
};

function getApiCategoryOrSubcategory(category: string, activeSubCategory: string): string | undefined {
  if (category === "All") return undefined;
  
  if (activeSubCategory && activeSubCategory !== "All") {
    const catLower = category.toLowerCase();
    if (catLower === "studio" && activeSubCategory === "Audio") return "audio_studio";
    if (catLower === "equipment" && activeSubCategory === "Audio") return "audio";
    return UI_SUB_TO_API_SUB[activeSubCategory] || activeSubCategory;
  }
  
  return UI_CATEGORY_TO_API[category] || category;
}

export function MarketplaceView({ onProductSelect }: MarketplaceViewProps) {
  const [category, setCategory] = useState("All");
  const [activeSubCategory, setActiveSubCategory] = useState("All");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [searchQuery, setSearchQuery] = useState("");
  const [listings, setListings] = useState<Item[]>([]);
  const [totalCount, setTotalCount] = useState<number | null>(null);

  const [allCategoriesData, setAllCategoriesData] = useState<Record<string, any[]>>({});
  const [allCategoriesCount, setAllCategoriesCount] = useState<Record<string, number>>({});
  const [loadingAllCategories, setLoadingAllCategories] = useState(false);
  // Infinite-scroll pagination state. `page` is the last loaded page;
  // `hasMore` reflects whether the DRF envelope still has a `next` URL.
  // `loadingRef` guards against the observer firing again while a fetch
  // is in-flight (which would double-load the same page).
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const loadingRef = useRef(false);
  const activeCategoryFetchRef = useRef<string | null>(null);
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const [sortOption, setSortOption] = useState<
    "default" | "name-asc" | "name-desc" | "price-low" | "price-high" | "rating"
  >("default");
  const [showSortDropdown, setShowSortDropdown] = useState(false);
  const [activeFilters, setActiveFilters] = useState<Record<string, string[]>>(
    {},
  );
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>(
    {},
  );
  const [openFilterDropdown, setOpenFilterDropdown] = useState<string | null>(
    null,
  );

  const toggleGroup = (groupName: string) => {
    setExpandedGroups((prev) => ({
      ...prev,
      [groupName]: !prev[groupName],
    }));
  };

  const [dynamicCategories, setDynamicCategories] = useState<Array<{ id: string; label: string; Icon: LucideIcon }>>([]);
  const [dynamicSubcategories, setDynamicSubcategories] = useState<Record<string, Array<{ name: string; code: string }>>>({});
  const [isLoadingCategories, setIsLoadingCategories] = useState(true);

  const CATEGORY_ICONS: Record<string, LucideIcon> = {
    all: LayoutGrid,
    studio: Drama,
    equipment: Camera,
    vehicle: Truck,
    location: MapPin,
    locations: MapPin,
    props: Package,
    costume: Shirt,
    costumes: Shirt,
  };

  useEffect(() => {
    async function fetchCategories() {
      try {
        const response: any = await getRentCategories();
        const results = response?.data?.results || response?.results || [];
        if (results.length > 0) {
          const fetchedCats = results.map((cat: any) => ({
            id: cat.code,
            label: cat.name,
            Icon: CATEGORY_ICONS[cat.code] || Camera,
          }));

          const fetchedSubs: Record<string, Array<{ name: string; code: string }>> = {};
          results.forEach((cat: any) => {
            fetchedSubs[cat.code] = (cat.children || []).map((child: any) => ({
              name: child.name,
              code: child.code,
            }));
          });

          setDynamicCategories(fetchedCats);
          setDynamicSubcategories(fetchedSubs);
        }
      } catch (err) {
        console.error("Failed to fetch rental categories", err);
      } finally {
        setIsLoadingCategories(false);
      }
    }
    fetchCategories();
  }, []);

  const staticCategoriesConfig = [
    { id: "All", label: "All", Icon: LayoutGrid },
    { id: "Studio", label: "Studios", Icon: Drama },
    { id: "Equipment", label: "Equipments", Icon: Camera },
    { id: "Production Vehicle", label: "Production Vehicle", Icon: Truck },
    { id: "Location", label: "Location", Icon: MapPin },
    { id: "Props", label: "Props", Icon: Package },
    { id: "Costume", label: "Costume", Icon: Shirt },
  ];

  const displayCategories = dynamicCategories.length > 0
    ? [
        { id: "All", label: "All", Icon: LayoutGrid },
        ...dynamicCategories
      ]
    : staticCategoriesConfig;

  const displaySubcategories = Object.keys(dynamicSubcategories).length > 0
    ? dynamicSubcategories
    : CATEGORY_SUBCATEGORIES;

  const apiCategoryOrSubcategory =
    getApiCategoryOrSubcategory(category, activeSubCategory);

  const loadPage = useCallback(
    async (pageToLoad: number) => {
      if (loadingRef.current) return;
      loadingRef.current = true;
      setIsLoading(true);

      try {
        const response: any = await getAssetsListingProducer({
          page: pageToLoad,
          category: apiCategoryOrSubcategory,
        });
        // The rental endpoint sometimes returns DRF's flat envelope
        // `{ results, next }` and sometimes a nested `{ data: { results,
        // next } }` wrapper depending on the backend version. Probe both
        // shapes (mirrors `useBudgetStore.fetchRentals`).
        const { results, next, count } = parseRentalListingResponse(response);
        const newItems = transformData(results) ?? [];
        setListings((prev) =>
          pageToLoad === 1 ? newItems : [...prev, ...newItems],
        );
        if (pageToLoad === 1 && typeof count === "number") {
          setTotalCount(count);
        }
        setHasMore(!!next);
        setPage(pageToLoad);
      } catch {
        if (pageToLoad === 1) {
          setListings([]);
          setTotalCount(null);
        }
        setHasMore(false);
      } finally {
        loadingRef.current = false;
        setIsLoading(false);
      }
    },
    [apiCategoryOrSubcategory],
  );

  // Reload when the selected category or subcategory changes.
  useEffect(() => {
    if (category === "All") {
      setListings([]);
      setPage(1);
      setHasMore(false);
      setTotalCount(null);
      return;
    }
    setListings([]);
    setPage(1);
    setHasMore(true);
    setTotalCount(null);
    loadPage(1);
  }, [category, activeSubCategory, loadPage]);

  // Infinite scroll. When the sentinel at the bottom of the listings
  // becomes visible (within 200px of viewport edge), fetch the next
  // page. The observer is rebuilt whenever `page` / `hasMore` change
  // so a freshly-loaded page advances the cursor correctly.
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || !hasMore) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !loadingRef.current && hasMore) {
          loadPage(page + 1);
        }
      },
      { rootMargin: "200px" },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [page, hasMore, loadPage]);

  // Load categorized data in parallel when on the "All" tab
  useEffect(() => {
    if (category !== "All") {
      activeCategoryFetchRef.current = null;
      return;
    }

    if (activeCategoryFetchRef.current === "All") return;
    activeCategoryFetchRef.current = "All";

    const categoriesToFetch = [
      { key: "studio", label: "Studios & Sound Stages" },
      { key: "equipment", label: "Professional Film Equipment" },
      { key: "vehicle", label: "Production & Specialty Vehicles" },
      { key: "locations", label: "Locations & Shooting Venues" },
      { key: "props", label: "Props & Production Design" },
      { key: "costumes", label: "Costumes & Wardrobe Services" },
    ];

    setLoadingAllCategories(true);

    Promise.all(
      categoriesToFetch.map(async (cat) => {
        try {
          const response = await getAssetsListingProducer({ page: 1, category: cat.key as any });
          const { results, count } = parseRentalListingResponse(response);
          return {
            label: cat.label,
            items: transformData(results) || [],
            count: count || results?.length || 0,
          };
        } catch {
          return { label: cat.label, items: [], count: 0 };
        }
      })
    ).then((resList) => {
      const newData: Record<string, any[]> = {};
      const newCounts: Record<string, number> = {};
      resList.forEach((r) => {
        newData[r.label] = r.items;
        newCounts[r.label] = r.count;
      });
      setAllCategoriesData(newData);
      setAllCategoriesCount(newCounts);
      setLoadingAllCategories(false);
    });
  }, [category]);

  const currentFilters =
    activeSubCategory !== "All"
      ? SUBCATEGORY_FILTERS[activeSubCategory] || []
      : [];
  const hasActiveFilters = Object.values(activeFilters).some(
    (v) => v.length > 0,
  );

  const toggleFilterValue = (filterLabel: string, value: string) => {
    setActiveFilters((prev) => {
      const current = prev[filterLabel] || [];
      const updated = current.includes(value)
        ? current.filter((v) => v !== value)
        : [...current, value];
      return { ...prev, [filterLabel]: updated };
    });
  };

  const clearAllFilters = () => {
    setActiveFilters({});
    setOpenFilterDropdown(null);
  };

  const filtered = listings.filter((l) => {
    // Apply search filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        l.title.toLowerCase().includes(q) ||
        l.location.toLowerCase().includes(q) ||
        l.tags.some((t) => t.toLowerCase().includes(q)) ||
        l.subType.toLowerCase().includes(q);
      if (!matchesSearch) return false;
    }

    return true;

    return true;
  });

  const parsePrice = (p: string) => Number(p.replace(/[₹,]/g, ""));

  const sortedFiltered = React.useMemo(() => {
    if (sortOption === "default") return filtered;
    return [...filtered].sort((a, b) => {
      switch (sortOption) {
        case "name-asc":
          return a.title.localeCompare(b.title);
        case "name-desc":
          return b.title.localeCompare(a.title);
        case "price-low":
          return parsePrice(a.price) - parsePrice(b.price);
        case "price-high":
          return parsePrice(b.price) - parsePrice(a.price);
        case "rating":
          return b.rating - a.rating;
        default:
          return 0;
      }
    });
  }, [filtered, sortOption]);

  const hasClientSideFilters =
    searchQuery.trim() !== "";

  const filteredAllCategoriesCount = React.useMemo(() => {
    if (category !== "All") return 0;
    let sum = 0;
    const q = searchQuery.toLowerCase().trim();
    Object.entries(allCategoriesData).forEach(([groupName, items]) => {
      const filteredItems = items.filter(item => {
        if (!q) return true;
        return (
          item.title?.toLowerCase().includes(q) ||
          item.brand?.toLowerCase().includes(q) ||
          item.model?.toLowerCase().includes(q) ||
          item.description?.toLowerCase().includes(q)
        );
      });
      sum += q ? filteredItems.length : (allCategoriesCount[groupName] || items.length);
    });
    return sum;
  }, [category, searchQuery, allCategoriesData, allCategoriesCount]);

  const displayCount = category === "All"
    ? filteredAllCategoriesCount
    : hasClientSideFilters
      ? sortedFiltered.length
      : (totalCount ?? sortedFiltered.length);

  // Group listings logic
  const groupedListings = React.useMemo(() => {
    if (category !== "All") {
      return null;
    }
    return allCategoriesData;
  }, [category, allCategoriesData]);

  const handleCategoryChange = (val: string) => {
    setCategory(val);
    setActiveSubCategory("All");
    setSearchQuery("");
    setActiveFilters({});
    setOpenFilterDropdown(null);
  };

  const handleSubCategoryChange = (sub: string) => {
    setActiveSubCategory(sub);
    setActiveFilters({});
    setOpenFilterDropdown(null);
  };

  return (
    <div className="min-h-screen bg-zinc-50 font-sans pb-20 min-w-0 overflow-x-hidden">
      {/* Layout: Sidebar + Content */}
      <div className="flex min-h-screen min-w-0">
        {/* Left Sidebar Navigation - 216px */}

        {/* Main Content */}
        <main className="flex-1 min-w-0">
          {/* Unified Header Section — Title + Tabs + Search/Sort */}
          <div className="bg-white px-6 pt-5 pb-5 border-b border-zinc-200 shadow-[0_2px_8px_-2px_rgba(0,0,0,0.1)]">
            {/* Page Title */}
            <div className="mb-3">
              <h2 className="font-semibold text-zinc-900 text-[24px]">
                {category === "All"
                  ? "Recommended for You"
                  : category?.toLowerCase() === "equipment"
                    ? "Professional Film Equipment"
                    : (category?.toLowerCase() === "production vehicle" || category?.toLowerCase() === "vehicle")
                      ? "Production & Specialty Vehicles"
                      : category?.toLowerCase() === "stabilizer"
                        ? "Stabilization & Movement Systems"
                        : (category?.toLowerCase() === "location" || category?.toLowerCase() === "locations")
                          ? "Locations & Shooting Venues"
                          : category?.toLowerCase() === "studio"
                            ? "Studios & Sound Stages"
                            : category?.toLowerCase() === "recording"
                              ? "Audio & Post-Production Services"
                              : (category?.toLowerCase() === "costume" || category?.toLowerCase() === "costumes")
                                ? "Costumes & Wardrobe Services"
                                : category?.toLowerCase() === "props"
                                  ? "Props & Production Design"
                                  : `${category}s in India`}
              </h2>
              <p className="text-sm text-zinc-500 mt-1">
                {category === "All"
                  ? "Handpicked listings based on availability, ratings & demand across India"
                  : category?.toLowerCase() === "equipment"
                    ? "Industry-standard cameras, lenses, lighting & grip — verified and production-ready"
                    : (category?.toLowerCase() === "production vehicle" || category?.toLowerCase() === "vehicle")
                      ? "Vanity vans, camera cars & logistics vehicles for on-location productions"
                      : category?.toLowerCase() === "stabilizer"
                        ? "Gimbals, steadicam rigs & dolly systems for precision camera movement"
                        : (category?.toLowerCase() === "location" || category?.toLowerCase() === "locations")
                          ? "Scouted & verified indoor and outdoor venues across major film cities"
                          : category?.toLowerCase() === "studio"
                            ? "Sound stages, chroma floors & pre-lit setups for controlled production environments"
                            : category?.toLowerCase() === "recording"
                              ? "Professional dubbing suites, foley stages & mix-mastering studios"
                              : (category?.toLowerCase() === "costume" || category?.toLowerCase() === "costumes")
                                ? "Period, contemporary & specialty wardrobe sourced from certified costume houses"
                                : category?.toLowerCase() === "props"
                                  ? "Set dressing, specialty props & production design assets for every genre"
                                  : "Explore verified rental listings across India"}
              </p>
            </div>

            {/* Filter Toolbar */}
            <div className="mb-1 space-y-2">
              {/* Row 1: Category Tabs — always visible */}
              <div className="relative border-b border-zinc-200">
                <div className="flex items-center overflow-x-auto scrollbar-hide -mb-px">
                  {isLoadingCategories ? (
                    <div className="flex items-center gap-4 px-4 py-2.5 h-[40px] select-none pointer-events-none">
                      <div className="h-6 w-14 bg-zinc-100/80 rounded-full animate-pulse shrink-0" />
                      <div className="h-6 w-20 bg-zinc-100/80 rounded-full animate-pulse shrink-0" />
                      <div className="h-6 w-24 bg-zinc-100/80 rounded-full animate-pulse shrink-0" />
                      <div className="h-6 w-28 bg-zinc-100/80 rounded-full animate-pulse shrink-0" />
                      <div className="h-6 w-20 bg-zinc-100/80 rounded-full animate-pulse shrink-0" />
                      <div className="h-6 w-16 bg-zinc-100/80 rounded-full animate-pulse shrink-0" />
                    </div>
                  ) : (
                    displayCategories.map((cat) => {
                      const isActive = category === cat.id;
                      const { Icon } = cat;
                      return (
                        <button
                          key={cat.id}
                          onClick={() => handleCategoryChange(cat.id)}
                          className={cn(
                            "relative shrink-0 flex items-center gap-2 px-4 py-2.5 text-sm whitespace-nowrap transition-colors",
                            isActive
                               ? "font-semibold text-zinc-900"
                              : "font-medium text-zinc-700 hover:text-zinc-900 group",
                          )}
                        >
                          <Icon
                            className={cn(
                              "h-4 w-4 transition-colors",
                              isActive
                                ? "text-[#4880FF]"
                                : "text-zinc-600 group-hover:text-zinc-800",
                            )}
                          />
                          {cat.label}
                          {isActive && (
                            <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#4880FF] rounded-t-full" />
                          )}
                          {!isActive && (
                            <span className="absolute bottom-0 left-2 right-2 h-[2px] bg-transparent group-hover:bg-zinc-300 rounded-t-full transition-colors" />
                          )}
                        </button>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Row 2: Subcategory underline tabs — only when a specific category is selected */}
              {category !== "All" &&
                displaySubcategories[category]?.length > 0 && (
                  <div className="relative border-b border-zinc-100 ml-1 pl-3 border-l-2 border-l-[#4880FF]/20">
                    <div className="flex items-center overflow-x-auto scrollbar-hide -mb-px">
                      <button
                        onClick={() => handleSubCategoryChange("All")}
                        className={cn(
                          "relative shrink-0 flex items-center gap-1.5 px-3 py-2 whitespace-nowrap transition-colors text-[13px] text-[14px]",
                          activeSubCategory === "All"
                            ? "font-semibold text-zinc-900"
                            : "font-medium text-zinc-600 hover:text-zinc-900 group",
                        )}
                      >
                        All
                        {activeSubCategory === "All" && (
                          <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#4880FF] rounded-t-full" />
                        )}
                        {activeSubCategory !== "All" && (
                          <span className="absolute bottom-0 left-1 right-1 h-[2px] bg-transparent group-hover:bg-zinc-200 rounded-t-full transition-colors" />
                        )}
                      </button>
                      {(displaySubcategories[category] || []).map((subItem: any) => {
                        const subName = typeof subItem === "object" ? subItem.name : subItem;
                        const subCode = typeof subItem === "object" ? subItem.code : subItem;
                        const Icon = SUBCATEGORY_ICONS[subCode] || SUBCATEGORY_ICONS[subName] || Package;

                        const isActive = activeSubCategory === subCode;
                        const isDisabled = false;
                        return (
                          <button
                            key={subCode}
                            onClick={() =>
                              handleSubCategoryChange(isActive ? "All" : subCode)
                            }
                            className={cn(
                              "relative shrink-0 flex items-center gap-1.5 px-3 py-2 whitespace-nowrap transition-colors text-[13px] text-[14px]",
                              isActive
                                ? "font-semibold text-zinc-900"
                                : "font-medium text-zinc-600 hover:text-zinc-900 group",
                            )}
                          >
                            {Icon && (
                              <Icon
                                className={cn(
                                  "h-3.5 w-3.5 transition-colors",
                                  isActive
                                    ? "text-[#4880FF]"
                                    : "text-zinc-600 group-hover:text-zinc-700",
                                )}
                              />
                            )}
                            {subName}
                            {isActive && (
                              <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#4880FF] rounded-t-full" />
                            )}
                            {!isActive && (
                              <span className="absolute bottom-0 left-1 right-1 h-[2px] bg-transparent group-hover:bg-zinc-200 rounded-t-full transition-colors" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

              {/* Search + Sort + View Controls */}
              <div className="flex items-center gap-3 mt-4 pt-1">
                <span className="shrink-0 text-[13px] whitespace-nowrap">
                  <span className="text-zinc-900 font-bold">
                    {displayCount.toLocaleString("en-IN")}
                  </span>
                  <span className="text-zinc-600 font-semibold">
                    {" "}
                    {category === "All"
                      ? "listings"
                      : category?.toLowerCase() === "equipment"
                        ? "equipment"
                        : (category?.toLowerCase() === "production vehicle" || category?.toLowerCase() === "vehicle")
                          ? "production vehicles"
                          : (category?.toLowerCase() === "costume" || category?.toLowerCase() === "costumes")
                            ? "costumes"
                            : category?.toLowerCase() === "props"
                              ? "props"
                              : category?.toLowerCase() === "stabilizer"
                                ? "stabilizers"
                                : category.toLowerCase() + "s"}{" "}
                    available
                  </span>
                </span>
                <div className="shrink-0 w-px h-7 bg-zinc-200" />
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={
                      category === "All"
                        ? "Search all categories..."
                        : `Search ${category.toLowerCase()} by name, brand, model...`
                    }
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-lg pl-9 pr-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 outline-none focus:border-[#4880FF] focus:ring-1 focus:ring-[#4880FF]/20 transition-all"
                  />
                </div>
                <div className="shrink-0 relative">
                  <button
                    onClick={() => setShowSortDropdown(!showSortDropdown)}
                    className={cn(
                      "flex items-center gap-2 border rounded-lg px-3 py-2 bg-white text-sm font-medium transition-colors",
                      sortOption !== "default"
                        ? "border-[#4880FF] text-[#4880FF] hover:bg-blue-50"
                        : "border-zinc-200 text-zinc-700 hover:bg-zinc-50 hover:border-zinc-300",
                    )}
                  >
                    <SlidersHorizontal className="h-3.5 w-3.5" />
                    {sortOption === "default"
                      ? "Sort"
                      : {
                        "name-asc": "Name A–Z",
                        "name-desc": "Name Z–A",
                        "price-low": "Price ↑",
                        "price-high": "Price ↓",
                        rating: "Top Rated",
                      }[sortOption]}
                    <ChevronDown
                      className={cn(
                        "h-3.5 w-3.5 transition-transform",
                        showSortDropdown && "rotate-180",
                      )}
                    />
                  </button>
                  {showSortDropdown && (
                    <>
                      <div
                        className="fixed inset-0 z-40"
                        onClick={() => setShowSortDropdown(false)}
                      />
                      <div className="absolute right-0 top-full mt-1 z-50 w-48 bg-white border border-zinc-200 rounded-lg shadow-lg py-1">
                        {(
                          [
                            { value: "default", label: "Default" },
                            { value: "name-asc", label: "Name A → Z" },
                            { value: "name-desc", label: "Name Z → A" },
                            { value: "price-low", label: "Price: Low → High" },
                            { value: "price-high", label: "Price: High → Low" },
                            { value: "rating", label: "Rating: Best First" },
                          ] as const
                        ).map((opt) => (
                          <button
                            key={opt.value}
                            onClick={() => {
                              setSortOption(opt.value);
                              setShowSortDropdown(false);
                            }}
                            className={cn(
                              "w-full text-left px-3 py-2 text-sm transition-colors",
                              sortOption === opt.value
                                ? "bg-[#4880FF]/5 text-[#4880FF] font-medium"
                                : "text-zinc-700 hover:bg-zinc-50",
                            )}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                </div>
                <div className="shrink-0 flex items-center bg-zinc-100 rounded-lg p-0.5">
                  <button
                    onClick={() => setViewMode("grid")}
                    className={cn(
                      "flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-sm transition-all duration-200",
                      viewMode === "grid"
                        ? "bg-white shadow-sm text-zinc-900"
                        : "text-zinc-600 hover:text-zinc-800",
                    )}
                  >
                    <LayoutGrid className="h-4 w-4" />
                    Grid
                  </button>
                  <button
                    onClick={() => setViewMode("list")}
                    className={cn(
                      "flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-sm transition-all duration-200",
                      viewMode === "list"
                        ? "bg-white shadow-sm text-zinc-900"
                        : "text-zinc-600 hover:text-zinc-800",
                    )}
                  >
                    <List className="h-4 w-4" />
                    List
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Content Area */}
          <div className="px-6 py-6 min-w-0 overflow-x-hidden">
            {loadingAllCategories ? (
              <div className="flex flex-col items-center justify-center py-20 gap-4">
                <div className="w-8 h-8 rounded-full border-4 border-zinc-200 border-t-[#4880FF] animate-spin" />
                <span className="text-sm font-semibold text-zinc-500">Loading categorized listings...</span>
              </div>
            ) : groupedListings ? (
              <div className="space-y-8">
                {Object.entries(groupedListings).map(([groupName, items]) => {
                  if (
                    activeSubCategory !== "All" &&
                    activeSubCategory !== groupName
                  )
                    return null;

                  const q = searchQuery.toLowerCase().trim();
                  const filteredItems = items.filter((item) => {
                    if (!q) return true;
                    return (
                      item.title?.toLowerCase().includes(q) ||
                      item.brand?.toLowerCase().includes(q) ||
                      item.model?.toLowerCase().includes(q) ||
                      item.description?.toLowerCase().includes(q)
                    );
                  });

                  if (filteredItems.length === 0) return null;

                  const sectionCount = q ? filteredItems.length : (allCategoriesCount[groupName] || items.length);

                  return (
                    <div
                      key={groupName}
                      className="animate-in fade-in slide-in-from-bottom-2 duration-500"
                    >
                      <h3 className="mb-10 flex flex-col gap-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <span className="font-semibold text-zinc-900 tracking-normal uppercase leading-none [word-spacing:0.1em] text-[16px]">
                              {groupName}
                            </span>
                            <span className="px-2 py-1 rounded bg-zinc-100 text-[10px] font-black text-zinc-500 uppercase tracking-widest leading-none">
                              {sectionCount} {sectionCount === 1 ? "Listing" : "Listings"}
                            </span>
                          </div>
                          {sectionCount > 0 && (
                            <button
                              className="group/all flex items-center gap-2 text-[11px] font-bold text-zinc-400 hover:text-zinc-900 transition-colors uppercase tracking-widest"
                              onClick={() => {
                                const tabId = GROUP_TO_CATEGORY_TAB[groupName];
                                if (tabId) {
                                  const matchedCat = displayCategories.find(
                                    (cat) =>
                                      cat.id.toLowerCase() === tabId.toLowerCase() ||
                                      cat.label.toLowerCase() === tabId.toLowerCase() ||
                                      (tabId === "Production Vehicle" && cat.id.toLowerCase() === "vehicle")
                                  );
                                  handleCategoryChange(matchedCat ? matchedCat.id : tabId);
                                }
                              }}
                            >
                              Explore all
                              <ArrowRight className="w-4 h-4 transition-transform group-hover/all:translate-x-1" />
                            </button>
                          )}
                        </div>
                        <div className="w-full h-px relative bg-[#bdbdc6]">
                          <div className="absolute top-[-1px] left-0 w-16 h-[3px] bg-[#4880FF] rounded-full" />
                        </div>
                      </h3>
                      {viewMode === "list" ? (
                        <div className="flex w-full min-w-0 max-w-full flex-col gap-3">
                          {(expandedGroups[groupName]
                            ? filteredItems
                            : filteredItems.slice(0, 4)
                          ).map((item: Item) => (
                            <MarketplaceListCard
                              key={item.id}
                              item={item}
                              onSelect={() => onProductSelect(item)}
                            />
                          ))}
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-10">
                          {(expandedGroups[groupName]
                            ? filteredItems
                            : filteredItems.slice(0, 4)
                          ).map((item: Item) => (
                            <div
                              key={item.id}
                              onClick={() => onProductSelect(item)}
                              className="group flex flex-col bg-white rounded-2xl border border-zinc-200 overflow-hidden hover:-translate-y-1 hover:shadow-[0_12px_24px_rgba(0,0,0,0.06)] hover:border-zinc-300 transition-all duration-300 cursor-pointer"
                            >
                              {/* Pure Image without overlays */}
                              <div className="relative w-full aspect-[4/3] overflow-hidden bg-zinc-100">
                                <ImageCarousel
                                  images={item.images || [item.image]}
                                  alt={item.title}
                                />
                              </div>

                              {/* Content Below Image (Strict 4px Grid padding: 20px) */}
                              <div className="flex flex-col flex-1 p-3">
                                {/* Eyebrow Data (Category & Featured) */}
                                <div className="flex justify-between items-center gap-2 mb-1">
                                  <span className="px-2 py-0.5 bg-zinc-100 border border-zinc-200 text-zinc-700 rounded-[4px] font-semibold uppercase tracking-widest inline-flex items-center text-[8px]">
                                    {item.subType === "Recording"
                                      ? "Audio"
                                      : item.subType}
                                  </span>
                                  {item.featured && (
                                    <span className="shrink-0 bg-amber-100 text-amber-800 border border-amber-200 px-2 py-0.5 rounded-[4px] font-bold uppercase tracking-wider flex items-center gap-1 text-[8px]">
                                      Promoted
                                    </span>
                                  )}
                                </div>

                                {/* Title */}
                                <h3 className="font-semibold text-lg text-zinc-900 leading-snug mb-1 line-clamp-1 group-hover:text-black">
                                  {item.title}
                                </h3>

                                {/* Location */}
                                <div className="flex items-center gap-1.5 text-sm text-zinc-700 mb-1 truncate">
                                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                                  <span className="truncate text-[12px]">
                                    {item.location}
                                  </span>
                                </div>

                                {/* Agency / Vendor Info & Rating */}
                                <div className="flex items-center mb-1 w-full min-w-0">
                                  <div className="flex items-center gap-2 min-w-0 flex-1">
                                    <div className="w-5 h-5 rounded-full bg-zinc-100 overflow-hidden shrink-0 border border-zinc-200 shadow-sm">
                                      <ImageWithFallback
                                        src={
                                          item.agencyLogo ||
                                          "https://images.unsplash.com/photo-1560179707-f14e90ef3623?w=100&h=100&fit=crop"
                                        }
                                        alt="Agency Logo"
                                        className="w-full h-full object-cover"
                                      />
                                    </div>
                                    <span className="text-xs font-medium text-zinc-600 truncate">
                                      {item.agencyName || "CineSpace Agency"}
                                    </span>
                                    {item.rating > 0 ? (
                                      <>
                                        <span className="text-zinc-300 mx-0.5">
                                          •
                                        </span>
                                        <div className="flex items-center gap-1 text-xs font-semibold text-zinc-900 shrink-0">
                                          <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                                          <span>{item.rating}</span>
                                        </div>
                                      </>
                                    ) : null}
                                  </div>
                                </div>

                                {/* Details Area: Tags/Specs for Equipment, Description for Locations */}
                                {(item.tags?.length ||
                                  item.description?.trim()) ? (
                                  <div className="min-h-[32px] mb-2 flex items-start">
                                    {(item.type === "Equipment" ||
                                      item.type === "Studio") &&
                                    item.tags?.length ? (
                                      <p
                                        className={`${item.type === "Equipment" ? "ml-7 " : ""}text-zinc-800 font-medium line-clamp-2 leading-relaxed text-[12px] tracking-[0.2px]`}
                                      >
                                        {item.tags.map(
                                          (
                                            tag: string,
                                            idx: number,
                                            arr: any[],
                                          ) => (
                                            <span key={idx}>
                                              {tag}
                                              {idx < arr.length - 1 && (
                                                <span className="text-zinc-300 mx-1 text-lg leading-0">
                                                  •
                                                </span>
                                              )}
                                            </span>
                                          ),
                                        )}
                                      </p>
                                    ) : item.description?.trim() ? (
                                      <p className="text-zinc-800 line-clamp-2 leading-relaxed text-[12px]">
                                        {item.description.trim()}
                                      </p>
                                    ) : null}
                                  </div>
                                ) : null}


                                {/* Spacer to push footer down */}
                                <div className="flex-1" />

                                {/* Footer Action */}
                                <div className="flex items-center justify-between pt-2 border-t border-zinc-100 mt-1">
                                  <div className="flex items-baseline gap-1">
                                    <span className="font-bold text-lg text-zinc-900">
                                      {item.price}
                                    </span>
                                    <span className="text-xs text-zinc-500 font-medium">
                                      {item.unit}
                                    </span>
                                  </div>

                                  {/* View Details Text (Not a button) */}
                                  <div className="flex items-center gap-1 text-sm font-semibold text-[#4880FF] group-hover:text-blue-700 transition-colors">
                                    <span>View Details</span>
                                    <svg
                                      xmlns="http://www.w3.org/2000/svg"
                                      width="16"
                                      height="16"
                                      viewBox="0 0 24 24"
                                      fill="none"
                                      stroke="currentColor"
                                      strokeWidth="2"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      className="transition-transform duration-300 group-hover:translate-x-1"
                                    >
                                      <path d="M5 12h14" />
                                      <path d="m12 5 7 7-7 7" />
                                    </svg>
                                  </div>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : viewMode === "list" ? (
              <div className="flex w-full min-w-0 max-w-full flex-col gap-3">
                {sortedFiltered.map((item) => (
                  <MarketplaceListCard
                    key={item.id}
                    item={item}
                    onSelect={() => onProductSelect(item)}
                  />
                ))}
              </div>
            ) : (
              /* Standard Grid Layout */
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-8">
                {sortedFiltered.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => onProductSelect(item)}
                    className="group flex flex-col bg-white rounded-2xl border border-zinc-200 overflow-hidden hover:-translate-y-1 hover:shadow-[0_12px_24px_rgba(0,0,0,0.06)] hover:border-zinc-300 transition-all duration-300 cursor-pointer"
                  >
                    {/* Pure Image without overlays */}
                    <div className="relative w-full aspect-[4/3] overflow-hidden bg-zinc-100">
                      <ImageCarousel
                        images={item.images || [item.image]}
                        alt={item.title}
                      />
                    </div>

                    {/* Content Below Image (Strict 4px Grid padding: 20px) */}
                    <div className="flex flex-col flex-1 p-3">
                      {/* Eyebrow Data (Category & Featured) */}
                      <div className="flex justify-between items-center gap-2 mb-1">
                        <span className="px-2 py-0.5 bg-zinc-100 border border-zinc-200 text-zinc-700 rounded-[4px] font-semibold uppercase tracking-widest inline-flex items-center text-[8px]">
                          {item.subType === "Recording"
                            ? "Audio"
                            : item.subType}
                        </span>
                        {item.featured && (
                          <span className="shrink-0 bg-amber-100 text-amber-800 border border-amber-200 px-2 py-0.5 rounded-[4px] font-bold uppercase tracking-wider flex items-center gap-1 text-[8px]">
                            Promoted
                          </span>
                        )}
                      </div>

                      {/* Title */}
                      <h3 className="font-semibold text-lg text-zinc-900 leading-snug mb-1 line-clamp-1 group-hover:text-black">
                        {item.title}
                      </h3>

                      {/* Location */}
                      <div className="flex items-center gap-1.5 text-sm text-zinc-700 mb-1 truncate">
                        <MapPin className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate text-[12px]">
                          {item.location}
                        </span>
                      </div>

                      {/* Agency / Vendor Info & Rating */}
                      <div className="flex items-center mb-1 w-full min-w-0">
                        <div className="flex items-center gap-2 min-w-0 flex-1">
                          <div className="w-5 h-5 rounded-full bg-zinc-100 overflow-hidden shrink-0 border border-zinc-200 shadow-sm">
                            <ImageWithFallback
                              src={
                                item.agencyLogo ||
                                "https://images.unsplash.com/photo-1560179707-f14e90ef3623?w=100&h=100&fit=crop"
                              }
                              alt="Agency Logo"
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <span className="text-xs font-medium text-zinc-600 truncate">
                            {item.agencyName || "CineSpace Agency"}
                          </span>
                          {item.rating > 0 ? (
                            <>
                              <span className="text-zinc-300 mx-0.5">•</span>
                              <div className="flex items-center gap-1 text-xs font-semibold text-zinc-900 shrink-0">
                                <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                                <span>{item.rating}</span>
                              </div>
                            </>
                          ) : null}
                        </div>
                      </div>

                      {(item.tags?.length || item.description?.trim()) ? (
                        <div className="min-h-[32px] mb-2 flex items-start">
                          {(item.type === "Equipment" || item.type === "Studio") &&
                          item.tags?.length ? (
                            <p
                              className={`${item.type === "Equipment" ? "ml-7 " : ""}text-zinc-800 font-medium line-clamp-2 leading-relaxed text-[12px] tracking-[0.2px]`}
                            >
                              {item.tags.map(
                                (tag: string, idx: number, arr: any[]) => (
                                  <span key={idx}>
                                    {tag}
                                    {idx < arr.length - 1 && (
                                      <span className="text-zinc-300 mx-1">
                                        •
                                      </span>
                                    )}
                                  </span>
                                ),
                              )}
                            </p>
                          ) : item.description?.trim() ? (
                            <p className="text-zinc-800 line-clamp-2 leading-relaxed text-[12px]">
                              {item.description.trim()}
                            </p>
                          ) : null}
                        </div>
                      ) : null}

                      {/* Spacer to push footer down */}
                      <div className="flex-1" />

                      {/* Footer Action */}
                      <div className="flex items-center justify-between pt-2 border-t border-zinc-100 mt-1">
                        <div className="flex items-baseline gap-1">
                          <span className="font-bold text-lg text-zinc-900">
                            {item.price}
                          </span>
                          <span className="text-xs text-zinc-500 font-medium">
                            {item.unit}
                          </span>
                        </div>

                        {/* View Details Text (Not a button) */}
                        <div className="flex items-center gap-1 text-sm font-semibold text-blue-600 group-hover:text-blue-700 transition-colors">
                          <span>View Details</span>
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="16"
                            height="16"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="transition-transform duration-300 group-hover:translate-x-1"
                          >
                            <path d="M5 12h14" />
                            <path d="m12 5 7 7-7 7" />
                          </svg>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Infinite-scroll sentinel. The IntersectionObserver up in
                the effect block watches this row and triggers the next
                page fetch when it scrolls into view. When the backend
                reports no more pages, the sentinel unmounts and the
                footer below acts as the natural end of the list. */}
            {hasMore && (
              <div
                ref={sentinelRef}
                className="flex items-center justify-center py-10"
              >
                {isLoading && (
                  <div className="flex items-center gap-3 text-sm text-zinc-500">
                    <div className="w-5 h-5 rounded-full border-2 border-zinc-200 border-t-zinc-500 animate-spin" />
                    Loading more listings...
                  </div>
                )}
              </div>
            )}

            {/* Footer Area */}
            {/* {hasMore && (
              <div className="mt-20 border-t border-zinc-200 pt-10 text-center">
                <h3 className="font-semibold text-zinc-900 mb-2">
                  Continue exploring Indian Cinema Resources
                </h3>
                <Button
                  variant="outline"
                  className="rounded-full px-8 border-black text-black hover:bg-black hover:text-white transition-colors"
                  onClick={() => {
                    if (!loadingRef.current && hasMore) {
                      loadPage(page + 1);
                    }
                  }}
                >
                  Show More
                </Button>
              </div>
            )} */}
          </div>
        </main>
      </div>
    </div>
  );
}
