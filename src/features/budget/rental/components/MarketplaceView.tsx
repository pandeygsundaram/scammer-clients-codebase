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
import { ListImageGallery } from "./ListImageGallery";
import { getAssetsListingProducer } from "../api";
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
  agencyName?: string;
};

type DataMap = Record<string, Item[]>;

const transformData = (data: any[]): Item[] => {
  return data.map((item) => {
    const images = item.images?.map((img: any) => img.image) || [];

    return {
      id: item.id,

      // Main classification
      type: item.category?.name?.split(" ")?.[1] || "Studio",
      subType: item.category?.name?.split(" ")?.[0] || "General",

      // Core info
      title: item.name,
      description: item.description || "",

      // Location
      location: item.city?.name || "",

      // Images
      images: images,
      image: images[0] || "https://via.placeholder.com/400x300",

      // UI fields (safe defaults)
      rating: 4.5, // static or replace with API later
      price: item.min_rate ? `${item.min_rate}` : "Contact",
      unit: item.min_rate ? "/hour" : "",

      tags: [],

      // Optional
      featured: false,
      agencyLogo: "",
      category: item.category?.name?.split(" ")?.[1],
      agencyName: "",
    };
  });
};

const VENDOR_MAP: Record<string, string> = {
  "vfx-1": "Makuta VFX Studios",
  "rec-1": "AM Studios Pvt Ltd",
  "edit-1": "Cutshot Productions",
  "post-1": "Cinema Post House LLP",
  "di-1": "Spot Films & Color",
  "cam-1": "CineGear Rentals Mumbai",
  "cam-2": "LensKraft Equipment Co.",
  "lens-1": "Optica Cine Rentals",
  "grip-1": "Lightwave Grip House",
  "drone-1": "SkyShot Aerial Rentals",
  "stab-rig-1": "CineGear Rentals Mumbai",
  "stab-gimbal-1": "MotionPro Stabilizers",
  "stab-steadicam-1": "SteadyShot India",
  "stab-slider-1": "SliderTech Rentals",
  "stab-dolly-1": "GripHouse Chennai",
  "stab-crane-1": "CraneWorks India",
  "stab-veh-1": "MountPro Cine Systems",
  "veh-1": "Star Vanity Services",
  "gen-1": "PowerLine Generators",
  "veh-van-1": "Lux Vanity Pvt Ltd",
  "veh-car-1": "FilmFleet India",
  "veh-prod-car-1": "DriveSync Productions",
  "veh-bus-1": "CrewMove Transport",
  "veh-truck-lcv-1": "QuickHaul Logistics",
  "veh-truck-mcv-1": "FilmFreight India",
  "veh-truck-hcv-1": "HeavyHaul Cine Transport",
  "loc-ind-res-1": "PropertyShots Mumbai",
  "loc-ind-com-1": "WorkSpace Locations",
  "loc-ind-inst-1": "Heritage Film Locations",
  "loc-ind-infra-1": "RawSpace Rentals",
  "loc-out-urb-1": "CityShoots Permits",
  "loc-out-her-1": "Royal Locations Jaipur",
  "loc-out-lan-1": "NatureLens Kerala",
  "loc-out-ind-1": "RawSpace Rentals",
  "loc-stu-film-1": "FilmStage India",
  "loc-stu-set-1": "BoxStudio Mumbai",
  "loc-stu-tech-1": "VirtualProd Studios",
  "loc-stu-stand-1": "Ramoji Film City",
  "prop-hero-1": "Vintage Props India",
  "prop-dress-1": "SetCraft Décor",
  "prop-func-1": "ActionFX Props",
  "prop-restr-1": "AuthentiCraft Props",
  "prop-food-1": "FakeFeast Studio Props",
  "prop-veh-1": "RigShell Productions",
  "prop-fx-1": "StuntProp India",
  "prop-hero-2": "Vintage Props India",
  "prop-dress-2": "SetCraft Décor",
  "prop-func-2": "ActionFX Props",
  "prop-restr-2": "AuthentiCraft Props",
  "prop-acc-1": "GlamProp Accessories",
  "prop-veh-2": "RetroRide Props Goa",
  "prop-fx-2": "StuntProp India",
  "cost-period-1": "EpochWear Costumes",
  "cost-cult-1": "Kalakriti Costumiers",
  "cost-uni-1": "UniformHub India",
  "cost-sci-1": "FutureFit Costumes",
  "cost-wed-1": "BridalStage Rentals",
  "cost-stunt-1": "SafeWear Stunt Gear",
  "cost-acc-1": "WigCraft Studios",
};

const VENDOR_LOGOS: Record<
  string,
  { initials: string; bg: string; text: string }
> = {
  "CineGear Rentals Mumbai": {
    initials: "CG",
    bg: "bg-blue-600",
    text: "text-white",
  },
  "LensKraft Equipment Co.": {
    initials: "LK",
    bg: "bg-indigo-600",
    text: "text-white",
  },
  "Optica Cine Rentals": {
    initials: "OC",
    bg: "bg-violet-600",
    text: "text-white",
  },
  "Lightwave Grip House": {
    initials: "LW",
    bg: "bg-amber-500",
    text: "text-white",
  },
  "SkyShot Aerial Rentals": {
    initials: "SS",
    bg: "bg-sky-500",
    text: "text-white",
  },
  "MotionPro Stabilizers": {
    initials: "MP",
    bg: "bg-emerald-600",
    text: "text-white",
  },
  "SteadyShot India": { initials: "SI", bg: "bg-teal-600", text: "text-white" },
  "SliderTech Rentals": {
    initials: "ST",
    bg: "bg-cyan-600",
    text: "text-white",
  },
  "GripHouse Chennai": {
    initials: "GH",
    bg: "bg-orange-500",
    text: "text-white",
  },
  "CraneWorks India": { initials: "CW", bg: "bg-rose-600", text: "text-white" },
  "MountPro Cine Systems": {
    initials: "MC",
    bg: "bg-purple-600",
    text: "text-white",
  },
  "Makuta VFX Studios": {
    initials: "MV",
    bg: "bg-red-600",
    text: "text-white",
  },
  "AM Studios Pvt Ltd": {
    initials: "AM",
    bg: "bg-zinc-800",
    text: "text-white",
  },
  "Cutshot Productions": {
    initials: "CP",
    bg: "bg-fuchsia-600",
    text: "text-white",
  },
  "Cinema Post House LLP": {
    initials: "CH",
    bg: "bg-slate-700",
    text: "text-white",
  },
  "Spot Films & Color": {
    initials: "SF",
    bg: "bg-pink-600",
    text: "text-white",
  },
  "Star Vanity Services": {
    initials: "SV",
    bg: "bg-yellow-500",
    text: "text-black",
  },
  "PowerLine Generators": {
    initials: "PL",
    bg: "bg-green-600",
    text: "text-white",
  },
  "Lux Vanity Pvt Ltd": {
    initials: "LV",
    bg: "bg-amber-600",
    text: "text-white",
  },
  "FilmFleet India": { initials: "FF", bg: "bg-blue-700", text: "text-white" },
  "DriveSync Productions": {
    initials: "DS",
    bg: "bg-indigo-500",
    text: "text-white",
  },
  "CrewMove Transport": {
    initials: "CM",
    bg: "bg-teal-500",
    text: "text-white",
  },
  "QuickHaul Logistics": {
    initials: "QH",
    bg: "bg-orange-600",
    text: "text-white",
  },
  "FilmFreight India": {
    initials: "FI",
    bg: "bg-stone-600",
    text: "text-white",
  },
  "HeavyHaul Cine Transport": {
    initials: "HH",
    bg: "bg-red-700",
    text: "text-white",
  },
  "PropertyShots Mumbai": {
    initials: "PS",
    bg: "bg-emerald-500",
    text: "text-white",
  },
  "WorkSpace Locations": {
    initials: "WS",
    bg: "bg-sky-600",
    text: "text-white",
  },
  "Heritage Film Locations": {
    initials: "HF",
    bg: "bg-amber-700",
    text: "text-white",
  },
  "RawSpace Rentals": { initials: "RS", bg: "bg-zinc-600", text: "text-white" },
  "CityShoots Permits": {
    initials: "CS",
    bg: "bg-violet-500",
    text: "text-white",
  },
  "Royal Locations Jaipur": {
    initials: "RL",
    bg: "bg-yellow-600",
    text: "text-black",
  },
  "NatureLens Kerala": {
    initials: "NL",
    bg: "bg-green-500",
    text: "text-white",
  },
  "FilmStage India": { initials: "FS", bg: "bg-blue-500", text: "text-white" },
  "BoxStudio Mumbai": { initials: "BS", bg: "bg-zinc-700", text: "text-white" },
  "VirtualProd Studios": {
    initials: "VP",
    bg: "bg-purple-500",
    text: "text-white",
  },
  "Ramoji Film City": { initials: "RF", bg: "bg-red-500", text: "text-white" },
  "Vintage Props India": {
    initials: "VP",
    bg: "bg-amber-800",
    text: "text-white",
  },
  "SetCraft Décor": { initials: "SC", bg: "bg-rose-500", text: "text-white" },
  "ActionFX Props": { initials: "AX", bg: "bg-orange-700", text: "text-white" },
  "AuthentiCraft Props": {
    initials: "AC",
    bg: "bg-stone-700",
    text: "text-white",
  },
  "FakeFeast Studio Props": {
    initials: "FF",
    bg: "bg-lime-600",
    text: "text-white",
  },
  "RigShell Productions": {
    initials: "RP",
    bg: "bg-slate-600",
    text: "text-white",
  },
  "StuntProp India": { initials: "SP", bg: "bg-red-500", text: "text-white" },
  "GlamProp Accessories": {
    initials: "GP",
    bg: "bg-pink-500",
    text: "text-white",
  },
  "RetroRide Props Goa": {
    initials: "RR",
    bg: "bg-cyan-700",
    text: "text-white",
  },
  "EpochWear Costumes": {
    initials: "EW",
    bg: "bg-indigo-700",
    text: "text-white",
  },
  "Kalakriti Costumiers": {
    initials: "KC",
    bg: "bg-emerald-700",
    text: "text-white",
  },
  "UniformHub India": { initials: "UH", bg: "bg-blue-800", text: "text-white" },
  "FutureFit Costumes": {
    initials: "FC",
    bg: "bg-violet-700",
    text: "text-white",
  },
  "BridalStage Rentals": {
    initials: "BR",
    bg: "bg-rose-700",
    text: "text-white",
  },
  "SafeWear Stunt Gear": {
    initials: "SW",
    bg: "bg-orange-800",
    text: "text-white",
  },
  "WigCraft Studios": {
    initials: "WC",
    bg: "bg-fuchsia-700",
    text: "text-white",
  },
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
    "Drones & Aerial",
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
  "Drones & Aerial": Wind,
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
  "Drones & Aerial": [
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

export function MarketplaceView({ onProductSelect }: MarketplaceViewProps) {
  const [category, setCategory] = useState("All");
  const [activeSubCategory, setActiveSubCategory] = useState("All");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [searchQuery, setSearchQuery] = useState("");
  const [listings, setListings] = useState<Item[]>([]);
  // Infinite-scroll pagination state. `page` is the last loaded page;
  // `hasMore` reflects whether the DRF envelope still has a `next` URL.
  // `loadingRef` guards against the observer firing again while a fetch
  // is in-flight (which would double-load the same page).
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const loadingRef = useRef(false);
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

  // Fetch a specific page and either replace (page 1) or append the
  // results. Caller guards against re-entry via `loadingRef`. The
  // response envelope comes back already-unwrapped by apiClient's
  // interceptor, so `results` / `next` sit at the top level.
  const isExpanded = !!expandedGroups["Studios & Sound Stages"];

  const loadPage = useCallback(
    async (pageToLoad: number) => {
      if (loadingRef.current) return;
      if (pageToLoad > 1 && !expandedGroups["Studios & Sound Stages"]) {
        return;
      }
      loadingRef.current = true;
      setIsLoading(true);

      try {
        const response: any = await getAssetsListingProducer({
          page: pageToLoad,
        });
        // The rental endpoint sometimes returns DRF's flat envelope
        // `{ results, next }` and sometimes a nested `{ data: { results,
        // next } }` wrapper depending on the backend version. Probe both
        // shapes (mirrors `useBudgetStore.fetchRentals`).
        const results = response?.data?.results ?? response?.results ?? [];
        const next = response?.data?.links?.next ?? response?.next ?? null;
        const newItems = transformData(results) ?? [];
        setListings((prev) =>
          pageToLoad === 1 ? newItems : [...prev, ...newItems],
        );
        setHasMore(!!next);
        setPage(pageToLoad);
      } catch {
        if (pageToLoad === 1) setListings([]);
        setHasMore(false);
      } finally {
        loadingRef.current = false;
        setIsLoading(false);
      }
    },
    [isExpanded],
  );

  // Initial load — page 1.
  useEffect(() => {
    loadPage(1);
  }, [loadPage]);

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
  }, [page, hasMore, loadPage, expandedGroups]);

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
    const matchesCategory =
      category === "All" ||
      l.type === category ||
      (category === "Equipment" &&
        [
          "Shoulder Rig",
          "Gimbal",
          "Steadicam",
          "Slider",
          "Dolly",
          "Crane",
          "Vehicle Mount",
          "Generator",
        ].includes(l.subType));

    if (!matchesCategory) return false;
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

  // Group listings logic
  const groupedListings = React.useMemo(() => {
    if (category === "Location") {
      return {
        "Outdoor Locations": filtered.filter((l) => l.subType === "Outdoor"),
        "Indoor Spaces": filtered.filter((l) => l.subType === "Indoor"),
        "Film Studios": filtered.filter(
          (l) =>
            l.subType === "Studios" &&
            (l.category === "Film Studio" || !l.category),
        ),
        "Pre-Built / Standing Sets": filtered.filter(
          (l) =>
            l.subType === "Studios" &&
            (l.category === "Standing Set" || l.category === "Pre-Built Set"),
        ),
        "Set-Design & Modular": filtered.filter(
          (l) =>
            l.subType === "Studios" &&
            (l.category === "Set Design" ||
              l.category === "Warehouse Sets" ||
              l.category === "Black Box"),
        ),
        "Tech-Enabled Spaces": filtered.filter(
          (l) =>
            l.subType === "Studios" &&
            (l.category === "Tech" ||
              l.category === "Virtual Production" ||
              l.category === "VFX"),
        ),
      };
    }

    if (category === "Equipment") {
      return {
        Camera: filtered.filter((l) => l.subType === "Camera"),
        Lenses: filtered.filter(
          (l) => l.subType === "Lens" || l.subType === "Lenses",
        ),
        "Lighting & Grip": filtered.filter(
          (l) => l.subType === "Grip" || l.subType === "Lighting",
        ),
        "Stabilizers & Movement": filtered.filter((l) =>
          [
            "Shoulder Rig",
            "Gimbal",
            "Steadicam",
            "Slider",
            "Dolly",
            "Crane",
            "Vehicle Mount",
          ].includes(l.subType),
        ),
        Generator: filtered.filter(
          (l) =>
            l.subType === "Generator" ||
            (l.type === "Production Vehicle" && l.subType === "Generator"),
        ),
        Audio: filtered.filter(
          (l) => l.subType === "Recording" || l.subType === "Audio",
        ),
        "Drones & Aerial": filtered.filter((l) => l.subType === "Drone"),
      };
    }

    if (category === "Props") {
      return {
        "Hero & Handheld": filtered.filter((l) =>
          ["Hero", "Accessory"].includes(l.subType),
        ),
        "Set Dressing & Decor": filtered.filter(
          (l) => l.subType === "Set Dressing",
        ),
        "Action & Functional": filtered.filter((l) =>
          ["Functional", "FX"].includes(l.subType),
        ),
        "Restricted & Uniforms": filtered.filter(
          (l) => l.subType === "Restricted",
        ),
        "Vehicle Props": filtered.filter((l) => l.subType === "Vehicle Prop"),
        "Food & Consumables": filtered.filter((l) => l.subType === "Food"),
      };
    }

    if (category === "Costume") {
      return {
        "Period & Historical": filtered.filter((l) => l.subType === "Period"),
        "Cultural & Traditional": filtered.filter(
          (l) => l.subType === "Cultural",
        ),
        "Uniforms & Professional": filtered.filter(
          (l) => l.subType === "Uniform",
        ),
        "Wedding & Luxury": filtered.filter((l) => l.subType === "Wedding"),
        "Fantasy & Sci-Fi": filtered.filter((l) => l.subType === "Fantasy"),
        "Stunt & Protective": filtered.filter((l) => l.subType === "Stunt"),
        "Accessories & Wigs": filtered.filter(
          (l) => l.subType === "Accessories",
        ),
      };
    }

    if (category === "Production Vehicle") {
      return {
        "Vanity & Caravans": filtered.filter((l) =>
          ["Vanity", "Caravan"].includes(l.subType),
        ),
        "Production Cars & Buses": filtered.filter((l) =>
          ["Car", "Bus"].includes(l.subType),
        ),
        "Light Trucks (LCV)": filtered.filter(
          (l) => l.subType === "Truck" && l.category === "LCV",
        ),
        "Medium Trucks (MCV)": filtered.filter(
          (l) => l.subType === "Truck" && l.category === "MCV",
        ),
        "Heavy Trucks (HCV)": filtered.filter(
          (l) => l.subType === "Truck" && l.category === "HCV",
        ),
      };
    }

    if (category === "Studio") {
      return {
        Audio: filtered.filter((l) => l.subType === "Audio"),
        Video: filtered.filter((l) => l.subType === "Video"),
      };
    }

    if (category === "Stabilizer") {
      return {
        "Handheld & Mechanical": filtered.filter((l) =>
          ["Shoulder Rig", "Handheld"].includes(l.subType),
        ),
        "Motorized Gimbals": filtered.filter((l) =>
          ["Gimbal"].includes(l.subType),
        ),
        "Professional Support": filtered.filter((l) =>
          ["Steadicam", "Dolly", "Crane"].includes(l.subType),
        ),
        "Specialty & Vehicle": filtered.filter((l) =>
          ["Slider", "Vehicle Mount"].includes(l.subType),
        ),
      };
    }

    if (category === "All") {
      return {
        "Studios & Sound Stages": filtered.filter((l) => l.type === "Studio"),
        "Professional Film Equipment": filtered.filter(
          (l) => l.type === "Equipment",
        ),
        "Production & Specialty Vehicles": filtered.filter(
          (l) => l.type === "Production Vehicle",
        ),
        "Locations & Shooting Venues": filtered.filter(
          (l) => l.type === "Location",
        ),
        "Stabilization & Movement Systems": filtered.filter((l) =>
          [
            "Shoulder Rig",
            "Gimbal",
            "Steadicam",
            "Slider",
            "Dolly",
            "Crane",
            "Vehicle Mount",
          ].includes(l.subType),
        ),
        "Props & Production Design": filtered.filter((l) => l.type === "Props"),
        "Costumes & Wardrobe Services": filtered.filter(
          (l) => l.type === "Costume",
        ),
      };
    }

    return null;
  }, [category, filtered]);

  const handleCategoryChange = (val: string) => {
    setCategory(val);
    setActiveSubCategory("All");
    setActiveFilters({});
    setOpenFilterDropdown(null);
  };

  const handleSubCategoryChange = (sub: string) => {
    setActiveSubCategory(sub);
    setActiveFilters({});
    setOpenFilterDropdown(null);
  };

  return (
    <div className="min-h-screen bg-zinc-50 font-sans pb-20">
      {/* Layout: Sidebar + Content */}
      <div className="flex min-h-screen">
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
                  : category === "Equipment"
                    ? "Professional Film Equipment"
                    : category === "Production Vehicle"
                      ? "Production & Specialty Vehicles"
                      : category === "Stabilizer"
                        ? "Stabilization & Movement Systems"
                        : category === "Location"
                          ? "Locations & Shooting Venues"
                          : category === "Studio"
                            ? "Studios & Sound Stages"
                            : category === "Recording"
                              ? "Audio & Post-Production Services"
                              : category === "Costume"
                                ? "Costumes & Wardrobe Services"
                                : category === "Props"
                                  ? "Props & Production Design"
                                  : `${category}s in India`}
              </h2>
              <p className="text-sm text-zinc-500 mt-1">
                {category === "All"
                  ? "Handpicked listings based on availability, ratings & demand across India"
                  : category === "Equipment"
                    ? "Industry-standard cameras, lenses, lighting & grip — verified and production-ready"
                    : category === "Production Vehicle"
                      ? "Vanity vans, camera cars & logistics vehicles for on-location productions"
                      : category === "Stabilizer"
                        ? "Gimbals, steadicam rigs & dolly systems for precision camera movement"
                        : category === "Location"
                          ? "Scouted & verified indoor and outdoor venues across major film cities"
                          : category === "Studio"
                            ? "Sound stages, chroma floors & pre-lit setups for controlled production environments"
                            : category === "Recording"
                              ? "Professional dubbing suites, foley stages & mix-mastering studios"
                              : category === "Costume"
                                ? "Period, contemporary & specialty wardrobe sourced from certified costume houses"
                                : category === "Props"
                                  ? "Set dressing, specialty props & production design assets for every genre"
                                  : "Explore verified rental listings across India"}
              </p>
            </div>

            {/* Filter Toolbar */}
            <div className="mb-1 space-y-2">
              {/* Row 1: Category Tabs — always visible */}
              <div className="relative border-b border-zinc-200">
                <div className="flex items-center overflow-x-auto scrollbar-hide -mb-px">
                  {[
                    { id: "All", label: "All", Icon: LayoutGrid },
                    { id: "Studio", label: "Studios", Icon: Drama },
                    { id: "Equipment", label: "Equipments", Icon: Camera },
                    {
                      id: "Production Vehicle",
                      label: "Production Vehicle",
                      Icon: Truck,
                    },
                    { id: "Location", label: "Location", Icon: MapPin },
                    { id: "Props", label: "Props", Icon: Package },
                    { id: "Costume", label: "Costume", Icon: Shirt },
                  ].map((cat) => {
                    const isActive = category === cat.id;
                    const { Icon } = cat;
                    return (
                      <button
                        key={cat.id}
                        onClick={() => {
                          setCategory(cat.id);
                          setActiveSubCategory("All");
                          setSearchQuery("");
                          setActiveFilters({});
                          setOpenFilterDropdown(null);
                        }}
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
                  })}
                </div>
              </div>

              {/* Row 2: Subcategory underline tabs — only when a specific category is selected */}
              {category !== "All" &&
                CATEGORY_SUBCATEGORIES[category]?.length > 0 && (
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
                      {(category === "Equipment"
                        ? [
                            { name: "Camera", Icon: Video },
                            { name: "Lenses", Icon: Aperture },
                            { name: "Lighting & Grip", Icon: Sun },
                            { name: "Stabilizers & Movement", Icon: Move },
                            { name: "Generator", Icon: Zap },
                            { name: "Audio", Icon: Mic },
                            { name: "Drones & Aerial", Icon: Wind },
                          ]
                        : category === "Production Vehicle"
                          ? [
                              { name: "Vanity Vans & Caravans", Icon: Truck },
                              { name: "SUV Cars", Icon: Car },
                              { name: "Bus Travels", Icon: Car },
                              { name: "Trucks", Icon: Truck },
                              { name: "Heavy Support Vehicle", Icon: Building },
                            ]
                          : CATEGORY_SUBCATEGORIES[category]?.map((sub) => ({
                              name: sub,
                              Icon: SUBCATEGORY_ICONS[sub],
                            }))
                      )?.map((subObj) => {
                        const sub = subObj.name;
                        const Icon = subObj.Icon;

                        // Manual count calculation for the navigation labels
                        let count = 0;
                        if (category === "Equipment") {
                          count = listings.filter((l) => {
                            if (sub === "Camera") return l.subType === "Camera";
                            if (sub === "Lenses")
                              return (
                                l.subType === "Lens" || l.subType === "Lenses"
                              );
                            if (sub === "Lighting & Grip")
                              return (
                                l.subType === "Grip" || l.subType === "Lighting"
                              );
                            if (sub === "Stabilizers & Movement")
                              return [
                                "Shoulder Rig",
                                "Gimbal",
                                "Steadicam",
                                "Slider",
                                "Dolly",
                                "Crane",
                                "Vehicle Mount",
                              ].includes(l.subType);
                            if (sub === "Generator")
                              return (
                                l.subType === "Generator" ||
                                (l.type === "Production Vehicle" &&
                                  l.subType === "Generator")
                              );
                            if (sub === "Audio")
                              return (
                                l.subType === "Recording" ||
                                l.subType === "Audio"
                              );
                            if (sub === "Drones & Aerial")
                              return l.subType === "Drone";
                            return false;
                          }).length;
                        } else if (category === "Production Vehicle") {
                          count = listings.filter((l) => {
                            if (l.type !== "Production Vehicle") return false;
                            if (sub === "Vanity Vans & Caravans")
                              return (
                                l.subType === "Vanity & Caravans" ||
                                l.subType === "Vanity Van" ||
                                l.subType === "Caravan"
                              );
                            if (sub === "SUV Cars")
                              return (
                                l.subType === "SUV" ||
                                l.subType === "Production Cars & Buses" ||
                                l.subType === "Car"
                              );
                            if (sub === "Bus Travels")
                              return (
                                l.subType === "Bus" ||
                                l.subType === "Mini Bus" ||
                                l.subType === "Tempo"
                              );
                            if (sub === "Trucks")
                              return [
                                "Light Trucks (LCV)",
                                "Medium Trucks (MCV)",
                                "Heavy Trucks (HCV)",
                                "LCV",
                                "MCV",
                                "HCV",
                                "Truck",
                              ].includes(l.subType);
                            if (sub === "Heavy Support Vehicle")
                              return (
                                l.subType === "Crane" ||
                                l.subType === "Heavy Support"
                              );
                            return false;
                          }).length;
                        } else if (
                          groupedListings &&
                          (
                            groupedListings as unknown as Record<string, Item[]>
                          )[sub]
                        ) {
                          count = (
                            groupedListings as unknown as Record<string, Item[]>
                          )[sub].length;
                        } else {
                          count = listings.filter(
                            (l) => l.type === category && l.subType === sub,
                          ).length;
                        }

                        const isActive = activeSubCategory === sub;
                        const isDisabled = count === 0;
                        return (
                          <button
                            key={sub}
                            onClick={() =>
                              !isDisabled &&
                              handleSubCategoryChange(isActive ? "All" : sub)
                            }
                            className={cn(
                              "relative shrink-0 flex items-center gap-1.5 px-3 py-2 whitespace-nowrap transition-colors text-[13px] text-[14px]",
                              isActive
                                ? "font-semibold text-zinc-900"
                                : isDisabled
                                  ? "font-medium text-zinc-300 cursor-default"
                                  : "font-medium text-zinc-600 hover:text-zinc-900 group",
                            )}
                          >
                            {Icon && (
                              <Icon
                                className={cn(
                                  "h-3.5 w-3.5 transition-colors",
                                  isActive
                                    ? "text-[#4880FF]"
                                    : isDisabled
                                      ? "text-zinc-200"
                                      : "text-zinc-600 group-hover:text-zinc-700",
                                )}
                              />
                            )}
                            {sub}
                            {isActive && (
                              <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#4880FF] rounded-t-full" />
                            )}
                            {!isActive && !isDisabled && (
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
                    {sortedFiltered.length.toLocaleString("en-IN")}
                  </span>
                  <span className="text-zinc-600 font-semibold">
                    {" "}
                    {category === "All"
                      ? "listings"
                      : category === "Equipment"
                        ? "equipment"
                        : category === "Production Vehicle"
                          ? "production vehicles"
                          : category === "Costume"
                            ? "costumes"
                            : category === "Props"
                              ? "props"
                              : category === "Stabilizer"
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
          <div className="px-6 py-6">
            {groupedListings ? (
              <div className="space-y-8">
                {Object.entries(groupedListings).map(([groupName, items]) => {
                  if (
                    activeSubCategory !== "All" &&
                    activeSubCategory !== groupName
                  )
                    return null;
                  if (items.length === 0) return null;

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
                              {items.length} Listings
                            </span>
                          </div>
                          {items?.length > 4 && (
                            <button
                              className="group/all flex items-center gap-2 text-[11px] font-bold text-zinc-400 hover:text-zinc-900 transition-colors uppercase tracking-widest"
                              onClick={() => toggleGroup(groupName)}
                            >
                              {expandedGroups[groupName]
                                ? "Show less"
                                : "Explore all"}
                              <ArrowRight className="w-4 h-4 transition-transform group-hover/all:translate-x-1" />
                            </button>
                          )}
                        </div>
                        <div className="w-full h-px relative bg-[#bdbdc6]">
                          <div className="absolute top-[-1px] left-0 w-16 h-[3px] bg-[#4880FF] rounded-full" />
                        </div>
                      </h3>
                      {viewMode === "list" ? (
                        <div className="flex flex-col gap-3">
                          {(expandedGroups[groupName]
                            ? items
                            : items.slice(0, 4)
                          ).map((item: Item) => (
                            <div
                              key={item.id}
                              onClick={() => onProductSelect(item)}
                              className="group flex flex-col md:flex-row bg-white rounded-xl border border-zinc-200 overflow-hidden hover:shadow-md hover:border-zinc-300 transition-all duration-300 cursor-pointer h-auto"
                            >
                              {/* Left: Image Gallery (16:9 ratio in list view) */}
                              <ListImageGallery item={item} />

                              {/* Middle: Info Content */}
                              <div className="flex flex-col flex-1 pt-2 pb-2 pl-5 pr-3 min-w-0">
                                <div className="hidden md:flex items-center justify-between gap-2 mb-1">
                                  <div className="flex items-center gap-2">
                                    <span className="font-semibold uppercase tracking-widest text-zinc-900 bg-zinc-100 px-1.5 py-[1px] rounded-[4px] text-[10px]">
                                      {item.subType}
                                    </span>
                                  </div>
                                  {item.featured && (
                                    <span className="font-semibold uppercase tracking-widest text-zinc-700 bg-amber-100 border border-amber-200 px-2 py-0.5 rounded-[4px] text-[10px] shadow-sm">
                                      Promoted
                                    </span>
                                  )}
                                </div>

                                <h3 className="font-semibold text-zinc-900 leading-tight truncate group-hover:text-black mb-1 text-[20px]">
                                  {item.title}
                                </h3>

                                <div className="flex flex-col gap-1 text-[13px] text-zinc-500 mb-1 font-medium">
                                  <div className="flex items-center gap-1.5 truncate">
                                    <MapPin className="w-3.5 h-3.5 shrink-0" />
                                    <span className="truncate text-[12px]">
                                      {item.location}, Maharashtra
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-2 truncate text-zinc-600">
                                    <div className="flex items-center gap-1.5 min-w-0">
                                      <ImageWithFallback
                                        // src={
                                        //   item.agencyLogo ||
                                        //   "https://images.unsplash.com/photo-1560179707-f14e90ef3623?w=100&h=100&fit=crop"
                                        // }
                                        alt="Agency"
                                        className="w-5 h-5 rounded-full object-cover border border-zinc-200"
                                      />
                                      <span className="truncate text-[14px]">
                                        {item.agencyName || "CineSpace Agency"}
                                      </span>
                                    </div>
                                    <div className="flex items-center gap-1 font-semibold text-zinc-900 bg-zinc-50 px-1 py-[1px] rounded-[4px] border border-zinc-100 shrink-0 text-[12px]">
                                      <Star className="w-3 h-3 fill-zinc-900 text-zinc-900" />{" "}
                                      {item.rating}
                                    </div>
                                  </div>
                                </div>

                                {/* Spacer removed to keep content tight */}

                                {/* Description / Specs Row - Strict Formatting Rules */}
                                <div className="flex flex-col mt-1">
                                  {item.type === "Equipment" ||
                                  item.type === "Stabilizer" ? (
                                    <div className="truncate text-[13px] text-zinc-600 font-medium tracking-wide h-[18px] leading-[18px]">
                                      {(
                                        item.tags || [
                                          "Industry Standard",
                                          "Maintained",
                                          "Ready to Shoot",
                                        ]
                                      ).join(" • ")}
                                    </div>
                                  ) : (
                                    <div className="text-zinc-500 leading-[18px] line-clamp-2 min-h-[36px] pr-3 text-[13px]">
                                      {item.type === "Studio" ? (
                                        <div className="flex flex-col gap-[4px]">
                                          <span className="truncate text-[13px] text-zinc-600 font-medium tracking-wide leading-[18px]">
                                            {item.description ||
                                              "Premium production resource available for daily or weekly rentals."}
                                          </span>
                                          <div className="truncate text-[13px] text-zinc-600 font-medium tracking-wide h-[18px] leading-[18px]">
                                            {(
                                              item.tags || [
                                                "Dubbing",
                                                "Sound Design",
                                                "7.1 Surround",
                                                "5.1 Surround",
                                              ]
                                            ).join(" • ")}
                                          </div>
                                        </div>
                                      ) : (
                                        item.description ||
                                        "Premium production resource available for daily or weekly rentals. Fully equipped to meet industry standards."
                                      )}
                                    </div>
                                  )}
                                </div>
                              </div>

                              {/* Right: Action & Price */}
                              <div className="w-full md:w-[210px] shrink-0 border-t md:border-t-0 md:border-l border-zinc-100 p-4 md:p-5 flex flex-row md:flex-col justify-between md:justify-center items-center md:items-stretch gap-0 md:gap-6">
                                <div className="flex flex-col items-start w-full pl-4">
                                  <span className="text-[11px] uppercase tracking-wider text-zinc-400 font-bold mb-1">
                                    Starting from
                                  </span>
                                  <div className="flex items-baseline gap-1 md:gap-1.5">
                                    <span className="font-bold text-xl md:text-2xl text-zinc-900 leading-none">
                                      {item.price}
                                    </span>
                                    <span className="text-xs text-zinc-500 font-medium">
                                      {item.unit}
                                    </span>
                                  </div>
                                </div>

                                <div className="hidden md:flex w-full pl-4">
                                  <button className="group flex items-center gap-1.5 font-semibold text-sm text-blue-600 bg-transparent border-none p-0 cursor-pointer">
                                    <span className="border-b border-transparent group-hover:border-blue-600 transition-colors duration-200">
                                      View Details
                                    </span>{" "}
                                    <ArrowRight className="w-4 h-4" />
                                  </button>
                                </div>

                                {/* Mobile Only button */}
                                <div className="flex md:hidden items-center gap-2 text-sm font-semibold text-zinc-900">
                                  <span>View</span>
                                  <ArrowRight className="w-4 h-4" />
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-10">
                          {(expandedGroups[groupName]
                            ? items
                            : items.slice(0, 4)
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
                                    {item.location},{" "}
                                    {{
                                      Mumbai: "Maharashtra",
                                      Bangalore: "Karnataka",
                                      Chennai: "Tamil Nadu",
                                      Hyderabad: "Telangana",
                                    }[item.location as string] || "India"}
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
                                    <span className="text-zinc-300 mx-0.5">
                                      •
                                    </span>
                                    <div className="flex items-center gap-1 text-xs font-semibold text-zinc-900 shrink-0">
                                      <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                                      <span>{item.rating}</span>
                                    </div>
                                  </div>
                                </div>

                                {/* Details Area: Tags/Specs for Equipment, Description for Locations */}
                                <div className="min-h-[32px] mb-2 flex items-start">
                                  {item.type === "Equipment" ? (
                                    <p className="ml-7 text-zinc-800 font-medium line-clamp-2 leading-relaxed text-[12px] tracking-[0.2px]">
                                      {(
                                        item.tags || [
                                          "Industry Standard",
                                          "Professionally Maintained",
                                          "Ready to Shoot",
                                        ]
                                      ).map(
                                        (
                                          tag: string,
                                          idx: number,
                                          arr: any[],
                                        ) => (
                                          <span key={idx}>
                                            {tag}
                                            {idx < arr.length - 1 && (
                                              <span className="text-zinc-300 mx-2">
                                                •
                                              </span>
                                            )}
                                          </span>
                                        ),
                                      )}
                                    </p>
                                  ) : (
                                    <p className="text-zinc-800 line-clamp-2 leading-relaxed text-[12px]">
                                      {item.description ||
                                        (item.subType?.includes("Studio")
                                          ? "Professional studio space featuring acoustic treatment, lighting grids, and heavy-duty power drops. Ideal for large-scale film and commercial productions."
                                          : "Premium production resource available for daily or weekly rentals. Fully equipped to meet industry standards.")}
                                    </p>
                                  )}
                                </div>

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
            ) : (
              /* Standard Grid Layout */
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-8">
                {filtered.map((item) => (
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
                          {item.location},{" "}
                          {{
                            Mumbai: "Maharashtra",
                            Bangalore: "Karnataka",
                            Chennai: "Tamil Nadu",
                            Hyderabad: "Telangana",
                          }[item.location as string] || "India"}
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
                          <span className="text-zinc-300 mx-0.5">•</span>
                          <div className="flex items-center gap-1 text-xs font-semibold text-zinc-900 shrink-0">
                            <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                            <span>{item.rating}</span>
                          </div>
                        </div>
                      </div>

                      {/* Details Area: Tags/Specs for Equipment, Description for Locations */}
                      <div className="min-h-[32px] mb-2 flex items-start">
                        {item.type === "Equipment" ? (
                          <p className="ml-7 text-zinc-800 font-medium line-clamp-2 leading-relaxed text-[12px] tracking-[0.2px]">
                            {(
                              item.tags || [
                                "Industry Standard",
                                "Professionally Maintained",
                                "Ready to Shoot",
                              ]
                            ).map((tag: string, idx: number, arr: any[]) => (
                              <span key={idx}>
                                {tag}
                                {idx < arr.length - 1 && (
                                  <span className="text-zinc-300 mx-2">•</span>
                                )}
                              </span>
                            ))}
                          </p>
                        ) : (
                          <p className="text-zinc-800 line-clamp-2 leading-relaxed text-[12px]">
                            {item.description ||
                              (item.subType?.includes("Studio")
                                ? "Professional studio space featuring acoustic treatment, lighting grids, and heavy-duty power drops. Ideal for large-scale film and commercial productions."
                                : "Premium production resource available for daily or weekly rentals. Fully equipped to meet industry standards.")}
                          </p>
                        )}
                      </div>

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
