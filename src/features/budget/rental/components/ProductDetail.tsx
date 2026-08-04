"use client";

import React, { useState, useMemo, useEffect, useRef } from "react";
import {
  ArrowLeft,
  Star,
  MapPin,
  Check,
  Film,
  Monitor,
  Mic,
  Cpu,
  HardDrive,
  Tv,
  Info,
  Camera,
  Speaker,
  Volume2,
  CalendarDays,
  Calculator,
  Layers,
  MessageCircle,
  Zap,
  Shield,
  Layout,
  Music,
  Share2,
  Heart,
  Plus,
  Image as ImageIcon,
  ExternalLink,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { addDays, set, differenceInDays } from "date-fns";
import { DateRange } from "react-day-picker";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogClose,
} from "@/components/ui/dialog";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { toast } from "sonner";
import { ImageWithFallback } from "./ImageWithFallback";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { ImageCarousel } from "./ImageCarousel";
import { cn } from "@/lib/utils";
import { useBookingChatStore } from "@/store/useBookingChatStore";
import {
  useAssetDetails,
  useBudgetDetails,
  useRentalPricing,
} from "../api/queries";
import type { RentalPricingParams } from "../api";
import { BookingDialog } from "./BookingDialog";
import { audioSpecsGrid, getDetails } from "../config";
import { calculateCommercials } from "../utils";
import { buildRentalItemPayload, buildRentalItems } from "../utils/rentalBookingPayload";
import { findServiceRate, getStudioDisplayServiceRates, isVideoStudioAssets, resolveDefaultBillingMode, resolveServiceRateCode } from "@/lib/rental/serviceRates";
import {
  buildMixBillingMode,
  filterMixVariantDisplayRates,
  getVariantRateEntries,
  parseMixBillingMode,
  resolveVariantCode,
} from "@/lib/rental/mixMastering";
import { ProducerAndProjectInfo } from "./ProduceAndProjectInfo";
import { useBudgetStore } from "@/store/useBudgetStore";
import { DynamicServicesRequired } from "./DynamicServicesRequired";
import { StudioRateReference } from "./StudioRateReference";
import { Deliverables } from "./Deliverables";
import { ScheduleAndBudget } from "./ScheduleAndBudget";
import { PricingData } from "../types";
import { RateOptionsTiles } from "./RateOptionsTiles";
import { SimplifiedBookingBudget } from "./SimplifiedBookinWidget";
import {
  parseLayoutFieldData,
  resolveLayoutTitle,
} from "@/lib/rental/layouts";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";

interface ProductDetailProps {
  product: any;
  onBack: () => void;
  onViewPortfolio: () => void;
}

// Mock Detail Data Generator - India Context

const InclusionImage = ({ src, alt }: { src?: string; alt: string }) => {
  const [error, setError] = useState(false);

  if (!src || error) {
    return (
      <div className="w-full h-full bg-zinc-50 border border-zinc-200/60 rounded-xl flex items-center justify-center shadow-sm">
        <ImageIcon className="h-10 w-10 text-zinc-300 stroke-[1.5]" />
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      className="w-full h-full object-cover rounded-xl border border-zinc-200/60 shadow-sm"
      onError={() => setError(true)}
    />
  );
};

export function ProductDetail({ product, onBack, onViewPortfolio }: ProductDetailProps) {
  const details: PricingData = useMemo(
    () => getDetails(product.type, product.subType),
    [product],
  );
  const { data: productDetails } = useAssetDetails(product?.id);
  const { data: budgetData, isLoading } = useBudgetDetails();

  const openChat = useBookingChatStore((s) => s.open);

  // The chat backend keys participants by the owning auth User id. The agency's
  // `id` is a UserAccount id (not a User id) and studios aren't in the talent
  // database, so the booking flow's talent-DB resolution doesn't apply here.
  // The rental detail endpoint exposes the owning auth User id as
  // `agency_details.user_id`; pass that directly and skip resolution.
  const studioChatUserId = String(
    productDetails?.details?.assets_details?.agency_details?.user_id ||
      productDetails?.details?.agency_details?.user_id ||
      productDetails?.agency_details?.user_id ||
      "",
  );

  // State
  const [isScrolled, setIsScrolled] = useState(false);
  const [serviceType, setServiceType] = useState("dubbing"); // dubbing, sfx, mixing, full_suite
  const [billingMode, setBillingMode] = useState("hourly"); // hourly, daily, bulk, per_min, per_reel, movie_pkg
  const [quantity, setQuantity] = useState(1);
  const [isMultiDay, setIsMultiDay] = useState(false);
  const [timeSlot, setTimeSlot] = useState({ start: "11:00", end: "13:00" });
  const [selectedDays, setSelectedDays] = useState<number[]>([
    0, 1, 2, 3, 4, 5, 6,
  ]);
  const [dateRange, setDateRange] = useState<DateRange | undefined>({
    from: new Date(),
    to: addDays(new Date(), 3),
  });
  const [outputFormats, setOutputFormats] = useState<string[]>([]);

  const assetsDetails = productDetails?.details?.assets_details;
  const agencyDetails =
    assetsDetails?.agency_details ?? productDetails?.details?.agency_details;

  const isEquipmentListing =
    product.type?.toLowerCase() === "equipment" ||
    product.type?.toLowerCase() === "production vehicle" ||
    !!assetsDetails?.equipment_pricing?.length;

  const agencyDisplayName = isEquipmentListing
    ? (agencyDetails?.brand_name ?? "")
    : product.title;

  const agencyLogoSrc = isEquipmentListing
    ? agencyDetails?.image || agencyDetails?.logo || ""
    : (product as any).image ||
      "https://images.unsplash.com/photo-1535016120720-40c6874c3b1c?auto=format&fit=crop&w=300&q=80";

  const handleChatWithStudio = () => {
    if (!studioChatUserId) {
      toast.error(
        isEquipmentListing
          ? "This agency isn't available for chat yet."
          : "This studio isn't available for chat yet.",
      );
      return;
    }
    openChat({
      userId: studioChatUserId,
      name: isEquipmentListing
        ? agencyDisplayName || product?.title || "Agency"
        : product?.title || "Studio",
      image: isEquipmentListing
        ? agencyLogoSrc || (product as any)?.image
        : (product as any)?.image,
      userType: "studio",
      // Already the auth User id from the backend - skip the talent-DB lookup.
      preResolved: true,
    });
  };

  const uniqueIncludedItems = useMemo(() => {
    const items = assetsDetails?.included_items;
    if (!items || !Array.isArray(items)) return [];

    const seen = new Map<string, any>();
    for (const item of items) {
      if (!item?.name) continue;
      const key = item.name.toLowerCase().trim();
      const existing = seen.get(key);
      if (!existing || (!existing.image && item.image)) {
        seen.set(key, item);
      }
    }
    return Array.from(seen.values());
  }, [assetsDetails?.included_items]);

  const studioLocationLabel = useMemo(() => {
    const agencyCity = agencyDetails?.city;
    const agencyState = agencyDetails?.state;
    if (agencyCity && agencyState) {
      return `${agencyCity}, ${agencyState}`;
    }
    if (agencyCity) return agencyCity;
    if (agencyState) return agencyState;

    const city = productDetails?.details?.city?.name;
    const state = productDetails?.details?.state?.name;
    const fromApi = [city, state].filter(Boolean).join(", ");
    return fromApi || product.location || "India";
  }, [agencyDetails, productDetails, product.location]);

  const studioMapLink = useMemo(() => {
    const candidates = isEquipmentListing
      ? [agencyDetails?.location, assetsDetails?.rental_item?.map_link, assetsDetails?.map_link, productDetails?.details?.map_link]
      : [assetsDetails?.rental_item?.map_link, assetsDetails?.map_link, productDetails?.details?.map_link, agencyDetails?.location];

    for (const link of candidates) {
      if (typeof link !== "string") continue;
      const trimmed = link.trim();
      if (/^https?:\/\//i.test(trimmed)) return trimmed;
    }
    return "";
  }, [isEquipmentListing, agencyDetails, assetsDetails, productDetails]);

  const agencyEstablishedYear =
    agencyDetails?.established_year ??
    assetsDetails?.established_year ??
    "--";

  const agencyResponseTime =
    agencyDetails?.response_time ??
    assetsDetails?.response_time ??
    "--";

  const serviceRates = useMemo(
    () => getStudioDisplayServiceRates(assetsDetails),
    [assetsDetails],
  );
  const hasDynamicRates = serviceRates && serviceRates.length > 0;

  const selectedServiceRate = useMemo(() => {
    return findServiceRate(serviceRates, serviceType);
  }, [serviceRates, serviceType]);

  const activeRate = useMemo(() => {
    return selectedServiceRate?.rates?.find((r: any) => r.rate_type?.code === billingMode);
  }, [selectedServiceRate, billingMode]);

  const isHourlyBilling = useMemo(() => {
    if (hasDynamicRates) {
      return activeRate?.rate_type?.unit === "hour";
    }
    return billingMode === "hourly";
  }, [hasDynamicRates, activeRate, billingMode]);

  const isDailyBilling = useMemo(() => {
    if (hasDynamicRates) {
      return activeRate?.rate_type?.unit === "day";
    }
    return billingMode === "daily";
  }, [hasDynamicRates, activeRate, billingMode]);

  // Auto-calculate quantity for hourly (single & multi-day) and daily
  useEffect(() => {
    if (isHourlyBilling && timeSlot.start && timeSlot.end) {
      const startH =
        parseInt(timeSlot.start.split(":")[0]) +
        parseInt(timeSlot.start.split(":")[1] || "0") / 60;
      const endH =
        parseInt(timeSlot.end.split(":")[0]) +
        parseInt(timeSlot.end.split(":")[1] || "0") / 60;
      const hoursPerDay = Math.max(0, endH - startH);

      if (isMultiDay && dateRange?.from && dateRange?.to) {
        let count = 0;
        let curr = new Date(dateRange.from);
        curr.setHours(0, 0, 0, 0);
        const endDay = new Date(dateRange.to);
        endDay.setHours(0, 0, 0, 0);
        while (curr <= endDay) {
          const dayIndex = (curr.getDay() + 6) % 7;
          if (selectedDays.includes(dayIndex)) {
            count++;
          }
          curr = addDays(curr, 1);
        }
        const total = Math.ceil(count * hoursPerDay);
        if (total > 0) setQuantity(total);
      } else {
        // Single Day
        const total = Math.ceil(hoursPerDay);
        if (total > 0) setQuantity(total);
      }
    } else if (isDailyBilling) {
      if (isMultiDay && dateRange?.from && dateRange?.to) {
        const totalDays = differenceInDays(dateRange.to, dateRange.from) + 1;
        if (totalDays > 0) setQuantity(totalDays);
      } else {
        setQuantity(1);
      }
    }
  }, [isHourlyBilling, isDailyBilling, isMultiDay, dateRange, timeSlot, selectedDays]);

  const prevBillingServiceRef = useRef({ billingMode, serviceType });
  useEffect(() => {
    const unit = activeRate?.rate_type?.unit;
    const prev = prevBillingServiceRef.current;
    const modeChanged =
      prev.billingMode !== billingMode || prev.serviceType !== serviceType;
    prevBillingServiceRef.current = { billingMode, serviceType };

    if (
      hasDynamicRates &&
      modeChanged &&
      (unit === "minute" || unit === "min" || unit === "reel")
    ) {
      setQuantity(1);
    }
  }, [billingMode, serviceType, activeRate, hasDynamicRates]);

  // Gallery State
  const [selectedImage, setSelectedImage] = useState(0);

  // Mock Images for Gallery (using Unsplash results + main product image)
  const galleryImages: string[] = useMemo(
    () =>
      product.images?.length
        ? product.images
        : product.image
          ? [product.image]
          : [],
    [product.image, product.images],
  );

  // Full Suite State
  const [bundleItems, setBundleItems] = useState({
    dubbing: false,
    sfx: false,
    mixing: false,
    songs: false,
    editing: false,
    di: false,
    cgi: false,
    comp: false,
    advanced: false,
  });

  const [fullSuiteMixType, setFullSuiteMixType] = useState<string>("atmos");

  const [addOnlineConform, setAddOnlineConform] = useState<string[]>([]);
  const [applyTDS, setApplyTDS] = useState(false);
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [operatorShift, setOperatorShift] = useState<string[]>(["regular"]);

  const { lists, activeListId, shootingDays, callSheets, fetchCallSheets } = useBudgetStore();

  useEffect(() => {
    if (callSheets.length === 0) {
      fetchCallSheets();
    }
  }, [callSheets.length, fetchCallSheets]);

  const selectedCallSheetIds = useMemo(() => {
    const list: string[] = [];
    const activeShifts = Array.isArray(operatorShift)
      ? operatorShift
      : (operatorShift ? [operatorShift] : []);
      
    activeShifts.forEach((shiftKey) => {
      const match = callSheets.find((cs) => {
        const csName = String(cs.name || "").toLowerCase().replace(/\s+/g, "_");
        const csCode = String(cs.code || "").toLowerCase().replace(/\s+/g, "_");
        return csName === shiftKey || csCode === shiftKey || csName.includes(shiftKey) || csCode.includes(shiftKey);
      });
      if (match?.id) {
        list.push(match.id);
      }
    });
    return list.length > 0 ? list : undefined;
  }, [operatorShift, callSheets]);

  const isAudio = product.subType === "Recording" || product.subType === "Audio";
  const isDI = product.subType === "DI/Color" || product.subType === "DI";
  const isVideoStudio =
    isVideoStudioAssets(assetsDetails) ||
    product.subType === "Video" ||
    /video/i.test(product.subType || "");
  const isPost =
    product.subType === "Editing" ||
    isDI ||
    product.subType === "Post-Production" ||
    isVideoStudio;
  const isVFX = product.subType === "VFX";

  // Rich Detail View for Recording & DI Studios & Editing
  const showRichDetails = isAudio || isPost;

  // Recent Work Images
  const audioWorkImages = [
    "https://images.unsplash.com/photo-1619164816991-22d393238d8f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtb3ZpZSUyMHBvc3RlciUyMHJycnxlbnwxfHx8fDE3NjUyNTUzNjV8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    "https://images.unsplash.com/photo-1604161546756-751af8e7912c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx3ZWIlMjBzZXJpZXMlMjBwb3N0ZXJ8ZW58MXx8fHwxNzY1MjU1MzY1fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    "https://images.unsplash.com/photo-1644855640845-ab57a047320e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtdXNpYyUyMGFsYnVtJTIwY292ZXJ8ZW58MXx8fHwxNzY1MjMzMTk4fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    "https://images.unsplash.com/photo-1626814026160-2237a95fc5a0?q=80&w=1000&auto=format&fit=crop",
  ];

  const diWorkImages = [
    "https://images.unsplash.com/photo-1761948245703-cbf27a3e7502?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzY2klMjBmaSUyMG1vdmllJTIwcG9zdGVyfGVufDF8fHx8MTc2NTI1NjM2NXww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    "https://images.unsplash.com/photo-1643677841226-d6427625f118?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxlcGljJTIwbW92aWUlMjBwb3N0ZXJ8ZW58MXx8fHwxNzY1MTg5NTk3fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    "https://images.unsplash.com/photo-1604161546756-751af8e7912c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx3ZWIlMjBzZXJpZXMlMjBwb3N0ZXJ8ZW58MXx8fHwxNzY1MjU1MzY1fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    "https://images.unsplash.com/photo-1536440136628-849c177e76a1?q=80&w=1080&auto=format&fit=crop",
  ];

  const workImages = isDI ? diWorkImages : audioWorkImages;

  // Frontend commercial estimate. Used only as a fallback while the backend
  // price for the current selection is still loading; once `rentalPricing`
  // resolves, the BE-driven `financials` (below) takes over.
  const feFinancials = useMemo(
    () =>
      calculateCommercials(
        billingMode,
        serviceType,
        quantity,
        details,
        bundleItems,
        fullSuiteMixType,
        isAudio,
        isPost,
        isVFX,
        outputFormats,
        addOnlineConform,
        applyTDS,
        discountAmount,
        productDetails,
        operatorShift,
      ),
    [
      serviceType,
      billingMode,
      quantity,
      outputFormats,
      applyTDS,
      addOnlineConform,
      details,
      isAudio,
      isPost,
      isVFX,
      bundleItems,
      discountAmount,
      fullSuiteMixType,
      productDetails,
      operatorShift,
    ],
  );

  // Shared rental payload built from the current selection state. Consumed by
  // both the "Add to Budget" popover and the "Book Now" checkout so the two
  // never drift (single source of truth for the resolved pricing PKs).
  const rentalSelectionState = useMemo(
    () => ({
      productDetails,
      serviceType,
      billingMode,
      quantity,
      dateRange,
      timeSlot,
      outputFormats,
      bundleItems,
      fullSuiteMixType,
      add_ons: addOnlineConform,
    }),
    [
      productDetails,
      serviceType,
      billingMode,
      quantity,
      dateRange,
      timeSlot,
      outputFormats,
      bundleItems,
      fullSuiteMixType,
      addOnlineConform,
    ],
  );

  // Single item for "Add to Budget" (one cart item); full list (Full Suite is
  // decomposed into one item per bundle component) for "Book Now".
  const rentalConfig = useMemo(
    () => buildRentalItemPayload(rentalSelectionState),
    [rentalSelectionState],
  );
  const rentalItems = useMemo(
    () => buildRentalItems(rentalSelectionState),
    [rentalSelectionState],
  );

  const selectedEquipmentPricingId = useMemo(() => {
    if (isAudio || isPost || isVFX) return undefined;
    const rawPricing = productDetails?.details?.assets_details?.equipment_pricing;
    if (!rawPricing) return undefined;

    let foundRateId: string | undefined;

    const matchesBillingMode = (item: any) => {
      const name = typeof item.rate_type === "object" ? item.rate_type?.name : item.rate_type;
      const code = typeof item.rate_type === "object" ? item.rate_type?.code : item.rate_type;

      if (billingMode === "movie_pkg") {
        return (
          code === "movie_pkg" ||
          code === "movie_package" ||
          code === "movie_package_lenss" ||
          code === "full-schedule" ||
          code === "full_schedule" ||
          code === "complete_movie_package" ||
          (typeof code === "string" &&
            (code.startsWith("movie_package") ||
              code.startsWith("full-schedule") ||
              code.startsWith("full_schedule"))) ||
          name === "Movie Package" ||
          name === "Complete Movie Package" ||
          name === "Full Schedule"
        );
      }

      if (billingMode === "daily_rental" || billingMode === "daily" || billingMode === "daily_rate") {
        return (
          code === "daily_rental" ||
          code === "daily_rate" ||
          code === "daily" ||
          name === "Daily Rental" ||
          name === "Daily Rate"
        );
      }

      return code === billingMode;
    };

    if (Array.isArray(rawPricing)) {
      for (const item of rawPricing) {
        if (item.id && (item.price || item.rate_type)) {
          if (!foundRateId) foundRateId = item.id;
          if (matchesBillingMode(item)) return item.id;
        }
        if (Array.isArray(item.rates)) {
          for (const r of item.rates) {
            if (!foundRateId && r.id) foundRateId = r.id;
            if (matchesBillingMode(r)) return r.id;
          }
        }
      }
    }
    return foundRateId;
  }, [productDetails, billingMode, isAudio, isPost, isVFX]);

  // BE-driven pricing. The rental payload already resolves every pricing PK, so
  // the pricing query params map straight off `rentalConfig` (Full Suite: the
  // component rates as `rate_type[]` + the mix `service_variant` as `variant`;
  // Direct Variant: `variant_type` as `variant`; simple: the single rate tier).
  const pricingParams = useMemo<RentalPricingParams>(
    () => {
      const isEquipment = !isAudio && !isPost && !isVFX;
      if (isEquipment) {
        return {
          equipment_pricing: selectedEquipmentPricingId,
          equipment_quantity: quantity,
          add_ons: rentalConfig.add_ons,
          callsheet: selectedCallSheetIds,
        };
      }
      return {
        service: rentalConfig.service_rate,
        rate_type: rentalConfig.service_rate_type,
        variant: rentalConfig.variant_type ?? rentalConfig.service_variant,
        rate_type_quantity: rentalConfig.quantity,
        deliverable: rentalConfig.deliverable,
        add_ons: rentalConfig.add_ons,
        callsheet: selectedCallSheetIds,
      };
    },
    [rentalConfig, isAudio, isPost, isVFX, selectedEquipmentPricingId, quantity, selectedCallSheetIds],
  );

  const pricingEnabled = Boolean(
    product?.id && (pricingParams.service || pricingParams.variant || pricingParams.equipment_pricing),
  );
  const { data: rentalPricing } = useRentalPricing(
    String(product?.id ?? ""),
    pricingParams,
    pricingEnabled,
  );

  // Map the backend pricing breakdown onto the shape the widgets already
  // consume, so no downstream component changes. Falls back to the frontend
  // estimate while the first price is still loading (avoids blank/NaN totals).
  const financials = useMemo(() => {
    if (!rentalPricing) return { ...feFinancials, taxRate: 18 };

    const num = (v: unknown): number => {
      const n = Number(v);
      return Number.isFinite(n) ? n : 0;
    };

    const isEquipment = !isAudio && !isPost && !isVFX;
    const baseCost = num(rentalPricing.base_cost);
    const platformFee = num(rentalPricing.platform_fee);
    const subTotal = num(rentalPricing.sub_total);
    const gst = num(rentalPricing.tax_amount);
    const grossTotal = num(rentalPricing.total);
    const labCost = num(rentalPricing.deliverable_price);
    const additionalCost =
      num(rentalPricing.additional_service_price) +
      num(rentalPricing.add_ons_price) +
      (isEquipment ? 0 : num(rentalPricing.equipment_price));

    // TDS is a producer-side withholding the backend does not compute; keep it
    // frontend-driven, applied to the taxable value (sub total + platform fee).
    const tds = applyTDS ? (subTotal + platformFee) * 0.1 : 0;
    const netPayable = grossTotal - tds;

    return {
      // The backend breakdown folds any operator charge into the totals; it
      // does not return it as a separate line, so keep it 0 here.
      operatorCost: 0,
      baseCost,
      labCost,
      additionalCost,
      platformFee,
      subTotal,
      gst,
      grossTotal,
      tds,
      netPayable,
      advanceAmount: Math.ceil(netPayable * 0.3),
      applyDiscount: feFinancials.applyDiscount,
      isFullSuite: feFinancials.isFullSuite,
      discountAmount,
      taxRate: num(rentalPricing.tax),
    };
  }, [
    rentalPricing,
    feFinancials,
    applyTDS,
    discountAmount,
  ]);

  // Keep a ref of productDetails to prevent background updates from triggering effects
  const productDetailsRef = useRef(productDetails);
  useEffect(() => {
    productDetailsRef.current = productDetails;
  }, [productDetails]);

  // Track the last initialized product ID to ensure we only run initialization once per product
  const lastInitializedProductIdRef = useRef<string | null>(null);

  // Set default service type and billing mode when productDetails loads
  useEffect(() => {
    const latestAssets = productDetails?.details?.assets_details;
    const initServiceRates = getStudioDisplayServiceRates(latestAssets);
    
    if (productDetails && lastInitializedProductIdRef.current !== product.id) {
      if (initServiceRates && initServiceRates.length > 0) {
        const firstService = initServiceRates[0];
        const firstServiceCode = resolveServiceRateCode(firstService);
        if (firstServiceCode) {
          setServiceType(firstServiceCode);

          if (
            firstServiceCode === "mix_mastering" &&
            firstService?.variant?.length
          ) {
            const firstVariant = firstService.variant[0];
            const variantCode = resolveVariantCode(firstVariant);
            const firstRateCode = filterMixVariantDisplayRates(
              getVariantRateEntries(firstVariant, firstService),
            )[0]?.rate_type?.code;
            if (variantCode && firstRateCode) {
              setBillingMode(buildMixBillingMode(variantCode, firstRateCode));
            }
          } else {
            setBillingMode(
              resolveDefaultBillingMode(firstService, firstServiceCode),
            );
          }
        }
      } else {
        if (isAudio) {
          setServiceType("dubbing");
          setBillingMode("hourly");
        } else if (isPost) {
          if (product.subType === "Editing") setServiceType("editing");
          else if (product.subType === "DI/Color") setServiceType("di");
          else setServiceType("full_suite");
          setBillingMode("hourly");
        } else if (isVFX) {
          setServiceType("cgi");
          setBillingMode("per_sec");
        } else {
          setBillingMode("shift_8");
        }
      }
      lastInitializedProductIdRef.current = product.id;
    }
  }, [productDetails, product.id, product.subType, isAudio, isPost, isVFX]);

  // Update billing mode when service type specifically changes (user interaction)
  useEffect(() => {
    const latestDetails = productDetailsRef.current;
    const latestAssets = latestDetails?.details?.assets_details;
    const latestServiceRates = getStudioDisplayServiceRates(latestAssets);
    if (latestServiceRates && latestServiceRates.length > 0) {
      const activeService = findServiceRate(latestServiceRates, serviceType);
      if (activeService) {
        if (serviceType === "mix_mastering" && activeService.variant?.length) {
          const parsedMix = parseMixBillingMode(billingMode);
          if (!parsedMix) {
            const firstVariant = activeService.variant[0];
            const variantCode = resolveVariantCode(firstVariant);
            const firstRateCode = filterMixVariantDisplayRates(
              getVariantRateEntries(firstVariant, activeService),
            )[0]?.rate_type?.code;
            if (variantCode && firstRateCode) {
              setBillingMode(buildMixBillingMode(variantCode, firstRateCode));
            }
          }
        } else {
          const parsedMix = parseMixBillingMode(billingMode);
          const hasValidBilling =
            parsedMix ||
            billingMode === "movie_pkg" ||
            activeService.rates?.some(
              (rate: any) => rate.rate_type?.code === billingMode,
            );

          if (!hasValidBilling) {
            setBillingMode(resolveDefaultBillingMode(activeService, serviceType));
          }
        }
      }
    } else {
      if (isAudio) {
        if (serviceType === "dubbing") setBillingMode("hourly");
        if (serviceType === "sfx") setBillingMode("per_min");
        if (serviceType === "mixing") setBillingMode("mix_atmos");
      } else if (isPost) {
        if (serviceType === "editing") setBillingMode("hourly");
        if (serviceType === "di" || serviceType === "di_colourist") {
          setBillingMode("hourly");
        }
      } else if (isVFX) {
        if (serviceType === "cgi") setBillingMode("per_sec");
        if (serviceType === "comp") setBillingMode("per_shot_simple");
        if (serviceType === "advanced") setBillingMode("vp_stage_day");
      }
    }
    setOutputFormats([]);
  }, [serviceType, isAudio, isPost, isVFX]);

  // Icon helper matching titles by keywords
  const getIcon = (title: string) => {
    const t = (title || "").toLowerCase();
    if (t.includes("daw") || t.includes("software") || t.includes("nle") || t.includes("music")) {
      return <Music className="h-5 w-5" />;
    }
    if (t.includes("mic") || t.includes("gear")) {
      return <Mic className="h-5 w-5" />;
    }
    if (t.includes("acoustic") || t.includes("layout") || t.includes("room")) {
      return <Layout className="h-5 w-5" />;
    }
    if (t.includes("workstation") || t.includes("power") || t.includes("spec") || t.includes("cpu") || t.includes("hardware") || t.includes("system")) {
      return <Cpu className="h-5 w-5" />;
    }
    if (t.includes("monitor") || t.includes("speaker") || t.includes("audio") || t.includes("sound")) {
      return <Speaker className="h-5 w-5" />;
    }
    if (t.includes("facility") || t.includes("security") || t.includes("shield") || t.includes("safe")) {
      return <Shield className="h-5 w-5" />;
    }
    if (t.includes("storage") || t.includes("infrastructure") || t.includes("network")) {
      return <HardDrive className="h-5 w-5" />;
    }
    if (t.includes("deliverable") || t.includes("import") || t.includes("export") || t.includes("transfer")) {
      return <Zap className="h-5 w-5" />;
    }
    return <Info className="h-5 w-5" />;
  };

  return (
    <Sheet open={true} onOpenChange={(open) => { if (!open) onBack(); }}>
      <VisuallyHidden>
        <SheetTitle>Product Details</SheetTitle>
      </VisuallyHidden>
      <SheetContent className="w-full sm:max-w-[940px] p-0 gap-0 flex flex-col overflow-hidden [&>[data-radix-collection-item]]:hidden [&>button]:!hidden">
        <div
          className="h-full bg-[#F2F2F2] px-4 pb-4 lg:px-6 lg:pb-6 pt-0 font-sans overflow-auto"
          onScroll={(e) => {
            const scrollTop = e.currentTarget.scrollTop;
            setIsScrolled((prev) => {
              if (scrollTop > 40) return true;
              if (scrollTop < 10) return false;
              return prev;
            });
          }}
        >
          {/* Navigation - Top Bar */}
          <div
            className={cn(
              "mt-4 lg:mt-6 mb-6 bg-white/90 backdrop-blur-md rounded-2xl border border-zinc-200/60 shadow-sm flex justify-between items-center sticky top-0 z-40 transition-all duration-300",
              isScrolled ? "py-2 px-4" : "py-3 px-5"
            )}
          >
            <div className="flex items-center gap-4 md:gap-6">
              <Button
                variant="ghost"
                className="rounded-full h-10 px-4 text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100/80 transition-all font-medium"
                onClick={onBack}
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back
              </Button>

              <div className="h-6 w-px bg-zinc-200 hidden md:block"></div>

              <div className="hidden md:flex flex-col">
                <h1 className="font-bold text-zinc-900 leading-none mb-1 tracking-tight text-[24px]">
                  {product.title}
                </h1>
                {!isScrolled && (
                  productDetails?.details?.assets_details?.tags?.length ? (
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
                        Integrated For:
                      </span>
                      <div className="flex gap-1.5">
                        {productDetails.details.assets_details.tags.slice(0, 4).map((tag: string) => (
                          <Badge
                            key={tag}
                            variant="outline"
                            className="bg-white text-zinc-600 border-zinc-200 font-medium px-2 py-0.5 rounded-md text-[10px] shadow-sm h-5"
                          >
                            {tag}
                          </Badge>
                        ))}
                        {productDetails.details.assets_details.tags.length > 4 && (
                          <Badge
                            variant="outline"
                            className="bg-white text-zinc-500 border-zinc-200 font-medium px-1.5 py-0.5 rounded-md text-[10px] shadow-sm h-5"
                          >
                            +{productDetails.details.assets_details.tags.length - 4}
                          </Badge>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 text-xs font-medium text-zinc-500">
                      <span className="flex items-center gap-1 hover:text-zinc-800 transition-colors cursor-pointer">
                        <MapPin className="h-3 w-3" />
                        {product.location || "India"}
                      </span>
                      <span className="text-zinc-300">•</span>
                      <span className="uppercase tracking-wider font-bold text-zinc-400">
                        {product.subType || "Studio"}
                      </span>
                    </div>
                  )
                )}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button
                size="icon"
                variant="ghost"
                className="rounded-full h-10 w-10 text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100 transition-all"
              >
                <Share2 className="h-5 w-5" />
              </Button>
              <Button
                size="icon"
                variant="ghost"
                className="rounded-full h-10 w-10 text-zinc-400 hover:text-rose-500 hover:bg-rose-50 transition-all"
              >
                <Heart className="h-5 w-5" />
              </Button>
            </div>
          </div>

          <div className="max-w-[1600px] mx-auto grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_400px] gap-4 md:gap-6 auto-rows-auto">
            {/* 1. Main Visual & Studio Info Column */}
            <div className="lg:row-span-2 flex flex-col gap-8 font-sans min-w-0">
              {/* A. Image Gallery (Product Style) */}
              <div className="bg-white rounded-[24px] p-5 border border-zinc-100 shadow-sm flex flex-col gap-4">
                {/* Main Image Carousel */}
                <div className="w-full h-[360px] relative rounded-[20px] overflow-hidden bg-zinc-100 shadow-inner">
                  {galleryImages.length > 0 ? (
                    <ImageCarousel
                      images={galleryImages}
                      alt={product.title}
                      currentIndex={selectedImage}
                      onIndexChange={setSelectedImage}
                      hideDots
                      className="rounded-[20px]"
                    />
                  ) : (
                    <div className="w-full h-full bg-zinc-100" />
                  )}
                </div>

                {/* Thumbnails - Bottom Position */}
                <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
                  {galleryImages.map((img, idx) => (
                    <div
                      key={idx}
                      onClick={() => setSelectedImage(idx)}
                      className={cn(
                        "w-20 h-20 rounded-xl overflow-hidden cursor-pointer border-2 transition-all shrink-0",
                        selectedImage === idx
                          ? "border-zinc-900 ring-1 ring-zinc-900/10"
                          : "border-transparent hover:border-zinc-200",
                      )}
                    >
                      <ImageWithFallback
                        src={img}
                        alt={`View ${idx + 1}`}
                        className="w-full h-full object-cover hover:opacity-90 transition-opacity"
                      />
                    </div>
                  ))}
                </div>
              </div>

            {/* Free Inclusions Card */}
            {uniqueIncludedItems.length > 0 && (
              <div className="bg-white rounded-[24px] p-6 border border-zinc-200 shadow-sm flex flex-col gap-4">
                <h3 className="text-[16px] font-bold text-zinc-900 leading-tight">
                  Free Inclusions
                </h3>
                <div className="flex gap-4 overflow-x-auto pb-3 scrollbar-thin">
                  {uniqueIncludedItems.map((item: any, idx: number) => (
                    <div
                      key={item.id || `${item.name}-${idx}`}
                      className="flex flex-col gap-2 w-[110px] shrink-0"
                    >
                      <div className="w-[110px] h-[90px] relative shrink-0">
                        <InclusionImage src={item.image} alt={item.name} />
                      </div>
                      <span
                        className="text-xs font-semibold text-zinc-800 truncate"
                        title={item.name}
                      >
                        {item.name}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

              {/* B. Studio Header Info (Compact Version) & About & Recent Work Grid */}
              <div className="grid grid-cols-1 md:grid-cols-7 gap-4">
                {/* Left Column: Header & About (Span 4) */}
                <div className="md:col-span-12 flex flex-col gap-4">
                  {/* Studio Header Card */}
                  <div className="bg-white rounded-[24px] p-5 border border-zinc-100 shadow-sm flex flex-col gap-5 max-w-full">
                    {/* Top Section: Image & Info */}
                    <div className="flex gap-3 items-start">
                      {/* Image */}
                      <div className="w-20 h-20 flex-shrink-0 bg-zinc-100 rounded-2xl overflow-hidden border border-zinc-100 relative shadow-sm">
                        {agencyLogoSrc ? (
                          <ImageWithFallback
                            src={agencyLogoSrc}
                            alt={agencyDisplayName || product.title}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-zinc-300 text-xl font-bold">
                            {(agencyDisplayName || product.title || "AG")
                              .slice(0, 2)
                              .toUpperCase()}
                          </div>
                        )}
                      </div>

                      <div className="flex-1 flex flex-col gap-1 min-w-0 py-0.5">
                        {/* Title Row */}
                        <div className="flex items-center gap-2 flex-wrap">
                          <h1 className="text-xl font-bold text-zinc-900 tracking-tight leading-tight truncate">
                            {agencyDisplayName || (isEquipmentListing ? "—" : product.title)}
                          </h1>
                          <Badge
                            variant="secondary"
                            className="bg-blue-50 text-[rgb(72,128,255)] border border-blue-200 hover:bg-blue-100 gap-1.5 rounded-full px-2.5 py-0 text-[10px] font-bold uppercase tracking-wider h-5 flex-shrink-0 shadow-sm transition-all"
                          >
                            <Check className="h-3 w-3 stroke-[3px]" /> Verified
                          </Badge>
                        </div>

                        {/* Location & Rating Row */}
                        <div className="flex items-center gap-2 text-sm text-zinc-500 flex-nowrap min-w-0">
                          <div className="flex items-center gap-1.5 text-zinc-700 font-medium min-w-0">
                            <MapPin className="h-4 w-4 text-zinc-400 shrink-0" />
                            <TooltipProvider>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <span className="truncate cursor-default">
                                    {studioLocationLabel}
                                  </span>
                                </TooltipTrigger>
                                <TooltipContent
                                  side="top"
                                  align="center"
                                  sideOffset={6}
                                  className="max-w-[280px] bg-white/90 backdrop-blur-md text-zinc-900 p-2 px-3 rounded-lg border border-zinc-200/50 shadow-xl fill-white z-50 animate-in fade-in-0 zoom-in-95"
                                >
                                  <div className="font-semibold text-xs text-zinc-800">
                                    {studioLocationLabel}
                                  </div>
                                </TooltipContent>
                              </Tooltip>
                            </TooltipProvider>
                          </div>

                          {studioMapLink ? (
                            <>
                              <div className="h-4 w-px bg-zinc-200 shrink-0" />
                              <a
                                href={studioMapLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-xs font-bold uppercase text-[#4880FF] underline underline-offset-2 shrink-0 flex items-center gap-1"
                              >
                                View on Google Maps
                                <ExternalLink className="h-3.5 w-3.5" />
                              </a>
                            </>
                          ) : null}

                          {/* <div className="h-4 w-px bg-zinc-200 shrink-0" />

                          <div className="flex items-center gap-2">
                            <div className="flex items-center gap-1 bg-white px-2.5 py-0.5 rounded-full text-zinc-900 font-bold border border-zinc-200 text-xs h-6 shadow-sm transition-transform hover:scale-105 cursor-default">
                              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                              {product.rating}
                            </div>
                            <span className="text-zinc-500 text-xs font-medium underline decoration-dotted decoration-zinc-300 underline-offset-4 hover:text-zinc-900 cursor-pointer transition-colors">
                              128 reviews
                            </span>
                          </div> */}
                        </div>

                        {/* Est Row */}
                        <div className="flex items-center gap-2 text-xs text-zinc-500 font-medium">
                          <span>Est. {agencyEstablishedYear}</span>
                          <span className="text-zinc-400">•</span>
                          <span>Response time: {agencyResponseTime}</span>
                        </div>
                      </div>
                    </div>

                    {/* Buttons */}
                    <div className="flex gap-3 w-full -mt-2">
                      <Button
                        className="flex-1 h-9 bg-white hover:bg-zinc-50 text-zinc-900 border border-zinc-200 rounded-xl font-bold text-sm shadow-sm transition-all hover:border-zinc-300 hover:shadow-md"
                        onClick={handleChatWithStudio}
                      >
                        <MessageCircle className="mr-2 h-4 w-4 text-zinc-500" />{" "}
                        {isEquipmentListing ? "Chat with Agency" : "Chat with Studio"}
                      </Button>
                      <Button
                        className="flex-1 h-9 bg-white hover:bg-zinc-50 text-zinc-900 border border-zinc-200 rounded-xl font-bold text-sm shadow-sm transition-all hover:border-zinc-300 hover:shadow-md"
                        onClick={onViewPortfolio}
                      >
                        View Portfolio
                      </Button>
                    </div>
                  </div>

                  {/* About This Space Card */}
                  {product.type?.toLowerCase() !== "equipment" &&
                    product.type?.toLowerCase() !== "production vehicle" &&
                    !productDetails?.details?.assets_details?.equipment_pricing?.length && (
                      <div className="bg-white rounded-[24px] p-6 border border-zinc-200 shadow-sm flex flex-col gap-3 h-full">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-full bg-blue-50 flex items-center justify-center shrink-0">
                          <Info className="h-5 w-5 text-blue-600" />
                        </div>
                        <div>
                          <h3 className="text-[16px] font-bold text-zinc-900">
                            About this space
                          </h3>
                          <p className="text-[12px] text-[rgb(159,159,169)] font-medium">
                            Studio specifications & amenities
                          </p>
                        </div>
                      </div>
                      <p className="text-zinc-600 leading-5 text-sm font-normal">
                        {productDetails?.details?.description}
                      </p>

                      {(productDetails?.details?.assets_details?.amenities?.length > 0) && (
                        <div className="flex flex-wrap gap-2 pt-1">
                          {productDetails.details.assets_details.amenities.map((amenity: string, idx: number) => (
                            <div
                              key={idx}
                              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-50 text-zinc-700 text-xs font-medium hover:bg-zinc-100 transition-colors border border-zinc-100/50"
                            >
                              <Check className="h-3 w-3 text-green-500" />{" "}
                              {amenity}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Recent Work */}
                  <div className="bg-white rounded-[24px] p-6 border border-zinc-100 shadow-sm h-full flex flex-col gap-6">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-full bg-blue-50 flex items-center justify-center border border-blue-100 text-blue-600 shrink-0">
                          <Film className="h-5 w-5" />
                        </div>
                        <div className="flex flex-col">
                          <h3 className="text-[16px] font-bold text-zinc-900 leading-tight">
                            Filmography
                          </h3>
                          <p className="text-[12px] text-[rgb(159,159,169)] font-medium">
                            Recent feature films & credits
                          </p>
                        </div>
                      </div>
                      <Button
                        variant="link"
                        className="text-sm font-bold text-[#4880FF] hover:text-[#4880FF]/80 h-auto p-0 no-underline mt-1"
                        onClick={onViewPortfolio}
                      >
                        View All
                      </Button>
                    </div>
                    <div className="flex flex-col gap-5">
                      {(() => {
                        const apiFilmography =
                          productDetails?.details?.flimography ||
                          productDetails?.details?.filmography ||
                          productDetails?.details?.projects ||
                          [];
                        if (apiFilmography.length > 0) {
                          return apiFilmography
                            .slice(0, 3)
                            .map((work: any, i: number) => {
                              const title = work.project_title || work.title || "Untitled Project";
                              const category = work.category || work.type;
                              const production = work.production || work.role || work.client || work.productionHouse || "";
                              const dateStr = [work.month, work.year].filter(Boolean).join(" ");
                              const projectLink = work.project_link || work.projectLink || work.watchUrl || "";

                              const cardContent = (
                                <>
                                  <div className="w-20 shrink-0 bg-zinc-100 relative flex items-center justify-center border-r border-zinc-200">
                                    {work.image ? (
                                      <ImageWithFallback
                                        src={work.image}
                                        alt={title}
                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                      />
                                    ) : (
                                      <Film className="h-6 w-6 text-zinc-400" />
                                    )}
                                  </div>
                                  <div className="flex-1 flex flex-col justify-center px-4 py-2 gap-1.5 text-left">
                                    <h4 className="font-bold text-[16px] text-zinc-900 leading-tight line-clamp-1">
                                      {title}
                                    </h4>
                                    {(category || dateStr) && (
                                      <div className="flex flex-wrap items-center gap-2">
                                        {category && (
                                          <Badge
                                            variant="secondary"
                                            className="bg-zinc-50 text-zinc-600 text-[12px] hover:bg-zinc-100 border border-zinc-200 px-2 py-0 h-5 font-medium rounded-md shadow-none"
                                          >
                                            {category}
                                          </Badge>
                                        )}
                                        {dateStr && (
                                          <span className="text-[12px] text-zinc-400 font-medium">
                                            {dateStr}
                                          </span>
                                        )}
                                      </div>
                                    )}
                                    {production && (
                                      <p className="text-[12px] text-zinc-500 font-medium line-clamp-1">
                                        {production}
                                      </p>
                                    )}
                                  </div>
                                </>
                              );

                              const containerClass = "flex h-24 items-stretch group cursor-pointer rounded-2xl border border-zinc-200 bg-white hover:border-zinc-300 hover:shadow-md transition-all overflow-hidden";

                              if (projectLink) {
                                return (
                                  <a
                                    key={i}
                                    href={projectLink}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className={containerClass}
                                  >
                                    {cardContent}
                                  </a>
                                );
                              }

                              return (
                                <div key={i} className={containerClass}>
                                  {cardContent}
                                </div>
                              );
                            });
                        }
                        return (
                          <div className="flex flex-col items-center justify-center py-8 text-center">
                            <Film className="h-10 w-10 text-zinc-300 mb-3" />
                            <p className="text-sm text-zinc-400 font-medium">
                              No filmography added yet
                            </p>
                          </div>
                        );
                      })()}
                    </div>
                  </div>


                </div>
              </div>
            </div>

            {/* 2. Simplified Booking Widget */}
             <SimplifiedBookingBudget
              serviceType={serviceType}
              isAudio={isAudio}
              isVFX={isVFX}
              setServiceType={setServiceType}
              details={details}
              bundleItems={bundleItems}
              isDI={isDI}
              setBundleItems={setBundleItems}
              fullSuiteMixType={fullSuiteMixType}
              setFullSuiteMixType={setFullSuiteMixType}
              billingMode={billingMode}
              setBillingMode={setBillingMode}
              quantity={quantity}
              setQuantity={setQuantity}
              isMultiDay={isMultiDay}
              setIsMultiDay={setIsMultiDay}
              dateRange={dateRange}
              setDateRange={setDateRange}
              selectedDays={selectedDays}
              setSelectedDays={setSelectedDays}
              timeSlot={timeSlot}
              setTimeSlot={setTimeSlot}
              isPost={isPost}
              addOnlineConform={addOnlineConform}
              setAddOnlineConform={setAddOnlineConform}
              financials={financials}
              outputFormats={outputFormats}
              setOutputFormats={setOutputFormats}
              applyTDS={applyTDS}
              setApplyTDS={setApplyTDS}
              product={product}
              setIsBookingOpen={setIsBookingOpen}
              rentalConfig={rentalConfig}
              operatorShift={operatorShift}
              setOperatorShift={setOperatorShift}
            />

            {/* Complete Kit List (Full Width) */}
            {(() => {
              const isEquipment = !!assetsDetails?.equipment_pricing?.length;
              const apiKitGroups = productDetails?.details?.assets_details?.kit_groups || [];
              const hasKitGroups = apiKitGroups.length > 0;

              if (!isEquipment || !hasKitGroups) return null;

              return (
                <div className="lg:col-span-2 bg-white rounded-[24px] p-6 md:p-8 border border-zinc-150/70 shadow-sm flex flex-col gap-5">
                  <h3 className="text-[20px] font-semibold text-zinc-900 leading-tight">
                    Complete Kit List
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 md:gap-x-16 gap-y-8">
                    {apiKitGroups.map((group: any, gIdx: number) => (
                      <div
                        key={group.id || `${group.group_name || group.name}-${gIdx}`}
                        className="space-y-3"
                      >
                        <div className="pb-2.5 border-b border-zinc-100">
                          <span className="text-[12px] font-semibold text-[#71717B] uppercase tracking-wider block">
                            {group.group_name || group.name}
                          </span>
                        </div>
                        <ul className="space-y-2">
                          {(group.items || []).map((item: any, iIdx: number) => (
                            <li
                              key={item.id || `${item.item_name || item.name}-${iIdx}`}
                              className="text-[#3F3F47] text-sm font-medium flex items-start gap-2.5"
                            >
                              <span className="h-1.5 w-1.5 rounded-full bg-[#9F9FA9] mt-2 shrink-0" />
                              <span>{item.item_name || item.name}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })()}

            {/* 4. Portfolio / Works Block (Hidden for Rich Details as we have specialized list) - TODO */}
            {/* {!showRichDetails && (
              <div className="lg:col-span-3 bg-zinc-900 rounded-3xl p-8 text-white relative overflow-hidden">
                Fallback for other studio types
              </div>
            )} */}

            {/* 5. Equipment Specifications (New Grouped Structure) */}
            {(() => {
              if (!assetsDetails?.equipment_specification) return null;

              const activeSpecs = assetsDetails.equipment_specification
                .map((groupObj: any) => {
                  const groupName = groupObj.name || groupObj.group?.name || "Specifications";
                  const items = groupObj.items || [];
                  const filteredItems = items.filter((item: any) => {
                    let value = "-";
                    if (item.value !== undefined && item.value !== null) {
                      value = item.value;
                    } else if (item.is_custom || item.custom_value) {
                      value = item.custom_value || "-";
                    } else if (item.option?.value) {
                      value = item.option.value;
                    }
                    const val = String(value).trim();
                    return val !== "" && val !== "-";
                  });

                  if (filteredItems.length === 0) return null;
                  return { groupObj, groupName, filteredItems };
                })
                .filter(Boolean) as { groupObj: any; groupName: string; filteredItems: any[] }[];

              if (activeSpecs.length === 0) return null;

              return (
                <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6">
                  {activeSpecs.map(({ groupObj, groupName, filteredItems }, gIdx) => (
                    <div
                      key={groupObj.id || groupObj.group?.id || `${groupName}-${gIdx}`}
                      className="bg-white rounded-3xl p-6 border border-zinc-150/70 shadow-sm hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-center gap-3 mb-4">
                        <div className="h-10 w-10 rounded-full bg-blue-50 flex items-center justify-center border border-blue-100 text-blue-600">
                          <Info className="h-5 w-5" />
                        </div>
                        <div>
                          <h3 className="font-bold text-zinc-900 leading-tight text-[16px] capitalize">
                            {groupName}
                          </h3>
                        </div>
                      </div>
                      <div className="space-y-3">
                        {filteredItems.map((item: any, iIdx: number) => {
                          const label = typeof item.spec_type === "object"
                            ? (item.spec_type?.name || "")
                            : (item.spec_type || "");

                          let value = "-";
                          if (item.value !== undefined && item.value !== null) {
                            value = item.value;
                          } else if (item.is_custom || item.custom_value) {
                            value = item.custom_value || "-";
                          } else if (item.option?.value) {
                            value = item.option.value;
                          }

                          return (
                            <div
                              key={item.id || `${label}-${iIdx}`}
                              className="flex justify-between items-center text-sm border-b border-zinc-100/50 pb-2 last:border-0 last:pb-0"
                            >
                              <span className="text-[#71717B] font-sans capitalize">
                                {label}
                              </span>
                              <span className="font-medium text-[#18181B] text-right font-sans">
                                {value}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              );
            })()}

            {/* 5. Specs Grid (from API agency_layout) */}
            {(() => {
              const activeSections = (productDetails?.details?.assets_details?.agency_layout || [])
                .map((section: any) => {
                  const title = resolveLayoutTitle(section);
                  if (!title) return null;
                  const fields = parseLayoutFieldData(section.field_data).filter((field) => {
                    const val = (field.value || "").trim();
                    return val !== "" && val !== "-";
                  });
                  if (fields.length === 0) return null;
                  return { section, title, fields };
                })
                .filter(Boolean) as { section: any; title: string; fields: any[] }[];

              if (activeSections.length === 0) return null;

              return (
                <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
                  {activeSections.map(({ section, title, fields }) => (
                    <div
                      key={section.id}
                      className="bg-white rounded-3xl p-6 border border-zinc-100 shadow-sm hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-center gap-3 mb-4">
                        <div className="h-10 w-10 rounded-full bg-blue-50 flex items-center justify-center border border-blue-100 text-blue-600">
                          {getIcon(title)}
                        </div>
                        <div>
                          <h3 className="font-bold text-zinc-900 leading-tight">
                            {title}
                          </h3>
                          {section.description && (
                            <p className="text-[12px] text-zinc-400">
                              {section.description}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="space-y-3">
                        {fields.map((field, idx) => (
                          <div
                            key={idx}
                            className="flex justify-between items-center text-sm border-b border-zinc-50 pb-2 last:border-0 last:pb-0"
                          >
                            <span className="text-zinc-500 font-sans">
                              {field.label}
                            </span>
                            <span className="font-medium text-zinc-900 text-right font-sans">
                              {field.value || "-"}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              );
            })()}

            {/* 6. Terms & Conditions */}
            <div className="lg:col-span-2">
              <div className="bg-zinc-50 rounded-3xl p-6 border border-zinc-200">
                <div className="flex items-center gap-3 mb-4">
                  <div className="h-10 w-10 rounded-full bg-white border border-zinc-200 flex items-center justify-center shadow-sm shrink-0">
                    <Shield className="h-5 w-5 text-zinc-900" />
                  </div>
                  <div>
                    <h3 className="font-bold text-zinc-900 leading-tight text-[16px]">
                      Studio Policies & Guidelines
                    </h3>
                    <p className="text-zinc-500 text-sm">
                      Terms regarding payments, cancellations, and usage
                    </p>
                  </div>
                </div>
                <div className="h-px bg-zinc-200 mb-4"></div>
                <div className="flex flex-col gap-2.5">
                  {(productDetails?.details?.assets_details?.policy || productDetails?.details?.assets_details?.rental_item?.policies || []).map(
                    (item: any, i: number) => (
                      <div key={i} className="text-sm">
                        <span className="font-bold text-zinc-900">
                          {(item.title || item.heading || "")}:{" "}
                        </span>
                        <span className="text-zinc-600">
                          {item.description || item.details || ""}
                        </span>
                      </div>
                    ),
                  )}
                </div>
              </div>
            </div>
          </div>
          {/* Booking Dialog */}

          <BookingDialog
            isBookingOpen={isBookingOpen}
            setIsBookingOpen={setIsBookingOpen}
            bookingSuccess={bookingSuccess}
            product={productDetails}
            setBookingSuccess={setBookingSuccess}
            galleryImages={galleryImages}
            billingMode={billingMode}
            quantity={quantity}
            dateRange={dateRange}
            isMultiDay={isMultiDay}
            selectedDays={selectedDays}
            setDateRange={setDateRange}
            timeSlot={timeSlot}
            financials={financials}
            isHourlyBilling={isHourlyBilling}
            isDailyBilling={isDailyBilling}
            rentalConfig={rentalConfig}
            rentalItems={rentalItems}
            availabilityUserId={
              String(
                productDetails?.details?.agency_details?.id ??
                  productDetails?.agency_details?.id ??
                  "",
              ) || undefined
            }
          />
        </div>
      </SheetContent>
    </Sheet>
  );
}
