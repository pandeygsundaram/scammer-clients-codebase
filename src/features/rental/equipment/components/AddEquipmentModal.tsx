"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  X, Check, Camera, Aperture, Sun, Send, Zap, Mic, Move, Pencil,
  Layers, CheckSquare, Plus, Trash, Info, FileText, Cpu, Package, Star, Wrench, IndianRupee,
  Upload, Percent, Trash2, HelpCircle, AlertCircle, Image as ImageIcon, Users,
  Wind, Gauge, Shield, ChevronRight, Headphones, Volume2, Clock, Fuel, Truck, Droplets,
  Search, TrendingUp, Video, Wifi, WifiOff, Box, SlidersHorizontal
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import Modal from "@/components/ui/Modal";
import { useRentalCategories, useEquipmentFields, useRentalServiceFields } from "@/features/rental/studio/api/queries";
import {
  EquipmentCategory,
  EquipmentForm,
  EquipmentCondition,
  EquipmentSavePayload,
  EquipmentDetail,
  EquipmentPhoto,
} from "../types";
import { cn } from "@/lib/utils";
import { toast } from "react-hot-toast";
import { useEquipmentDetails, useDeleteIncludedItem, useDeleteKitItem, useDeleteKitGroup, useEquipmentBundles, useCategoryEquipmentInventory } from "../api/queries";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { EquipmentLivePreview } from "./EquipmentLivePreview";
import DatePicker from "@/components/ui/DatePicker";

interface AddEquipmentModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (payload: EquipmentSavePayload) => void | Promise<void>;
  isSaving?: boolean;
  editingEquipment?: EquipmentDetail | null;
}

const initialFormState: EquipmentForm = {
  name: "",
  brand: "",
  model: "",
  serialNo: "",
  categoryId: "",
  subcategoryId: "",
  subSubcategoryId: "",
  condition: "",
  ratePerDay: "",
  weeklyRate: "",
  purchasePrice: "",
  sensorSize: "",
  videoFormat: "",
  maxResolution: "",
  maxFrameRate: "",
  autofocus: "",
  stabilization: "",
  colorProfile: "",
  lensMount: "",
  specifications: {},
  featureIds: [],
  kitIds: [],
  kitList: [],
  freeInclusions: [],
  policies: [],
  handlerOwner: "",
  sensorChange: "",
  purchaseMonthYear: "",
  totalRunningHours: "",
  lastServiceDate: "",
  serviceHistoryNotes: "",
  dgcaRegistrationNo: "",
  uinNo: "",
  insuranceProviderPolicy: "",
  dailyRateShift: "12hrs",
  moviePackageRate: "",
  moviePackageDays: "30 days",
  operatorChargesIncluded: false,
  operatorCount: "",
  ratePerOperator: "",
  totalOperatorAmount: "",
  volumeDiscounts: [],
  gstSlab: null,

  // Generator pricing rates
  ratePerDay_with_diesel: "",
  dailyRateShift_with_diesel: "24hrs",
  moviePackageRate_with_diesel: "",
  moviePackageDays_with_diesel: "45 days",

  ratePerDay_with_out_diesel: "",
  dailyRateShift_with_out_diesel: "24hrs",
  moviePackageRate_with_out_diesel: "",
  moviePackageDays_with_out_diesel: "45 days",

  runningChargesHr: "1",
  runningChargesLitres: "",
  extraOilCharges: "",
  travelCharges: "",
  journeyBata: "",
};

// Map codes to icons for categories
const categoryIcons: Record<string, any> = {
  camera: Camera,
  lens: Aperture,
  light: Sun,
  drone: Send,
  generator: Zap,
  audio: Mic,
  stabilizer_movement: Move,
};

// Preferred display order matching the Figma (commented out as per user request to use API order)
// const categoryOrder = ["camera", "lens", "light", "drone", "generator", "audio", "stabilizer_movement"];

// Display labels matching Figma exactly
const categoryDisplayLabels: Record<string, string> = {
  camera: "Camera",
  lens: "Lenses",
  light: "Lights",
  drone: "Drone",
  generator: "Generator",
  audio: "Audio",
  stabilizer_movement: "Stabilizers & Movement",
};

const equipmentTabs: { id: string; label: string; icon: React.ElementType }[] = [
  { id: "specs", label: "Specs", icon: FileText },
  { id: "kit", label: "Kit List", icon: Package },
  { id: "inclusions", label: "Media & Free Inclusions", icon: Star },
  { id: "condition", label: "Condition", icon: Wrench },
  { id: "pricing", label: "Pricing", icon: IndianRupee },
];

const equipmentConditionOptions: { value: EquipmentCondition; label: string }[] = [
  { value: "new", label: "New" },
  { value: "excellent", label: "Excellent" },
  { value: "good", label: "Good" },
  { value: "fair", label: "Fair" },
  { value: "rental_grade", label: "Rental Grade" },
];

const handlerOwnerOptions = [
  { value: "first_owner", label: "1st Owner(DOP Owned)" },
  { value: "rental_house", label: "Rental House" },
  { value: "freelancer", label: "Freelancer" },
];

/** Even field count → rows of 2; odd count → rows of 2 then a final row of 3 */
function chunkFormFieldRows<T>(fields: T[]): T[][] {
  const count = fields.length;
  if (count === 0) return [];
  if (count % 2 === 0) {
    return Array.from({ length: count / 2 }, (_, i) => fields.slice(i * 2, i * 2 + 2));
  }
  if (count <= 3) return [fields];
  const pairRows = Array.from({ length: (count - 3) / 2 }, (_, i) =>
    fields.slice(i * 2, i * 2 + 2),
  );
  return [...pairRows, fields.slice(count - 3)];
}

interface CategoryUIConfig {
  hiddenTabs?: string[];
  sidebarLabelOverrides?: Record<string, string>;
  sectionHeadingOverrides?: Record<string, { title: string; subtitle: string }>;
  subcategoryLayout?: "pills" | "radio-cards";
  specsLayout?: "dropdowns" | "pills";
}

const CATEGORY_UI_CONFIGS: Record<string, CategoryUIConfig> = {
  drone: {
    hiddenTabs: [],
    sidebarLabelOverrides: {
      details: "Brand & Model",
      specs: "Aircraft Specs",
    },
    sectionHeadingOverrides: {
      details: {
        title: "Brand & Model",
        subtitle: "Suggested based on Weight Category",
      },
      specs: {
        title: "Aircraft Specs",
        subtitle: "Flight performance and camera specifications",
      },
    },
    subcategoryLayout: "radio-cards",
    specsLayout: "pills",
  },
  generator: {
    hiddenTabs: [],
    sidebarLabelOverrides: {
      details: "Brand & Model",
      specs: "DG Specs",
    },
    sectionHeadingOverrides: {
      details: {
        title: "Brand & Model",
        subtitle: "Suggested based on kVA range",
      },
      specs: {
        title: "DG Specifications",
        subtitle: "Enclosure type, phase, engine details",
      },
    },
    subcategoryLayout: "radio-cards",
    specsLayout: "pills",
  },
  stabilizer_movement: {
    hiddenTabs: [],
    sidebarLabelOverrides: {
      details: "Brand & Model",
      specs: "Stabilizer Specs",
    },
    sectionHeadingOverrides: {
      details: {
        title: "Brand & Model",
        subtitle: "Suggested based on Stabilizer Type",
      },
      specs: {
        title: "Stabilizer Specifications",
        subtitle: "Payload, axis stabilization and control features",
      },
    },
    subcategoryLayout: "radio-cards",
    specsLayout: "pills",
  },
  stabilizers: {
    hiddenTabs: [],
    sidebarLabelOverrides: {
      details: "Brand & Model",
      specs: "Stabilizer Specs",
    },
    sectionHeadingOverrides: {
      details: {
        title: "Brand & Model",
        subtitle: "Suggested based on Stabilizer Type",
      },
      specs: {
        title: "Stabilizer Specifications",
        subtitle: "Payload, axis stabilization and control features",
      },
    },
    subcategoryLayout: "radio-cards",
    specsLayout: "pills",
  },
  stabilizer: {
    hiddenTabs: [],
    sidebarLabelOverrides: {
      details: "Brand & Model",
      specs: "Stabilizer Specs",
    },
    sectionHeadingOverrides: {
      details: {
        title: "Brand & Model",
        subtitle: "Suggested based on Stabilizer Type",
      },
      specs: {
        title: "Stabilizer Specifications",
        subtitle: "Payload, axis stabilization and control features",
      },
    },
    subcategoryLayout: "radio-cards",
    specsLayout: "pills",
  },
};

const droneSubcategoryDescriptions: Record<string, string> = {
  nano: "Social media / basic shots",
  micro: "Small cinema / indie films",
  small: "Most cinema drones (inspire class)\n\nThe sweet spot for professional cinema, includes DJI Inspire 3, Freefly Astro, and similar platforms capable of carrying dedicated cinema cameras and gimbals.",
  medium: "Heavy-lift cinema rigs",
  large: "Rare / special applications",
};

const stabilizerSubcategoryDescriptions: Record<string, string> = {
  "handheld & mechanical": "Manual stabilization systems — Glidecams, Steadicams, shoulder rigs. Best for organic camera movement with operator control.",
  "handheld_mechanical": "Manual stabilization systems — Glidecams, Steadicams, shoulder rigs. Best for organic camera movement with operator control.",
  "handheld": "Manual stabilization systems — Glidecams, Steadicams, shoulder rigs. Best for organic camera movement with operator control.",

  "motorized gimbals": "3-axis electronic stabilizers — DJI Ronin, Zhiyun, Movi Pro. Motorized for smooth handheld and underslung work.",
  "motorized_gimbals": "3-axis electronic stabilizers — DJI Ronin, Zhiyun, Movi Pro. Motorized for smooth handheld and underslung work.",
  "motorized gimbal": "3-axis electronic stabilizers — DJI Ronin, Zhiyun, Movi Pro. Motorized for smooth handheld and underslung work.",

  "track & trolley, dollies & grip": "Rail-based camera movement systems — Dana Dolly, doorway dollies, track systems, sliders, and grip support equipment.",
  "dollies & grip supports": "Rail-based camera movement systems — Dana Dolly, doorway dollies, track systems, sliders, and grip support equipment.",
  "track & trolley": "Rail-based camera movement systems — Dana Dolly, doorway dollies, track systems, sliders, and grip support equipment.",
  "track_trolley_dollies_grip": "Rail-based camera movement systems — Dana Dolly, doorway dollies, track systems, sliders, and grip support equipment.",
  "dollies_grip_supports": "Rail-based camera movement systems — Dana Dolly, doorway dollies, track systems, sliders, and grip support equipment.",

  "jibs & cranes": "Vertical and sweeping camera movement — from small jib arms to large studio cranes. Essential for high/low angle shots.",
  "jibs_cranes": "Vertical and sweeping camera movement — from small jib arms to large studio cranes. Essential for high/low angle shots.",

  "vehicle mounts system": "Car mount rigs and bike mount systems for vehicle-based camera work — pursuit shots, driving sequences.",
  "vehicle_mounts_system": "Car mount rigs and bike mount systems for vehicle-based camera work — pursuit shots, driving sequences.",
  "vehicle mounts": "Car mount rigs and bike mount systems for vehicle-based camera work — pursuit shots, driving sequences.",

  "robotic & specialized movement": "Cable cam, robotic arms (Bolt, Milo), Russian Arms, motion control — for precision repeatable and high-speed moves.",
  "robotic_specialized_movement": "Cable cam, robotic arms (Bolt, Milo), Russian Arms, motion control — for precision repeatable and high-speed moves.",

  "remote heads": "Remotely operated pan/tilt heads — for crane tips, vehicle mounts, and situations where operator proximity is limited.",
  "remote_heads": "Remotely operated pan/tilt heads — for crane tips, vehicle mounts, and situations where operator proximity is limited.",
};

const GENERATOR_SHIFT_PRESETS = ["8hrs", "12hrs", "24hrs"] as const;
const GENERATOR_PACKAGE_DAY_PRESETS = ["30 days", "45 days"] as const;

function formatGeneratorShiftTitleLabel(shiftVal: string | undefined): string {
  const raw = (shiftVal || "24hrs").replace(/\s+/g, "");
  const hours = raw.replace(/hrs?$/i, "") || "24";
  return `${hours} Hrs Shift`;
}

function formatGeneratorPackageTitleLabel(daysVal: string | undefined): string {
  const days = (daysVal || "45 days").replace(/\s*days?\s*$/i, "").trim() || "45";
  return `${days} days of Shooting`;
}

function GeneratorDieselOptionCheckBadge() {
  return (
    <div
      className="pointer-events-none absolute right-0 top-0 z-10 flex h-[18px] w-[18px] translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[#FF6600] ring-2 ring-white"
      aria-hidden
    >
      <Check className="h-2.5 w-2.5 text-white stroke-[3]" />
    </div>
  );
}

function generatorDieselServiceCardClass(isSelected: boolean) {
  return cn(
    "relative overflow-visible flex items-center gap-3.5 p-4 rounded-xl cursor-pointer select-none transition-all duration-200",
    isSelected
      ? "border border-[#FF6600] bg-orange-50"
      : "border border-zinc-200 bg-white hover:border-zinc-300"
  );
}

const generatorSubcategoryDescriptions: Record<string, string> = {
  portable: "Small standard / domestic use",
  medium: "Most film & TV productions\n\nThe workhorse of film shoots. Powers lighting rigs, camera equipment, monitors, and base camp. Available in silent acoustic enclosures - standard for sync-sound shooting. Three-phase, water-cooled.",
  large: "Big budget features / large sets",
  high_capacity: "Massive sets / studio lots",
  "high capacity": "Massive sets / studio lots",
};

function parseSubcategoryName(name: string): { title: string; badge?: string } {
  const match = name.match(/^(.*?)\s*\((.*?)\)$/);
  if (match) {
    return { title: match[1].trim(), badge: match[2].trim() };
  }
  return { title: name };
}

function resolveCategoryHierarchy(categories: EquipmentCategory[], targetId: string) {
  if (!targetId) return null;

  for (const cat of categories) {
    if (cat.id === targetId) {
      return { categoryId: cat.id, subcategoryId: "", subSubcategoryId: "" };
    }
    if (cat.children) {
      for (const subcat of cat.children) {
        if (subcat.id === targetId) {
          return { categoryId: cat.id, subcategoryId: subcat.id, subSubcategoryId: "" };
        }
        if (subcat.children) {
          for (const subSubcat of subcat.children) {
            if (subSubcat.id === targetId) {
              return { categoryId: cat.id, subcategoryId: subcat.id, subSubcategoryId: subSubcat.id };
            }
          }
        }
      }
    }
  }

  return null;
}

export const AddEquipmentModal = ({
  open,
  onClose,
  onSave,
  isSaving = false,
  editingEquipment = null,
}: AddEquipmentModalProps) => {
  const { data: categoriesData, isLoading: isCategoriesLoading } = useRentalCategories("equipment");
  const rawCategories: EquipmentCategory[] = categoriesData?.data?.results || [];

  // Sort categories to match Figma order (commented out to use API order as per user request)
  // const categories = [...rawCategories].sort((a, b) => {
  //   const ai = categoryOrder.indexOf(a.code);
  //   const bi = categoryOrder.indexOf(b.code);
  //   return (ai === -1 ? 999 : ai) - (bi === -1 ? 999 : bi);
  // });
  const categories = rawCategories;

  const [activeSection, setActiveSection] = useState<string>("category");
  const [activeBottomTab, setActiveBottomTab] = useState<string>("specs");
  const [previewMode, setPreviewMode] = useState<"card" | "list">("card");
  const [form, setForm] = useState<EquipmentForm>(initialFormState);
  const [activeGeneratorService, setActiveGeneratorService] = useState<"with_diesel" | "with_out_diesel">("with_diesel");

  // Lens add option ("individual" vs "premade_kit")
  const [lensAddOption, setLensAddOption] = useState<"individual" | "premade_kit">("individual");
  const [kitDescription, setKitDescription] = useState("");
  const [selectedLensIds, setSelectedLensIds] = useState<string[]>([]);
  const [lensSearchQuery, setLensSearchQuery] = useState("");
  const [lensSubcategoryFilter, setLensSubcategoryFilter] = useState("all");
  const [lensBrandFilter, setLensBrandFilter] = useState("all");

  const { data: fieldsData, isLoading: isFieldsLoading } = useEquipmentFields(form.subcategoryId);
  const { data: detailsResponse, isLoading: isDetailsLoading, isFetching: isDetailsFetching } = useEquipmentDetails(open && editingEquipment ? editingEquipment.id : null);
  const detailsData = detailsResponse?.data;
  const showLoader = open && editingEquipment && (isDetailsLoading || isDetailsFetching);
  const deleteInclusionMutation = useDeleteIncludedItem();
  const deleteKitItemMutation = useDeleteKitItem();
  const deleteKitGroupMutation = useDeleteKitGroup();

  const { data: bundlesData, isLoading: isBundlesLoading } = useEquipmentBundles(
    "lens",
    open && lensAddOption === "premade_kit"
  );

  const [deletedPredefinedKitGroupIds, setDeletedPredefinedKitGroupIds] = useState<string[]>([]);

  // Maps predefined item ID -> backend saved kit-item ID, and group name -> backend saved kit-group ID
  const backendKitItemIdsRef = useRef<Record<string, string>>({});
  const backendKitGroupIdsRef = useRef<Record<string, string>>({});

  const lastOpenedRef = useRef<{ open: boolean; id: string | null }>({ open: false, id: null });
  const detailsLoadedRef = useRef<string | null>(null);
  const resolvedCategoryRef = useRef<string | null>(null);

  // Sync detailsLoadedRef on open changes
  useEffect(() => {
    if (!open) {
      detailsLoadedRef.current = null;
      resolvedCategoryRef.current = null;
      backendKitItemIdsRef.current = {};
      backendKitGroupIdsRef.current = {};
      setDeletedPredefinedKitGroupIds([]);
    }
  }, [open]);

  // Initialize/reset form state on open
  useEffect(() => {
    if (!open) {
      lastOpenedRef.current = { open: false, id: null };
      return;
    }

    const editingId = editingEquipment?.id || null;
    const wasOpen = lastOpenedRef.current.open;
    const prevId = lastOpenedRef.current.id;

    const needsInitialization = !wasOpen || prevId !== editingId;

    if (needsInitialization) {
      lastOpenedRef.current = { open: true, id: editingId };
      setDeletedPredefinedKitGroupIds([]);
      if (!editingEquipment) {
        // Reset form for "Add" mode
        setForm(initialFormState);
        setPhotos([]);
        setCustomBrandMode(false);
        setCustomModelMode(false);
        setCustomSpecs({});
        setCustomGroupItems({});
      } else {
        // In "Edit" mode, pre-populate thinned data first
        const savedCatId = editingEquipment.rental_item?.category?.id || "";
        const resolved = categories.length ? resolveCategoryHierarchy(categories, savedCatId) : null;

        setForm({
          name: editingEquipment.name || "",
          brand: editingEquipment.brand || "",
          model: editingEquipment.model || "",
          serialNo: editingEquipment.serial_number || "",
          categoryId: resolved ? resolved.categoryId : (editingEquipment.rental_item?.main_category?.id || ""),
          subcategoryId: resolved ? resolved.subcategoryId : savedCatId,
          subSubcategoryId: resolved ? resolved.subSubcategoryId : "",
          condition: "excellent",
          ratePerDay: "",
          weeklyRate: "",
          purchasePrice: "",
          sensorSize: "",
          videoFormat: "",
          maxResolution: "",
          maxFrameRate: "",
          autofocus: "",
          stabilization: "",
          colorProfile: "",
          lensMount: "",
          specifications: {},
          featureIds: [],
          kitIds: [],
          kitList: [],
          freeInclusions: [],
          policies: [],
          handlerOwner: editingEquipment.owner || "",
          sensorChange: "",
          dgcaRegistrationNo: editingEquipment.compliance?.registration_number || "",
          uinNo: editingEquipment.compliance?.uin || "",
          insuranceProviderPolicy: editingEquipment.compliance?.insurance_provider || "",
          purchaseMonthYear: "",
          totalRunningHours: "",
          lastServiceDate: "",
          serviceHistoryNotes: "",
          dailyRateShift: "12hrs",
          moviePackageRate: "",
          moviePackageDays: "30 days",
          operatorChargesIncluded: false,
          operatorCount: "",
          ratePerOperator: "",
          totalOperatorAmount: "",
          volumeDiscounts: [],
          gstSlab: null,
        });
        const imgs = editingEquipment.images?.length
          ? editingEquipment.images
          : editingEquipment.rental_item?.images ?? [];
        setPhotos(
          imgs.map((img) => ({
            id: img.id || crypto.randomUUID(),
            name: "uploaded_photo",
            url: img.image,
          }))
        );
      }
    }
  }, [open, editingEquipment]);

  // Resolve category hierarchy as soon as categories list is available
  useEffect(() => {
    if (!open || !categories.length) return;

    // Choose the best source of category id: detailsData first, fallback to editingEquipment
    const targetCatId = detailsData?.rental_item?.category?.id || editingEquipment?.rental_item?.category?.id;
    if (!targetCatId) return;

    const equipmentId = detailsData?.id || editingEquipment?.id;
    if (!equipmentId) return;

    const resolutionKey = `${equipmentId}-${targetCatId}`;
    if (resolvedCategoryRef.current === resolutionKey) return;

    const resolved = resolveCategoryHierarchy(categories, targetCatId);
    if (resolved) {
      setForm((prev) => ({
        ...prev,
        categoryId: resolved.categoryId,
        subcategoryId: resolved.subcategoryId,
        subSubcategoryId: resolved.subSubcategoryId,
      }));
      resolvedCategoryRef.current = resolutionKey;
    }
  }, [open, categories, detailsData, editingEquipment]);

  // Load detailed data from API when editing
  useEffect(() => {
    if (!open || !editingEquipment || !detailsData || !fieldsData) {
      return;
    }

    const editingId = editingEquipment.id;
    if (detailsLoadedRef.current === editingId) {
      return;
    }

    detailsLoadedRef.current = editingId;

    // Detailed data loaded from API! Map to form elements
    const isGeneratorEquipment =
      detailsData?.rental_item?.main_category?.code === "generator" ||
      detailsData?.rental_item?.category?.code === "generator" ||
      editingEquipment?.rental_item?.main_category?.code === "generator" ||
      editingEquipment?.rental_item?.category?.code === "generator";

    const getPricingSvcCode = (p: any) => {
      if (typeof p.service === "object" && p.service?.code) return p.service.code;
      if (p.service_code) return p.service_code;
      if (isGeneratorEquipment && p.rate_type?.service_code) return p.rate_type.service_code;
      return "";
    };

    const isDailyPricingType = (p: any) => {
      const code = p.rate_type?.code || "";
      const name = p.rate_type?.name || "";
      return (
        code === "daily_rental" ||
        code === "daily_rate" ||
        code === "daily_rental_with_diesel" ||
        code === "daily_rental_without_diesel" ||
        code === "daily_rental_with_out_diesel" ||
        /daily|day|shift/i.test(code || name)
      );
    };

    const isMoviePricingType = (p: any) => {
      const code = p.rate_type?.code || "";
      const name = p.rate_type?.name || "";
      return (
        code === "movie_pkg" ||
        code === "movie_package" ||
        code === "complete_movie_package" ||
        code === "movie_package_with_diesel" ||
        code === "movie_package_without_diesel" ||
        code === "movie_package_with_out_diesel" ||
        code === "movie_package_lenss" ||
        code === "full-schedule" ||
        code === "full_schedule" ||
        (typeof code === "string" && (code.startsWith("movie_") || code.startsWith("full-"))) ||
        /movie|schedule|pkg|package/i.test(code || name)
      );
    };

    const dailyRateWithDiesel = detailsData.equipment_pricing?.find(
      (p: any) =>
        p.rate_type?.code === "daily_rental_with_diesel" ||
        (getPricingSvcCode(p) === "with_diesel" && isDailyPricingType(p))
    );
    const movieRateWithDiesel = detailsData.equipment_pricing?.find(
      (p: any) =>
        p.rate_type?.code === "movie_package_with_diesel" ||
        (getPricingSvcCode(p) === "with_diesel" && isMoviePricingType(p))
    );
    const dailyRateWithoutDiesel = detailsData.equipment_pricing?.find(
      (p: any) =>
        p.rate_type?.code === "daily_rental_without_diesel" ||
        p.rate_type?.code === "daily_rental_with_out_diesel" ||
        ((getPricingSvcCode(p) === "with_out_diesel" || getPricingSvcCode(p) === "without_diesel") && isDailyPricingType(p))
    );
    const movieRateWithoutDiesel = detailsData.equipment_pricing?.find(
      (p: any) =>
        p.rate_type?.code === "movie_package_without_diesel" ||
        p.rate_type?.code === "movie_package_with_out_diesel" ||
        ((getPricingSvcCode(p) === "with_out_diesel" || getPricingSvcCode(p) === "without_diesel") && isMoviePricingType(p))
    );

    const dailyRate = detailsData.equipment_pricing?.find(
      (p: any) =>
        p.rate_type?.code === "daily_rental" ||
        p.rate_type?.code === "daily_rate"
    ) || dailyRateWithDiesel || dailyRateWithoutDiesel;

    const movieRate = detailsData.equipment_pricing?.find((p: any) => {
      const code = p.rate_type?.code;
      const name = p.rate_type?.name;
      return (
        code === "movie_pkg" ||
        code === "movie_package" ||
        code === "complete_movie_package" ||
        code === "movie_package_lenss" ||
        code === "full-schedule" ||
        code === "full_schedule" ||
        (typeof code === "string" && (code.startsWith("movie_") || code.startsWith("full-"))) ||
        /movie|schedule|pkg|package/i.test(code || "") ||
        /movie|schedule|package/i.test(name || "")
      );
    }) || movieRateWithDiesel || movieRateWithoutDiesel;

    const parseAPIDateToMonthYear = (dateStr?: string | null): string => {
      if (!dateStr) return "";
      const match = dateStr.match(/^(\d{4})-(\d{2})-(\d{2})$/);
      return match ? `${match[2]}/${match[1]}` : dateStr;
    };

    const mapConditionValue = (val?: string | null): string => {
      if (!val) return "excellent";
      const lower = val.toLowerCase();
      if (lower === "new") return "new";
      if (lower === "excellent") return "excellent";
      if (lower === "good") return "good";
      if (lower === "fair") return "fair";
      if (lower === "rental_grade") return "rental_grade";
      return "excellent";
    };

    const API_TO_MAJOR_CHANGE: Record<string, string> = {
      "no change": "Factory Calibrated",
      replaced: "Replaced",
    };

    const specificationsMap: Record<string, string> = {};
    const customSpecsFlags: Record<string, boolean> = {};
    const apiSpecs = detailsData.equipment_specification || [];
    const flatApiSpecs: any[] = [];
    if (Array.isArray(apiSpecs)) {
      apiSpecs.forEach((group: any) => {
        if (Array.isArray(group.categories) && group.categories.length > 0) {
          group.categories.forEach((subgroup: any) => {
            const items = subgroup.items || [];
            if (Array.isArray(items)) {
              flatApiSpecs.push(...items);
            } else {
              flatApiSpecs.push(subgroup);
            }
          });
        } else {
          const items = group.items || [];
          if (Array.isArray(items)) {
            flatApiSpecs.push(...items);
          } else {
            flatApiSpecs.push(group);
          }
        }
      });
    }
    flatApiSpecs.forEach((spec: any) => {
      const code = spec.spec_type?.code;
      if (code) {
        if (spec.is_custom || spec.custom_value) {
          specificationsMap[code] = spec.custom_value || "";
          customSpecsFlags[code] = true;
        } else {
          specificationsMap[code] = spec.option?.value || spec.option?.id || "";
        }
      }
    });
    setCustomSpecs(customSpecsFlags);

    const kitIdsList: string[] = [];
    const customGroupItemsMap: Record<string, string[]> = {};
    const kitListArray: string[] = [];
    const backendKitItemMap: Record<string, string> = {};
    const backendKitGroupMap: Record<string, string> = {};
    (detailsData.kit_groups || []).forEach((savedGroup: any) => {
      const predefinedGroup = (fieldsData?.kit || []).find(
        (g: any) => g.name.toLowerCase() === savedGroup.group_name?.toLowerCase()
      );
      const groupIdKey = predefinedGroup ? predefinedGroup.id : savedGroup.id;

      // Store backend group ID for deletion
      if (savedGroup.id) {
        backendKitGroupMap[groupIdKey] = savedGroup.id;
      }

      (savedGroup.items || []).forEach((item: any) => {
        const predItem = predefinedGroup?.items?.find(
          (pi: any) => pi.name.toLowerCase() === item.item_name?.toLowerCase()
        );

        if (predItem) {
          if (!kitIdsList.includes(predItem.id)) {
            kitIdsList.push(predItem.id);
          }
          // Map predefined item ID -> backend saved kit-item ID
          if (item.id) {
            backendKitItemMap[predItem.id] = item.id;
          }
        } else if (item.item_name) {
          kitListArray.push(item.item_name);
          customGroupItemsMap[groupIdKey] = [
            ...(customGroupItemsMap[groupIdKey] || []),
            item.item_name,
          ];
          // Map custom item name -> backend saved kit-item ID
          if (item.id) {
            backendKitItemMap[item.item_name] = item.id;
          }
        }
      });
    });
    backendKitItemIdsRef.current = backendKitItemMap;
    backendKitGroupIdsRef.current = backendKitGroupMap;
    setCustomGroupItems(customGroupItemsMap);

    const featureIdsList: string[] = [];
    (detailsData.features || []).forEach((feat: any) => {
      if (feat.id) {
        featureIdsList.push(feat.id);
      }
    });

    const uniqueDiscountsMap = new Map<string, any>();
    (detailsData.duration_discount || []).forEach((d: any) => {
      const key = `${d.value}_${d.discount_percent}`;
      if (!uniqueDiscountsMap.has(key)) {
        uniqueDiscountsMap.set(key, d);
      }
    });
    const uniqueDiscounts = Array.from(uniqueDiscountsMap.values());

    const otherRate = detailsData.equipment_pricing?.find((p: any) => {
      const c = p.rate_type?.code;
      const name = p.rate_type?.name;
      const isMovie =
        c === "movie_pkg" ||
        c === "movie_package" ||
        c === "complete_movie_package" ||
        c === "movie_package_with_diesel" ||
        c === "movie_package_without_diesel" ||
        c === "movie_package_lenss" ||
        c === "full-schedule" ||
        c === "full_schedule" ||
        (typeof c === "string" && (c.startsWith("movie_") || c.startsWith("full-"))) ||
        /movie|schedule|pkg|package/i.test(c || "") ||
        /movie|schedule|package/i.test(name || "");
      return (
        c !== "daily_rental" &&
        c !== "daily_rate" &&
        c !== "daily_rental_with_diesel" &&
        c !== "daily_rental_without_diesel" &&
        !isMovie
      );
    });

    const savedCatId = detailsData.rental_item?.category?.id || "";
    const resolved = categories.length ? resolveCategoryHierarchy(categories, savedCatId) : null;

    if (detailsData.kva_rating) {
      specificationsMap.kva_rating = String(detailsData.kva_rating);
    }

    const rawGp = detailsData.generator_pricing || detailsData.genarator_pricing;
    const gp = Array.isArray(rawGp) ? (rawGp[0] || {}) : (rawGp || {});

    setForm({
      name: detailsData.rental_item?.name || "",
      brand: detailsData.brand?.name || detailsData.brand?.id || "",
      model: detailsData.model?.name || detailsData.model?.id || "",
      serialNo: detailsData.serial_number || "",
      categoryId: resolved ? resolved.categoryId : (detailsData.rental_item?.main_category?.id || ""),
      subcategoryId: resolved ? resolved.subcategoryId : savedCatId,
      subSubcategoryId: resolved ? resolved.subSubcategoryId : "",
      condition: mapConditionValue(detailsData.condition),
      ratePerDay: dailyRate ? Math.round(parseFloat(dailyRate.price)).toString() : "",
      weeklyRate: dailyRate ? Math.round(parseFloat(dailyRate.price) * 3.5).toString() : "",
      purchasePrice: otherRate ? Math.round(parseFloat(otherRate.price)).toString() : "",
      sensorSize: "",
      videoFormat: "",
      maxResolution: "",
      maxFrameRate: "",
      autofocus: "",
      stabilization: "",
      colorProfile: "",
      lensMount: "",
      specifications: specificationsMap,
      featureIds: featureIdsList,
      kitIds: kitIdsList,
      kitList: kitListArray,
      freeInclusions: (detailsData.included_items || []).map((item: any) => ({
        id: item.id,
        name: item.name,
        imageUrl: item.image,
      })),
      policies: (detailsData.rental_item?.policies || []).map((p: any) => ({
        id: p.id || Math.random().toString(),
        heading: p.title || p.heading || "",
        details: p.description || p.details || "",
        isEditing: false,
      })),
      gstSlab: detailsData.rental_item?.campaign_tax ? String(detailsData.rental_item.campaign_tax) : null,
      handlerOwner: detailsData.owner || "",
      sensorChange: API_TO_MAJOR_CHANGE[detailsData.major_change] || "",
      purchaseMonthYear: parseAPIDateToMonthYear(detailsData.purchase_date),
      totalRunningHours: detailsData.running_hours ? detailsData.running_hours.toString() : "",
      lastServiceDate: detailsData.last_service_date || "",
      serviceHistoryNotes: detailsData.note || "",
      dgcaRegistrationNo: detailsData.compliance?.registration_number || "",
      uinNo: detailsData.compliance?.uin || "",
      insuranceProviderPolicy: detailsData.compliance?.insurance_provider || "",
      dailyRateShift: dailyRate ? `${dailyRate.duration}hrs` : "12hrs",
      moviePackageRate: movieRate ? Math.round(parseFloat(movieRate.price)).toString() : "",
      moviePackageDays: movieRate ? `${movieRate.duration} days` : "30 days",
      operatorChargesIncluded: detailsData.has_operator_included !== undefined ? !!detailsData.has_operator_included : !!detailsData.is_operator_charge_included,
      operatorCount: detailsData.num_of_operator ? detailsData.num_of_operator.toString() : "",
      ratePerOperator: detailsData.rate_per_hour ? Math.round(parseFloat(detailsData.rate_per_hour)).toString() : "",
      totalOperatorAmount: "",
      volumeDiscounts: uniqueDiscounts.map((d: any) => ({
        id: d.id,
        days: d.value?.toString() || "",
        discount: d.discount_percent?.toString() || "",
      })),

      // Generator fields mapping
      ratePerDay_with_diesel: dailyRateWithDiesel ? Math.round(parseFloat(dailyRateWithDiesel.price)).toString() : "",
      dailyRateShift_with_diesel: dailyRateWithDiesel ? `${dailyRateWithDiesel.duration}hrs` : "24hrs",
      moviePackageRate_with_diesel: movieRateWithDiesel ? Math.round(parseFloat(movieRateWithDiesel.price)).toString() : "",
      moviePackageDays_with_diesel: movieRateWithDiesel ? `${movieRateWithDiesel.duration} days` : "45 days",

      ratePerDay_with_out_diesel: dailyRateWithoutDiesel ? Math.round(parseFloat(dailyRateWithoutDiesel.price)).toString() : "",
      dailyRateShift_with_out_diesel: dailyRateWithoutDiesel ? `${dailyRateWithoutDiesel.duration}hrs` : "24hrs",
      moviePackageRate_with_out_diesel: movieRateWithoutDiesel ? Math.round(parseFloat(movieRateWithoutDiesel.price)).toString() : "",
      moviePackageDays_with_out_diesel: movieRateWithoutDiesel ? `${movieRateWithoutDiesel.duration} days` : "45 days",

      runningChargesHr: (gp.running_charge_hr || detailsData.running_charges_hr || "1").toString(),
      runningChargesLitres: (gp.running_charge || detailsData.running_charges_litres || "").toString(),
      extraOilCharges: gp.extra_oil_charge ? Math.round(parseFloat(gp.extra_oil_charge)).toString() : (detailsData.extra_oil_charges ? Math.round(parseFloat(detailsData.extra_oil_charges)).toString() : ""),
      travelCharges: gp.travel_charge ? Math.round(parseFloat(gp.travel_charge)).toString() : (detailsData.travel_charges ? Math.round(parseFloat(detailsData.travel_charges)).toString() : ""),
      journeyBata: (gp.journey_bata || detailsData.journey_bata || "").toString(),
    });

    setCustomBrandMode(!!detailsData.custom_brand);
    setCustomModelMode(!!detailsData.custom_model);

    const imgs = detailsData.rental_item?.images || [];
    setPhotos(
      imgs.map((img: any) => ({
        id: img.id || crypto.randomUUID(),
        name: "uploaded_photo",
        url: img.image,
      }))
    );
  }, [open, detailsData, fieldsData, editingEquipment]);

  // Brand handling
  const [customBrandMode, setCustomBrandMode] = useState(false);
  const [customBrandInput, setCustomBrandInput] = useState("");

  // Model handling
  const [customModelMode, setCustomModelMode] = useState(false);
  const [customModelInput, setCustomModelInput] = useState("");

  // Dynamic specifications custom inputs tracking
  const [customSpecs, setCustomSpecs] = useState<Record<string, boolean>>({});

  // Inclusions input toggles
  const [customInclusionName, setCustomInclusionName] = useState("");
  const [customInclusionImage, setCustomInclusionImage] = useState<File | null>(null);
  const [customInclusionImageUrl, setCustomInclusionImageUrl] = useState("");
  const [inclusionsInputOpen, setInclusionsInputOpen] = useState(false);

  // Kit list text entry helper states
  const [kitInputs, setKitInputs] = useState<Record<string, string>>({});
  const [customKitCategories, setCustomKitCategories] = useState<string[]>([]);
  const [newCategoryInput, setNewCategoryInput] = useState("");
  const [showAddCategoryInput, setShowAddCategoryInput] = useState(false);
  const [customGroupItems, setCustomGroupItems] = useState<Record<string, string[]>>({});

  // Photo gallery state
  const [photos, setPhotos] = useState<EquipmentPhoto[]>([]);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const remainingSlots = 8 - photos.length;

    if (remainingSlots <= 0) {
      toast.error("Gallery is full - limit is 8 photos.");
      return;
    }

    if (files.length > remainingSlots) {
      toast.error(`${files.length - remainingSlots} image(s) skipped - gallery is limited to 8 photos.`);
    }

    const allowedFiles = files.slice(0, remainingSlots);

    const newPhotos = allowedFiles.map((file) => ({
      id: crypto.randomUUID(),
      name: file.name,
      url: URL.createObjectURL(file),
      file,
    }));

    setPhotos((prev) => [...prev, ...newPhotos]);
  };

  useEffect(() => {
    setForm((prev) => ({ ...prev, images: photos }));
  }, [photos]);

  const handleAddKitItem = (groupId: string, itemName: string, matchedPredefinedItem?: any) => {
    if (matchedPredefinedItem) {
      setForm((prev) => {
        const kitIds = prev.kitIds || [];
        if (kitIds.includes(matchedPredefinedItem.id)) return prev;
        return {
          ...prev,
          kitIds: [...kitIds, matchedPredefinedItem.id],
        };
      });
    } else {
      setCustomGroupItems((prev) => ({
        ...prev,
        [groupId]: [...(prev[groupId] || []).filter(name => name.toLowerCase() !== itemName.toLowerCase()), itemName],
      }));
      setForm((prev) => {
        const kitList = prev.kitList || [];
        if (kitList.includes(itemName)) return prev;
        return {
          ...prev,
          kitList: [...kitList, itemName],
        };
      });
    }
  };

  const handleRemoveKitItem = async (groupId: string, itemName: string, isPredefined: boolean, itemId?: string) => {
    const equipmentId = detailsData?.id;

    // Determine backend kit-item ID for API deletion
    const lookupKey = isPredefined && itemId ? itemId : itemName;
    const backendItemId = backendKitItemIdsRef.current[lookupKey];

    if (backendItemId && equipmentId) {
      try {
        await toast.promise(
          deleteKitItemMutation.mutateAsync({ equipmentId, itemId: backendItemId }),
          {
            loading: "Removing kit item...",
            success: "Kit item removed!",
            error: "Failed to remove kit item.",
          }
        );
        // Clean up the ref
        delete backendKitItemIdsRef.current[lookupKey];
      } catch (err) {
        console.error("Failed to delete kit item from backend:", err);
        return;
      }
    }

    if (isPredefined && itemId) {
      setForm((prev) => ({
        ...prev,
        kitIds: (prev.kitIds || []).filter((id) => id !== itemId),
      }));
    } else {
      setCustomGroupItems((prev) => ({
        ...prev,
        [groupId]: (prev[groupId] || []).filter((name) => name !== itemName),
      }));
      setForm((prev) => ({
        ...prev,
        kitList: (prev.kitList || []).filter((name) => name !== itemName),
      }));
    }
  };

  const handleDeletePredefinedGroup = async (groupId: string, items: any[]) => {
    const equipmentId = detailsData?.id;
    const backendGroupId = backendKitGroupIdsRef.current[groupId];

    if (backendGroupId && equipmentId) {
      try {
        await toast.promise(
          deleteKitGroupMutation.mutateAsync({ equipmentId, groupId: backendGroupId }),
          {
            loading: "Removing kit group...",
            success: "Kit group removed!",
            error: "Failed to remove kit group.",
          }
        );
        delete backendKitGroupIdsRef.current[groupId];
      } catch (err) {
        console.error("Failed to delete kit group from backend:", err);
        return;
      }
    }

    // Clean up items from the group
    const itemIds = items.map((item) => item.id);
    setForm((prev) => ({
      ...prev,
      kitIds: (prev.kitIds || []).filter((id) => !itemIds.includes(id)),
    }));

    setCustomGroupItems((prev) => {
      const next = { ...prev };
      delete next[groupId];
      return next;
    });

    setDeletedPredefinedKitGroupIds((prev) => [...prev, groupId]);
  };

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const selectedCategory = categories.find((c) => c.id === form.categoryId);
  const selectedSubcategory = selectedCategory?.children?.find((sc) => sc.id === form.subcategoryId);
  const selectedSubSubcategory = selectedSubcategory?.children?.find((ssc: any) => ssc.id === form.subSubcategoryId);
  const subcategoryCode = selectedSubcategory?.code || "";

  // Fetch dynamic pricing service fields
  const { data: serviceFieldsData, isLoading: isServiceFieldsLoading } = useRentalServiceFields(
    selectedCategory?.code === "drone" || selectedCategory?.code === "generator" || selectedCategory?.code === "light" || selectedCategory?.code === "stabilizer_movement"
      ? selectedCategory.code
      : subcategoryCode
  );

  // Sync category ID in form once loaded
  useEffect(() => {
    if (categories.length > 0 && !form.categoryId) {
      const cameraCat = categories.find((c) => c.code === "camera");
      if (cameraCat) {
        setForm((prev) => ({
          ...prev,
          categoryId: cameraCat.id,
          subcategoryId: "",
        }));
      }
    }
  }, [categories]);

  // Auto-fill calculated weekly rate (e.g. 3.5x daily rate)
  useEffect(() => {
    if (form.ratePerDay && !form.weeklyRate) {
      const daily = parseFloat(form.ratePerDay);
      if (!isNaN(daily)) {
        setForm((prev) => ({
          ...prev,
          weeklyRate: Math.round(daily * 3.5).toString(),
        }));
      }
    }
  }, [form.ratePerDay]);

  const categoryCode = selectedCategory?.code || "";
  const isLens = categoryCode === "lens" || categoryCode === "lenses" || categoryCode === "cinema_lens" || categoryCode === "lens_equipment";

  useEffect(() => {
    if (categoryCode === "audio" && activeBottomTab === "specs") {
      setActiveBottomTab("kit");
    }
  }, [categoryCode, activeBottomTab]);

  // Fetch category equipment inventory for Kit Builder (e.g. /api/rental/equipment-details/?category=lens)
  const { data: inventoryData, isLoading: isInventoryLoading } = useCategoryEquipmentInventory(
    categoryCode || "lens",
    open && isLens && lensAddOption === "premade_kit"
  );

  const inventoryResults = (inventoryData as any)?.data?.results || (inventoryData as any)?.results || (Array.isArray(inventoryData) ? inventoryData : []);

  const getItemDailyRate = (item: any): number => {
    if (!item) return 0;
    if (item.ratePerDay && !isNaN(Number(item.ratePerDay))) return Number(item.ratePerDay);
    if (item.rate_per_day && !isNaN(Number(item.rate_per_day))) return Number(item.rate_per_day);
    const pricingList = item.equipment_pricing || item.pricing || [];
    if (Array.isArray(pricingList)) {
      const dailyObj = pricingList.find(
        (p: any) =>
          p.rate_type?.code === "daily_rental" ||
          p.rate_type?.code === "daily_rate" ||
          p.rate_type?.name === "Daily Rental"
      );
      if (dailyObj && dailyObj.price && !isNaN(Number(dailyObj.price))) {
        return Number(dailyObj.price);
      }
    }
    return 0;
  };

  const individualTotal = selectedLensIds.reduce((sum, id) => {
    const item = inventoryResults.find((i: any) => i.id === id);
    return sum + getItemDailyRate(item);
  }, 0);

  const kitRate = parseFloat(form.ratePerDay || "") || 0;
  const savings = individualTotal > kitRate ? individualTotal - kitRate : 0;
  const savingsPercent = individualTotal > 0 && savings > 0 ? Math.round((savings / individualTotal) * 100) : 0;

  const moviePkgRate = parseFloat(form.moviePackageRate || "") || 0;
  const moviePkgDays = parseFloat(form.moviePackageDays || "25") || 25;
  const moviePackageEffectivePerDay = moviePkgDays > 0 ? Math.round(moviePkgRate / moviePkgDays) : 0;

  const availableBrands = Array.from(
    new Set(
      inventoryResults
        .map((item: any) => {
          const brandName = typeof item.brand === "object" ? item.brand?.name : item.brand;
          return brandName || "";
        })
        .filter(Boolean)
    )
  ) as string[];

  const filteredInventory = inventoryResults.filter((item: any) => {
    if (lensSearchQuery.trim()) {
      const q = lensSearchQuery.toLowerCase();
      const itemName = (item.name || item.rental_item?.name || "").toLowerCase();
      const brandName = (typeof item.brand === "object" ? item.brand?.name : item.brand || "").toLowerCase();
      const modelName = (typeof item.model === "object" ? item.model?.name : item.model || "").toLowerCase();
      const serialNo = (item.serial_number || item.chassis_number || "").toLowerCase();
      const focalLength = (item.focal_length || "").toLowerCase();
      const matchesSearch =
        itemName.includes(q) ||
        brandName.includes(q) ||
        modelName.includes(q) ||
        serialNo.includes(q) ||
        focalLength.includes(q);
      if (!matchesSearch) return false;
    }

    if (lensSubcategoryFilter !== "all") {
      const itemSubcatCode = (item.rental_item?.category?.code || item.category?.code || item.category || "").toLowerCase();
      const itemSubcatName = (item.rental_item?.category?.name || item.category?.name || "").toLowerCase();
      const filterCode = lensSubcategoryFilter.toLowerCase();
      if (itemSubcatCode !== filterCode && !itemSubcatName.includes(filterCode)) {
        return false;
      }
    }

    if (lensBrandFilter !== "all") {
      const brandName = (typeof item.brand === "object" ? item.brand?.name : item.brand || "").toLowerCase();
      if (brandName.toLowerCase() !== lensBrandFilter.toLowerCase()) {
        return false;
      }
    }

    return true;
  });

  // Calculate Section Completion Checklist
  const isGenerator = categoryCode === "generator";
  const checklist = {
    category: !!form.categoryId && (isGenerator ? true : !!form.subcategoryId),
    ...(isGenerator ? {
      kvaRange: !!form.subcategoryId,
      details: !!form.brand && !!form.model && !!form.specifications?.kva_rating,
      specs: !!form.specifications?.enclosure_type && !!form.specifications?.phase && !!form.specifications?.engine_type,
      kit: (form.kitList || []).length > 0 || (form.kitIds || []).length > 0,
      condition: !!form.condition,
      pricing: !!form.ratePerDay,
      policies: (form.policies || []).length > 0,
    } : {
      details: !!form.brand && !!form.model,
      specs: !!form.sensorSize || Object.keys(form.specifications || {}).length > 0,
      pricing: !!form.ratePerDay,
    })
  };

  const totalChecklistItems = Object.keys(checklist).length;
  const completedCount = Object.values(checklist).filter(Boolean).length;
  const completionPercentage = Math.round((completedCount / totalChecklistItems) * 100);

  const categoryUIConfig = CATEGORY_UI_CONFIGS[categoryCode] || {};

  // Sidebar sections matching the Figma, dynamically filtered/renamed based on category
  const rawSections = isGenerator ? [
    { id: "category", label: "Category", icon: Layers, targetId: "section-category" },
    { id: "kvaRange", label: "kVA Range", icon: Gauge, targetId: "section-category" },
    { id: "details", label: "Brand & Model", icon: Package, targetId: "section-details" },
    { id: "specs", label: "DG Specs", icon: Wrench, targetId: "section-tabs", tab: "specs" },
    { id: "kit", label: "Kit List", icon: CheckSquare, targetId: "section-tabs", tab: "kit" },
    { id: "condition", label: "Condition", icon: CheckSquare, targetId: "section-tabs", tab: "condition" },
    { id: "pricing", label: "Pricing", icon: IndianRupee, targetId: "section-tabs", tab: "pricing" },
    { id: "policies", label: "Policies", icon: Shield, targetId: "section-tabs", tab: "policies" },
  ] : [
    { id: "category", label: "Category", icon: Layers, targetId: "section-category" },
    { id: "details", label: "Camera Body", icon: categoryCode === "camera" ? Camera : Package, targetId: "section-details" },
    { id: "specs", label: "Specifications", icon: Camera, targetId: "section-tabs", tab: "specs" },
    { id: "kit", label: "Kit List", icon: CheckSquare, targetId: "section-tabs", tab: "kit" },
    { id: "inclusions", label: "Free Inclusions", icon: CheckSquare, targetId: "section-tabs", tab: "inclusions" },
    { id: "condition", label: "Condition", icon: CheckSquare, targetId: "section-tabs", tab: "condition" },
    { id: "pricing", label: "Rental Pricing", icon: CheckSquare, targetId: "section-tabs", tab: "pricing" },
  ];

  const sections = rawSections
    .map((sec) => {
      const overrideLabel = categoryUIConfig.sidebarLabelOverrides?.[sec.id];
      if (overrideLabel === "") return null; // hidden
      return {
        ...sec,
        label: overrideLabel || sec.label,
      };
    })
    .filter((sec): sec is NonNullable<typeof sec> => sec !== null);


  const scrollToSection = (secId: string, targetId: string, tabId?: string) => {
    setActiveSection(secId);
    if (tabId) {
      setActiveBottomTab(tabId);
    }

    const container = scrollContainerRef.current;
    if (container) {
      const target = container.querySelector(`#${targetId}`) as HTMLElement | null;
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  };

  const handleInputChange = (field: keyof EquipmentForm, value: any) => {
    setForm((prev) => {
      const next = { ...prev, [field]: value };
      if (field === "brand" || field === "model") {
        next.name = [next.brand, next.model].filter(Boolean).join(" ");
      }
      return next;
    });
  };

  const handleNonNegativeInputChange = (field: keyof EquipmentForm, value: string) => {
    if (value === "") {
      handleInputChange(field, "");
      return;
    }
    const valWithoutMinus = value.replace(/-/g, "");
    const num = parseFloat(valWithoutMinus);
    if (!isNaN(num) && num >= 0) {
      handleInputChange(field, valWithoutMinus);
    }
  };

  const handleInclusionImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setCustomInclusionImage(file);
      setCustomInclusionImageUrl(URL.createObjectURL(file));
    }
  };

  const handleCancelInclusion = () => {
    setCustomInclusionName("");
    setCustomInclusionImage(null);
    setCustomInclusionImageUrl("");
    setInclusionsInputOpen(false);
  };

  const handleAddInclusion = () => {
    if (customInclusionName.trim()) {
      setForm((prev) => ({
        ...prev,
        freeInclusions: [
          ...prev.freeInclusions,
          {
            name: customInclusionName.trim(),
            image: customInclusionImage,
            imageUrl: customInclusionImageUrl,
          },
        ],
      }));
      setCustomInclusionName("");
      setCustomInclusionImage(null);
      setCustomInclusionImageUrl("");
      setInclusionsInputOpen(false);
    }
  };

  const handleRemoveInclusion = async (index: number) => {
    const removed = form.freeInclusions[index];

    if (removed && typeof removed !== "string" && removed.id && detailsData?.id) {
      try {
        const deletePromise = deleteInclusionMutation.mutateAsync({
          equipmentId: detailsData.id,
          itemId: removed.id,
        });
        await toast.promise(deletePromise, {
          loading: "Removing inclusion...",
          success: "Inclusion removed successfully!",
          error: "Failed to remove inclusion.",
        });
      } catch (err) {
        console.error("Failed to delete inclusion item from backend:", err);
        return;
      }
    }

    setForm((prev) => {
      const r = prev.freeInclusions[index];
      if (r && typeof r !== "string" && r.imageUrl) {
        URL.revokeObjectURL(r.imageUrl);
      }
      return {
        ...prev,
        freeInclusions: prev.freeInclusions.filter((_, i) => i !== index),
      };
    });
  };

  const handleSave = async () => {
    await onSave({
      form,
      fieldsData,
      serviceFieldsData,
      photos,
      customGroupItems,
      customBrandMode,
      customModelMode,
      customSpecs,
      editingEquipment: detailsData,
      categories,
    });
  };

  if (!open) return null;

  const visibleBrands = fieldsData?.brands || [];

  const shiftDurationNum = (form.dailyRateShift || "").replace("hrs", "").trim();
  const shiftLabel = shiftDurationNum ? `${shiftDurationNum} Hrs Call sheet` : "Call sheet";

  return (
    <Modal onClose={onClose}>
      <div className="relative z-10 w-full max-w-[1300px] bg-[#f8f9fa] shadow-2xl flex flex-col animate-in zoom-in-95 fade-in duration-200 rounded-2xl h-[90vh]">

        {/* ─── Header ─── */}
        <div className="shrink-0 border-b border-zinc-200 bg-white px-6 py-4 flex items-center justify-between rounded-t-2xl">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-full bg-[#007FFF]/10 flex items-center justify-center">
              <Plus className="h-4 w-4 text-[#007FFF]" />
            </div>
            <div>
              <h2 className="text-[17px] font-bold text-zinc-900 tracking-tight">
                Add Equipment
              </h2>
              <p className="text-[12px] text-zinc-400 mt-0.5">
                Fill in details — the live preview updates as you type
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Completion ring */}
            <div className="flex items-center gap-2">
              <div className="relative w-8 h-8 flex items-center justify-center">
                <svg className="w-8 h-8 transform -rotate-90">
                  <circle cx="16" cy="16" r="12" stroke="#F4F4F5" strokeWidth="3" fill="transparent" />
                  <circle
                    cx="16" cy="16" r="12"
                    stroke="#007FFF" strokeWidth="3" fill="transparent"
                    strokeDasharray={2 * Math.PI * 12}
                    strokeDashoffset={2 * Math.PI * 12 * (1 - completionPercentage / 100)}
                    className="transition-all duration-300"
                  />
                </svg>
                <span className="absolute text-[9px] font-bold text-zinc-600">{completionPercentage}%</span>
              </div>
              <span className="text-[12px] font-medium text-zinc-400">Complete</span>
            </div>

            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-8 text-[12px] border border-zinc-200 text-zinc-600 hover:bg-zinc-50 rounded-lg px-4 gap-1.5"
              onClick={onClose}
            >
              <X className="h-3 w-3" /> Cancel
            </Button>
            <Button
              type="button"
              size="sm"
              className="h-8 text-[12px] bg-[#007FFF] hover:bg-[#0066CC] text-white rounded-lg px-4"
              disabled={!checklist.category || isSaving}
              onClick={handleSave}
            >
              {isSaving ? "Saving..." : "Save Equipment"}
            </Button>
          </div>
        </div>

        {/* ─── Content Body ─── */}
        <div className="flex-1 flex overflow-hidden rounded-b-2xl">

          {/* ─── Left Sidebar ─── */}
          <div className="w-[160px] shrink-0 border-r border-zinc-100 bg-white py-5 px-3 flex flex-col justify-between overflow-y-auto">
            <div>
              <p className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider mb-3 px-2">
                Sections
              </p>
              <div className="space-y-0.5">
                {sections.map((sec) => {
                  const Icon = sec.icon;
                  const isActive = activeSection === sec.id;
                  return (
                    <button
                      key={sec.id}
                      onClick={() => {
                        if (form.subcategoryId || sec.id === "category") {
                          scrollToSection(sec.id, sec.targetId, sec.tab);
                        }
                      }}
                      disabled={!form.subcategoryId && sec.id !== "category"}
                      className={cn(
                        "flex items-center gap-2 w-full text-left px-2.5 py-2 rounded-lg text-[12px] transition-all duration-150",
                        isActive
                          ? "bg-[#007FFF] text-white font-semibold"
                          : "text-zinc-500 hover:bg-zinc-50 hover:text-zinc-700",
                        !form.subcategoryId && sec.id !== "category" && "opacity-40 cursor-not-allowed hover:bg-transparent"
                      )}
                    >
                      <Icon className="h-3.5 w-3.5 shrink-0" />
                      <span className="leading-tight">{sec.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Checklist */}
            <div className="mt-6 border-t border-zinc-100 pt-4">
              <p className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider mb-3 px-2">
                Checklist
              </p>
              <div className="space-y-2.5 px-2">
                {(isGenerator ? [
                  { key: "category", label: "Category" },
                  { key: "kvaRange", label: "kVA Range" },
                  { key: "details", label: "Brand & Model" },
                  { key: "specs", label: "DG Specs" },
                  { key: "kit", label: "Kit List" },
                  { key: "condition", label: "Condition" },
                  { key: "pricing", label: "Pricing" },
                  { key: "policies", label: "Policies" },
                ] : [
                  { key: "category", label: "Category" },
                  { key: "details", label: "Details" },
                  { key: "specs", label: "Specs" },
                  { key: "pricing", label: "Pricing" },
                ]).map((item) => {
                  const isDone = checklist[item.key as keyof typeof checklist];
                  return (
                    <div key={item.key} className="flex items-center gap-2">
                      <div
                        className={cn(
                          "h-4 w-4 rounded-full flex items-center justify-center border",
                          isDone
                            ? "bg-emerald-500 border-transparent text-white"
                            : "border-zinc-300 bg-white"
                        )}
                      >
                        {isDone && <Check className="h-2.5 w-2.5 stroke-[3]" />}
                      </div>
                      <span
                        className={cn(
                          "text-[12px]",
                          isDone ? "text-emerald-600 font-medium" : "text-zinc-400"
                        )}
                      >
                        {item.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* ─── Middle Form ─── */}
          <div
            ref={scrollContainerRef}
            className="flex-1 overflow-y-auto p-6 min-w-0 space-y-5 scroll-smooth bg-white"
            style={{ overscrollBehavior: "contain" }}
          >

            {/* ── CARD 1: Equipment Category ── */}
            <div id="section-category" className="space-y-5">
              <div className="flex items-start gap-3">
                <div className="h-8 w-8 rounded-lg bg-sky-50 flex items-center justify-center">
                  <Layers className="h-4 w-4 text-[#007FFF]" />
                </div>
                <div>
                  <h3 className="text-[16px] font-bold text-[#18181B]">Equipment Category</h3>
                  <p className="text-[12px] text-[#9F9FA9] mt-0.5">Select the type — preview image changes with it</p>
                </div>
              </div>

              {/* CATEGORY label + grid */}
              <div className="space-y-2">
                <span className="text-[12px] font-semibold text-[#71717B] uppercase tracking-wider block mb-2">Category</span>
                {isCategoriesLoading ? (
                  <div className="grid grid-cols-4 gap-3 animate-pulse">
                    {[1, 2, 3, 4, 5, 6, 7].map((i) => (
                      <div key={i} className="h-11 bg-zinc-100 rounded-xl" />
                    ))}
                  </div>
                ) : (
                  <div className="grid grid-cols-4 gap-3">
                    {categories.map((cat) => {
                      const Icon = categoryIcons[cat.code] || Layers;
                      const isSelected = form.categoryId === cat.id;
                      const displayLabel = cat.name;

                      return (
                        <div
                          key={cat.id}
                          onClick={() => {
                            let defaultData: any = {};
                            if (!editingEquipment) {
                              const stored = localStorage.getItem("equipment_category_defaults");
                              if (stored) {
                                try {
                                  const storedMap = JSON.parse(stored);
                                  const defaults = storedMap[cat.code];
                                  if (defaults) {
                                    defaultData = {
                                      gstSlab: defaults.gstSlab,
                                      policies: defaults.policies || [],
                                      operatorCount: defaults.roles?.length ? String(defaults.roles.length) : "",
                                      ratePerOperator: defaults.roles?.[0]?.rate || "",
                                      operatorChargesIncluded: false,
                                    };
                                  }
                                } catch (e) {
                                  console.error("Failed to parse category defaults:", e);
                                }
                              }
                            }
                            setForm((prev) => ({
                              ...prev,
                              categoryId: cat.id,
                              subcategoryId: "",
                              subSubcategoryId: "",
                              brand: "",
                              model: "",
                              name: "",
                              ...defaultData,
                            }));
                            setCustomBrandMode(false);
                            setCustomBrandInput("");
                            setCustomModelMode(false);
                            setCustomModelInput("");
                            setLensAddOption("individual");
                          }}
                          className={cn(
                            "relative px-3 py-3 rounded-xl border flex items-center gap-2.5 cursor-pointer transition-all duration-200 select-none min-h-[46px]",
                            isSelected
                              ? "bg-sky-50 border-[#007FFF] border-2"
                              : "bg-white border-zinc-200/80 hover:border-zinc-300 border-2"
                          )}
                        >
                          <Icon className={cn("h-4 w-4 shrink-0", isSelected ? "text-[#007FFF]" : "text-zinc-400")} />
                          <span className={cn(
                            "text-[13px] leading-tight font-semibold",
                            isSelected ? "text-[#007FFF]" : "text-zinc-650"
                          )}>
                            {displayLabel}
                          </span>

                          {isSelected && (
                            <div className="absolute -top-1.5 -right-1.5 h-[18px] w-[18px] rounded-full bg-[#007FFF] border-2 border-white flex items-center justify-center text-white shadow-sm">
                              <Check className="h-2.5 w-2.5 stroke-[3]" />
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* WHAT WOULD YOU LIKE TO ADD? (For Lens Category) */}
              {isLens && (
                <div className="space-y-2 mt-4">
                  <span className="text-[12px] font-medium text-[#71717B] uppercase tracking-wider block">
                    WHAT WOULD YOU LIKE TO ADD?
                  </span>
                  <div className="grid grid-cols-2 gap-3">
                    {/* Option 1: Individual Lens (Pre-selected) */}
                    <div
                      onClick={() => setLensAddOption("individual")}
                      className={cn(
                        "relative px-3.5 py-3 rounded-xl border flex items-center gap-3 cursor-pointer transition-all duration-200 select-none min-h-[56px]",
                        lensAddOption === "individual"
                          ? "bg-sky-50/50 border-[#007FFF]"
                          : "bg-white border-zinc-200/80 hover:border-zinc-300"
                      )}
                    >
                      <div className={cn(
                        "h-9 w-9 rounded-xl flex items-center justify-center shrink-0 transition-colors",
                        lensAddOption === "individual" ? "bg-sky-100 text-[#007FFF]" : "bg-zinc-100 text-zinc-500"
                      )}>
                        <Aperture className="h-5 w-5" />
                      </div>
                      <div>
                        <h5 className={cn(
                          "text-[13.5px] font-bold leading-tight transition-colors",
                          lensAddOption === "individual" ? "text-[#007FFF]" : "text-zinc-800"
                        )}>
                          Individual Lens
                        </h5>
                        <p className="text-[11.5px] text-zinc-400 mt-0.5 font-normal">Single lens to inventory</p>
                      </div>
                      {lensAddOption === "individual" && (
                        <div className="absolute -top-1.5 -right-1.5 h-[18px] w-[18px] rounded-full bg-[#007FFF] border-2 border-white flex items-center justify-center text-white shadow-sm">
                          <Check className="h-2.5 w-2.5 stroke-[3]" />
                        </div>
                      )}
                    </div>

                    {/* Option 2: Pre-Made Kits */}
                    <div
                      onClick={() => setLensAddOption("premade_kit")}
                      className={cn(
                        "relative px-3.5 py-3 rounded-xl border flex items-center gap-3 cursor-pointer transition-all duration-200 select-none min-h-[56px]",
                        lensAddOption === "premade_kit"
                          ? "bg-purple-50/40 border-[#7C3AED] ring-1 ring-[#7C3AED]/20"
                          : "bg-white border-zinc-200/80 hover:border-zinc-300"
                      )}
                    >
                      <div className={cn(
                        "h-9 w-9 rounded-xl flex items-center justify-center shrink-0 transition-colors",
                        lensAddOption === "premade_kit" ? "bg-purple-100 text-[#7C3AED]" : "bg-zinc-100 text-zinc-500"
                      )}>
                        <Package className="h-5 w-5" />
                      </div>
                      <div>
                        <h5 className={cn(
                          "text-[13.5px] font-bold leading-tight transition-colors",
                          lensAddOption === "premade_kit" ? "text-[#7C3AED]" : "text-zinc-800"
                        )}>
                          Pre-Made Kits
                        </h5>
                        <p className="text-[11.5px] text-zinc-400 mt-0.5 font-normal">Bundle into a rentable kit</p>
                      </div>
                      {lensAddOption === "premade_kit" && (
                        <div className="absolute -top-1.5 -right-1.5 h-[18px] w-[18px] rounded-full bg-[#7C3AED] border-2 border-white flex items-center justify-center text-white shadow-sm">
                          <Check className="h-2.5 w-2.5 stroke-[3]" />
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Purple Alert Notice Bar */}
                  {lensAddOption === "premade_kit" && (
                    <div className="mt-3 p-3 rounded-xl bg-[#F5F0FF] border border-purple-200/60 flex items-center gap-2.5 text-[12.5px] font-medium text-[#7C3AED] animate-in fade-in duration-200">
                      <Package className="h-4 w-4 text-[#7C3AED] shrink-0" />
                      <span>Kit Builder sections are loaded below — name your kit and pick lenses</span>
                    </div>
                  )}
                </div>
              )}

              {/* SUBCATEGORY label + pills/radio-cards */}
              {selectedCategory && selectedCategory.children && selectedCategory.children.length > 0 && categoryCode !== "audio" && (!isLens || lensAddOption === "individual") && (
                <div className="space-y-3">
                  {categoryUIConfig.subcategoryLayout === "radio-cards" ? (
                    <>
                      {(() => {
                        const isStabilizer = categoryCode === "stabilizer_movement" || categoryCode === "stabilizers" || categoryCode === "stabilizer";
                        return (
                          <>
                            <div className="flex items-center gap-2.5">
                              {isStabilizer && (
                                <div className="h-8 w-8 rounded-lg bg-sky-50 border border-sky-100 flex items-center justify-center text-[#007FFF] shrink-0">
                                  <Move className="h-4 w-4" />
                                </div>
                              )}
                              <div>
                                <h4 className="text-[15px] font-bold text-zinc-800">
                                  {categoryCode === "generator"
                                    ? "Diesel Generator"
                                    : isStabilizer
                                    ? "Stabilizer Type"
                                    : "Weight Category"}
                                </h4>
                                <p className="text-[12px] text-zinc-400 mt-0.5">
                                  {categoryCode === "generator"
                                    ? "Select kVA range for your generator listing"
                                    : isStabilizer
                                    ? "Choose the type of stabilizer or movement system"
                                    : "Classification based on DGCA weight regulations"}
                                </p>
                              </div>
                            </div>
                            <span className="text-[12px] font-medium text-[#71717B] uppercase tracking-wider block mt-2">
                              {categoryCode === "generator"
                                ? "Select kVA Range"
                                : isStabilizer
                                ? "Select Stabilizer Type"
                                : "Select Weight Category"}{" "}
                              <span className="text-red-500">*</span>
                            </span>
                            <div className="space-y-3 mt-2">
                              {selectedCategory.children.map((subcat) => {
                                const isSelected = form.subcategoryId === subcat.id;
                                let { title, badge } = parseSubcategoryName(subcat.name);
                                if (categoryCode === "generator" && !badge) {
                                  const lCode = subcat.code.toLowerCase();
                                  if (lCode === "portable") badge = "1 - 19 kVA";
                                  else if (lCode === "medium") badge = "20 - 125 kVA";
                                  else if (lCode === "large") badge = "130 - 250 kVA";
                                  else if (lCode === "high_capacity" || lCode === "high capacity") badge = "260 - 500 kVA";
                                }
                                const desc = categoryCode === "generator"
                                  ? (generatorSubcategoryDescriptions[subcat.code.toLowerCase()] || generatorSubcategoryDescriptions[subcat.code] || subcat.description || "")
                                  : isStabilizer
                                  ? (stabilizerSubcategoryDescriptions[subcat.code.toLowerCase()] || stabilizerSubcategoryDescriptions[subcat.name.toLowerCase()] || stabilizerSubcategoryDescriptions[subcat.code] || subcat.description || "")
                                  : (droneSubcategoryDescriptions[subcat.code] || subcat.description || "");

                                return (
                                  <div
                                    key={subcat.id}
                                    onClick={() => {
                                      setForm((prev) => ({
                                        ...prev,
                                        subcategoryId: subcat.id,
                                        subSubcategoryId: "",
                                        brand: "",
                                        model: "",
                                        name: "",
                                      }));
                                      setCustomBrandMode(false);
                                      setCustomBrandInput("");
                                      setCustomModelMode(false);
                                      setCustomModelInput("");
                                    }}
                                    className={cn(
                                      "flex items-start gap-4 p-4 rounded-xl border cursor-pointer transition-all duration-200 select-none",
                                      isSelected
                                        ? "bg-[#F4F9FF] border-[#007FFF] ring-1 ring-[#007FFF]/10"
                                        : "bg-white border-zinc-200 hover:border-zinc-300"
                                    )}
                                  >
                                    <div className="mt-1 flex items-center justify-center shrink-0">
                                      <div className={cn(
                                        "h-[18px] w-[18px] rounded-full border flex items-center justify-center transition-all duration-200",
                                        isSelected
                                          ? "border-[#007FFF] bg-white"
                                          : "border-zinc-300 bg-white"
                                      )}>
                                        {isSelected && (
                                          <div className="h-2.5 w-2.5 rounded-full bg-[#007FFF]" />
                                        )}
                                      </div>
                                    </div>
                                    <div className="space-y-1">
                                      <div className="flex items-center gap-2">
                                        <span className={cn(
                                          "text-[14px] font-bold transition-colors duration-150",
                                          isSelected ? "text-[#007FFF]" : "text-zinc-800"
                                        )}>{title}</span>
                                        {badge && (
                                          <span className={cn(
                                            "px-2 py-0.5 text-[10px] font-semibold rounded-md border transition-all duration-150",
                                            isSelected
                                              ? "bg-sky-50 text-[#007FFF] border-[#007FFF]/25"
                                              : "text-zinc-500 bg-zinc-100 border-zinc-200/50"
                                          )}>
                                            {badge}
                                          </span>
                                        )}
                                      </div>
                                      {desc && (
                                        <p className={cn(
                                          "text-[12px] leading-relaxed whitespace-pre-line transition-colors duration-150",
                                          isSelected ? "text-zinc-650" : "text-zinc-500"
                                        )}>
                                          {desc}
                                        </p>
                                      )}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </>
                        );
                      })()}
                    </>
                  ) : (
                    <>
                      <span className="text-[12px] font-semibold text-[#71717B] uppercase tracking-wider block mb-2">Subcategory</span>
                      <div className="flex flex-wrap gap-2">
                        {selectedCategory.children.map((subcat) => {
                          const isSelected = form.subcategoryId === subcat.id;
                          return (
                            <button
                              key={subcat.id}
                              type="button"
                              onClick={() => {
                                setForm((prev) => ({
                                  ...prev,
                                  subcategoryId: subcat.id,
                                  subSubcategoryId: "",
                                  brand: "",
                                  model: "",
                                  name: "",
                                }));
                                setCustomBrandMode(false);
                                setCustomBrandInput("");
                                setCustomModelMode(false);
                                setCustomModelInput("");
                              }}
                              className={cn(
                                "px-6 py-2 text-[13px] font-semibold rounded-lg border-2 transition-all duration-150",
                                isSelected
                                  ? "bg-sky-50 border-[#007FFF] text-[#007FFF]"
                                  : "bg-white text-zinc-500 border-zinc-200 hover:bg-zinc-50 hover:text-zinc-600"
                              )}
                            >
                              {subcat.name}
                            </button>
                          );
                        })}
                      </div>
                    </>
                  )}
                </div>
              )}

              {/* SUB-TYPE pills section for non-audio categories when subcategory has children */}
              {selectedSubcategory && selectedSubcategory.children && selectedSubcategory.children.length > 0 && categoryCode !== "audio" && (
                <div className="pt-4 border-t border-zinc-200/80 space-y-3 mt-4">
                  <span className="text-[12px] font-medium text-[#71717B] uppercase tracking-wider block">
                    SUB-TYPE<span className="pl-1 text-red-500">*</span>
                  </span>
                  <div className="flex flex-wrap gap-2.5">
                    {selectedSubcategory.children.map((child: any) => {
                      const isSelected = form.subSubcategoryId === child.id;
                      return (
                        <button
                          key={child.id}
                          type="button"
                          onClick={() => {
                            setForm((prev) => ({
                              ...prev,
                              subSubcategoryId: child.id,
                              brand: "",
                              model: "",
                              name: "",
                            }));
                            setCustomBrandMode(false);
                            setCustomBrandInput("");
                            setCustomModelMode(false);
                            setCustomModelInput("");
                          }}
                          className={cn(
                            "px-5 py-2 text-[13px] font-semibold rounded-lg border-2 transition-all duration-200 select-none",
                            isSelected
                              ? "bg-sky-50 border-[#007FFF] text-[#007FFF] ring-1 ring-[#007FFF]/20 shadow-sm font-bold"
                              : "bg-white text-zinc-600 border-zinc-200 hover:bg-zinc-50 hover:text-zinc-800"
                          )}
                        >
                          {child.name}
                        </button>
                      );
                    })}
                  </div>

                  {selectedSubSubcategory && (
                    <div className="mt-3 p-3 rounded-xl bg-sky-50/80 border border-[#007FFF]/25 flex items-center gap-2 text-[12.5px] text-[#007FFF] font-medium animate-in fade-in duration-150">
                      <Check className="h-4 w-4 stroke-[2.5] text-[#007FFF] shrink-0" />
                      <span>
                        <strong className="font-semibold">{selectedSubcategory.name}</strong>
                        <span className="mx-1.5 opacity-60">→</span>
                        <strong className="font-normal">{selectedSubSubcategory.name}</strong>
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>

            <Separator className="my-4 bg-zinc-200" />

            {/* ── Waiting Placeholder or Pre-Made Kit Builder Form Cards ── */}
            {isLens && lensAddOption === "premade_kit" ? (
              <div className="space-y-8 animate-in fade-in duration-200">
                {/* ── SECTION 1: Kit Identity ── */}
                <div id="section-details" className="space-y-5">
                  <div className="flex items-start gap-3">
                    <div className="h-8 w-8 rounded-lg bg-sky-50 flex items-center justify-center shrink-0">
                      <Package className="h-4 w-4 text-[#007FFF]" />
                    </div>
                    <div>
                      <h3 className="text-[15px] font-bold text-zinc-800">Kit Identity</h3>
                      <p className="text-[12px] text-zinc-400 mt-0.5">Name your lens kit and add an optional description</p>
                    </div>
                  </div>

                  {/* Info Callout Box */}
                  <div className="p-4 rounded-xl bg-sky-50/70 border border-sky-200/80 flex items-start gap-3 text-sky-900">
                    <div className="h-5 w-5 rounded-full bg-sky-100 flex items-center justify-center text-[#007FFF] shrink-0 mt-0.5">
                      <Info className="h-3.5 w-3.5 stroke-[2.5]" />
                    </div>
                    <div className="space-y-0.5">
                      <h5 className="text-[13px] font-bold text-sky-900">Lens Kit Builder</h5>
                      <p className="text-[12px] text-sky-700/90 leading-relaxed">
                        Create a bundled set of individual lenses from your inventory. Combine Cinema and Mirrorless lenses into a single rentable kit with custom pricing.
                      </p>
                    </div>
                  </div>

                  {/* KIT NAME Input */}
                  <div className="space-y-1.5">
                    <label className="text-[12px] font-medium text-[#71717B] uppercase tracking-wider block">
                      KIT NAME<span className="pl-1 text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Cooke S4/i Standard 6-Lens Set"
                      value={form.name}
                      onChange={(e) => handleInputChange("name", e.target.value)}
                      className="w-full h-11 px-3.5 text-[13px] border border-zinc-200 rounded-xl bg-white placeholder-zinc-400 focus:border-[#007FFF] outline-none transition-all"
                    />
                  </div>

                  {/* DESCRIPTION Input */}
                  <div className="space-y-1.5">
                    <label className="text-[12px] font-medium text-[#71717B] uppercase tracking-wider block">
                      DESCRIPTION
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. 18mm, 25mm, 35mm, 50mm, 75mm, 100mm"
                      value={kitDescription}
                      onChange={(e) => setKitDescription(e.target.value)}
                      className="w-full h-11 px-3.5 text-[13px] border border-zinc-200 rounded-xl bg-white placeholder-zinc-400 focus:border-[#007FFF] outline-none transition-all"
                    />
                  </div>
                </div>

                <Separator className="bg-zinc-200" />

                {/* ── SECTION 2: Lens Selection ── */}
                <div id="section-tabs" className="space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="h-8 w-8 rounded-lg bg-purple-50 flex items-center justify-center shrink-0">
                      <Aperture className="h-4 w-4 text-[#7C3AED]" />
                    </div>
                    <div>
                      <h3 className="text-[15px] font-bold text-zinc-800">Lens Selection</h3>
                      <p className="text-[12px] text-zinc-400 mt-0.5">Filter by brand & model, then pick lenses for the kit</p>
                    </div>
                  </div>

                  {/* Sub-header Bar: SELECT LENSES FOR KIT & Clear all */}
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[12px] font-medium text-[#71717B] uppercase tracking-wider">
                      SELECT LENSES FOR KIT
                    </span>
                    {selectedLensIds.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setSelectedLensIds([])}
                        className="text-[12px] font-medium text-zinc-400 hover:text-zinc-600 transition-colors"
                      >
                        Clear all ({selectedLensIds.length})
                      </button>
                    )}
                  </div>

                  {/* Search bar & Subcategory filter pills */}
                  <div className="flex items-center gap-3">
                    {/* Search Input */}
                    <div className="relative flex-1">
                      <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-zinc-400 pointer-events-none" />
                      <input
                        type="text"
                        placeholder="Search lenses by name, brand..."
                        value={lensSearchQuery}
                        onChange={(e) => setLensSearchQuery(e.target.value)}
                        className="w-full h-11 pl-10 pr-4 text-[13px] border border-zinc-200 rounded-xl bg-white placeholder-zinc-400 focus:border-[#007FFF] outline-none transition-all"
                      />
                    </div>

                    {/* Subcategory Filter Pills */}
                    <div className="flex items-center gap-1 bg-zinc-100/80 p-1 rounded-xl shrink-0">
                      <button
                        type="button"
                        onClick={() => setLensSubcategoryFilter("all")}
                        className={cn(
                          "px-4 py-1.5 text-[12px] font-semibold rounded-lg transition-all select-none",
                          lensSubcategoryFilter === "all"
                            ? "bg-[#007FFF] text-white shadow-xs"
                            : "text-zinc-500 hover:text-zinc-800"
                        )}
                      >
                        All
                      </button>
                      {(selectedCategory?.children || []).map((subcat) => {
                        const isSelected = lensSubcategoryFilter.toLowerCase() === subcat.code.toLowerCase() || lensSubcategoryFilter.toLowerCase() === subcat.name.toLowerCase();
                        return (
                          <button
                            key={subcat.id}
                            type="button"
                            onClick={() => setLensSubcategoryFilter(isSelected ? "all" : subcat.code)}
                            className={cn(
                              "px-4 py-1.5 text-[12px] font-semibold rounded-lg transition-all select-none",
                              isSelected
                                ? "bg-[#007FFF] text-white shadow-xs"
                                : "text-zinc-500 hover:text-zinc-800"
                            )}
                          >
                            {subcat.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Brand Filter Pills */}
                  {availableBrands.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-0.5">
                      {availableBrands.map((brandName) => {
                        const isSelected = lensBrandFilter.toLowerCase() === brandName.toLowerCase();
                        return (
                          <button
                            key={brandName}
                            type="button"
                            onClick={() => setLensBrandFilter(isSelected ? "all" : brandName)}
                            className={cn(
                              "px-3.5 py-1 text-[12px] font-medium rounded-lg border transition-all duration-150 select-none",
                              isSelected
                                ? "bg-sky-50 border-[#007FFF] text-[#007FFF] font-semibold shadow-xs"
                                : "bg-white text-zinc-600 border-zinc-200/80 hover:bg-zinc-50 hover:border-zinc-300"
                            )}
                          >
                            {brandName}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* Lens Inventory Item List */}
                  <div className="space-y-2 pt-2">
                    {isInventoryLoading ? (
                      <div className="py-12 flex flex-col items-center justify-center gap-2">
                        <div className="h-5 w-5 border-2 border-[#007FFF] border-t-transparent animate-spin rounded-full" />
                        <span className="text-[12px] text-zinc-400">Loading inventory lenses...</span>
                      </div>
                    ) : filteredInventory.length === 0 ? (
                      <div className="py-12 border border-dashed border-zinc-200 rounded-xl text-center space-y-1.5 bg-zinc-50/50">
                        <Aperture className="h-7 w-7 text-zinc-300 mx-auto" />
                        <h5 className="text-[13.5px] font-bold text-zinc-700">No lenses found</h5>
                        <p className="text-[12px] text-zinc-400">No inventory lenses matched your search or filters.</p>
                      </div>
                    ) : (
                      filteredInventory.map((item: any) => {
                        const isSelected = selectedLensIds.includes(item.id);
                        const dailyRate = getItemDailyRate(item);
                        const subcatName = item.rental_item?.category?.name || item.category?.name || item.category || "Lens";
                        const serialNo = item.serial_number || item.chassis_number || "N/A";
                        const itemName = item.name || `${typeof item.brand === "object" ? item.brand?.name : item.brand || ""} ${typeof item.model === "object" ? item.model?.name : item.model || ""}`.trim() || "Lens Equipment";

                        return (
                          <div
                            key={item.id}
                            onClick={() => {
                              setSelectedLensIds((prev) =>
                                isSelected ? prev.filter((id) => id !== item.id) : [...prev, item.id]
                              );
                            }}
                            className={cn(
                              "p-3.5 rounded-xl border flex items-center justify-between cursor-pointer transition-all duration-200 select-none",
                              isSelected
                                ? "bg-[#F4F9FF] border-[#007FFF] shadow-xs"
                                : "bg-white border-zinc-200 hover:border-zinc-300"
                            )}
                          >
                            <div className="flex items-center gap-3.5">
                              {/* Selection Check Circle */}
                              <div className={cn(
                                "h-5 w-5 rounded-full border flex items-center justify-center shrink-0 transition-all duration-200",
                                isSelected
                                  ? "bg-[#007FFF] border-[#007FFF] text-white"
                                  : "border-zinc-300 bg-white"
                              )}>
                                {isSelected && <Check className="h-3 w-3 stroke-[3]" />}
                              </div>

                              <div className="space-y-1">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className={cn(
                                    "text-[13.5px] font-bold transition-colors",
                                    isSelected ? "text-[#007FFF]" : "text-zinc-800"
                                  )}>
                                    {itemName}
                                  </span>
                                  {/* Status Badge */}
                                  <span className="px-2 py-0.5 text-[10px] font-semibold rounded-md bg-emerald-50 text-emerald-600 border border-emerald-200/60">
                                    Available
                                  </span>
                                  {/* Added Badge if selected */}
                                  {isSelected && (
                                    <span className="px-2 py-0.5 text-[10px] font-semibold rounded-md bg-sky-50 text-[#007FFF] border border-sky-200">
                                      Added
                                    </span>
                                  )}
                                </div>

                                <div className="flex items-center gap-2 text-[11.5px] text-zinc-400">
                                  <span>SN: {serialNo}</span>
                                  <span>•</span>
                                  <span className="px-1.5 py-0.5 text-[10px] font-medium bg-zinc-100 text-zinc-500 rounded">
                                    {subcatName}
                                  </span>
                                  {isSelected && (
                                    <>
                                      <span>•</span>
                                      <span className="text-[#007FFF] font-medium">tap to remove</span>
                                    </>
                                  )}
                                </div>
                              </div>
                            </div>

                            {/* Price on right */}
                            <div className="text-right shrink-0">
                              <span className="text-[14px] font-bold text-zinc-800 block">
                                ₹{dailyRate.toLocaleString("en-IN")}
                              </span>
                              <span className="text-[11px] text-zinc-400">/day</span>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>

                <Separator className="bg-zinc-200" />

                {/* ── SECTION 3: Kit Pricing & KIT SAVINGS INSIGHT ── */}
                <div id="section-pricing" className="space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="h-8 w-8 rounded-lg bg-sky-50 flex items-center justify-center shrink-0">
                      <IndianRupee className="h-4 w-4 text-[#007FFF]" />
                    </div>
                    <div>
                      <h3 className="text-[15px] font-bold text-zinc-800">Kit Pricing</h3>
                      <p className="text-[12px] text-zinc-400 mt-0.5">Set bundled rates for the entire lens kit</p>
                    </div>
                  </div>

                  {/* KIT SAVINGS INSIGHT Box */}
                  <div className="p-4 rounded-2xl border border-emerald-300 bg-[#F2FBF6] border-l-4 border-l-emerald-500 space-y-3">
                    <div className="flex items-center gap-2">
                      <TrendingUp className="h-4 w-4 text-emerald-600" />
                      <span className="text-[11px] font-bold text-emerald-700 tracking-wider uppercase">
                        KIT SAVINGS INSIGHT
                      </span>
                    </div>
                    <p className="text-[11.5px] text-emerald-800/80 leading-relaxed">
                      Shows how much your client saves when renting the full kit together vs. booking each lens separately at its individual rate.
                    </p>

                    {/* 3 Insight Cards */}
                    <div className="grid grid-cols-3 gap-3 pt-1">
                      {/* Individual Total */}
                      <div className="p-3 rounded-xl bg-white border border-emerald-100 space-y-1">
                        <span className="text-[11px] font-medium text-zinc-500 block">Individual Total</span>
                        <div className="flex items-baseline gap-1">
                          <span className="text-[15px] font-bold text-zinc-800">
                            ₹{individualTotal.toLocaleString("en-IN")}
                          </span>
                          <span className="text-[11px] text-zinc-400 font-normal">/ day</span>
                        </div>
                      </div>

                      {/* Kit Rate */}
                      <div className="p-3 rounded-xl bg-sky-50/70 border border-sky-200/80 space-y-1">
                        <span className="text-[11px] font-medium text-[#007FFF] block">Kit Rate</span>
                        <div className="flex items-baseline gap-1">
                          <span className="text-[15px] font-bold text-[#007FFF]">
                            ₹{kitRate.toLocaleString("en-IN")}
                          </span>
                          <span className="text-[11px] text-sky-400 font-normal">/ day</span>
                        </div>
                      </div>

                      {/* You Save */}
                      <div className="p-3 rounded-xl bg-emerald-100/50 border border-emerald-200 space-y-1">
                        <span className="text-[11px] font-medium text-emerald-700 block">You Save</span>
                        <div className="flex items-baseline gap-1.5 flex-wrap">
                          <span className="text-[15px] font-bold text-emerald-700">
                            ₹{savings.toLocaleString("en-IN")}
                          </span>
                          {savingsPercent > 0 && (
                            <span className="px-1.5 py-0.5 text-[10px] font-bold rounded bg-emerald-600 text-white">
                              {savingsPercent}% off
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Pricing Input Fields Grid */}
                  <div className="grid grid-cols-2 gap-4 pt-1">
                    {/* Daily Rate Input */}
                    <div className="p-4 border border-zinc-200 bg-white rounded-xl space-y-3 shadow-xs">
                      <div className="flex flex-col gap-0.5">
                        <div className="flex items-center gap-1.5">
                          <Clock className="h-4 w-4 text-[#007FFF]" />
                          <span className="text-[13px] font-bold text-zinc-800">Daily Rate <span className="text-red-500">*</span></span>
                        </div>
                        <span className="text-[11px] text-zinc-400">Charged per day</span>
                      </div>

                      <div className="relative">
                        <span className="absolute left-3.5 top-2.5 text-[13px] font-bold text-zinc-400">₹</span>
                        <input
                          type="number"
                          placeholder="0"
                          value={form.ratePerDay}
                          onChange={(e) => handleInputChange("ratePerDay", e.target.value)}
                          className="pl-7 pr-14 w-full h-10 text-[13.5px] font-medium border border-zinc-200 rounded-lg bg-white placeholder-zinc-300 focus:border-[#007FFF] outline-none"
                        />
                        <span className="absolute right-3.5 top-3 text-[11px] font-semibold text-zinc-400">/ day</span>
                      </div>

                      <div className="text-[11.5px] text-zinc-500 font-medium pt-1">
                        • Client pays <strong className="text-zinc-800 font-bold">₹{kitRate.toLocaleString("en-IN")}</strong> per day
                      </div>
                    </div>

                    {/* Movie Package Input */}
                    <div className="p-4 border border-zinc-200 bg-white rounded-xl space-y-3 shadow-xs">
                      <div className="flex flex-col gap-0.5">
                        <div className="flex items-center gap-1.5">
                          <Video className="h-4 w-4 text-purple-600" />
                          <span className="text-[13px] font-bold text-zinc-800">Movie Package</span>
                        </div>
                        <span className="text-[11px] text-zinc-400">Fixed price for full shoot</span>
                      </div>

                      <div className="relative">
                        <span className="absolute left-3.5 top-2.5 text-[13px] font-bold text-zinc-400">₹</span>
                        <input
                          type="number"
                          placeholder="0"
                          value={form.moviePackageRate || ""}
                          onChange={(e) => handleInputChange("moviePackageRate", e.target.value)}
                          className="pl-7 pr-4 w-full h-10 text-[13.5px] font-medium border border-zinc-200 rounded-lg bg-white placeholder-zinc-300 focus:border-[#007FFF] outline-none"
                        />
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-[12px] text-zinc-500 font-medium">for</span>
                        <input
                          type="number"
                          placeholder="25"
                          value={form.moviePackageDays || ""}
                          onChange={(e) => handleInputChange("moviePackageDays", e.target.value)}
                          className="w-20 h-8 px-2.5 text-[12.5px] border border-zinc-200 rounded-md bg-white text-center outline-none focus:border-[#007FFF]"
                        />
                        <span className="text-[12px] text-zinc-500 font-medium">days</span>
                      </div>

                      {/* Effective / day Summary Box */}
                      <div className="p-2.5 rounded-lg bg-purple-50 border border-purple-200/60 flex items-center justify-between text-[12px]">
                        <span className="text-purple-700 font-medium">Effective / day</span>
                        <span className="text-[#7C3AED] font-bold text-[13px]">
                          ₹{moviePackageEffectivePerDay.toLocaleString("en-IN")}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : !form.subcategoryId && categoryCode !== "audio" ? (
              <div className="py-20 flex flex-col items-center justify-center text-center space-y-4">
                <div className="h-16 w-16 rounded-2xl bg-sky-50 flex items-center justify-center">
                  <Camera className="h-7 w-7 text-[#007FFF]" />
                </div>
                <div className="space-y-1.5 max-w-[320px]">
                  <h4 className="text-[15px] font-bold text-zinc-800">
                    {categoryCode === "drone"
                      ? "Select a weight category"
                      : categoryCode === "generator"
                      ? "Select a kVA range"
                      : categoryCode === "stabilizer_movement" || categoryCode === "stabilizers" || categoryCode === "stabilizer"
                      ? "Select a stabilizer type"
                      : "Select a camera type"}
                  </h4>
                  <p className="text-[12px] text-zinc-400 leading-relaxed">
                    {categoryCode === "drone"
                      ? "Choose a weight class above to load the specialized form with all the right fields for that drone type."
                      : categoryCode === "generator"
                      ? "Choose a kVA range above to load the specialized form with all the right fields for that generator listing."
                      : categoryCode === "stabilizer_movement" || categoryCode === "stabilizers" || categoryCode === "stabilizer"
                      ? "Choose a stabilizer type above to load the specialized form with all the right fields for that stabilizer listing."
                      : "Choose Cinema or Mirrorless above to load the specialized form with all the right fields for that camera type."}
                  </p>
                </div>
                <span className="text-[10px] font-bold text-zinc-300 tracking-widest">
                  • WAITING FOR SELECTION •
                </span>
              </div>
            ) : showLoader || isFieldsLoading ? (
              <div className="p-8 bg-white flex flex-col items-center justify-center py-20 gap-3">
                <div className="h-6 w-6 border-2 border-[#007FFF] border-t-transparent animate-spin rounded-full" />
                <span className="text-[12px] font-medium text-zinc-400">
                  {showLoader ? "Loading equipment details..." : "Loading dynamic configurations..."}
                </span>
              </div>
            ) : (
              <div className="space-y-5">
                {/* ── CARD 2: Camera Body Selection or Audio Type ── */}
                {categoryCode === "audio" ? (
                  <div id="section-details" className="space-y-6">
                    {/* ── SECTION 1: Audio Type ── */}
                    <div className="space-y-6">
                      <div className="flex items-start gap-3">
                        <div className="h-8 w-8 rounded-lg bg-violet-50 flex items-center justify-center shrink-0">
                          <Mic className="h-4 w-4 text-violet-600" />
                        </div>
                        <div>
                          <h3 className="text-[15px] font-bold text-zinc-800">Section 1 — Audio Type</h3>
                          <p className="text-[12px] text-zinc-400 mt-0.5">Select the type of audio equipment</p>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <span className="text-[12px] font-medium text-[#71717B] uppercase tracking-wider block">
                          EQUIPMENT TYPE<span className="pl-1 text-red-500">*</span>
                        </span>
                        <div className="grid grid-cols-2 gap-3">
                          {selectedCategory?.children?.map((subcat: any) => {
                            const isSelected = form.subcategoryId === subcat.id;
                            const SubcatIcon = (() => {
                              const code = subcat.code;
                              if (code.includes("microphone")) return Mic;
                              if (code.includes("wireless")) return Wind;
                              if (code.includes("monitoring")) return Headphones;
                              if (code.includes("boom") || code.includes("grip")) return Move;
                              return Star;
                            })();

                            return (
                              <div
                                key={subcat.id}
                                onClick={() => {
                                  setForm((prev) => ({
                                    ...prev,
                                    subcategoryId: subcat.id,
                                    subSubcategoryId: "",
                                    brand: "",
                                    model: "",
                                    name: "",
                                  }));
                                  setCustomBrandMode(false);
                                  setCustomBrandInput("");
                                  setCustomModelMode(false);
                                  setCustomModelInput("");
                                }}
                                className={cn(
                                  "relative px-3 py-2.5 rounded-xl border-2 flex items-center gap-3 cursor-pointer transition-all duration-200 select-none min-h-[52px]",
                                  isSelected
                                    ? "bg-violet-50/50 border-[#4F46E5] border-2 ring-1 ring-[#4F46E5]/10"
                                    : "bg-white border-zinc-200 border-2 hover:border-zinc-300"
                                )}
                              >
                                <div className={cn(
                                  "h-7 w-7 rounded-lg flex items-center justify-center shrink-0",
                                  isSelected ? "bg-violet-100/50" : "bg-zinc-100"
                                )}>
                                  <SubcatIcon className={cn("h-4 w-4", isSelected ? "text-violet-600" : "text-zinc-500")} />
                                </div>
                                <span className={cn(
                                  "text-[13px] font-semibold",
                                  isSelected ? "text-violet-700 font-semibold" : "text-[#27272A]"
                                )}>
                                  {subcat.name}
                                </span>

                                {isSelected && (
                                  <div className="absolute -top-1.5 -right-1.5 h-4 w-4 rounded-full bg-[#4F46E5] flex items-center justify-center text-white shadow-sm">
                                    <Check className="h-2.5 w-2.5 stroke-3" />
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {selectedSubcategory && selectedSubcategory.children && selectedSubcategory.children.length > 0 && (
                        <div className="space-y-3 pt-2">
                          <span className="text-[12px] font-medium text-[#71717B] uppercase tracking-wider block">
                            {(() => {
                              const upper = selectedSubcategory.name.toUpperCase();
                              if (upper.includes("WIRELESS AUDIO SYSTEM")) return "SYSTEM TYPE";
                              if (upper.includes("MICROPHONE")) return "MICROPHONE TYPE";
                              if (upper.includes("MONITORING")) return "MONITORING TYPE";
                              if (upper.includes("SPECIALITY")) return "SPECIALITY TYPE";
                              return `${upper} TYPE`;
                            })()}
                            <span className="pl-1 text-red-500">*</span>
                          </span>
                          <div className="flex flex-wrap gap-2">
                            {selectedSubcategory.children.map((child: any) => {
                              const isSelected = form.subSubcategoryId === child.id;
                              return (
                                <button
                                  key={child.id}
                                  type="button"
                                  onClick={() => {
                                    setForm((prev) => ({
                                      ...prev,
                                      subSubcategoryId: child.id,
                                    }));
                                  }}
                                  className={cn(
                                    "px-4 py-1.5 text-[13px] font-medium rounded-lg border-2 transition-all duration-150",
                                    isSelected
                                      ? "bg-violet-50 border-violet-600 text-violet-700 border-2"
                                      : "bg-white text-zinc-500 border-zinc-200 border-2 hover:bg-zinc-50 hover:text-zinc-650"
                                  )}
                                >
                                  {child.name}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* Section 1 Specs from connectivity-sync */}
                      {selectedSubcategory && (() => {
                        const connectivitySyncGroup = fieldsData?.specifications?.find((group: any) => group.code === "connectivity-sync");
                        const items = connectivitySyncGroup?.items || [];
                        if (items.length === 0) return null;

                        return (
                          <div className="space-y-4 pt-2">
                            {items.map((item: any) => {
                              const specCode = item.code;
                              const label = item.name.toUpperCase();
                              const options = item.options || [];
                              const selectedVal = form.specifications?.[specCode] || "";

                              return (
                                <div key={item.id} className="space-y-3">
                                  <span className="text-[12px] font-medium text-[#71717B] uppercase tracking-wider block">
                                    {label}<span className="pl-1 text-red-500">*</span>
                                  </span>
                                  <div className="grid grid-cols-2 gap-3">
                                    {options.map((opt: any) => {
                                      const isSelected = selectedVal === opt.value || selectedVal === opt.id;
                                      const SpecIcon = (() => {
                                        const valUpper = (opt.value || "").toUpperCase();
                                        if (valUpper.includes("WIRED")) return WifiOff;
                                        if (valUpper.includes("WIRELESS")) return Wifi;
                                        if (valUpper.includes("TIMECODE")) return Clock;
                                        return Gauge;
                                      })();

                                      return (
                                        <div
                                          key={opt.id}
                                          onClick={() => {
                                            setForm((prev) => ({
                                              ...prev,
                                              specifications: {
                                                ...prev.specifications,
                                                [specCode]: opt.value,
                                              },
                                            }));
                                          }}
                                          className={cn(
                                            "relative px-4 py-2 rounded-xl border-2 flex items-center gap-3 cursor-pointer transition-all duration-200 select-none min-h-[40px]",
                                            isSelected
                                              ? "bg-violet-50/50 border-[#4F46E5] border-2 ring-1 ring-[#4F46E5]/10 text-violet-700 font-semibold"
                                              : "bg-white border-zinc-200 border-2 hover:border-zinc-300 text-zinc-700 font-medium"
                                          )}
                                        >
                                          <SpecIcon className={cn("h-4 w-4", isSelected ? "text-violet-600" : "text-zinc-400")} />
                                          <span className="text-[13px]">{opt.value}</span>
                                        </div>
                                      );
                                    })}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        );
                      })()}
                    </div>

                    {/* ── SECTION 2: Brand & Model ── */}
                    {selectedSubcategory && (
                      <div className="space-y-6 pt-6 border-t border-zinc-100">
                        <div className="flex items-start gap-3">
                          <div className="h-8 w-8 rounded-lg bg-violet-50 flex items-center justify-center shrink-0">
                            <Box className="h-4 w-4 text-violet-600" />
                          </div>
                          <div>
                            <h3 className="text-[15px] font-bold text-zinc-800">Section 2 — Brand & Model</h3>
                            <p className="text-[12px] text-zinc-400 mt-0.5">Select the manufacturer and model</p>
                          </div>
                        </div>

                        {/* BRAND * */}
                        <div className="space-y-2">
                          <span className="text-[12px] font-medium text-[#71717B] uppercase tracking-wider block">
                            BRAND<span className="pl-1 text-red-500">*</span>
                          </span>
                          <div className="flex flex-wrap gap-2">
                            {visibleBrands.map((b: any) => {
                              const isSelected = form.brand === b.name || form.brand === b.id;
                              return (
                                <button
                                  key={b.id}
                                  type="button"
                                  onClick={() => {
                                    setCustomBrandMode(false);
                                    setCustomBrandInput("");
                                    handleInputChange("brand", b.name);
                                    handleInputChange("model", "");
                                    setCustomModelMode(false);
                                    setCustomModelInput("");
                                  }}
                                  className={cn(
                                    "px-4 py-1.5 text-[13px] font-medium rounded-lg border-2 transition-all duration-150",
                                    isSelected
                                      ? "bg-violet-50 border-violet-600 text-violet-700 border-2"
                                      : "bg-white text-zinc-500 border-zinc-200 border-2 hover:bg-zinc-50 hover:text-zinc-650"
                                  )}
                                >
                                  {b.name}
                                </button>
                              );
                            })}
                            {customBrandMode ? (
                              <div className="px-3 py-1 text-[13px] font-medium rounded-lg border-2 transition-all duration-150 flex items-center gap-1.5 border-violet-600 bg-violet-50 text-violet-700 shadow-xs">
                                <Plus className="h-3 w-3 shrink-0 text-violet-600" />
                                <input
                                  autoFocus
                                  type="text"
                                  placeholder="e.g. RED"
                                  value={customBrandInput}
                                  onChange={(e) => {
                                    setCustomBrandInput(e.target.value);
                                    handleInputChange("brand", e.target.value);
                                    handleInputChange("model", "");
                                    setCustomModelMode(false);
                                    setCustomModelInput("");
                                  }}
                                  className="h-6 w-[80px] border-none bg-transparent p-0 text-[13px] font-medium text-violet-700 placeholder:text-violet-300 focus:outline-none focus:ring-0 shadow-none"
                                />
                                <button
                                  type="button"
                                  onClick={() => {
                                    setCustomBrandMode(false);
                                    setCustomBrandInput("");
                                    handleInputChange("brand", "");
                                    handleInputChange("model", "");
                                    setCustomModelMode(false);
                                    setCustomModelInput("");
                                  }}
                                  className="h-4 w-4 p-0 flex items-center justify-center text-violet-600/60 hover:text-violet-600"
                                >
                                  <X className="h-3 w-3" />
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  setCustomBrandMode(true);
                                  handleInputChange("brand", "");
                                  handleInputChange("model", "");
                                  setCustomModelMode(false);
                                  setCustomModelInput("");
                                }}
                                className="px-4 py-1.5 text-[13px] font-medium rounded-lg border-2 border-dashed bg-white text-violet-600 border-violet-300 hover:border-violet-600 transition-all duration-150"
                              >
                                + Custom
                              </button>
                            )}
                          </div>
                        </div>

                        {/* MODEL / SERIES * */}
                        {(form.brand || customBrandMode) && (
                          (() => {
                            const brandObj = visibleBrands.find((b: any) => b.name === form.brand || b.id === form.brand);
                            const modelsList = brandObj?.models || [];
                            return (
                              <div className="space-y-2">
                                <span className="text-[12px] font-medium text-[#71717B] uppercase tracking-wider block">
                                  MODEL / SERIES<span className="pl-1 text-red-500">*</span>
                                </span>
                                <div className="flex flex-wrap gap-2">
                                  {modelsList.map((m: any) => {
                                    const isSelected = form.model === m.name || form.model === m.id;
                                    return (
                                      <button
                                        key={m.id}
                                        type="button"
                                        onClick={() => {
                                          setCustomModelMode(false);
                                          setCustomModelInput("");
                                          handleInputChange("model", m.name);
                                        }}
                                        className={cn(
                                          "px-4 py-1.5 text-[13px] font-medium rounded-lg border-2 transition-all duration-150",
                                          isSelected
                                            ? "bg-violet-50 border-violet-600 text-violet-700 border-2"
                                            : "bg-white text-zinc-500 border-zinc-200 border-2 hover:bg-zinc-50 hover:text-zinc-650"
                                        )}
                                      >
                                        {m.name}
                                      </button>
                                    );
                                  })}

                                  {customModelMode ? (
                                    <div className="px-3 py-1 text-[13px] font-medium rounded-lg border-2 transition-all duration-150 flex items-center gap-1.5 border-violet-600 bg-violet-50 text-violet-700 shadow-xs">
                                      <Plus className="h-3 w-3 shrink-0 text-violet-600" />
                                      <input
                                        autoFocus
                                        type="text"
                                        placeholder="e.g. EW-D ME2"
                                        value={customModelInput}
                                        onChange={(e) => {
                                          setCustomModelInput(e.target.value);
                                          handleInputChange("model", e.target.value);
                                        }}
                                        className="h-6 w-[120px] border-none bg-transparent p-0 text-[13px] font-medium text-violet-700 placeholder:text-violet-300 focus:outline-none focus:ring-0 shadow-none"
                                      />
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setCustomModelMode(false);
                                          setCustomModelInput("");
                                          handleInputChange("model", "");
                                        }}
                                        className="h-4 w-4 p-0 flex items-center justify-center text-violet-600/60 hover:text-violet-600"
                                      >
                                        <X className="h-3 w-3" />
                                      </button>
                                    </div>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setCustomModelMode(true);
                                        handleInputChange("model", "");
                                      }}
                                      className="px-4 py-1.5 text-[13px] font-medium rounded-lg border-2 border-dashed bg-white text-violet-600 border-violet-300 hover:border-violet-600 transition-all duration-150"
                                    >
                                      + Custom
                                    </button>
                                  )}
                                </div>
                              </div>
                            );
                          })()
                        )}

                        {/* Summary Badge */}
                        {form.brand && form.model && (
                          <div className="p-3.5 bg-[#4F46E5]/5 rounded-xl border border-[#4F46E5]/20 flex items-center gap-2.5 animate-in fade-in duration-150 w-full">
                            <Check className="h-4 w-4 text-[#4F46E5]" />
                            <span className="text-[13px] text-zinc-650">
                              Equipment: <strong className="text-zinc-800 font-bold">{form.brand.toUpperCase()} {form.model.toUpperCase()}</strong>
                            </span>
                          </div>
                        )}
                      </div>
                    )}

                    {/* ── SECTION 3: Technical Specs ── */}
                    {selectedSubcategory && (() => {
                      const specGroups = fieldsData?.specifications?.filter((group: any) => group.code !== "connectivity-sync") || [];
                      if (specGroups.length === 0) return null;

                      return (
                        <div className="space-y-6 pt-6 border-t border-zinc-100">
                          <div className="flex items-start gap-3">
                            <div className="h-8 w-8 rounded-lg bg-violet-50 flex items-center justify-center shrink-0">
                              <SlidersHorizontal className="h-4 w-4 text-violet-600" />
                            </div>
                            <div>
                              <h3 className="text-[15px] font-bold text-zinc-800">Section 3 — Technical Specs</h3>
                              <p className="text-[12px] text-zinc-400 mt-0.5">Audio specifications and capabilities</p>
                            </div>
                          </div>

                          {specGroups.map((group: any) => {
                            const items = group.items || [];
                            if (items.length === 0) return null;

                            return (
                              <div key={group.id || group.code} className="space-y-5">
                                {items.map((item: any) => {
                                  const spec = item.spec_type ? { ...item.spec_type, options: item.spec_type.options || item.options } : item;
                                  const specCode = spec.code;
                                  const label = (spec.name || "").toUpperCase();
                                  const options = spec.options || [];
                                  const selectedVal = form.specifications?.[specCode] || "";

                                  if (options.length === 0) return null;

                                  return (
                                    <div key={spec.id || specCode} className="space-y-2">
                                      <span className="text-[12px] font-medium text-[#71717B] uppercase tracking-wider block">
                                        {label}
                                      </span>
                                      <div className="flex flex-wrap gap-2">
                                        {options.map((opt: any) => {
                                          const isSelected = selectedVal === opt.value || selectedVal === opt.id;
                                          return (
                                            <button
                                              key={opt.id}
                                              type="button"
                                              onClick={() => {
                                                setForm((prev) => ({
                                                  ...prev,
                                                  specifications: {
                                                    ...prev.specifications,
                                                    [specCode]: opt.value,
                                                  },
                                                }));
                                              }}
                                              className={cn(
                                                "px-4 py-1.5 text-[13px] font-medium rounded-lg border-2 transition-all duration-150",
                                                isSelected
                                                  ? "bg-violet-50 border-violet-600 text-violet-700 border-2"
                                                  : "bg-white text-zinc-500 border-zinc-200 border-2 hover:bg-zinc-50 hover:text-zinc-650"
                                              )}
                                            >
                                              {opt.value}
                                            </button>
                                          );
                                        })}
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            );
                          })}
                        </div>
                      );
                    })()}
                  </div>
                ) : (
                  <div id="section-details" className="space-y-3">
                    <div className="flex items-start gap-3">
                      <div className="h-8 w-8 rounded-lg bg-sky-50 flex items-center justify-center">
                        {(() => {
                          const DetailsIcon = categoryCode === "camera" ? Camera : Package;
                          return <DetailsIcon className="h-4 w-4 text-[#007FFF]" />;
                        })()}
                      </div>
                      <div>
                        <h3 className="text-[15px] font-bold text-zinc-800">
                          {categoryUIConfig.sectionHeadingOverrides?.details?.title || "Camera Body Selection"}
                        </h3>
                        <p className="text-[12px] text-zinc-400 mt-0.5">
                          {categoryUIConfig.sectionHeadingOverrides?.details?.subtitle || "Choose brand and model — forms the basis of your listing"}
                        </p>
                      </div>
                    </div>

                    {/* Brand pills */}
                    <div className="space-y-2">
                      <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">Brand <span className="text-red-500">*</span></span>
                      <div className="flex flex-wrap gap-2">
                        {visibleBrands.map((b: any) => {
                          const isSelected = form.brand === b.name || form.brand === b.id;
                          return (
                            <button
                              key={b.id}
                              type="button"
                              onClick={() => {
                                setCustomBrandMode(false);
                                setCustomBrandInput("");
                                handleInputChange("brand", b.name);
                                handleInputChange("model", "");
                                setCustomModelMode(false);
                                setCustomModelInput("");
                              }}
                              className={cn(
                                "px-4 py-1.5 text-[13px] font-semibold rounded-lg border-2 transition-all duration-150",
                                isSelected
                                  ? "bg-sky-50 border-[#007FFF] text-[#007FFF]"
                                  : "bg-white text-zinc-500 border-zinc-200 hover:bg-zinc-50 hover:text-zinc-650"
                              )}
                            >
                              {b.name}
                            </button>
                          );
                        })}
                        {customBrandMode ? (
                          <div className="px-3 py-1 text-[13px] font-semibold rounded-lg border-2 transition-all duration-150 flex items-center gap-1.5 border-[#007FFF] bg-sky-50 text-[#007FFF] shadow-sm ring-1 ring-sky-200/60">
                            <Plus className="h-3 w-3 shrink-0 text-[#007FFF]" />
                            <input
                              autoFocus
                              type="text"
                              placeholder="e.g. RED"
                              value={customBrandInput}
                              onChange={(e) => {
                                setCustomBrandInput(e.target.value);
                                handleInputChange("brand", e.target.value);
                                handleInputChange("model", "");
                                setCustomModelMode(false);
                                setCustomModelInput("");
                              }}
                              className="h-6 w-[80px] border-none bg-transparent p-0 text-[13px] font-semibold text-[#007FFF] placeholder:text-sky-350 focus:outline-none focus:ring-0 shadow-none"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                setCustomBrandMode(false);
                                setCustomBrandInput("");
                                handleInputChange("brand", "");
                                handleInputChange("model", "");
                                setCustomModelMode(false);
                                setCustomModelInput("");
                              }}
                              className="h-4 w-4 p-0 flex items-center justify-center text-[#007FFF]/60 hover:text-[#007FFF]"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setCustomBrandMode(true);
                              handleInputChange("brand", "");
                              handleInputChange("model", "");
                              setCustomModelMode(false);
                              setCustomModelInput("");
                            }}
                            className="px-4 py-1.5 text-[13px] font-semibold rounded-lg border-2 border-dashed bg-white text-[#007FFF] border-[#007FFF]/40 hover:border-[#007FFF] transition-all duration-150"
                          >
                            + Custom
                          </button>
                        )}
                      </div>

                      {/* Brand Info Alert box */}
                      {form.brand && (
                        (() => {
                          const brandObj = visibleBrands.find((b: any) => b.name === form.brand || b.id === form.brand);
                          const desc = brandObj?.description;
                          if (!desc) return null;
                          return (
                            <div className="p-3 bg-sky-50/60 rounded-xl border border-sky-100 flex items-start gap-2.5 animate-in fade-in duration-150">
                              <Info className="h-4 w-4 text-[#007FFF] shrink-0 mt-0.5" />
                              <div>
                                <p className="text-[12px] font-bold text-[#007FFF]">{brandObj?.name || form.brand}</p>
                                <p className="text-[11.5px] text-zinc-500 mt-0.5 leading-relaxed">{desc}</p>
                              </div>
                            </div>
                          );
                        })()
                      )}

                      {/* Model / Series pills */}
                      {(form.brand || customBrandMode) && (
                        (() => {
                          const brandObj = visibleBrands.find((b: any) => b.name === form.brand || b.id === form.brand);
                          const modelsList = brandObj?.models || [];
                          return (
                            <div className="space-y-2">
                              <span className="text-[12px] font-medium text-[#71717B] uppercase tracking-wider block">
                                MODEL / SERIES<span className="pl-1 text-red-500">*</span>
                              </span>
                              <div className="flex flex-wrap gap-2">
                                {modelsList.map((m: any) => {
                                  const isSelected = form.model === m.name || form.model === m.id;
                                  return (
                                    <button
                                      key={m.id}
                                      type="button"
                                      onClick={() => {
                                        setCustomModelMode(false);
                                        setCustomModelInput("");
                                        handleInputChange("model", m.name);
                                      }}
                                      className={cn(
                                        "px-4 py-1.5 text-[13px] font-semibold rounded-lg border-2 transition-all duration-150",
                                        isSelected
                                          ? "bg-sky-50 border-[#007FFF] text-[#007FFF]"
                                          : "bg-white text-zinc-500 border-zinc-200 hover:bg-zinc-50 hover:text-zinc-650"
                                      )}
                                    >
                                      {m.name}
                                    </button>
                                  );
                                })}

                                {customModelMode ? (
                                  <div className="px-3 py-1 text-[13px] font-semibold rounded-lg border-2 transition-all duration-150 flex items-center gap-1.5 border-[#007FFF] bg-sky-50 text-[#007FFF] shadow-sm ring-1 ring-sky-200/60">
                                    <Plus className="h-3 w-3 shrink-0 text-[#007FFF]" />
                                    <input
                                      autoFocus
                                      type="text"
                                      placeholder={categoryCode === "drone" ? "e.g. Inspire 3" : "e.g. Alexa Mini LF"}
                                      value={customModelInput}
                                      onChange={(e) => {
                                        setCustomModelInput(e.target.value);
                                        handleInputChange("model", e.target.value);
                                      }}
                                      className="h-6 w-[120px] border-none bg-transparent p-0 text-[13px] font-semibold text-[#007FFF] placeholder:text-[#9F9FA9] focus:outline-none focus:ring-0 shadow-none"
                                    />
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setCustomModelMode(false);
                                        setCustomModelInput("");
                                        handleInputChange("model", "");
                                      }}
                                      className="h-4 w-4 p-0 flex items-center justify-center text-[#007FFF]/60 hover:text-[#007FFF]"
                                    >
                                      <X className="h-3 w-3" />
                                    </button>
                                  </div>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setCustomModelMode(true);
                                      handleInputChange("model", "");
                                    }}
                                    className="px-4 py-1.5 text-[13px] font-semibold rounded-lg border-2 border-dashed bg-white text-[#007FFF] border-[#007FFF]/40 hover:border-[#007FFF] transition-all duration-150"
                                  >
                                    + Custom
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })()
                      )}

                      {/* Camera Name check summary */}
                      {form.brand && form.model && (
                        <div className="py-2 px-3 bg-[#F0F9FFCC] rounded-[10px] border border-sky-200 flex items-center gap-2.5 animate-in fade-in duration-150 w-full">
                          <Check className="h-4 w-4 text-[#007FFF]" />
                          <span className="text-[12px] text-zinc-650">
                            {categoryCode === "drone" ? "Drone:" : "Camera:"} <strong className="text-[#0069A8] font-semibold">{form.brand.toUpperCase()} {form.model.toUpperCase()}</strong>
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                <Separator className="my-4 bg-zinc-200" />

                {/* ── CARD 3: Specs Tabs & Forms ── */}
                <div id="section-tabs" className="space-y-4">
                  <div className="border-b border-zinc-200 bg-white flex items-center gap-2 px-1">
                    {(() => {
                      const baseTabs = [...equipmentTabs];
                      const filteredTabs = baseTabs.filter(
                        (tab) => !(categoryUIConfig.hiddenTabs || []).includes(tab.id) && !(categoryCode === "audio" && tab.id === "specs")
                      );
                      return filteredTabs.map((tab, index) => {
                        const Icon = tab.icon;
                        const isActive = activeBottomTab === tab.id;
                        return (
                          <React.Fragment key={tab.id}>
                            <button
                              onClick={() => {
                                setActiveBottomTab(tab.id);
                                setActiveSection(tab.id === "inclusions" ? "inclusions" : tab.id);
                              }}
                              className={cn(
                                "flex items-center justify-center gap-1.5 pb-2.5 pt-2 text-[12px] grow font-semibold transition-all border-b-2 outline-none whitespace-nowrap",
                                isActive
                                  ? "border-[#007FFF] text-[#007FFF]"
                                  : "border-transparent text-zinc-400 hover:text-zinc-600"
                              )}
                            >
                              <Icon className="h-3.5 w-3.5" />
                              {tab.label}
                            </button>
                            {index < filteredTabs.length - 1 && <div className="h-3 w-px bg-zinc-200" />}
                          </React.Fragment>
                        );
                      });
                    })()}
                  </div>

                  {/* ── Specs tab ── */}
                  {activeBottomTab === "specs" && (
                    <div className="space-y-5">
                      {fieldsData?.specifications && fieldsData.specifications.length > 0 ? (
                        (() => {
                           const firstSpec = fieldsData.specifications[0];
                           const hasCategories = !!(firstSpec && Array.isArray(firstSpec.categories) && firstSpec.categories.length > 0);
                           const isGrouped = Array.isArray(fieldsData.specifications[0]?.items);
                           
                           const specGroups = (() => {
                             if (!fieldsData?.specifications) return [];
                             let groups = hasCategories ? firstSpec.categories : fieldsData.specifications;
                             if (categoryCode === "audio") {
                               groups = groups.filter((g: any) => g.code !== "connectivity-sync");
                             }
                             return groups;
                           })();

                           const renderSpecInput = (spec: any, val: string, isCustomActive: boolean) => {
                             if (!spec.options || spec.options.length === 0) {
                               const subtext = spec.code === "fuel_consumption" ? "Litres consumed per hour at full load" : "";
                               return (
                                 <div key={spec.id} className="space-y-1.5 col-span-1">
                                   <label className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">{spec.name}</label>
                                   <input
                                     type="text"
                                     placeholder={`e.g. ${spec.name.toLowerCase() === "noise level (db)" || spec.code === "noise_level" ? "50 (dB)" : spec.name.toLowerCase() === "fuel consumption" || spec.code === "fuel_consumption" ? "12 L/hr" : spec.name.toLowerCase() === "weight (kg)" || spec.code === "weight" ? "1700" : spec.name.toLowerCase() === "running hours" || spec.code === "running_hours" ? "10 hr" : "value"}`}
                                     value={val}
                                     onChange={(e) => {
                                       setForm((prev) => ({
                                         ...prev,
                                         specifications: {
                                           ...prev.specifications,
                                           [spec.code]: e.target.value,
                                         },
                                       }));
                                     }}
                                     className="h-10 w-full rounded-lg border border-zinc-200 bg-white px-3 text-[13px] focus:ring-[#007FFF] focus:border-[#007FFF] outline-none"
                                   />
                                   {subtext && <span className="text-[10px] text-zinc-400 mt-0.5 block leading-normal">{subtext}</span>}
                                 </div>
                               );
                             }

                             if (categoryUIConfig.specsLayout === "pills") {
                              return (
                                <div key={spec.id} className="space-y-2 col-span-2">
                                  <label className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider block">{spec.name}</label>
                                  <div className="flex flex-wrap gap-2">
                                    {spec.options?.map((opt: any) => {
                                      const isSelected = val === opt.value;
                                      return (
                                        <button
                                          key={opt.id}
                                          type="button"
                                          onClick={() => {
                                            setCustomSpecs((prev) => ({
                                              ...prev,
                                              [spec.code]: false,
                                            }));
                                            setForm((prev) => ({
                                              ...prev,
                                              ...(spec.code === "sensor_type" && { sensorSize: opt.value }),
                                              ...(spec.code === "recording_format" && { videoFormat: opt.value }),
                                              ...(spec.code === "max_resolution" && { maxResolution: opt.value }),
                                              ...(spec.code === "auto_focus" && { autofocus: opt.value }),
                                              ...(spec.code === "image_stabilization" && { stabilization: opt.value }),
                                              ...(spec.code === "color_profile" && { colorProfile: opt.value }),
                                              ...(spec.code === "lens_mount" && { lensMount: opt.value }),
                                              specifications: {
                                                ...prev.specifications,
                                                [spec.code]: opt.value,
                                              },
                                            }));
                                          }}
                                          className={cn(
                                            "px-3 py-1 text-[12px] h-7 font-semibold rounded-lg border transition-all duration-150 whitespace-nowrap",
                                            isSelected
                                              ? "bg-sky-50 border-[#007FFF] text-[#007FFF]"
                                              : "bg-white text-zinc-500 border-zinc-200 hover:bg-zinc-50 hover:text-zinc-650"
                                          )}
                                        >
                                          {opt.value}
                                        </button>
                                      );
                                    })}
                                  </div>

                                  {isCustomActive && (
                                    <div className="pl-3 border-l-2 border-sky-100 mt-2 animate-in slide-in-from-top-1 duration-150 relative max-w-xs">
                                      <div className="relative flex items-center">
                                        <Input
                                          placeholder={`Enter custom ${spec.name.toLowerCase()}...`}
                                          value={val === "Custom" || val === "custom" ? "" : val}
                                          onChange={(e) => {
                                            const typedVal = e.target.value;
                                            setForm((prev) => ({
                                              ...prev,
                                              ...(spec.code === "sensor_type" && { sensorSize: typedVal }),
                                              ...(spec.code === "recording_format" && { videoFormat: typedVal }),
                                              ...(spec.code === "max_resolution" && { maxResolution: typedVal }),
                                              ...(spec.code === "auto_focus" && { autofocus: typedVal }),
                                              ...(spec.code === "image_stabilization" && { stabilization: typedVal }),
                                              ...(spec.code === "color_profile" && { colorProfile: typedVal }),
                                              ...(spec.code === "lens_mount" && { lensMount: typedVal }),
                                              specifications: {
                                                ...prev.specifications,
                                                [spec.code]: typedVal,
                                              },
                                            }));
                                          }}
                                          className="h-9 pr-8 text-[13px] border-zinc-200 bg-white focus:ring-[#007FFF] !rounded-md"
                                        />
                                        {(val !== "" && val !== "Custom" && val !== "custom") && (
                                          <button
                                            type="button"
                                            onClick={() => {
                                              setForm((prev) => ({
                                                ...prev,
                                                specifications: {
                                                  ...prev.specifications,
                                                  [spec.code]: "",
                                                },
                                              }));
                                            }}
                                            className="absolute right-2.5 text-zinc-400 hover:text-zinc-655"
                                          >
                                            <X className="h-3.5 w-3.5" />
                                          </button>
                                        )}
                                      </div>
                                    </div>
                                  )}
                                </div>
                              );
                            }

                            return (
                              <div key={spec.id} className="space-y-1.5">
                                <label className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">{spec.name}</label>
                                <Select
                                  value={isCustomActive ? "Custom" : val}
                                  onValueChange={(value) => {
                                    const isCustomSelected = value === "Custom" || value === "custom";
                                    setCustomSpecs((prev) => ({
                                      ...prev,
                                      [spec.code]: isCustomSelected,
                                    }));

                                    setForm((prev) => ({
                                      ...prev,
                                      // Legacy compatibility mappings
                                      ...(spec.code === "sensor_type" && { sensorSize: isCustomSelected ? "" : value }),
                                      ...(spec.code === "recording_format" && { videoFormat: isCustomSelected ? "" : value }),
                                      ...(spec.code === "max_resolution" && { maxResolution: isCustomSelected ? "" : value }),
                                      ...(spec.code === "auto_focus" && { autofocus: isCustomSelected ? "" : value }),
                                      ...(spec.code === "image_stabilization" && { stabilization: isCustomSelected ? "" : value }),
                                      ...(spec.code === "color_profile" && { colorProfile: isCustomSelected ? "" : value }),
                                      ...(spec.code === "lens_mount" && { lensMount: isCustomSelected ? "" : value }),
                                      specifications: {
                                        ...prev.specifications,
                                        [spec.code]: isCustomSelected ? "" : value,
                                      },
                                    }));
                                  }}
                                >
                                  <SelectTrigger className="w-full h-10 px-3 rounded-lg border border-zinc-200 bg-white text-[13px] text-zinc-700 focus:ring-[#007FFF]">
                                    <SelectValue placeholder={`Select ${spec.name.toLowerCase()}`} />
                                  </SelectTrigger>
                                  <SelectContent className="z-[200]">
                                    {spec.options?.map((opt: any) => (
                                      <SelectItem key={opt.id} value={opt.value} className="text-[13px]">
                                        {opt.value}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>

                                {isCustomActive && (
                                  <div className="pl-3 border-l-2 border-sky-100 mt-2 animate-in slide-in-from-top-1 duration-150 relative">
                                    <div className="relative flex items-center">
                                      <Input
                                        placeholder={`Enter custom ${spec.name.toLowerCase()}...`}
                                        value={val === "Custom" || val === "custom" ? "" : val}
                                        onChange={(e) => {
                                          const typedVal = e.target.value;
                                          setForm((prev) => ({
                                            ...prev,
                                            // Legacy compatibility mappings
                                            ...(spec.code === "sensor_type" && { sensorSize: typedVal }),
                                            ...(spec.code === "recording_format" && { videoFormat: typedVal }),
                                            ...(spec.code === "max_resolution" && { maxResolution: typedVal }),
                                            ...(spec.code === "auto_focus" && { autofocus: typedVal }),
                                            ...(spec.code === "image_stabilization" && { stabilization: typedVal }),
                                            ...(spec.code === "color_profile" && { colorProfile: typedVal }),
                                            ...(spec.code === "lens_mount" && { lensMount: typedVal }),
                                            specifications: {
                                              ...prev.specifications,
                                              [spec.code]: typedVal,
                                            },
                                          }));
                                        }}
                                        className="h-9 pr-8 text-[13px] border-zinc-200 bg-white focus:ring-[#007FFF] !rounded-lg"
                                      />
                                      {(val !== "" && val !== "Custom" && val !== "custom") && (
                                        <button
                                          type="button"
                                          onClick={() => {
                                            setForm((prev) => ({
                                              ...prev,
                                              specifications: {
                                                ...prev.specifications,
                                                [spec.code]: "",
                                              },
                                            }));
                                          }}
                                          className="absolute right-2.5 text-zinc-400 hover:text-zinc-655"
                                        >
                                          <X className="h-3.5 w-3.5" />
                                        </button>
                                      )}
                                    </div>
                                  </div>
                                )}
                              </div>
                            );
                          };

                          const subtitleLabel = `Technical specs that define the capabilities of the ${selectedSubcategory?.name?.toLowerCase() || selectedCategory?.name?.toLowerCase() || "equipment"}`;

                          if (hasCategories) {
                            const parentTitle = firstSpec.name || "Specifications";
                            const parentSubtitle = firstSpec.description || "";
                            
                            return (
                              <div className="p-5 border border-zinc-100 rounded-2xl bg-white space-y-6">
                                <div className="flex items-start gap-3 m-0">
                                  <div className="h-8 w-8 rounded-lg bg-sky-50 flex items-center justify-center shrink-0">
                                    <Gauge className="h-4 w-4 text-[#007FFF]" />
                                  </div>
                                  <div>
                                    <h3 className="text-[15px] font-bold text-zinc-800">
                                      {parentTitle}
                                    </h3>
                                    <p className="text-[12px] text-zinc-400 mt-0.5">
                                      {parentSubtitle}
                                    </p>
                                  </div>
                                </div>

                                <Separator className="my-3 bg-zinc-200" />

                                <div className="space-y-4">
                                  {firstSpec.categories.map((group: any) => {
                                    const groupName = group.name || "Specifications";
                                    const groupItems = group.items || [];
                                    if (groupItems.length === 0) return null;

                                    const isCameraPayload = group.code === "camera-payload";
                                    const GroupIcon = isCameraPayload ? Camera : Wind;

                                    return (
                                      <div key={group.id} className="p-5 border border-zinc-100 rounded-2xl bg-[#FAFAFA80] space-y-4">
                                        <div className="flex items-center gap-2 text-xs font-bold text-zinc-400 uppercase tracking-wider">
                                          <GroupIcon className="h-3.5 w-3.5 text-[#007FFF]" />
                                          {groupName}
                                        </div>
                                        <div className="grid grid-cols-2 gap-x-5 gap-y-4">
                                          {groupItems.map((item: any) => {
                                            const spec = item.spec_type ? {
                                              ...item.spec_type,
                                              options: item.spec_type.options || item.options
                                            } : item;

                                            const val = form.specifications?.[spec.code] || "";
                                            const isPredefined = spec.options?.some((opt: any) => opt.value === val && opt.value !== "Custom" && opt.value !== "custom");
                                            const isCustomActive = customSpecs[spec.code] || (val !== "" && val !== undefined && !isPredefined);

                                            return renderSpecInput(spec, val, isCustomActive);
                                          })}
                                        </div>
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                            );
                          }

                          if (isGrouped) {
                            return (
                              <div className="space-y-6">
                                {specGroups.map((group: any) => {
                                  const groupName = group.name || "Specifications";
                                  const groupItems = group.items || [];
                                  if (groupItems.length === 0) return null;

                                  const isAllOptionless = groupItems.every((item: any) => !(item.spec_type?.options?.length || item.options?.length));

                                  return (
                                    <div
                                      key={group.id || groupName}
                                      className="p-5 border border-zinc-100 rounded-2xl bg-white space-y-5"
                                    >
                                      <div className="flex items-start gap-3 m-0">
                                        <div className="h-8 w-8 rounded-lg bg-sky-50 flex items-center justify-center shrink-0">
                                          <Gauge className="h-4 w-4 text-[#007FFF]" />
                                        </div>
                                        <div>
                                          <h3 className="text-[15px] font-bold text-zinc-800 capitalize leading-tight">
                                            {groupName.toLowerCase()}
                                          </h3>
                                          <p className="text-[12px] text-zinc-400 mt-0.5">
                                            {subtitleLabel}
                                          </p>
                                        </div>
                                      </div>

                                      <Separator className="my-3 bg-zinc-200" />

                                      <div className="grid grid-cols-2 gap-x-5 gap-y-4">
                                        {groupItems.map((item: any) => {
                                          const spec = item.spec_type ? {
                                            ...item.spec_type,
                                            options: item.spec_type.options || item.options
                                          } : item;

                                          const val = form.specifications?.[spec.code] || "";
                                          const isPredefined = spec.options?.some((opt: any) => opt.value === val && opt.value !== "Custom" && opt.value !== "custom");
                                          const isCustomActive = customSpecs[spec.code] || (val !== "" && val !== undefined && !isPredefined);

                                          return renderSpecInput(spec, val, isCustomActive);
                                        })}
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            );
                          } else {
                            const defaultTitle = `${selectedSubcategory?.name || selectedCategory?.name || "Equipment"} Specifications`;
                            const isAllOptionless = specGroups.every((spec: any) => !spec.options?.length);
                            return (
                              <div className="p-5 border border-zinc-100 rounded-2xl bg-white space-y-5">
                                <div className="flex items-start gap-3 m-0">
                                  <div className="h-8 w-8 rounded-lg bg-sky-50 flex items-center justify-center shrink-0">
                                    <Cpu className="h-4 w-4 text-[#007FFF]" />
                                  </div>
                                  <div>
                                    <h3 className="text-[15px] font-bold text-zinc-800">
                                      {defaultTitle}
                                    </h3>
                                    <p className="text-[12px] text-zinc-400 mt-0.5">
                                      {subtitleLabel}
                                    </p>
                                  </div>
                                </div>

                                <Separator className="my-3 bg-zinc-200" />

                                <div className="grid grid-cols-2 gap-x-5 gap-y-4">
                                  {specGroups.map((spec: any) => {
                                    const val = form.specifications?.[spec.code] || "";
                                    const isPredefined = spec.options?.some((opt: any) => opt.value === val && opt.value !== "Custom" && opt.value !== "custom");
                                    const isCustomActive = customSpecs[spec.code] || (val !== "" && val !== undefined && !isPredefined);

                                    return renderSpecInput(spec, val, isCustomActive);
                                  })}
                                </div>
                              </div>
                            );
                          }
                        })()
                      ) : (
                        <div className="p-5 border border-zinc-100 rounded-2xl bg-white text-center py-10 text-[13px] text-zinc-400">
                          No specifications defined for this category.
                        </div>
                      )}
                      {/* Render features if present */}
                      {/* {fieldsData?.features && fieldsData.features.length > 0 && (
                        <div className="pt-5 border-t border-zinc-100 space-y-4">
                          <div className="flex items-center gap-2">
                            <Zap className="h-4 w-4 text-[#007FFF]" />
                            <h4 className="text-[13px] font-bold text-zinc-800">Monitoring, Power & I/O</h4>
                          </div>
                          <div className="space-y-4">
                            {fieldsData.features.map((group: any) => (
                              <div key={group.id} className="space-y-2">
                                <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">{group.name}</span>
                                <div className="flex flex-wrap gap-2">
                                  {group.features?.map((feat: any) => {
                                    const isSelected = form.featureIds?.includes(feat.id);
                                    return (
                                      <button
                                        key={feat.id}
                                        type="button"
                                        onClick={() => {
                                          setForm((prev) => {
                                            const featureIds = prev.featureIds || [];
                                            const exists = featureIds.includes(feat.id);
                                            return {
                                              ...prev,
                                              featureIds: exists
                                                ? featureIds.filter((id) => id !== feat.id)
                                                : [...featureIds, feat.id],
                                            };
                                          });
                                        }}
                                        className={cn(
                                          "px-4 py-1.5 text-[12px] font-medium rounded-full border transition-all duration-150",
                                          isSelected
                                            ? "bg-[#007FFF]/5 text-[#007FFF] border-[#007FFF] font-semibold"
                                            : "bg-white text-zinc-500 border-zinc-200 hover:bg-zinc-50"
                                        )}
                                      >
                                        + {feat.name}
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )} */}
                    </div>
                  )}

                  {/* ── Kit List tab ── */}
                  {activeBottomTab === "kit" && (
                    <div className="p-5 border border-zinc-100 rounded-2xl bg-white space-y-6">
                      <div className="flex items-start gap-3">
                        <div className="h-8 w-8 rounded-lg bg-sky-50 flex items-center justify-center">
                          <CheckSquare className="h-4 w-4 text-[#007FFF]" />
                        </div>
                        <div>
                          <h3 className="text-[15px] font-bold text-zinc-800">Complete Kit List</h3>
                          <p className="text-[12px] text-zinc-400 mt-0.5">
                            {editingEquipment
                              ? "Build your kit — add items freely"
                              : "Build your kit — add items freely, or pick from suggestions below"}
                          </p>
                        </div>
                      </div>

                      {/* Display Kit Categories dynamically */}
                      {(((fieldsData?.kit || []).filter((g: any) => !deletedPredefinedKitGroupIds.includes(g.id)).length > 0) || customKitCategories.length > 0) ? (
                        <div className="space-y-4">
                          {/* Predefined Categories */}
                          {(fieldsData?.kit || []).filter((group: any) => !deletedPredefinedKitGroupIds.includes(group.id)).map((group: any) => {
                            const groupCustomInput = kitInputs[group.id] || "";

                            const selectedPredefined = group.items?.filter((item: any) =>
                              form.kitIds?.includes(item.id)
                            ) || [];
                            const selectedCustom = customGroupItems[group.id] || [];
                            const addedCount = selectedPredefined.length + selectedCustom.length;

                            return (
                              <div key={group.id} className="p-[17px] border border-[#E4E4E7] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.05),0_1px_2px_-1px_rgba(0,0,0,0.05)] rounded-[14px] space-y-3">
                                <div className="flex items-center justify-between">
                                  <h4 className="text-[13px] font-semibold text-[#27272A]">{group.name}</h4>
                                  <div className="flex items-center gap-2">
                                    {addedCount > 0 && (
                                      <span className="text-[10px] font-semibold bg-[#F4F4F5] border border-[#E4E4E7] text-[#52525C] px-2.5 py-0.5 rounded-full shrink-0">
                                        {addedCount} added
                                      </span>
                                    )}
                                    <button
                                      type="button"
                                      onClick={() => handleDeletePredefinedGroup(group.id, group.items || [])}
                                      className="text-zinc-400 hover:text-red-500 hover:bg-red-50 p-1.5 rounded-md transition-all"
                                    >
                                      <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                  </div>
                                </div>

                                {/* Active tags displays */}
                                {addedCount > 0 && (
                                  <div className="flex flex-wrap gap-2 p-[11px] bg-[#FAFAFA] border border-[#F4F4F5] rounded-[10px]">
                                    {selectedPredefined.map((item: any) => (
                                      <div key={item.id} className="relative bg-white border border-[#D4D4D8] rounded-[10px] px-[11px] py-[5.5px] h-7 flex items-center gap-1.5 text-[12px] font-medium text-[#3F3F47] animate-in zoom-in-95">
                                        <Check className="h-3 w-3 text-[#71717B]" />
                                        <span>{item.name}</span>
                                        <button
                                          type="button"
                                          className="text-[#9F9FA9] hover:text-[#52525C] transition-colors"
                                          onClick={() => handleRemoveKitItem(group.id, item.name, true, item.id)}
                                        >
                                          <X className="h-3 w-3 stroke-[2.5]" />
                                        </button>
                                      </div>
                                    ))}
                                    {selectedCustom.map((itemStr) => (
                                      <div key={itemStr} className="relative bg-white border border-[#D4D4D8] rounded-[10px] px-[11px] py-[5.5px] h-7 flex items-center gap-1.5 text-[12px] font-medium text-[#3F3F47] animate-in zoom-in-95">
                                        <Check className="h-3 w-3 text-[#71717B]" />
                                        <span>{itemStr}</span>
                                        <button
                                          type="button"
                                          className="text-[#9F9FA9] hover:text-[#52525C] transition-colors"
                                          onClick={() => handleRemoveKitItem(group.id, itemStr, false)}
                                        >
                                          <X className="h-3 w-3 stroke-[2.5]" />
                                        </button>
                                      </div>
                                    ))}
                                  </div>
                                )}

                                {/* Input query text add row */}
                                <div className="flex items-center p-[8px] gap-2 h-[46px] bg-[#FAFAFA]/50 border border-[#E4E4E7] rounded-[10px]">
                                  <div className="flex items-center justify-center w-6 h-6 bg-[#F4F4F5] border border-transparent rounded-[8px] text-zinc-500 shrink-0">
                                    <Plus className="w-3 h-3 text-[#71717B]" />
                                  </div>
                                  <input
                                    type="text"
                                    placeholder="Type item name and press Enter..."
                                    value={groupCustomInput}
                                    onChange={(e) => setKitInputs({ ...kitInputs, [group.id]: e.target.value })}
                                    onKeyDown={(e) => {
                                      if (e.key === "Enter" && groupCustomInput.trim()) {
                                        e.preventDefault();
                                        const customItemName = groupCustomInput.trim();
                                        const matchedItem = group.items?.find((item: any) => item.name.toLowerCase() === customItemName.toLowerCase());
                                        handleAddKitItem(group.id, customItemName, matchedItem);
                                        setKitInputs({ ...kitInputs, [group.id]: "" });
                                      }
                                    }}
                                    className="flex-1 h-7 px-2 text-[12px] bg-white border border-[#E4E4E7] shadow-[0_1px_3px_rgba(0,0,0,0.05)] rounded-md placeholder-[#71717B] text-[#18181B] focus:border-[#007FFF] outline-none"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (groupCustomInput.trim()) {
                                        const customItemName = groupCustomInput.trim();
                                        const matchedItem = group.items?.find((item: any) => item.name.toLowerCase() === customItemName.toLowerCase());
                                        handleAddKitItem(group.id, customItemName, matchedItem);
                                        setKitInputs({ ...kitInputs, [group.id]: "" });
                                      }
                                    }}
                                    className="flex items-center justify-center gap-1.5 h-7 px-3 bg-[#EFF6FF] border border-[#8EC5FF] text-[#1447E6] text-[12px] font-medium rounded-[10px] hover:bg-blue-100/55 transition-all shrink-0 w-auto"
                                  >
                                    ✓ Add
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setKitInputs({ ...kitInputs, [group.id]: "" })}
                                    className="flex items-center justify-center h-7 w-auto px-2 bg-[#FEF2F2] border border-[#FFC9C9] text-[#FB2C36] rounded-[10px] hover:bg-red-100/50 transition-all shrink-0"
                                  >
                                    <X className="h-3.5 w-3.5" />
                                  </button>
                                </div>

                                {/* Suggestions pills section */}
                                {!editingEquipment && (
                                  <div className="space-y-2.5">
                                    <div className="flex items-center justify-center gap-3 pt-1">
                                      <div className="flex-1 h-[1px] bg-[#F4F4F5]" />
                                      <span className="text-[11px] font-medium text-[#9F9FA9] tracking-[0.275px] uppercase shrink-0">Suggestions — click to add</span>
                                      <div className="flex-1 h-[1px] bg-[#F4F4F5]" />
                                    </div>
                                    <div className="flex flex-wrap gap-2">
                                      {group.items?.map((item: any) => {
                                        const isSelected = form.kitIds?.includes(item.id) || form.kitList?.includes(item.name) || (customGroupItems[group.id] || []).includes(item.name);
                                        return (
                                          <button
                                            key={item.id}
                                            type="button"
                                            disabled={isSelected}
                                            onClick={() => {
                                              setKitInputs({
                                                ...kitInputs,
                                                [group.id]: item.name,
                                              });
                                            }}
                                            className={cn(
                                              "h-[26.5px] px-3 text-[11px] font-medium rounded-[8px] border transition-all duration-150 shrink-0",
                                              isSelected
                                                ? "bg-[#FAFAFA] opacity-50 border-[#E4E4E7] text-[#9F9FA9] cursor-not-allowed"
                                                : "bg-white border-[#E4E4E7] text-[#9F9FA9] hover:border-zinc-300"
                                            )}
                                          >
                                            + {item.name}
                                          </button>
                                        );
                                      })}
                                    </div>
                                  </div>
                                )}
                              </div>
                            );
                          })}

                          {/* Custom Categories */}
                          {customKitCategories.map((catName) => {
                            const groupCustomInput = kitInputs[catName] || "";
                            const selectedCustom = customGroupItems[catName] || [];
                            const addedCount = selectedCustom.length;

                            return (
                              <div key={catName} className="p-[17px] border border-[#E4E4E7] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.05),0_1px_2px_-1px_rgba(0,0,0,0.05)] rounded-[14px] space-y-3">
                                <div className="flex items-center justify-between">
                                  <div className="flex items-center gap-2">
                                    <h4 className="text-[13px] font-semibold text-[#27272A]">{catName}</h4>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setCustomKitCategories((prev) => prev.filter((name) => name !== catName));
                                        setCustomGroupItems((prev) => {
                                          const next = { ...prev };
                                          delete next[catName];
                                          return next;
                                        });
                                        setForm((prev) => ({
                                          ...prev,
                                          kitList: (prev.kitList || []).filter((name) => !selectedCustom.includes(name)),
                                        }));
                                      }}
                                      className="text-zinc-400 hover:text-red-500 transition-colors p-0.5 rounded"
                                    >
                                      <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                  </div>
                                  {addedCount > 0 && (
                                    <span className="text-[10px] font-semibold bg-[#F4F4F5] border border-[#E4E4E7] text-[#52525C] px-2.5 py-0.5 rounded-full shrink-0">
                                      {addedCount} added
                                    </span>
                                  )}
                                </div>

                                {/* Active tags displays */}
                                {addedCount > 0 && (
                                  <div className="flex flex-wrap gap-2 p-[11px] bg-[#FAFAFA] border border-[#F4F4F5] rounded-[10px]">
                                    {selectedCustom.map((itemStr) => (
                                      <div key={itemStr} className="relative bg-white border border-[#D4D4D8] rounded-[10px] px-[11px] py-[5.5px] h-7 flex items-center gap-1.5 text-[12px] font-medium text-[#3F3F47] animate-in zoom-in-95">
                                        <Check className="h-3 w-3 text-[#71717B]" />
                                        <span>{itemStr}</span>
                                        <button
                                          type="button"
                                          className="text-[#9F9FA9] hover:text-[#52525C] transition-colors"
                                          onClick={() => handleRemoveKitItem(catName, itemStr, false)}
                                        >
                                          <X className="h-3 w-3 stroke-[2.5]" />
                                        </button>
                                      </div>
                                    ))}
                                  </div>
                                )}

                                {/* Input query text add row */}
                                <div className="flex items-center p-[8px] gap-2 h-[46px] bg-[#FAFAFA]/50 border border-[#E4E4E7] rounded-[10px]">
                                  <div className="flex items-center justify-center w-6 h-6 bg-[#F4F4F5] border border-transparent rounded-[8px] text-zinc-500 shrink-0">
                                    <Plus className="w-3 h-3 text-[#71717B]" />
                                  </div>
                                  <input
                                    type="text"
                                    placeholder="Type item name and press Enter..."
                                    value={groupCustomInput}
                                    onChange={(e) => setKitInputs({ ...kitInputs, [catName]: e.target.value })}
                                    onKeyDown={(e) => {
                                      if (e.key === "Enter" && groupCustomInput.trim()) {
                                        e.preventDefault();
                                        handleAddKitItem(catName, groupCustomInput.trim());
                                        setKitInputs({ ...kitInputs, [catName]: "" });
                                      }
                                    }}
                                    className="flex-1 h-7 px-2 text-[12px] bg-white border border-[#E4E4E7] shadow-[0_1px_3px_rgba(0,0,0,0.05)] rounded-md placeholder-[#71717B] text-[#18181B] focus:border-[#007FFF] outline-none"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (groupCustomInput.trim()) {
                                        handleAddKitItem(catName, groupCustomInput.trim());
                                        setKitInputs({ ...kitInputs, [catName]: "" });
                                      }
                                    }}
                                    className="flex items-center justify-center gap-1.5 h-7 px-3 bg-[#EFF6FF] border border-[#8EC5FF] text-[#1447E6] text-[12px] font-medium rounded-[10px] hover:bg-blue-100/55 transition-all shrink-0 w-auto"
                                  >
                                    ✓ Add
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setKitInputs({ ...kitInputs, [catName]: "" })}
                                    className="flex items-center justify-center h-7 w-auto px-2 bg-[#FEF2F2] border border-[#FFC9C9] text-[#FB2C36] rounded-[10px] hover:bg-red-100/50 transition-all shrink-0"
                                  >
                                    <X className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <div className="text-center py-10 text-[13px] text-zinc-400">
                          No kit suggestions loaded.
                        </div>
                      )}

                      {/* Add new Custom Category block */}
                      <div className="pt-2">
                        {showAddCategoryInput ? (
                          <div className="flex gap-2 p-4 border border-dashed border-zinc-200 rounded-xl animate-in slide-in-from-top-1">
                            <Input
                              placeholder="Type custom category name..."
                              value={newCategoryInput}
                              onChange={(e) => setNewCategoryInput(e.target.value)}
                              className="h-9 text-[12.5px]"
                            />
                            <Button
                              type="button"
                              onClick={() => {
                                if (newCategoryInput.trim()) {
                                  setCustomKitCategories([...customKitCategories, newCategoryInput.trim()]);
                                  setNewCategoryInput("");
                                  setShowAddCategoryInput(false);
                                }
                              }}
                              className="h-9 bg-[#007FFF] text-white text-[12px] px-4 shrink-0 rounded-lg"
                            >
                              Add
                            </Button>
                            <Button
                              type="button"
                              variant="outline"
                              onClick={() => setShowAddCategoryInput(false)}
                              className="h-9 text-[12px] shrink-0 rounded-lg"
                            >
                              Cancel
                            </Button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setShowAddCategoryInput(true)}
                            className="w-full h-[38px] border border-dashed border-[#D4D4D8] hover:border-zinc-400 rounded-[10px] flex items-center justify-center gap-2 text-[12px] font-medium text-[#71717B] transition-all bg-transparent"
                          >
                            <Plus className="h-4 w-4" /> Add New Category
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                  {/* ── Media & Free Inclusions tab ── */}
                  {activeBottomTab === "inclusions" && (
                    <div className="space-y-5">
                      {/* Section 1: Media & Photos */}
                      <div className="p-5 border border-zinc-100 rounded-2xl bg-white space-y-5">
                        <div className="flex items-start justify-between">
                          <div className="flex items-start gap-3">
                            <div className="h-8 w-8 rounded-lg bg-sky-50 flex items-center justify-center">
                              <ImageIcon className="h-4 w-4 text-[#007FFF]" />
                            </div>
                            <div>
                              <h3 className="text-[15px] font-bold text-zinc-800">Media & Photos</h3>
                              <p className="text-[12px] text-zinc-400 mt-0.5">Upload images of your generator set</p>
                            </div>
                          </div>

                          <div className="flex items-center gap-3">
                            <span className="text-[11px] font-semibold text-slate-500 tracking-wider uppercase">
                              COUNT
                            </span>
                            <div className="flex items-center gap-1 text-[13px] font-medium text-slate-500 bg-[#F3F4F6] px-3 py-1.5 rounded-full">
                              <span className="text-[#1B242D] font-bold text-[15px]">{photos.length}</span>
                              <span>/ 8</span>
                            </div>
                          </div>
                        </div>

                        {/* File input uploader trigger */}
                        <input
                          id="gallery-upload"
                          type="file"
                          multiple
                          accept="image/*"
                          onChange={handlePhotoUpload}
                          className="hidden"
                          disabled={photos.length >= 8}
                        />

                        <button
                          type="button"
                          disabled={photos.length >= 8}
                          onClick={() => document.getElementById("gallery-upload")?.click()}
                          className={cn(
                            "border border-dashed border-[#D4D4D8] bg-white rounded-2xl p-8 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-zinc-50/70 hover:border-zinc-400 transition-all select-none w-full",
                            photos.length >= 8 ? "opacity-50 cursor-not-allowed pointer-events-none" : ""
                          )}
                        >
                          <div className="h-8 w-8 bg-[#F4F4F5] border border-transparent rounded-[10px] flex items-center justify-center mb-3">
                            <Upload className="h-4 w-4 text-[#71717B]" />
                          </div>
                          <span className="text-[13px] font-bold text-[#27272A]">Click or drag photos to upload</span>
                          <span className="text-[11px] text-[#71717B] mt-1">JPG, PNG, WebP — max 8 photos • Recommended 1200×800px</span>
                        </button>

                        {/* Thumbnail gallery grid */}
                        {photos.length > 0 && (
                          <div className="grid grid-cols-4 gap-3 mt-4 animate-in fade-in duration-200">
                            {photos.map((photo) => (
                              <div
                                key={photo.id}
                                className="relative group/photo rounded-lg overflow-hidden border border-zinc-200 bg-white"
                              >
                                <img
                                  src={photo.url}
                                  alt={photo.name}
                                  className="w-full h-24 object-cover"
                                />

                                <div className="absolute inset-0 bg-black/0 group-hover/photo:bg-black/30 transition-all flex items-center justify-center">
                                  <button
                                    type="button"
                                    onClick={() => setPhotos((prev) => prev.filter((x) => x.id !== photo.id))}
                                    className="opacity-0 group-hover/photo:opacity-100 h-7 w-7 rounded-full bg-white/90 flex items-center justify-center transition-opacity hover:bg-red-50"
                                  >
                                    <Trash2 className="h-3.5 w-3.5 text-red-500" />
                                  </button>
                                </div>

                                <p className="text-[10px] text-zinc-500 px-2 py-1 truncate">
                                  {photo.name}
                                </p>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Photo tips message */}
                        <div className="p-[15px] bg-[#FAFAFA] rounded-[10px] border border-[#F4F4F5]">
                          <p className="text-[12px] text-[#71717B] leading-relaxed">
                            <strong className="text-[#27272A] font-semibold">Photo tips:</strong> Include front, rear, control panel, nameplate, and connection points. The cover photo appears on listing cards and search results.
                          </p>
                        </div>
                      </div>

                      {/* Section 2: Free Inclusions */}
                      <div className="flex flex-col items-start p-4 gap-[10px] w-full border border-zinc-100 rounded-2xl bg-white">
                        {/* Header */}
                        <div className="flex flex-row items-center gap-3 w-full">
                          <div className="flex items-center justify-center w-8 h-8 px-2 rounded-[10px] bg-[#DFF2FE] shrink-0">
                            <Star className="h-4 w-4 text-[#0084D1]" strokeWidth={1.33} />
                          </div>
                          <div className="flex flex-col items-start">
                            <h3 className="text-[16px] font-semibold leading-6 text-[#18181B]">Free Inclusions</h3>
                            <p className="text-[13px] font-normal leading-5 text-[#9F9FA9]">Items provided free with this camera rental</p>
                          </div>
                        </div>

                        <div className="w-full h-px bg-black/10" />

                        {/* Add Free Item Trigger Button (Hidden when form is open) */}
                        {!inclusionsInputOpen ? (
                          <button
                            type="button"
                            onClick={() => setInclusionsInputOpen(true)}
                            className="box-border w-full h-9 flex items-center justify-center gap-1.5 bg-white border border-dashed border-[#74D4FF] rounded-md text-[13px] font-medium leading-5 text-[#0084D1] hover:bg-[#DFF2FE55] transition-colors"
                          >
                            <Plus className="h-3.5 w-3.5 text-[#0084D1]" strokeWidth={1.17} />
                            Add Free Item
                          </button>
                        ) : (
                          /* Add Free Inclusion Form (Shown when form is open) */
                          <div className="relative w-full flex flex-col gap-[20px] p-5 border border-[#0084D1] rounded-md bg-[#FAFAFA4D] animate-in slide-in-from-top-2 duration-200">
                            {/* Close Icon in the upper right */}
                            <button
                              type="button"
                              onClick={handleCancelInclusion}
                              className="absolute top-4 right-4 text-zinc-400 hover:text-zinc-600 transition-colors"
                            >
                              <X className="h-4 w-4" />
                            </button>

                            {/* Header: Circle with Plus & Title */}
                            <div className="flex flex-row items-center gap-2.5 w-full">
                              <div className="flex items-center justify-center w-7 h-7 bg-[#0084D1] rounded-full text-white shrink-0">
                                <Plus className="h-4 w-4 text-white" strokeWidth={3} />
                              </div>
                              <h4 className="text-[15px] font-bold text-[#18181B]">Add Free Inclusion</h4>
                            </div>

                            {/* ITEM NAME Input */}
                            <div className="w-full flex flex-col gap-1.5">
                              <label className="text-[10px] font-bold text-[#71717B] uppercase tracking-wider flex items-center">
                                Item Name <span className="text-red-500 ml-0.5">*</span>
                              </label>
                              <Input
                                placeholder="e.g. Extra Battery, Lens Cap, Memory Card Case"
                                value={customInclusionName}
                                onChange={(e) => setCustomInclusionName(e.target.value)}
                                onKeyDown={(e) => e.key === "Enter" && handleAddInclusion()}
                                className="h-10 rounded-[10px] border-zinc-200 focus-visible:ring-[#0084D1] text-[13px] font-normal leading-5 text-[#18181B] bg-white w-full px-4"
                              />
                            </div>

                            {/* ITEM IMAGE Input */}
                            <div className="w-full flex flex-col gap-1.5">
                              <label className="text-[10px] font-bold text-[#71717B] uppercase tracking-wider">
                                Item Image
                              </label>

                              <input
                                id="inclusion-image-upload"
                                type="file"
                                accept="image/*"
                                onChange={handleInclusionImageChange}
                                className="hidden"
                              />

                              {!customInclusionImageUrl ? (
                                <div className="flex flex-col items-start">
                                  <button
                                    type="button"
                                    onClick={() => document.getElementById("inclusion-image-upload")?.click()}
                                    className="border border-dashed border-[#0084D1] bg-white rounded-[8px] py-2 px-4 flex items-center justify-center gap-2 text-[13px] font-semibold text-[#0084D1] hover:bg-sky-50/20 transition-all select-none cursor-pointer"
                                  >
                                    <ImageIcon className="h-4 w-4 text-[#0084D1]" />
                                    Upload Image
                                  </button>
                                  <span className="text-[11px] text-[#9F9FA9] mt-1.5">
                                    Click to select an image from your computer
                                  </span>
                                </div>
                              ) : (
                                <div className="flex flex-col items-start gap-3 w-full">
                                  {/* The rectangular thumbnail with overlay close button */}
                                  <div className="relative w-[140px] h-[90px] rounded-lg overflow-hidden border border-zinc-200 bg-zinc-50 shadow-sm">
                                    <img
                                      src={customInclusionImageUrl}
                                      alt="Inclusion Preview"
                                      className="w-full h-full object-cover"
                                    />
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setCustomInclusionImage(null);
                                        setCustomInclusionImageUrl("");
                                      }}
                                      className="absolute top-1.5 right-1.5 h-5 w-5 rounded-full bg-red-500 hover:bg-red-600 flex items-center justify-center text-white transition-colors shadow shadow-red-500/20 cursor-pointer"
                                    >
                                      <X className="h-3 w-3 text-white" strokeWidth={3.5} />
                                    </button>
                                  </div>

                                  {/* Change Image button */}
                                  <button
                                    type="button"
                                    onClick={() => document.getElementById("inclusion-image-upload")?.click()}
                                    className="border border-dashed border-[#0084D1] bg-white rounded-[8px] py-2 px-4 flex items-center justify-center gap-2 text-[13px] font-semibold text-[#0084D1] hover:bg-sky-50/20 transition-all select-none cursor-pointer"
                                  >
                                    <ImageIcon className="h-4 w-4 text-[#0084D1]" />
                                    Change Image
                                  </button>

                                  <span className="text-[11px] text-[#9F9FA9]">
                                    Click to select an image from your computer
                                  </span>
                                </div>
                              )}
                            </div>

                            {/* Cancel & Add Item Action Buttons */}
                            <div className="flex flex-row gap-3 mt-2 w-full">
                              <button
                                type="button"
                                onClick={handleCancelInclusion}
                                className="flex-1 h-10 rounded-[10px] border border-[#E4E4E7] bg-white text-[14px] font-bold text-[#18181B] hover:bg-zinc-50 transition-colors"
                              >
                                Cancel
                              </button>
                              <button
                                type="button"
                                disabled={!customInclusionName.trim()}
                                onClick={handleAddInclusion}
                                className={cn(
                                  "flex-1 h-10 rounded-[10px] bg-[#0084D1] text-white text-[14px] font-bold hover:bg-[#006BB3] transition-colors flex items-center justify-center gap-1.5",
                                  !customInclusionName.trim() ? "opacity-50 cursor-not-allowed" : ""
                                )}
                              >
                                <Plus className="h-4 w-4 text-white" strokeWidth={3} />
                                Add Item
                              </button>
                            </div>
                          </div>
                        )}

                        {/* Added Items (Grid of Cards or Empty State) */}
                        {form.freeInclusions.length > 0 ? (
                          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 w-full">
                            {form.freeInclusions.map((inc, index) => {
                              const name = typeof inc === "string" ? inc : inc.name;
                              const imageUrl = typeof inc === "string" ? undefined : (inc.imageUrl || (inc.image ? URL.createObjectURL(inc.image) : undefined));

                              return (
                                <div key={index} className="relative group/inc border border-[#E4E4E7] rounded-xl overflow-hidden bg-white hover:shadow-sm transition-all duration-200 flex flex-col w-full h-[180px]">
                                  {/* Image container with hover delete overlay */}
                                  <div className="relative w-full h-[110px] bg-zinc-50 border-b border-zinc-100 shrink-0 flex items-center justify-center overflow-hidden">
                                    {imageUrl ? (
                                      <img
                                        src={imageUrl}
                                        alt={name}
                                        className="w-full h-full object-cover"
                                      />
                                    ) : (
                                      <ImageIcon className="h-6 w-6 text-zinc-300" />
                                    )}

                                    {/* Dark overlay + centered trash button on hover */}
                                    <div className="absolute inset-0 bg-black/0 group-hover/inc:bg-black/30 transition-all flex items-center justify-center">
                                      <button
                                        type="button"
                                        onClick={() => handleRemoveInclusion(index)}
                                        className="opacity-0 group-hover/inc:opacity-100 h-7 w-7 rounded-full bg-white/90 flex items-center justify-center transition-opacity hover:bg-red-50"
                                        title="Remove inclusion"
                                      >
                                        <Trash2 className="h-3.5 w-3.5 text-red-500" />
                                      </button>
                                    </div>
                                  </div>

                                  {/* Info Content */}
                                  <div className="p-3 flex flex-col justify-between flex-1 min-w-0">
                                    <span className="text-[13px] font-bold text-zinc-800 truncate block w-full">
                                      {name}
                                    </span>

                                    {/* Star & Free indicator */}
                                    <div className="flex items-center gap-1 text-[11px] font-semibold text-[#009966]">
                                      <Star className="h-3 w-3 fill-[#00BC7D] text-[#00BC7D]" />
                                      <span>Free</span>
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        ) : (
                          <div className="box-border w-full h-[135px] flex flex-col items-center justify-center gap-1 bg-[rgba(250,250,250,0.3)] border border-dashed border-[#E4E4E7] rounded-md">
                            <div className="flex items-center justify-center w-10 h-10 px-3 bg-[#DFF2FE] rounded-md">
                              <Star className="h-4 w-4 text-[#0084D1]" strokeWidth={1.33} />
                            </div>
                            <p className="text-[12px] font-medium leading-[18px] text-[#52525C] text-center">No free inclusions added</p>
                            <p className="text-[11px] font-normal leading-4 text-[#9F9FA9] text-center">Click &quot;Add Free Item&quot; to include complimentary items</p>
                          </div>
                        )}
                      </div>

                    </div>
                  )}

                  {/* ── Condition tab ── */}
                  {activeBottomTab === "condition" && (
                    <div className="space-y-6">
                      <div className="p-5 border border-zinc-100 rounded-2xl bg-white space-y-5">
                      <div className="flex items-start gap-3">
                        <div className="h-8 w-8 rounded-lg bg-sky-50 flex items-center justify-center">
                          <Wrench className="h-4 w-4 text-[#007FFF]" />
                        </div>
                        <div>
                          <h3 className="text-[15px] font-bold text-zinc-800">Condition & Usage History</h3>
                          <p className="text-[12px] text-zinc-400 mt-0.5">Current condition, service records, and usage history</p>
                        </div>
                      </div>

                      <div className="space-y-4">
                        {chunkFormFieldRows([
                          <div key="condition" className="space-y-1.5">
                            <label className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">Condition</label>
                            <Select
                              value={form.condition}
                              onValueChange={(value: EquipmentCondition) => handleInputChange("condition", value)}
                            >
                              <SelectTrigger className="h-10 text-[13px] bg-white border border-zinc-200 focus:ring-[#007FFF]">
                                <SelectValue placeholder="Select condition" />
                              </SelectTrigger>
                              <SelectContent className="z-[200]">
                                {equipmentConditionOptions.map(({ value, label }) => (
                                  <SelectItem key={value} value={value} className="text-[13px]">
                                    {label}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>,

                          <div key="serialNo" className="space-y-1.5">
                            <label className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">Serial Number</label>
                            <div className="relative">
                              <span className="absolute left-3 top-3 text-[13.5px] font-bold text-zinc-400">#</span>
                              <Input
                                placeholder="e.g. ALEXA35-12345"
                                value={form.serialNo}
                                onChange={(e) => handleInputChange("serialNo", e.target.value)}
                                className="pl-7 h-10 text-[13px] border-zinc-200 bg-white"
                              />
                            </div>
                          </div>,

                          <div key="handlerOwner" className="space-y-1.5">
                            <label className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">Handler / Owner</label>
                            <Select
                              value={form.handlerOwner || ""}
                              onValueChange={(value) => handleInputChange("handlerOwner", value)}
                            >
                              <SelectTrigger className="h-10 text-[13px] bg-white border border-zinc-200 focus:ring-[#007FFF]">
                                <SelectValue placeholder="Select handler/owner" />
                              </SelectTrigger>
                              <SelectContent className="z-[200]">
                                {handlerOwnerOptions.map(({ value, label }) => (
                                  <SelectItem key={value} value={value} className="text-[13px]">
                                    {label}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>,

                          <div key="sensorChange" className="space-y-1.5">
                            <label className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">Sensor Change</label>
                            <Select
                              value={form.sensorChange || ""}
                              onValueChange={(value) => handleInputChange("sensorChange", value)}
                            >
                              <SelectTrigger className="h-10 text-[13px] bg-white border border-zinc-200 focus:ring-[#007FFF]">
                                <SelectValue placeholder="Select condition" />
                              </SelectTrigger>
                              <SelectContent className="z-[200]">
                                <SelectItem value="Factory Calibrated" className="text-[13px]">Factory Calibrated</SelectItem>
                                <SelectItem value="Replaced" className="text-[13px]">Replaced</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>,

                          <div key="purchaseMonthYear" className="space-y-1.5">
                            <label className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">Purchase Month & Year</label>
                            <Input
                              placeholder="MM/YYYY"
                              value={form.purchaseMonthYear || ""}
                              onChange={(e) => handleInputChange("purchaseMonthYear", e.target.value)}
                              className="h-10 text-[13px] border-zinc-200 bg-white"
                            />
                          </div>,

                          <div key="totalRunningHours" className="space-y-1.5">
                            <label className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">Total Running Hours</label>
                            <Input
                              type="number"
                              placeholder="0"
                              value={form.totalRunningHours || ""}
                              onChange={(e) => handleInputChange("totalRunningHours", e.target.value)}
                              className="h-10 text-[13px] border-zinc-200 bg-white"
                            />
                          </div>,

                          <div key="lastServiceDate" className="space-y-1.5">
                            <label className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">Last Service Date</label>
                            <div className="[&>div]:space-y-0 [&>div>button]:mt-0 [&>div>button]:h-10 [&>div>button]:rounded-lg [&>div>button]:bg-white [&>div>button]:border [&>div>button]:border-zinc-200 [&>div>button]:text-[13px] [&>div>button]:shadow-none [&>div>button]:hover:border-zinc-300">
                              <DatePicker
                                value={form.lastServiceDate || ""}
                                onChange={(value) => handleInputChange("lastServiceDate", value)}
                                placeholder="Select date"
                                maxDate={new Date().toISOString().split("T")[0]}
                                align="auto"
                              />
                            </div>
                          </div>,
                        ]).map((row, rowIdx) => (
                          <div
                            key={rowIdx}
                            className={cn("grid gap-4", row.length === 3 ? "grid-cols-3" : "grid-cols-2")}
                          >
                            {row}
                          </div>
                        ))}
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">Service History / Notes</label>
                        <textarea
                          placeholder="e.g. Sensor cleaned March 2024. Firmware updated to SUP 1.2. All systems functioning perfectly."
                          value={form.serviceHistoryNotes || ""}
                          onChange={(e) => handleInputChange("serviceHistoryNotes", e.target.value)}
                          rows={4}
                          className="w-full p-3.5 rounded-xl border border-zinc-200 bg-white text-[13px] text-zinc-700 outline-none focus:border-[#007FFF] transition-colors"
                        />
                      </div>
                    </div>

                    {categoryCode === "drone" && (
                      <div className="p-5 border border-zinc-100 rounded-2xl bg-white space-y-5">
                        <div className="flex items-start gap-3">
                          <div className="h-8 w-8 rounded-lg bg-orange-50 flex items-center justify-center">
                            <Shield className="h-4 w-4 text-[#F97316]" />
                          </div>
                          <div>
                            <h3 className="text-[15px] font-bold text-zinc-800">Compliance & Registration</h3>
                            <p className="text-[12px] text-zinc-400 mt-0.5">DGCA registration and insurance details</p>
                          </div>
                        </div>

                        <div className="bg-[#FFFDF6] border border-amber-200/60 border-l-4 border-l-[#D97706] rounded-xl p-4 flex gap-3.5 items-start">
                          <div className="h-8 w-8 rounded-lg bg-amber-100/50 flex items-center justify-center shrink-0">
                            <AlertCircle className="h-4 w-4 text-[#D97706]" />
                          </div>
                          <div className="space-y-0.5 mt-0.5">
                            <h4 className="text-[13px] font-bold text-[#B45309] leading-snug">DGCA Compliance Required</h4>
                            <p className="text-[12px] text-zinc-550 leading-relaxed">
                              Small category drones require DGCA Type Certificate, Remote Pilot License (RPL), UAS Operator Permit (UAOP), and flight permission via Digital Sky platform.
                            </p>
                          </div>
                        </div>

                        <div className="space-y-4">
                          <div className="space-y-1.5">
                            <label className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">DGCA Registration No.</label>
                            <Input
                              placeholder="e.g. UA-XXXXXXXX"
                              value={form.dgcaRegistrationNo || ""}
                              onChange={(e) => handleInputChange("dgcaRegistrationNo", e.target.value)}
                              className="h-10 text-[13px] border-zinc-200 bg-white focus:ring-[#007FFF]"
                            />
                          </div>

                          <div className="space-y-1.5">
                            <label className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">UIN (Unique Identification No.)</label>
                            <Input
                              placeholder="e.g. UIN-XXXXXXXX"
                              value={form.uinNo || ""}
                              onChange={(e) => handleInputChange("uinNo", e.target.value)}
                              className="h-10 text-[13px] border-zinc-200 bg-white focus:ring-[#007FFF]"
                            />
                          </div>

                          <div className="space-y-1.5">
                            <label className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">Insurance Provider & Policy</label>
                            <Input
                              placeholder="e.g. New India Assurance - Policy #12345"
                              value={form.insuranceProviderPolicy || ""}
                              onChange={(e) => handleInputChange("insuranceProviderPolicy", e.target.value)}
                              className="h-10 text-[13px] border-zinc-200 bg-white focus:ring-[#007FFF]"
                            />
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                  {/* ── Pricing tab ── */}
                  {activeBottomTab === "pricing" && (
                    <div className="space-y-5">
                      {categoryCode === "generator" ? (
                        <>
                          {/* Generator Pricing Section */}
                          <div className="p-5 border border-zinc-100 rounded-2xl bg-white space-y-5">
                            <div className="flex items-center gap-3 border-b border-zinc-100 pb-4">
                              <div className="h-9 w-9 rounded-full bg-amber-50 flex items-center justify-center shrink-0">
                                <IndianRupee className="h-4.5 w-4.5 text-amber-600" />
                              </div>
                              <div>
                                <h3 className="text-[16px] font-bold text-zinc-900">Pricing & Charges</h3>
                                <p className="text-[12px] text-zinc-400">Vehicle-attached generator rental rates</p>
                              </div>
                            </div>

                            {/* Service Toggle Cards */}
                            <div className="grid grid-cols-2 gap-4 overflow-visible">
                              <div
                                onClick={() => setActiveGeneratorService("with_diesel")}
                                className={generatorDieselServiceCardClass(activeGeneratorService === "with_diesel")}
                              >
                                {activeGeneratorService === "with_diesel" && <GeneratorDieselOptionCheckBadge />}
                                <div className={cn(
                                  "h-9 w-9 rounded-lg flex items-center justify-center shrink-0",
                                  activeGeneratorService === "with_diesel" ? "bg-orange-100/80" : "bg-zinc-50"
                                )}>
                                  <Fuel className={cn(
                                    "h-4 w-4",
                                    activeGeneratorService === "with_diesel" ? "text-[#FF6600]" : "text-zinc-400"
                                  )} />
                                </div>
                                <div className="space-y-0.5 min-w-0">
                                  <h4 className={cn(
                                    "text-[13px] font-bold",
                                    activeGeneratorService === "with_diesel" ? "text-[#FF6600]" : "text-zinc-700"
                                  )}>With Diesel</h4>
                                  <p className="text-[11.5px] text-zinc-400">Diesel included in rental</p>
                                </div>
                              </div>

                              <div
                                onClick={() => setActiveGeneratorService("with_out_diesel")}
                                className={generatorDieselServiceCardClass(activeGeneratorService === "with_out_diesel")}
                              >
                                {activeGeneratorService === "with_out_diesel" && <GeneratorDieselOptionCheckBadge />}
                                <div className={cn(
                                  "h-9 w-9 rounded-lg flex items-center justify-center shrink-0",
                                  activeGeneratorService === "with_out_diesel" ? "bg-orange-100/80" : "bg-zinc-50"
                                )}>
                                  <Zap className={cn(
                                    "h-4 w-4",
                                    activeGeneratorService === "with_out_diesel" ? "text-[#FF6600]" : "text-zinc-400"
                                  )} />
                                </div>
                                <div className="space-y-0.5 min-w-0">
                                  <h4 className={cn(
                                    "text-[13px] font-bold",
                                    activeGeneratorService === "with_out_diesel" ? "text-[#FF6600]" : "text-zinc-700"
                                  )}>Without Diesel</h4>
                                  <p className="text-[11.5px] text-zinc-400">Production arranges diesel</p>
                                </div>
                              </div>
                            </div>

                            {/* Side-by-Side Rate Columns */}
                            <div className="grid grid-cols-2 gap-5">
                              {/* Daily Rate Column */}
                              {(() => {
                                const dailyVal = activeGeneratorService === "with_diesel" ? form.ratePerDay_with_diesel : form.ratePerDay_with_out_diesel;
                                const shiftVal = activeGeneratorService === "with_diesel" ? form.dailyRateShift_with_diesel : form.dailyRateShift_with_out_diesel;
                                const shiftTitle = formatGeneratorShiftTitleLabel(shiftVal);
                                const setShift = (value: string) => {
                                  const key = activeGeneratorService === "with_diesel" ? "dailyRateShift_with_diesel" : "dailyRateShift_with_out_diesel";
                                  handleInputChange(key, value);
                                  if (activeGeneratorService === "with_diesel") {
                                    handleInputChange("dailyRateShift", value);
                                  }
                                };
                                const isCustomShift =
                                  shiftVal === "" ||
                                  (!GENERATOR_SHIFT_PRESETS.includes(shiftVal as (typeof GENERATOR_SHIFT_PRESETS)[number]) &&
                                    shiftVal !== undefined);

                                return (
                                  <div className="p-5 border border-zinc-200/80 bg-white rounded-2xl space-y-4 shadow-sm flex flex-col justify-between">
                                    <div className="space-y-4">
                                      <div className="flex items-start gap-2.5">
                                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-50">
                                          <Clock className="h-4 w-4 text-amber-600" />
                                        </div>
                                        <div className="flex flex-col gap-0.5 min-w-0">
                                          <span className="text-[13px] font-bold text-zinc-800">
                                            Daily Rate <span className="text-zinc-400 font-normal">({shiftTitle})</span> <span className="text-red-500">*</span>
                                          </span>
                                          <span className="text-[11px] text-zinc-400">Per day charge</span>
                                        </div>
                                      </div>
                                      <div className="relative flex items-center border border-zinc-200 rounded-xl h-11 bg-white px-3 focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500">
                                        <span className="text-[13px] font-bold text-zinc-400 mr-2">₹</span>
                                        <input
                                          type="number"
                                          min="0"
                                          placeholder="0"
                                          value={dailyVal || ""}
                                          onChange={(e) => {
                                            const key = activeGeneratorService === "with_diesel" ? "ratePerDay_with_diesel" : "ratePerDay_with_out_diesel";
                                            handleNonNegativeInputChange(key, e.target.value);
                                            if (activeGeneratorService === "with_diesel") {
                                              handleNonNegativeInputChange("ratePerDay", e.target.value);
                                            }
                                          }}
                                          className="w-full h-full text-[13px] font-bold text-zinc-800 bg-transparent placeholder-zinc-300 outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                        />
                                        <span className="text-[11.5px] font-medium text-zinc-400 shrink-0 ml-2">/ day</span>
                                      </div>
                                      <div className="space-y-1.5 pt-1">
                                        <span className="text-[11px] font-medium text-zinc-500">Shift Duration (Hours)</span>
                                        <div className="flex flex-wrap items-center gap-1.5">
                                          {GENERATOR_SHIFT_PRESETS.map((shift) => {
                                            const isSelected = shiftVal === shift;
                                            return (
                                              <button
                                                key={shift}
                                                type="button"
                                                onClick={() => setShift(shift)}
                                                className={cn(
                                                  "h-8 rounded-xl px-3 text-[12px] font-semibold transition-all",
                                                  isSelected
                                                    ? "border-2 border-blue-500 bg-blue-50/80 text-blue-600 shadow-sm"
                                                    : "border border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 hover:bg-zinc-50"
                                                )}
                                              >
                                                {shift}
                                              </button>
                                            );
                                          })}
                                          {isCustomShift ? (
                                            <div className="h-8 rounded-xl border-2 border-blue-500 bg-blue-50/80 text-blue-600 px-3 text-[12px] font-semibold transition-all flex items-center gap-1.5 shadow-sm">
                                              <Plus className="h-3 w-3 shrink-0" />
                                              <input
                                                autoFocus
                                                type="number"
                                                min={1}
                                                max={48}
                                                placeholder="e.g. 16"
                                                value={(shiftVal || "").replace("hrs", "")}
                                                onChange={(e) => setShift(e.target.value ? `${e.target.value}hrs` : "")}
                                                className="h-6 w-[52px] border-none bg-transparent p-0 text-[12px] font-bold text-blue-700 placeholder:text-blue-400 focus:outline-none focus:ring-0 shadow-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                              />
                                              <span className="text-[11px] text-blue-500">hrs</span>
                                              <button
                                                type="button"
                                                onClick={() => setShift("24hrs")}
                                                className="h-5 w-5 p-0 flex items-center justify-center text-blue-400 hover:text-blue-600 hover:bg-transparent"
                                              >
                                                <X className="h-3 w-3" />
                                              </button>
                                            </div>
                                          ) : (
                                            <button
                                              type="button"
                                              onClick={() => setShift("")}
                                              className="h-8 rounded-xl border border-dashed border-zinc-300 px-3 text-[12px] font-medium transition-all flex items-center gap-1 text-zinc-400 hover:border-blue-300 hover:text-blue-600 hover:bg-blue-50/30"
                                            >
                                              <Plus className="h-3 w-3" />
                                              Custom
                                            </button>
                                          )}
                                        </div>
                                        <p className="text-[11px] text-zinc-400 mt-1">Standard working hours per shooting day</p>
                                      </div>
                                    </div>

                                    {/* Operator Charges Badge */}
                                    {form.operatorChargesIncluded && (
                                      <div className="mt-3 p-2.5 rounded-xl border border-emerald-200/80 bg-[#E6F8F0] text-emerald-700 flex items-center gap-2 text-[12px] font-semibold transition-all">
                                        <Users className="h-4 w-4 shrink-0" />
                                        <span>Operator Charges Included</span>
                                      </div>
                                    )}
                                  </div>
                                );
                              })()}

                              {/* Movie Package Column */}
                              {(() => {
                                const movieVal = activeGeneratorService === "with_diesel" ? form.moviePackageRate_with_diesel : form.moviePackageRate_with_out_diesel;
                                const daysVal = activeGeneratorService === "with_diesel" ? form.moviePackageDays_with_diesel : form.moviePackageDays_with_out_diesel;
                                const packageTitle = formatGeneratorPackageTitleLabel(daysVal);
                                const setPackageDays = (value: string) => {
                                  const key = activeGeneratorService === "with_diesel" ? "moviePackageDays_with_diesel" : "moviePackageDays_with_out_diesel";
                                  handleInputChange(key, value);
                                  if (activeGeneratorService === "with_diesel") {
                                    handleInputChange("moviePackageDays", value);
                                  }
                                };
                                const isCustomDays =
                                  daysVal === "" ||
                                  (!GENERATOR_PACKAGE_DAY_PRESETS.includes(daysVal as (typeof GENERATOR_PACKAGE_DAY_PRESETS)[number]) &&
                                    daysVal !== undefined);

                                return (
                                  <div className="p-5 border border-zinc-200/80 bg-white rounded-2xl space-y-4 shadow-sm flex flex-col justify-between">
                                    <div className="space-y-4">
                                      <div className="flex items-start gap-2.5">
                                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-50">
                                          <Layers className="h-4 w-4 text-[#007FFF]" />
                                        </div>
                                        <div className="flex flex-col gap-0.5 min-w-0">
                                          <span className="text-[13px] font-bold text-zinc-800">Movie Package <span className="text-zinc-400 font-normal">({packageTitle})</span></span>
                                          <span className="text-[11px] text-zinc-400">Full shoot flat rate</span>
                                        </div>
                                      </div>
                                      <div className="relative flex items-center border border-zinc-200 rounded-xl h-11 bg-white px-3 focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500">
                                        <span className="text-[13px] font-bold text-zinc-400 mr-2">₹</span>
                                        <input
                                          type="number"
                                          min="0"
                                          placeholder="0"
                                          value={movieVal || ""}
                                          onChange={(e) => {
                                            const key = activeGeneratorService === "with_diesel" ? "moviePackageRate_with_diesel" : "moviePackageRate_with_out_diesel";
                                            handleNonNegativeInputChange(key, e.target.value);
                                            if (activeGeneratorService === "with_diesel") {
                                              handleNonNegativeInputChange("moviePackageRate", e.target.value);
                                            }
                                          }}
                                          className="w-full h-full text-[13px] font-bold text-zinc-800 bg-transparent placeholder-zinc-300 outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                        />
                                        <span className="text-[11.5px] font-semibold text-zinc-400 shrink-0 ml-2">/ pkg</span>
                                      </div>
                                      <div className="space-y-1.5 pt-1">
                                        <span className="text-[11px] font-medium text-zinc-500">Package Duration (Days)</span>
                                        <div className="flex flex-wrap items-center gap-1.5">
                                          {GENERATOR_PACKAGE_DAY_PRESETS.map((days) => {
                                            const isSelected = daysVal === days;
                                            return (
                                              <button
                                                key={days}
                                                type="button"
                                                onClick={() => setPackageDays(days)}
                                                className={cn(
                                                  "h-8 rounded-xl px-3 text-[12px] font-semibold transition-all",
                                                  isSelected
                                                    ? "border-2 border-blue-500 bg-blue-50/80 text-blue-600 shadow-sm"
                                                    : "border border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 hover:bg-zinc-50"
                                                )}
                                              >
                                                {days}
                                              </button>
                                            );
                                          })}
                                          {isCustomDays ? (
                                            <div className="h-8 rounded-xl border-2 border-blue-500 bg-blue-50/80 text-blue-600 px-3 text-[12px] font-semibold transition-all flex items-center gap-1.5 shadow-sm">
                                              <Plus className="h-3 w-3 shrink-0" />
                                              <input
                                                autoFocus
                                                type="number"
                                                min={1}
                                                max={365}
                                                placeholder="e.g. 60"
                                                value={(daysVal || "").replace(" days", "")}
                                                onChange={(e) => setPackageDays(e.target.value ? `${e.target.value} days` : "")}
                                                className="h-6 w-[52px] border-none bg-transparent p-0 text-[12px] font-bold text-blue-700 placeholder:text-blue-400 focus:outline-none focus:ring-0 shadow-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                              />
                                              <span className="text-[11px] text-blue-500">days</span>
                                              <button
                                                type="button"
                                                onClick={() => setPackageDays("45 days")}
                                                className="h-5 w-5 p-0 flex items-center justify-center text-blue-400 hover:text-blue-600 hover:bg-transparent"
                                              >
                                                <X className="h-3 w-3" />
                                              </button>
                                            </div>
                                          ) : (
                                            <button
                                              type="button"
                                              onClick={() => setPackageDays("")}
                                              className="h-8 rounded-xl border border-dashed border-zinc-300 px-3 text-[12px] font-medium transition-all flex items-center gap-1 text-zinc-400 hover:border-blue-300 hover:text-blue-600 hover:bg-blue-50/30"
                                            >
                                              <Plus className="h-3 w-3" />
                                              Custom
                                            </button>
                                          )}
                                        </div>
                                        <p className="text-[11px] text-zinc-400 mt-1">Total shooting days included in package</p>
                                      </div>
                                    </div>

                                    {/* Operator Charges Badge */}
                                    {form.operatorChargesIncluded && (
                                      <div className="mt-3 p-2.5 rounded-xl border border-emerald-200/80 bg-[#E6F8F0] text-emerald-700 flex items-center gap-2 text-[12px] font-semibold transition-all">
                                        <Users className="h-4 w-4 shrink-0" />
                                        <span>Operator Charges Included</span>
                                      </div>
                                    )}
                                  </div>
                                );
                              })()}
                            </div>
                          </div>

                          {/* Operator Charges Container */}
                          <div className={cn(
                            "p-5 border rounded-2xl space-y-4 transition-all duration-200",
                            form.operatorChargesIncluded
                              ? "border-emerald-300 bg-[#F4FCF8]"
                              : "border-orange-200 bg-orange-50/20"
                          )}>
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                <div className={cn(
                                  "h-9 w-9 rounded-xl flex items-center justify-center shrink-0",
                                  form.operatorChargesIncluded ? "bg-emerald-100 text-emerald-600" : "bg-orange-100 text-orange-600"
                                )}>
                                  <Users className="h-4.5 w-4.5" />
                                </div>
                                <div className="space-y-0.5">
                                  <h4 className="text-[13.5px] font-bold text-zinc-900">Operator charges included in Daily Rate & Movie Package?</h4>
                                  <p className="text-[11.5px] text-zinc-400">Select whether operator costs are bundled into your pricing</p>
                                </div>
                              </div>

                              <div className="flex bg-white p-1 rounded-xl border border-zinc-200/80 w-28 shrink-0 shadow-sm">
                                <button
                                  type="button"
                                  onClick={() => handleInputChange("operatorChargesIncluded", true)}
                                  className={cn(
                                    "flex-1 py-1.5 text-[12px] font-bold rounded-lg transition-all",
                                    form.operatorChargesIncluded
                                      ? "bg-[#00B87C] text-white shadow-sm"
                                      : "text-zinc-600 hover:text-zinc-800"
                                  )}
                                >
                                  Yes
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleInputChange("operatorChargesIncluded", false)}
                                  className={cn(
                                    "flex-1 py-1.5 text-[12px] font-bold rounded-lg transition-all",
                                    !form.operatorChargesIncluded
                                      ? "bg-[#FF6600] text-white shadow-sm"
                                      : "text-zinc-600 hover:text-zinc-800"
                                  )}
                                >
                                  No
                                </button>
                              </div>
                            </div>

                            {form.operatorChargesIncluded ? (
                              <div className="space-y-3 animate-in fade-in duration-200">
                                <div className="p-3 bg-[#E6F8F0] text-emerald-800 border border-emerald-200/60 rounded-xl flex items-center gap-2.5 text-[12px] font-semibold">
                                  <Check className="h-4 w-4 shrink-0 text-emerald-600" />
                                  <span>Operator charges per call sheet are included in the Daily Rate & Movie Package</span>
                                </div>

                                <div className="flex items-center justify-between p-3.5 bg-white border border-emerald-200/80 rounded-xl shadow-sm">
                                  <div className="flex items-center gap-2">
                                    <Users className="h-4 w-4 text-emerald-600" />
                                    <span className="text-[12.5px] font-semibold text-zinc-800">How many operators will handle this equipment?</span>
                                  </div>
                                  <div className="flex items-center gap-2 shrink-0">
                                    <input
                                      type="number"
                                      min="0"
                                      placeholder="2"
                                      value={form.operatorCount || ""}
                                      onChange={(e) => handleNonNegativeInputChange("operatorCount", e.target.value)}
                                      className="w-16 h-8 text-[12.5px] font-bold text-center border border-zinc-200 rounded-lg bg-white focus:border-emerald-500 outline-none"
                                    />
                                    <span className="text-[12px] text-zinc-400 font-medium">operators</span>
                                  </div>
                                </div>
                              </div>
                            ) : (
                              <div className="space-y-4 animate-in fade-in duration-200">
                                <div className="grid grid-cols-3 gap-4 p-3.5 bg-white border border-zinc-200/80 rounded-xl shadow-sm">
                                  <div className="space-y-1.5">
                                    <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">No. of Operators</label>
                                    <input
                                      type="number"
                                      min="0"
                                      placeholder="2"
                                      value={form.operatorCount || ""}
                                      onChange={(e) => handleNonNegativeInputChange("operatorCount", e.target.value)}
                                      className="w-full h-8 px-2.5 text-[12.5px] font-semibold border border-zinc-200 rounded-lg bg-white placeholder-zinc-300 focus:border-[#007FFF] outline-none"
                                    />
                                  </div>

                                  <div className="space-y-1.5">
                                    <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Rate per Operator</label>
                                    <div className="relative">
                                      <span className="absolute left-2.5 top-2 text-[11px] font-bold text-zinc-400">₹</span>
                                      <input
                                        type="number"
                                        min="0"
                                        placeholder="1000"
                                        value={form.ratePerOperator || ""}
                                        onChange={(e) => handleNonNegativeInputChange("ratePerOperator", e.target.value)}
                                        className="pl-5 pr-14 w-full h-8 text-[12.5px] font-semibold border border-zinc-200 rounded-lg bg-white placeholder-zinc-300 focus:border-[#007FFF] outline-none"
                                      />
                                      <span className="absolute right-2.5 top-2 text-[9.5px] font-semibold text-zinc-400">/ call sheet</span>
                                    </div>
                                  </div>

                                  <div className="space-y-1.5">
                                    <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Total Amount</label>
                                    <div className="relative">
                                      <div className="w-full h-8 px-2.5 flex items-center bg-zinc-100 border border-zinc-200 rounded-lg text-[12.5px] font-bold text-zinc-700">
                                        {(() => {
                                          const ops = parseFloat(form.operatorCount || "0");
                                          const rate = parseFloat(form.ratePerOperator || "0");
                                          return ops > 0 && rate > 0 ? `₹ ${(ops * rate).toLocaleString()}` : "—";
                                        })()}
                                      </div>
                                      <span className="absolute right-2.5 top-2 text-[9.5px] font-semibold text-zinc-400">/ call sheet</span>
                                    </div>
                                  </div>
                                </div>

                                {(() => {
                                  const ops = parseFloat(form.operatorCount || "0");
                                  const rate = parseFloat(form.ratePerOperator || "0");
                                  if (ops > 0 && rate > 0) {
                                    return (
                                      <div className="flex items-center gap-1.5 px-1.5 text-[11.5px] text-[#FF6600]">
                                        <Info className="h-3.5 w-3.5 shrink-0" />
                                        <span>{ops} operators × ₹{rate.toLocaleString()} = ₹{(ops * rate).toLocaleString()} per call sheet</span>
                                      </div>
                                    );
                                  }
                                  return null;
                                })()}
                              </div>
                            )}
                          </div>

                          <div className="grid grid-cols-2 gap-5">
                              {/* Running Charges */}
                              <div className="space-y-1.5">
                                <label className="text-[11px] text-zinc-500 font-medium flex items-center gap-1.5">
                                  <Fuel className="h-3.5 w-3.5 text-zinc-400 shrink-0" />
                                  Running Charges
                                </label>
                                <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2">
                                  <div className="relative min-w-0">
                                    <input
                                      type="number"
                                      min={1}
                                      value={form.runningChargesHr || "1"}
                                      onChange={(e) => handleInputChange("runningChargesHr", e.target.value)}
                                      className="h-10 w-full rounded-xl border border-zinc-200 bg-white pl-3 pr-8 text-left text-[12.5px] font-semibold text-zinc-800 shadow-sm outline-none focus:border-[#007FFF] [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                    />
                                    <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[11px] font-medium text-zinc-400">
                                      hr
                                    </span>
                                  </div>
                                  <span className="shrink-0 px-0.5 text-center text-[13px] font-medium text-zinc-400">=</span>
                                  <div className="relative min-w-0">
                                    <input
                                      type="text"
                                      inputMode="decimal"
                                      placeholder="litres"
                                      value={form.runningChargesLitres || ""}
                                      onChange={(e) => handleInputChange("runningChargesLitres", e.target.value)}
                                      className="h-10 w-full rounded-xl border border-zinc-200 bg-white pl-3 pr-14 text-[12.5px] text-zinc-800 placeholder:text-zinc-500 shadow-sm outline-none focus:border-[#007FFF]"
                                    />
                                    <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-medium text-zinc-400">
                                      litres
                                    </span>
                                  </div>
                                </div>
                                <span className="text-[10px] text-zinc-400 block leading-normal">
                                  e.g. 1 hr = 9 litres diesel consumption
                                </span>
                              </div>

                              {/* Extra Oil Charges */}
                              <div className="space-y-1.5">
                                <label className="text-[11px] text-zinc-500 font-medium flex items-center gap-1"><Droplets className="h-3.5 w-3.5 text-zinc-400" /> Extra Oil Charges</label>
                                <div className="relative">
                                  <span className="absolute left-3 top-2.5 text-[12px] font-bold text-zinc-400">₹</span>
                                  <input
                                    type="number"
                                    placeholder="0"
                                    value={form.extraOilCharges || ""}
                                    onChange={(e) => handleInputChange("extraOilCharges", e.target.value)}
                                    className="pl-6 pr-12 w-full h-9 text-[12.5px] border border-zinc-200 rounded-lg bg-white focus:border-[#007FFF] outline-none"
                                  />
                                  <span className="absolute right-3 top-2.5 text-[10.5px] text-zinc-400 font-semibold">/ day</span>
                                </div>
                              </div>

                              {/* Travel Charges */}
                              <div className="space-y-1.5">
                                <label className="text-[11px] text-zinc-500 font-medium flex items-center gap-1"><Truck className="h-3.5 w-3.5 text-zinc-400" /> Travel Charges</label>
                                <div className="relative">
                                  <span className="absolute left-3 top-2.5 text-[12px] font-bold text-zinc-400">₹</span>
                                  <input
                                    type="number"
                                    placeholder="0"
                                    value={form.travelCharges || ""}
                                    onChange={(e) => handleInputChange("travelCharges", e.target.value)}
                                    className="pl-6 pr-12 w-full h-9 text-[12.5px] border border-zinc-200 rounded-lg bg-white focus:border-[#007FFF] outline-none"
                                  />
                                  <span className="absolute right-3 top-2.5 text-[10.5px] text-zinc-400 font-semibold">/ km</span>
                                </div>
                                <span className="text-[10px] text-zinc-400 block leading-normal">Charged per km for transporting the generator to & from the shoot location</span>
                              </div>

                              {/* Journey Bata */}
                              <div className="space-y-1.5">
                                <label className="text-[11px] text-zinc-500 font-medium flex items-center gap-1"><Gauge className="h-3.5 w-3.5 text-zinc-400" /> Journey Bata (above)</label>
                                <div className="relative">
                                  <input
                                    type="number"
                                    placeholder="0"
                                    value={form.journeyBata || ""}
                                    onChange={(e) => handleInputChange("journeyBata", e.target.value)}
                                    className="pr-12 w-full h-9 text-[12.5px] pl-3 border border-zinc-200 rounded-lg bg-white focus:border-[#007FFF] outline-none"
                                  />
                                  <span className="absolute right-3 top-2.5 text-[10.5px] text-zinc-400 font-semibold">km</span>
                                </div>
                                <span className="text-[10px] text-zinc-400 block leading-normal">Bata charged per one-way journey beyond the specified km limit</span>
                              </div>
                          </div>
                        </>
                      ) : (
                        <>
                          {/* Standard Pricing Section */}
                          <div className="p-5 border border-zinc-100 rounded-2xl bg-white space-y-5">
                            <div className="flex items-center gap-3 border-b border-zinc-100 pb-4">
                              <div className="h-9 w-9 rounded-full bg-amber-50 flex items-center justify-center shrink-0">
                                <IndianRupee className="h-4.5 w-4.5 text-amber-600" />
                              </div>
                              <div>
                                <h3 className="text-[16px] font-bold text-zinc-900">Pricing & Charges</h3>
                                <p className="text-[12px] text-zinc-400">Configure default rates and charges</p>
                              </div>
                            </div>
                            <div className="grid grid-cols-2 gap-5">
                              {isServiceFieldsLoading ? (
                                <div className="col-span-2 py-10 flex flex-col items-center justify-center gap-2">
                                  <div className="h-5 w-5 border-2 border-[#007FFF] border-t-transparent animate-spin rounded-full" />
                                  <span className="text-[12px] text-zinc-400">Loading pricing models...</span>
                                </div>
                              ) : (() => {
                                const commercialRatesResult = serviceFieldsData?.data?.results?.find(
                                  (r: any) =>
                                    r.code === "commercial_rate" ||
                                    r.code === "rental_rate" ||
                                    r.code === "rental_rate_light" ||
                                    r.code === "rental_rate_stabilizer" ||
                                    r.code === "rental_rate_lens" ||
                                    (typeof r.code === "string" && r.code.startsWith("rental_rate"))
                                );
                                const rateTypes = commercialRatesResult?.rate_type || [];

                                return rateTypes.map((rateType: any) => {
                                  const isDaily =
                                    rateType.code === "daily_rental" ||
                                    rateType.code === "daily_rate";
                                  const isMovie =
                                    rateType.code === "movie_pkg" ||
                                    rateType.code === "movie_package" ||
                                    rateType.code === "complete_movie_package" ||
                                    rateType.code === "movie_package_lenss" ||
                                    rateType.code === "full-schedule" ||
                                    rateType.code === "full_schedule" ||
                                    (typeof rateType.code === "string" && (rateType.code.startsWith("movie_") || rateType.code.startsWith("full-"))) ||
                                    /movie|schedule|pkg|package/i.test(rateType.code || "") ||
                                    /movie|schedule|package/i.test(rateType.name || "");

                                  const shiftLabel = form.dailyRateShift ? `${form.dailyRateShift.replace("hrs", "")} Hrs Shift` : "12 Hrs Shift";

                                  if (isDaily) {
                                    return (
                                      <div key={rateType.id} className="p-5 border border-zinc-200/80 bg-white rounded-2xl space-y-4 shadow-sm flex flex-col justify-between">
                                        <div className="space-y-4">
                                          <div className="flex items-start gap-2.5">
                                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-50">
                                              <Clock className="h-4 w-4 text-amber-600" />
                                            </div>
                                            <div className="flex flex-col gap-0.5 min-w-0">
                                              <span className="text-[13px] font-bold text-zinc-800">
                                                {rateType.name} <span className="text-zinc-400 font-normal">({shiftLabel})</span> <span className="text-red-500">*</span>
                                              </span>
                                              <span className="text-[11px] text-zinc-400">Per day charge</span>
                                            </div>
                                          </div>
                                          <div className="relative flex items-center border border-zinc-200 rounded-xl h-11 bg-white px-3 focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500">
                                            <span className="text-[13px] font-bold text-zinc-400 mr-2">₹</span>
                                            <input
                                              type="number"
                                              min="0"
                                              placeholder="0"
                                              value={form.ratePerDay}
                                              onChange={(e) => handleNonNegativeInputChange("ratePerDay", e.target.value)}
                                              className="w-full h-full text-[13px] font-bold text-zinc-800 bg-transparent placeholder-zinc-300 outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                            />
                                            <span className="text-[11.5px] font-medium text-zinc-400 shrink-0 ml-2">/ day</span>
                                          </div>
                                          <div className="space-y-1.5 pt-1">
                                            <span className="text-[11px] font-medium text-zinc-500">Shift Duration (Hours)</span>
                                            <div className="flex flex-wrap items-center gap-1.5">
                                              {["8hrs", "12hrs", "24hrs"].map((shift) => {
                                                const isSelected = form.dailyRateShift === shift;
                                                return (
                                                  <button
                                                    key={shift}
                                                    type="button"
                                                    onClick={() => handleInputChange("dailyRateShift", shift)}
                                                    className={cn(
                                                      "h-8 rounded-xl px-3 text-[12px] font-semibold transition-all",
                                                      isSelected
                                                        ? "border-2 border-blue-500 bg-blue-50/80 text-blue-600 shadow-sm"
                                                        : "border border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 hover:bg-zinc-50"
                                                    )}
                                                  >
                                                    {shift}
                                                  </button>
                                                );
                                              })}

                                              {form.dailyRateShift === "" || (!["8hrs", "12hrs", "24hrs"].includes(form.dailyRateShift || "") && form.dailyRateShift !== undefined) ? (
                                                <div className="h-8 rounded-xl border-2 border-blue-500 bg-blue-50/80 text-blue-600 px-3 text-[12px] font-semibold transition-all flex items-center gap-1.5 shadow-sm">
                                                  <Plus className="h-3 w-3 shrink-0" />
                                                  <input
                                                    autoFocus
                                                    type="number"
                                                    min={1}
                                                    max={48}
                                                    placeholder="e.g. 16"
                                                    value={(form.dailyRateShift || "").replace("hrs", "")}
                                                    onChange={(e) => handleInputChange("dailyRateShift", e.target.value ? `${e.target.value}hrs` : "")}
                                                    className="h-6 w-[52px] border-none bg-transparent p-0 text-[12px] font-bold text-blue-700 placeholder:text-blue-400 focus:outline-none focus:ring-0 shadow-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                                  />
                                                  <span className="text-[11px] text-blue-500">hrs</span>
                                                  <button
                                                    type="button"
                                                    onClick={() => handleInputChange("dailyRateShift", "12hrs")}
                                                    className="h-5 w-5 p-0 flex items-center justify-center text-blue-400 hover:text-blue-600 hover:bg-transparent"
                                                  >
                                                    <X className="h-3 w-3" />
                                                  </button>
                                                </div>
                                              ) : (
                                                <button
                                                  type="button"
                                                  onClick={() => handleInputChange("dailyRateShift", "")}
                                                  className="h-8 rounded-xl border border-dashed border-zinc-300 px-3 text-[12px] font-medium transition-all flex items-center gap-1 text-zinc-400 hover:border-blue-300 hover:text-blue-600 hover:bg-blue-50/30"
                                                >
                                                  <Plus className="h-3 w-3" />
                                                  Custom
                                                </button>
                                              )}
                                            </div>
                                            <p className="text-[11px] text-zinc-400 mt-1">Standard working hours per shooting day</p>
                                          </div>
                                        </div>

                                        {/* Operator Charges Badge */}
                                        {form.operatorChargesIncluded && (
                                          <div className="mt-3 p-2.5 rounded-xl border border-emerald-200/80 bg-[#E6F8F0] text-emerald-700 flex items-center gap-2 text-[12px] font-semibold transition-all">
                                            <Users className="h-4 w-4 shrink-0" />
                                            <span>Operator Charges Included</span>
                                          </div>
                                        )}
                                      </div>
                                    );
                                  }

                                  if (isMovie) {
                                    const daysVal = form.moviePackageDays || "30 days";
                                    return (
                                      <div key={rateType.id} className="p-5 border border-zinc-200/80 bg-white rounded-2xl space-y-4 shadow-sm flex flex-col justify-between">
                                        <div className="space-y-4">
                                          <div className="flex items-start gap-2.5">
                                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-50">
                                              <Layers className="h-4 w-4 text-[#007FFF]" />
                                            </div>
                                            <div className="flex flex-col gap-0.5 min-w-0">
                                              <span className="text-[13px] font-bold text-zinc-800">{rateType.name} <span className="text-zinc-400 font-normal">(Total {daysVal})</span></span>
                                              <span className="text-[11px] text-zinc-400">Full shoot flat rate</span>
                                            </div>
                                          </div>
                                          <div className="relative flex items-center border border-zinc-200 rounded-xl h-11 bg-white px-3 focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500">
                                            <span className="text-[13px] font-bold text-zinc-400 mr-2">₹</span>
                                            <input
                                              type="number"
                                              min="0"
                                              placeholder="0"
                                              value={form.moviePackageRate || ""}
                                              onChange={(e) => handleNonNegativeInputChange("moviePackageRate", e.target.value)}
                                              className="w-full h-full text-[13px] font-bold text-zinc-800 bg-transparent placeholder-zinc-300 outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                            />
                                            <span className="text-[11.5px] font-semibold text-zinc-400 shrink-0 ml-2">/ pkg</span>
                                          </div>
                                          <div className="space-y-1.5 pt-1">
                                            <span className="text-[11px] font-medium text-zinc-500">Package Duration (Days)</span>
                                            <div className="flex flex-wrap items-center gap-1.5">
                                              {["30 days", "45 days"].map((days) => {
                                                const isSelected = form.moviePackageDays === days;
                                                return (
                                                  <button
                                                    key={days}
                                                    type="button"
                                                    onClick={() => handleInputChange("moviePackageDays", days)}
                                                    className={cn(
                                                      "h-8 rounded-xl px-3 text-[12px] font-semibold transition-all",
                                                      isSelected
                                                        ? "border-2 border-blue-500 bg-blue-50/80 text-blue-600 shadow-sm"
                                                        : "border border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 hover:bg-zinc-50"
                                                    )}
                                                  >
                                                    {days}
                                                  </button>
                                                );
                                              })}

                                              {form.moviePackageDays === "" || (!["30 days", "45 days"].includes(form.moviePackageDays || "") && form.moviePackageDays !== undefined) ? (
                                                <div className="h-8 rounded-xl border-2 border-blue-500 bg-blue-50/80 text-blue-600 px-3 text-[12px] font-semibold transition-all flex items-center gap-1.5 shadow-sm">
                                                  <Plus className="h-3 w-3 shrink-0" />
                                                  <input
                                                    autoFocus
                                                    type="number"
                                                    min={1}
                                                    max={365}
                                                    placeholder="e.g. 60"
                                                    value={(form.moviePackageDays || "").replace(" days", "")}
                                                    onChange={(e) => handleInputChange("moviePackageDays", e.target.value ? `${e.target.value} days` : "")}
                                                    className="h-6 w-[52px] border-none bg-transparent p-0 text-[12px] font-bold text-blue-700 placeholder:text-blue-400 focus:outline-none focus:ring-0 shadow-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                                  />
                                                  <span className="text-[11px] text-blue-500">days</span>
                                                  <button
                                                    type="button"
                                                    onClick={() => handleInputChange("moviePackageDays", "30 days")}
                                                    className="h-5 w-5 p-0 flex items-center justify-center text-blue-400 hover:text-blue-600 hover:bg-transparent"
                                                  >
                                                    <X className="h-3 w-3" />
                                                  </button>
                                                </div>
                                              ) : (
                                                <button
                                                  type="button"
                                                  onClick={() => handleInputChange("moviePackageDays", "")}
                                                  className="h-8 rounded-xl border border-dashed border-zinc-300 px-3 text-[12px] font-medium transition-all flex items-center gap-1 text-zinc-400 hover:border-blue-300 hover:text-blue-600 hover:bg-blue-50/30"
                                                >
                                                  <Plus className="h-3 w-3" />
                                                  Custom
                                                </button>
                                              )}
                                            </div>
                                            <p className="text-[11px] text-zinc-400 mt-1">Total shooting days included in package</p>
                                          </div>
                                        </div>

                                        {/* Operator Charges Badge */}
                                        {form.operatorChargesIncluded && (
                                          <div className="mt-3 p-2.5 rounded-xl border border-emerald-200/80 bg-[#E6F8F0] text-emerald-700 flex items-center gap-2 text-[12px] font-semibold transition-all">
                                            <Users className="h-4 w-4 shrink-0" />
                                            <span>Operator Charges Included</span>
                                          </div>
                                        )}
                                      </div>
                                    );
                                  }

                                  return (
                                    <div key={rateType.id} className="p-5 border border-zinc-200/80 bg-white rounded-2xl space-y-4 shadow-sm flex flex-col justify-between">
                                      <div className="flex flex-col gap-0.5">
                                        <span className="text-[13px] font-bold text-zinc-800">{rateType.name}</span>
                                        <span className="text-[11px] text-zinc-400">Fixed rate configuration</span>
                                      </div>
                                      <div className="relative flex items-center border border-zinc-200 rounded-xl h-11 bg-white px-3 focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500">
                                        <span className="text-[13px] font-bold text-zinc-400 mr-2">₹</span>
                                        <input
                                          type="number"
                                          min="0"
                                          placeholder="0"
                                          value={form.purchasePrice || ""}
                                          onChange={(e) => handleNonNegativeInputChange("purchasePrice", e.target.value)}
                                          className="w-full h-full text-[13px] font-bold text-zinc-800 bg-transparent placeholder-zinc-300 outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                        />
                                        <span className="text-[11.5px] font-semibold text-zinc-400 shrink-0 ml-2">/ {rateType.unit || "day"}</span>
                                      </div>
                                    </div>
                                  );
                                });
                              })()}
                            </div>

                            {/* Operator charges container card */}
                            <div className={cn(
                              "p-5 border rounded-2xl space-y-4 transition-all duration-200",
                              form.operatorChargesIncluded
                                ? "border-emerald-300 bg-[#F4FCF8]"
                                : "border-orange-200 bg-orange-50/20"
                            )}>
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                  <div className={cn(
                                    "h-9 w-9 rounded-xl flex items-center justify-center shrink-0",
                                    form.operatorChargesIncluded ? "bg-emerald-100 text-emerald-600" : "bg-orange-100 text-orange-600"
                                  )}>
                                    <Users className="h-4.5 w-4.5" />
                                  </div>
                                  <div className="space-y-0.5">
                                    <h4 className="text-[13.5px] font-bold text-zinc-900">Operator charges included in Daily Rate & Movie Package?</h4>
                                    <p className="text-[11.5px] text-zinc-400">Select whether operator costs are bundled into your pricing</p>
                                  </div>
                                </div>

                                <div className="flex bg-white p-1 rounded-xl border border-zinc-200/80 w-28 shrink-0 shadow-sm">
                                  <button
                                    type="button"
                                    onClick={() => handleInputChange("operatorChargesIncluded", true)}
                                    className={cn(
                                      "flex-1 py-1.5 text-[12px] font-bold rounded-lg transition-all",
                                      form.operatorChargesIncluded
                                        ? "bg-[#00B87C] text-white shadow-sm"
                                        : "text-zinc-600 hover:text-zinc-800"
                                    )}
                                  >
                                    Yes
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleInputChange("operatorChargesIncluded", false)}
                                    className={cn(
                                      "flex-1 py-1.5 text-[12px] font-bold rounded-lg transition-all",
                                      !form.operatorChargesIncluded
                                        ? "bg-[#FF6600] text-white shadow-sm"
                                        : "text-zinc-600 hover:text-zinc-800"
                                    )}
                                  >
                                    No
                                  </button>
                                </div>
                              </div>

                              {form.operatorChargesIncluded ? (
                                <div className="space-y-3 animate-in fade-in duration-200">
                                  <div className="p-3 bg-[#E6F8F0] text-emerald-800 border border-emerald-200/60 rounded-xl flex items-center gap-2.5 text-[12px] font-semibold">
                                    <Check className="h-4 w-4 shrink-0 text-emerald-600" />
                                    <span>Operator charges per call sheet are included in the Daily Rate & Movie Package</span>
                                  </div>

                                  <div className="flex items-center justify-between p-3.5 bg-white border border-emerald-200/80 rounded-xl shadow-sm">
                                    <div className="flex items-center gap-2">
                                      <Users className="h-4 w-4 text-emerald-600" />
                                      <span className="text-[12.5px] font-semibold text-zinc-800">How many operators will handle this equipment?</span>
                                    </div>
                                    <div className="flex items-center gap-2 shrink-0">
                                      <input
                                        type="number"
                                        min="0"
                                        placeholder="2"
                                        value={form.operatorCount || ""}
                                        onChange={(e) => handleNonNegativeInputChange("operatorCount", e.target.value)}
                                        className="w-16 h-8 text-[12.5px] font-bold text-center border border-zinc-200 rounded-lg bg-white focus:border-emerald-500 outline-none"
                                      />
                                      <span className="text-[12px] text-zinc-400 font-medium">operators</span>
                                    </div>
                                  </div>
                                </div>
                              ) : (
                                <div className="space-y-4 animate-in fade-in duration-200">
                                  <div className="grid grid-cols-3 gap-4 p-3.5 bg-white border border-zinc-200/80 rounded-xl shadow-sm">
                                    <div className="space-y-1.5">
                                      <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">No. of Operators</label>
                                      <input
                                        type="number"
                                        min="0"
                                        placeholder="2"
                                        value={form.operatorCount || ""}
                                        onChange={(e) => handleNonNegativeInputChange("operatorCount", e.target.value)}
                                        className="w-full h-8 px-2.5 text-[12.5px] font-semibold border border-zinc-200 rounded-lg bg-white placeholder-zinc-300 focus:border-[#007FFF] outline-none"
                                      />
                                    </div>

                                    <div className="space-y-1.5">
                                      <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Rate per Operator</label>
                                      <div className="relative">
                                        <span className="absolute left-2.5 top-2 text-[11px] font-bold text-zinc-400">₹</span>
                                        <input
                                          type="number"
                                          min="0"
                                          placeholder="1000"
                                          value={form.ratePerOperator || ""}
                                          onChange={(e) => handleNonNegativeInputChange("ratePerOperator", e.target.value)}
                                          className="pl-5 pr-14 w-full h-8 text-[12.5px] font-semibold border border-zinc-200 rounded-lg bg-white placeholder-zinc-300 focus:border-[#007FFF] outline-none"
                                        />
                                        <span className="absolute right-2.5 top-2 text-[9.5px] font-semibold text-zinc-400">/ call sheet</span>
                                      </div>
                                    </div>

                                    <div className="space-y-1.5">
                                      <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Total Amount</label>
                                      <div className="relative">
                                        <div className="w-full h-8 px-2.5 flex items-center bg-zinc-100 border border-zinc-200 rounded-lg text-[12.5px] font-bold text-zinc-700">
                                          {(() => {
                                            const ops = parseFloat(form.operatorCount || "0");
                                            const rate = parseFloat(form.ratePerOperator || "0");
                                            return ops > 0 && rate > 0 ? `₹ ${(ops * rate).toLocaleString()}` : "—";
                                          })()}
                                        </div>
                                        <span className="absolute right-2.5 top-2 text-[9.5px] font-semibold text-zinc-400">/ call sheet</span>
                                      </div>
                                    </div>
                                  </div>

                                  {(() => {
                                    const ops = parseFloat(form.operatorCount || "0");
                                    const rate = parseFloat(form.ratePerOperator || "0");
                                    if (ops > 0 && rate > 0) {
                                      return (
                                        <div className="flex items-center gap-1.5 px-1.5 text-[11.5px] text-[#FF6600]">
                                          <Info className="h-3.5 w-3.5 shrink-0" />
                                          <span>{ops} operators × ₹{rate.toLocaleString()} = ₹{(ops * rate).toLocaleString()} per call sheet</span>
                                        </div>
                                      );
                                    }
                                    return null;
                                  })()}
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Section 2: Volume Discounts */}
                          <div className="p-5 border border-zinc-100 rounded-2xl bg-white space-y-5">
                            <div className="flex items-center justify-between">
                              <div className="flex items-start gap-3">
                                <div className="h-8 w-8 rounded-lg bg-sky-50 flex items-center justify-center">
                                  <Percent className="h-4 w-4 text-[#007FFF]" />
                                </div>
                                <div>
                                  <h3 className="text-[15px] font-bold text-zinc-800">Volume Discounts</h3>
                                  <p className="text-[12px] text-zinc-400 mt-0.5">Encourage multi-day bookings</p>
                                </div>
                              </div>

                              <Button
                                type="button"
                                onClick={() => {
                                  const nextTiers = [...(form.volumeDiscounts || [])];
                                  nextTiers.push({ id: Math.random().toString(), days: "", discount: "" });
                                  handleInputChange("volumeDiscounts", nextTiers);
                                }}
                                className="h-8 text-[12px] bg-sky-50 text-[#007FFF] hover:bg-sky-100 border border-sky-100 rounded-lg px-3 font-semibold"
                              >
                                + Add Tier
                              </Button>
                            </div>

                            {/* List tiers */}
                            {(form.volumeDiscounts || []).length > 0 ? (
                              <div className="space-y-3">
                                {(form.volumeDiscounts || []).map((tier, idx) => (
                                  <div key={tier.id} className="flex items-center gap-3 rounded-lg bg-zinc-50 border border-zinc-100 px-4 py-3 animate-in slide-in-from-top-1">
                                    <span className="text-[13px] font-medium text-zinc-500 uppercase shrink-0">
                                      Buy
                                    </span>
                                    <Input
                                      type="number"
                                      placeholder="0"
                                      value={tier.days}
                                      onChange={(e) => {
                                        const nextTiers = [...(form.volumeDiscounts || [])];
                                        nextTiers[idx].days = e.target.value;
                                        handleInputChange("volumeDiscounts", nextTiers);
                                      }}
                                      className="h-9 w-20 text-[14px] text-center focus-visible:ring-[#007FFF] bg-white"
                                    />
                                    <span className="text-[13px] text-zinc-500 shrink-0">days</span>

                                    <ChevronRight className="h-4 w-4 text-zinc-300 shrink-0 mx-2" />

                                    <span className="text-[13px] font-medium text-zinc-500 uppercase shrink-0">
                                      Get
                                    </span>
                                    <Input
                                      type="number"
                                      placeholder="0"
                                      value={tier.discount}
                                      onChange={(e) => {
                                        const nextTiers = [...(form.volumeDiscounts || [])];
                                        nextTiers[idx].discount = e.target.value;
                                        handleInputChange("volumeDiscounts", nextTiers);
                                      }}
                                      className="h-9 w-20 text-[14px] text-center focus-visible:ring-[#007FFF] bg-white"
                                    />
                                    <span className="text-[13px] text-zinc-550 shrink-0">% Off</span>

                                    <Button
                                      type="button"
                                      onClick={() => {
                                        const nextTiers = (form.volumeDiscounts || []).filter((t) => t.id !== tier.id);
                                        handleInputChange("volumeDiscounts", nextTiers);
                                      }}
                                      className="ml-auto h-8 w-8 rounded-lg flex items-center justify-center text-red-500 bg-red-50 hover:bg-red-50 hover:text-red-500 shrink-0"
                                    >
                                      <X className="h-4 w-4" />
                                    </Button>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <div className="text-center py-6 border border-dashed border-zinc-200 rounded-xl text-[12.5px] text-zinc-400">
                                No volume discount tiers set.
                              </div>
                            )}
                          </div>
                        </>
                      )}
                    </div>
                  )}

                  {/* ── Policies tab ── */}
                  {activeBottomTab === "policies" && (
                    <div className="p-5 border border-zinc-100 rounded-2xl bg-white space-y-6">
                      <div className="flex items-center justify-between">
                        <div className="flex items-start gap-3">
                          <div className="h-8 w-8 rounded-lg bg-sky-50 flex items-center justify-center">
                            <Shield className="h-4 w-4 text-[#007FFF]" />
                          </div>
                          <div>
                            <h3 className="text-[15px] font-bold text-zinc-800">Rental Policies</h3>
                            <p className="text-[12px] text-zinc-400 mt-0.5">Specify terms and conditions for generator rental</p>
                          </div>
                        </div>

                        <Button
                          type="button"
                          onClick={() => {
                            const newPolicy = {
                              id: Math.random().toString(),
                              heading: "",
                              details: "",
                              isEditing: true,
                            };
                            setForm((prev) => ({
                              ...prev,
                              policies: [...(prev.policies || []), newPolicy],
                            }));
                          }}
                          className="h-8 text-[12px] bg-sky-50 text-[#007FFF] hover:bg-sky-100 border border-sky-100 rounded-lg px-3 font-semibold"
                        >
                          + Add Policy
                        </Button>
                      </div>

                      {/* List policies */}
                      {(form.policies || []).length > 0 ? (
                        <div className="space-y-4">
                          {(form.policies || []).map((policy, idx) => (
                            <div
                              key={policy.id || idx}
                              className="p-4 border border-zinc-150/60 rounded-xl bg-zinc-50 space-y-3"
                            >
                              {policy.isEditing ? (
                                <div className="space-y-3">
                                  <div className="flex items-center justify-between gap-3">
                                    <input
                                      type="text"
                                      placeholder="Policy Heading (e.g. Fuel policy)"
                                      value={policy.heading || ""}
                                      onChange={(e) => {
                                        const nextPolicies = [...(form.policies || [])];
                                        nextPolicies[idx].heading = e.target.value;
                                        handleInputChange("policies", nextPolicies);
                                      }}
                                      className="h-10 w-full rounded-lg border border-zinc-200 bg-white px-3 text-[13px] focus:ring-[#007FFF] focus:border-[#007FFF] outline-none"
                                    />
                                    <Button
                                      type="button"
                                      onClick={() => {
                                        const nextPolicies = (form.policies || []).filter((_, i) => i !== idx);
                                        handleInputChange("policies", nextPolicies);
                                      }}
                                      className="h-8 w-8 text-red-500 bg-red-50 hover:bg-red-100 rounded-lg flex items-center justify-center shrink-0"
                                    >
                                      <Trash2 className="h-4 w-4" />
                                    </Button>
                                  </div>
                                  <textarea
                                    placeholder="Enter policy details..."
                                    value={policy.details || ""}
                                    onChange={(e) => {
                                      const nextPolicies = [...(form.policies || [])];
                                      nextPolicies[idx].details = e.target.value;
                                      handleInputChange("policies", nextPolicies);
                                    }}
                                    rows={3}
                                    className="w-full p-3 rounded-lg border border-zinc-200 bg-white text-[13px] text-zinc-700 outline-none focus:border-[#007FFF]"
                                  />
                                  <div className="flex justify-end gap-2">
                                    <Button
                                      type="button"
                                      variant="outline"
                                      size="sm"
                                      onClick={() => {
                                        const nextPolicies = [...(form.policies || [])];
                                        nextPolicies[idx].isEditing = false;
                                        handleInputChange("policies", nextPolicies);
                                      }}
                                      disabled={!policy.heading.trim()}
                                      className="h-8 text-[12px] px-3"
                                    >
                                      Save Policy
                                    </Button>
                                  </div>
                                </div>
                              ) : (
                                <div className="space-y-1">
                                  <div className="flex items-center justify-between">
                                    <h4 className="text-[13px] font-bold text-zinc-800">{policy.heading}</h4>
                                    <div className="flex items-center gap-1.5">
                                      <button
                                        type="button"
                                        onClick={() => {
                                          const nextPolicies = [...(form.policies || [])];
                                          nextPolicies[idx].isEditing = true;
                                          handleInputChange("policies", nextPolicies);
                                        }}
                                        className="h-7 w-7 flex items-center justify-center rounded-md hover:bg-zinc-200 text-zinc-500 hover:text-zinc-700"
                                      >
                                        <Pencil className="h-3.5 w-3.5" />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          const nextPolicies = (form.policies || []).filter((_, i) => i !== idx);
                                          handleInputChange("policies", nextPolicies);
                                        }}
                                        className="h-7 w-7 flex items-center justify-center rounded-md hover:bg-red-100 text-red-500"
                                      >
                                        <Trash2 className="h-3.5 w-3.5" />
                                      </button>
                                    </div>
                                  </div>
                                  <p className="text-[12px] text-zinc-500 leading-relaxed">{policy.details}</p>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center py-6 border border-dashed border-zinc-200 rounded-xl text-[12.5px] text-zinc-400">
                          No custom policies set for this generator listing.
                        </div>
                      )}
                    </div>
                  )}

                </div>
              </div>
            )}

          </div>

          <EquipmentLivePreview
            form={form}
            photos={photos}
            categoryLabel={
              selectedCategory?.name ||
              ""
            }
            categoryCode={selectedCategory?.code || ""}
            subcategoryLabel={selectedSubcategory?.name || ""}
            previewMode={previewMode}
            setPreviewMode={setPreviewMode}
          />

        </div>
      </div>
    </Modal>
  );
};
