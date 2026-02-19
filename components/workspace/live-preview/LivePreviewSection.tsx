// components/workspace/live-preview/LivePreviewSection.tsx - WITH COMPLETE DEBUG LOGGING
"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Newspaper, MapPin, Users, Tag, Plus, Star } from "lucide-react";
import { adFormatsAPI, AdFormat } from "@/lib/api/adFormats";
import { adPositionsAPI, AdPosition } from "@/lib/api/adPositions";
import { pricingRulesAPI } from "@/lib/api/pricingRules";
import type { PublicationDetailsData } from "@/components/workspace/newspaper/PublicationDetails";
import { agencyProfileAPI } from "@/lib/api/PublicationProfiles/agencyProfile";
import toast from "react-hot-toast";
import { Separator } from "@/components/ui/separator";

const daysOfWeek = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const dayMapping: Record<string, string> = {
  Mon: "Monday",
  Tue: "Tuesday",
  Wed: "Wednesday",
  Thu: "Thursday",
  Fri: "Friday",
  Sat: "Saturday",
  Sun: "Sunday",
};
type MediaType = "newsagency" | "magazine";
interface LivePreviewSectionProps {
  refreshTrigger?: number;
  publicationData?: PublicationDetailsData;
  mediaType?: MediaType;
}

export default function LivePreviewSection({ 
  refreshTrigger = 0, 
  publicationData,
    mediaType = "newsagency",
}: LivePreviewSectionProps) {
  const [formats, setFormats] = useState<AdFormat[]>([]);
  const [positions, setPositions] = useState<AdPosition[]>([]);
  const [selectedFormat, setSelectedFormat] = useState<AdFormat | null>(null);
  const [selectedPosition, setSelectedPosition] = useState<AdPosition | null>(null);
  const [selectedDays, setSelectedDays] = useState<string[]>(["Mon"]);
  const [dailyPricing, setDailyPricing] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [gstRate, setGstRate] = useState<number>(5);
  const [gstLoading, setGstLoading] = useState<boolean>(true);

  const toggleDay = (day: string) => {
    setSelectedDays((prev) => {
      if (prev.includes(day)) {
        return prev.length === 1 ? prev : prev.filter((d) => d !== day);
      }
      return [...prev, day];
    });
  };

  const ui = {
    h2: "text-2xl md:text-3xl font-semibold text-slate-900 dark:text-white tracking-tight",
    h3: "text-base font-medium text-slate-900 dark:text-white",
    h4caps: "text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide",
    body: "text-sm text-slate-600 dark:text-gray-300",
    meta: "text-xs text-slate-500 dark:text-gray-400",
    priceBig: "text-3xl font-bold text-slate-900 dark:text-white tracking-tight",
    price: "text-sm font-semibold text-slate-900 dark:text-white",
  };

  const calculateTotalForDays = (
    format: AdFormat,
    position: AdPosition,
    days: string[]
  ) => {
    return days.reduce((sum, day) => sum + calculatePrice(format, position, day), 0);
  };

  useEffect(() => {
    loadData();
    loadGST();
  }, [refreshTrigger]);

  const loadGST = async () => {
    try {
      setGstLoading(true);
      const profile = await agencyProfileAPI.getProfile(mediaType);
      const rate = profile?.campaign_tax ?? 5;
      setGstRate(rate);
    } catch (e) {
      console.error("Failed to load GST:", e);
      setGstRate(5);
    } finally {
      setGstLoading(false);
    }
  };

  const loadData = async () => {
    try {
      setLoading(true);
      const [formatsData, positionsData, dailyData] = await Promise.all([
        adFormatsAPI.getAll(mediaType),
        adPositionsAPI.getAll(mediaType),
        pricingRulesAPI.getDailyPricing(mediaType),
      ]);

      // 🔍 DEBUG: Log the raw API response
      console.log('🔍 LIVE PREVIEW - RAW API RESPONSE:', formatsData);
      console.log('🔍 LIVE PREVIEW - Total formats received:', formatsData.length);
      
      // 🔍 DEBUG: Log first format in detail
      if (formatsData.length > 0) {
        console.log('🔍 LIVE PREVIEW - First format ALL KEYS:', Object.keys(formatsData[0]));
        console.log('🔍 LIVE PREVIEW - First format FULL OBJECT:', formatsData[0]);
        console.log('🔍 LIVE PREVIEW - First format image field:', (formatsData[0] as any).image);
        console.log('🔍 LIVE PREVIEW - First format image_url field:', (formatsData[0] as any).image_url);
        console.log('🔍 LIVE PREVIEW - First format imageUrl field:', (formatsData[0] as any).imageUrl);
      }

      setFormats(formatsData);
      setPositions(positionsData);

      const dailyMap: Record<string, number> = {
        Monday: 1.0,
        Tuesday: 1.0,
        Wednesday: 1.0,
        Thursday: 1.0,
        Friday: 1.0,
        Saturday: 1.0,
        Sunday: 1.0,
      };

      if (Array.isArray(dailyData)) {
        dailyData.forEach((d: any) => {
          dailyMap[d.day_of_week] = d.multiplier;
        });
      }

      setDailyPricing(dailyMap);

      if (formatsData.length > 0) {
        setSelectedFormat(formatsData[0]);
      }
      if (positionsData.length > 0) {
        setSelectedPosition(positionsData[0]);
      }
    } catch (error) {
      console.error("Error loading data:", error);
      toast.error("Failed to load preview data");
    } finally {
      setLoading(false);
    }
  };

  const calculateCustomDimensionsTotalPrice = (format: AdFormat): number => {
    if (!format.custom_dimensions || format.custom_dimensions.length === 0) {
      return 0;
    }
    return format.custom_dimensions.reduce((total, dim) => {
      const dimPrice = typeof dim.price === 'string' ? parseFloat(dim.price) : (dim.price || 0);
      return total + dimPrice;
    }, 0);
  };

  const calculatePrice = (
    format: AdFormat,
    position: AdPosition,
    day: string
  ) => {
    const dayName = dayMapping[day];
    const dayMultiplier = dailyPricing[dayName] || 1.0;
    const positionMultiplier = position.price_multiplier || 1.0;
    
    let basePrice = 0;
    
    if (format.format_type === "custom" || format.custom_dimensions?.length) {
      basePrice = calculateCustomDimensionsTotalPrice(format);
    } else {
      basePrice = format.base_price || format.price || 0;
    }
    
    return Math.round(basePrice * dayMultiplier * positionMultiplier);
  };

  const getFormatName = (format: AdFormat): string => {
    if (format.name && format.name.trim() !== "") {
      return format.name;
    }
    
    if (format.format_type === "custom" || 
        (format.custom_dimensions && format.custom_dimensions.length > 0)) {
      return "Custom Dimensions";
    }
    
    return "Standard Format";
  };

  const formatDimensions = (format: AdFormat) => {
    if (
      format.name?.toLowerCase().includes("jacket") ||
      format.name?.toLowerCase().includes("wrap")
    ) {
      return format.name?.includes("Front")
        ? "Front cover wrap"
        : format.name?.includes("Back")
          ? "Back cover wrap"
          : "Full wrap coverage";
    }
    
    if (format.format_type === "custom" || 
        (format.custom_dimensions && format.custom_dimensions.length > 0)) {
      const count = format.custom_dimensions?.length || 0;
      return `${count} custom size${count !== 1 ? 's' : ''}`;
    }
    
    if (format.area_sq_cm && format.area_sq_cm < 10) {
      return "Flexible";
    }
    return format.length_cm && format.width_cm
      ? `${format.length_cm}cm × ${format.width_cm}cm`
      : "—";
  };

  const formatArea = (format: AdFormat) => {
    if (
      format.name?.toLowerCase().includes("jacket") ||
      format.name?.toLowerCase().includes("wrap")
    ) {
      return "";
    }
    
    if (format.format_type === "custom" || 
        (format.custom_dimensions && format.custom_dimensions.length > 0)) {
      return "Varies by selection";
    }
    
    if (format.area_sq_cm && format.area_sq_cm < 10) {
      return `${format.area_sq_cm} sq cm`;
    }
    return format.area_sq_cm ? `${format.area_sq_cm} sq cm` : "";
  };

  const getFormatDisplayPrice = (format: AdFormat): string => {
    if (format.format_type === "custom" || format.custom_dimensions?.length) {
      const totalPrice =
        selectedFormat && selectedPosition
          ? calculateTotalForDays(selectedFormat, selectedPosition, selectedDays)
          : 0;
      if (totalPrice === 0) {
        const perSqCm =
          typeof format.price === "string" ? parseFloat(format.price) : (format.price ?? 0);
        return perSqCm > 0
          ? `₹${Math.round(perSqCm).toLocaleString("en-IN")}/sq cm`
          : "—";
      }
      return `₹${Math.round(totalPrice).toLocaleString('en-IN')}`;
    } else {
      const base =
        typeof format.base_price === "string"
          ? parseFloat(format.base_price)
          : (format.base_price ?? null);

      const normal =
        typeof format.price === "string"
          ? parseFloat(format.price)
          : (format.price ?? null);

      const price = base ?? normal;

      return price && price > 0
        ? `₹${Math.round(price).toLocaleString("en-IN")}`
        : "—";
    }
  };

  const getCategoryName = (category: any): string => {
    if (!category) return "";
    if (typeof category === "object" && category.name) return category.name;
    return String(category);
  };

  const getCategoryBorderColor = (category: any) => {
    const categoryName = getCategoryName(category);
    const cat = categoryName.toLowerCase();

    if (cat.includes("premium") || cat.includes("jacket")) {
      return "border-yellow-400 dark:border-yellow-600";
    }
    if (cat.includes("special")) {
      return "border-cyan-400 dark:border-cyan-600";
    }
    return "border-gray-300 dark:border-gray-700";
  };

  const getCategoryBgColor = (category: any, isSelected: boolean) => {
    if (!isSelected)
      return "bg-white dark:bg-gray-900 hover:bg-gray-50 dark:hover:bg-gray-800";

    const categoryName = getCategoryName(category);
    const cat = categoryName.toLowerCase();

    if (cat.includes("premium") || cat.includes("jacket")) {
      return "bg-yellow-50 dark:bg-yellow-900/20 border-yellow-500 dark:border-yellow-600 shadow-lg shadow-yellow-500/20";
    }
    if (cat.includes("special")) {
      return "bg-cyan-50 dark:bg-cyan-900/20 border-cyan-500 dark:border-cyan-600 shadow-lg shadow-cyan-500/20";
    }
    return "bg-blue-50 dark:bg-blue-900/20 border-blue-500 dark:border-blue-600 shadow-lg shadow-blue-500/20";
  };

  const groupedFormats = {
    standard: formats.filter((f) => {
      const categoryName = getCategoryName(f.category);
      const cat = categoryName.toLowerCase();
      return (
        !cat.includes("premium") &&
        !cat.includes("jacket") &&
        !cat.includes("special")
      );
    }),
    premium: formats.filter((f) => {
      const categoryName = getCategoryName(f.category);
      const cat = categoryName.toLowerCase();
      return cat.includes("premium") || cat.includes("jacket");
    }),
    special: formats.filter((f) => {
      const categoryName = getCategoryName(f.category);
      const cat = categoryName.toLowerCase();
      return cat.includes("special");
    }),
  };

  const baseCost =
    selectedFormat && selectedPosition
      ? calculateTotalForDays(selectedFormat, selectedPosition, selectedDays)
      : 0;

  const gstAmount = Math.round(baseCost * (gstRate / 100));
  const totalPayable = baseCost + gstAmount;

  if (loading) {
    return (
      <div className="text-center py-12 text-gray-500 dark:text-gray-400">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent mx-auto mb-4"></div>
        Loading preview...
      </div>
    );
  }

  const renderFormatCard = (format: AdFormat) => (
    <button
      key={format.id}
      onClick={() => setSelectedFormat(format)}
      className={`w-full text-left px-4 py-3 rounded-lg border-2 transition-all ${getCategoryBorderColor(
        format.category
      )} ${getCategoryBgColor(
        format.category,
        selectedFormat?.id === format.id
      )}`}
    >
      <div className="flex justify-between items-start gap-2">
        <div className="flex-1 min-w-0">
          <div className="text-sm font-medium text-slate-900 dark:text-white truncate">
            {getFormatName(format)}
          </div>
          <div className="text-xs text-slate-500 dark:text-gray-400">
            {formatDimensions(format)}
          </div>
          {formatArea(format) && (
            <div className="text-xs text-slate-400">
              {formatArea(format)}
            </div>
          )}
          
          {format.custom_dimensions && format.custom_dimensions.length > 0 && (
            <div className="mt-2 space-y-1">
              {format.custom_dimensions.slice(0, 2).map((dim, idx) => {
                const dimPrice = typeof dim.price === 'string' ? parseFloat(dim.price) : (dim.price || 0);
                return (
                  <div key={idx} className="text-xs text-gray-500">
                    • {dim.length} × {dim.width} cm 
                    {dimPrice > 0 && (
                      <span className="ml-1 text-gray-400">
                        (₹{Math.round(dimPrice).toLocaleString('en-IN')})
                      </span>
                    )}
                  </div>
                );
              })}
              {format.custom_dimensions.length > 2 && (
                <div className="text-xs text-gray-400 italic">
                  +{format.custom_dimensions.length - 2} more
                </div>
              )}
            </div>
          )}
        </div>
        <div className="text-right flex-shrink-0">
          <div className="text-right">
            <div className="text-sm font-semibold text-slate-900 dark:text-white whitespace-nowrap">
              {getFormatDisplayPrice(format)}
            </div>
          </div>

          {(() => {
            const isCustom =
              format.format_type === "custom" || !!format.custom_dimensions?.length;

            const perSqCm =
              typeof format.price === "string"
                ? parseFloat(format.price)
                : (format.price ?? 0);

            if (!isCustom || perSqCm <= 0) return null;

            return (
              <div className="text-xs text-gray-500 mt-1">
                ₹{Math.round(perSqCm).toLocaleString("en-IN")}/sq cm
              </div>
            );
          })()}
        </div>
      </div>
    </button>
  );

  const PreviewCard = () => {
    if (!selectedFormat) return null;

    const price =
      selectedPosition ? calculateTotalForDays(selectedFormat, selectedPosition, selectedDays) : 0;

    // 🔍 DEBUG: Comprehensive image field checking
    const previewImg =
      (selectedFormat as any).image ||
      (selectedFormat as any).image_url ||
      (selectedFormat as any).imageUrl ||
      null;

    // 🔍 DEBUG: Log all properties of selectedFormat
    console.log('🔍 LIVE PREVIEW PreviewCard - ALL FORMAT KEYS:', Object.keys(selectedFormat));
    console.log('🔍 LIVE PREVIEW PreviewCard - FULL FORMAT OBJECT:', selectedFormat);
    console.log('🔍 LIVE PREVIEW PreviewCard - Checking ALL image fields:', {
      image: (selectedFormat as any)?.image,
      image_url: (selectedFormat as any)?.image_url,
      imageUrl: (selectedFormat as any)?.imageUrl,
      preview_image: (selectedFormat as any)?.preview_image,
      previewImage: (selectedFormat as any)?.previewImage,
    });
    console.log('🔍 LIVE PREVIEW PreviewCard - Final previewImg value:', previewImg);
    console.log('🔍 LIVE PREVIEW PreviewCard - Image typeof:', typeof previewImg);

    return (
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-slate-200 dark:border-gray-800 overflow-hidden">
        <div className="flex flex-col sm:flex-row">
          {/* LEFT INFO */}
          <div className="p-6 w-full sm:w-[34%]">
            <div className="flex flex-col gap-2 mb-3">
              <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white leading-tight">
                {getFormatName(selectedFormat)}
              </h3>

              <span className="w-fit px-2.5 py-0.5 rounded-full text-xs font-medium border border-slate-200 dark:border-gray-700 text-slate-600 dark:text-gray-300">
                {getCategoryName((selectedFormat as any).category) || "Standard"}
              </span>
            </div>

            <div className="text-sm text-slate-600 dark:text-gray-300 space-y-1">
              <div>{formatDimensions(selectedFormat)}</div>
              {formatArea(selectedFormat) && <div>{formatArea(selectedFormat)}</div>}
            </div>

            <div className="mt-6">
              <div className="text-3xl font-extrabold text-slate-900 dark:text-white">
                ₹{Math.round(price).toLocaleString("en-IN")}
              </div>
              <div className="text-sm text-slate-500 dark:text-gray-400 mt-1">
                Base Price
              </div>
            </div>
          </div>

          {/* RIGHT PREVIEW */}
          <div className="w-full sm:w-[66%] bg-slate-100 dark:bg-gray-950 border-t sm:border-t-0 sm:border-l border-slate-200 dark:border-gray-800 flex items-center justify-center p-6 min-h-[240px]">
            {previewImg ? (
              <img
                src={previewImg}
                alt={getFormatName(selectedFormat)}
                className="max-h-[220px] w-full object-contain"
                onError={(e) => {
                  console.error('❌ LIVE PREVIEW - Image failed to load:', previewImg);
                  e.currentTarget.style.display = 'none';
                }}
              />
            ) : (
              <div className="text-center text-slate-400">
                <div className="mx-auto mb-2 w-12 h-12 rounded-lg bg-white dark:bg-gray-900 border border-slate-200 dark:border-gray-800 flex items-center justify-center">
                  <Newspaper className="w-6 h-6" />
                </div>
                <div className="font-medium">No Preview</div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Newspaper Header */}
      <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/10 dark:to-indigo-900/10 rounded-xl px-4 py-3 md:px-5 md:py-4 border-2 border-blue-200 dark:border-blue-800">
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-2 mb-3">
          <div className="space-y-2">
            <h1 className={ui.h2}>
              {publicationData?.newspaperName?.trim() || "Publication"}
            </h1>
            <div className="flex flex-wrap gap-4 md:gap-6 text-xs md:text-sm text-gray-600 dark:text-gray-400">
              <div className="flex items-center gap-1.5">
                <Newspaper className="w-4 h-4" />
                <span>{publicationData?.schedule || "—"}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <MapPin className="w-4 h-4" />
                <span>{publicationData?.language || "—"}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Tag className="w-4 h-4" />
                <span>{publicationData?.circulation || "—"}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Users className="w-4 h-4" />
                <span>{publicationData?.readership
                  ? `${publicationData.readership} Readership`
                  : "—"}</span>
              </div>
            </div>
          </div>
          <span className="px-3 py-1 mt-3 rounded-md text-xs font-semibold bg-emerald-600 text-white flex-shrink-0">
            Live Preview
          </span>
        </div>
        <p className="text-sm text-slate-500 dark:text-gray-400 leading-relaxed line-clamp-2">
          {publicationData?.description?.trim() || "No description provided."}
        </p>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6">
        {/* Select Ad Format */}
        <div className="lg:col-span-1 bg-white dark:bg-gray-900 rounded-xl p-4 md:p-6 border-2 border-gray-200 dark:border-gray-800 max-h-[800px] overflow-y-auto">
          <div className="flex items-center gap-2 mb-4 sticky top-0 bg-white dark:bg-gray-900 pb-3 z-10">
            <Tag className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <h3 className="text-base font-medium text-slate-900 dark:text-white">
              Select Ad Format
            </h3>
          </div>

          <div className="space-y-5">
            {groupedFormats.standard.length > 0 && (
              <div>
                <h4 className={ui.h4caps}>
                  Standard Formats
                </h4>
                <div className="space-y-2">
                  {groupedFormats.standard.map(renderFormatCard)}
                </div>
              </div>
            )}

            {groupedFormats.premium.length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <Star className="w-4 h-4 text-yellow-500" />
                  <h4 className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Premium Jacket Ads
                  </h4>
                </div>
                <div className="space-y-2">
                  {groupedFormats.premium.map(renderFormatCard)}
                </div>
              </div>
            )}

            {groupedFormats.special.length > 0 && (
              <div>
                <h4 className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
                  Special Ad Types
                </h4>
                <div className="space-y-2">
                  {groupedFormats.special.map(renderFormatCard)}
                </div>
              </div>
            )}

            {formats.length === 0 && (
              <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                <Tag className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>No formats available</p>
              </div>
            )}
          </div>
        </div>

        {/* Position & Days */}
        <div className="lg:col-span-2 space-y-4 md:space-y-6">
          <PreviewCard />
          
          {/* Position + Days Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Position */}
            <div className="bg-white dark:bg-gray-900 rounded-xl border border-slate-200 dark:border-gray-800 overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-200 dark:border-gray-800">
                <h3 className={ui.h3}>
                  Select Position
                </h3>
              </div>

              <div className="p-4 space-y-2 max-h-64 overflow-y-auto">
                {positions.map((position) => {
                  const isSelected = selectedPosition?.id === position.id;

                  const label =
                    position.label ||
                    (() => {
                      const m = position.price_multiplier ?? 1;
                      const pct = Math.round((m - 1) * 100);
                      return pct === 0 ? "Standard" : `+${pct}%`;
                    })();

                  return (
                    <button
                      key={position.id}
                      onClick={() => setSelectedPosition(position)}
                      className={[
                        "w-full flex items-center justify-between",
                        "px-3 py-2.5 rounded-md border transition-colors",
                        isSelected
                          ? "border-blue-500 bg-blue-50 text-blue-700"
                          : "border-slate-200 bg-white hover:bg-slate-50 hover:border-slate-300",
                        "dark:border-gray-800",
                        isSelected
                          ? "dark:bg-blue-900/20 dark:border-blue-500 dark:text-blue-200"
                          : "dark:bg-gray-900 dark:text-white dark:hover:bg-gray-800/60",
                      ].join(" ")}
                    >
                      <span className="text-sm font-medium">{position.name}</span>
                      <span className="text-xs text-slate-500 dark:text-gray-300">
                        {label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Days */}
            <div className="bg-white dark:bg-gray-900 rounded-xl border border-slate-200 dark:border-gray-800 overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-200 dark:border-gray-800 flex items-center justify-between">
                <h3 className={ui.meta}>
                  Select Days
                </h3>
                <span className="text-xs text-slate-500 dark:text-gray-400">
                  {selectedDays.length} selected
                </span>
              </div>

              <div className="p-4 space-y-2 max-h-64 overflow-y-auto">
                {daysOfWeek.map((day) => {
                  const isSelected = selectedDays.includes(day);

                  const price =
                    selectedFormat && selectedPosition
                      ? calculatePrice(selectedFormat, selectedPosition, day)
                      : 0;

                  return (
                    <button
                      key={day}
                      onClick={() => toggleDay(day)}
                      className={[
                        "w-full flex items-center justify-between",
                        "px-3 py-2.5 rounded-md border transition-colors",
                        isSelected
                          ? "border-[#4880FF] bg-[#2162fb] text-white"
                          : "border-slate-200 bg-white hover:bg-slate-50 hover:border-slate-300",
                        "dark:border-gray-800",
                        isSelected
                          ? "dark:bg-[#2162fb] dark:border-[#4880FF]"
                          : "dark:bg-gray-900 dark:text-white dark:hover:bg-gray-800/60",
                      ].join(" ")}
                    >
                      <span className="text-sm font-medium">{day}</span>
                      <span
                        className={[
                          "text-xs",
                          isSelected ? "opacity-80" : "text-slate-500 dark:text-gray-300",
                        ].join(" ")}
                      >
                        ₹{Math.round(price).toLocaleString("en-IN")}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Total Price & Add Button */}
          <div className="bg-white dark:bg-gray-900 border border-slate-200 dark:border-gray-800 rounded-xl">
            <div className="p-5">
              <div className="space-y-4">
                {/* Price Breakdown */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-slate-600 font-medium">
                      Base Cost ({selectedDays.length} day{selectedDays.length > 1 ? "s" : ""})
                    </span>
                    <span className="font-semibold text-slate-900 dark:text-white">
                      ₹{Math.round(baseCost).toLocaleString("en-IN")}
                    </span>
                  </div>

                  <div className="flex justify-between items-center text-sm">
                    <span className="text-slate-600 font-medium dark:text-gray-300">
                      GST ({gstLoading ? "…" : gstRate}%)
                    </span>
                    <span className="font-semibold text-slate-900 dark:text-white">
                      ₹{Math.round(gstAmount).toLocaleString("en-IN")}
                    </span>
                  </div>

                  <Separator className="bg-slate-200 dark:bg-gray-800 my-2" />
                </div>

                {/* Final Total Row */}
                <div className="flex flex-col-reverse sm:flex-row items-center justify-between gap-4">
                  <motion.button
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    onClick={() =>
                      toast.success(
                        `Added ₹${Math.round(totalPayable).toLocaleString("en-IN")} to cart!`
                      )
                    }
                    className="w-full sm:w-auto bg-[#4880FF] hover:bg-[#4880FF]/110 text-white h-12 px-8 text-base shadow-md hover:shadow-lg transition-all rounded-lg flex items-center justify-center gap-2 active:scale-95"
                    disabled={!selectedFormat || !selectedPosition}
                  >
                    <Plus className="w-5 h-5" />
                    Add to Plan
                  </motion.button>

                  <div className="text-right w-full sm:w-auto">
                    <p className="text-xs text-slate-500 dark:text-gray-400 uppercase font-extrabold tracking-wide mb-1">
                      Total Payable
                    </p>
                    <div className="flex items-baseline justify-end gap-2">
                      <span className="text-3xl font-extrabold text-slate-900 dark:text-white">
                        ₹{Math.round(totalPayable).toLocaleString("en-IN")}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-gray-400 mt-0.5">
                      Inclusive of GST
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}