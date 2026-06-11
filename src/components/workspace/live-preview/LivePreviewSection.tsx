// components/workspace/live-preview/LivePreviewSection.tsx
"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import {
  Newspaper,
  MapPin,
  Users,
  Tag,
  Plus,
  Star,
  Calendar,
  Ruler,
  Languages,
} from "lucide-react";
import { adFormatsAPI, AdFormat } from "@/lib/api/adFormats";
import { adPositionsAPI, AdPosition } from "@/lib/api/adPositions";
import { pricingRulesAPI } from "@/lib/api/pricingRules";

import type { PublicationDetailsData } from "@/components/workspace/newspaper/PublicationDetails";
import { agencyProfileAPI } from "@/lib/api/PublicationProfiles/agencyProfile";
import toast from "react-hot-toast";
import { Separator } from "@/components/ui/separator";
import apiClient from "@/lib/api-client";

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

interface IssuePricingItem {
  id: string;
  name: string;
  start_date: string;
  end_date: string | null;
  price_multiplier: string | number;
  deadline_date: string | null;
  is_expired: boolean;
  status: string;
  is_active: boolean;
}

const issuePricingAPI = {
  async getAll(
    mediaType: "magazine" | "newsagency" = "magazine",
  ): Promise<IssuePricingItem[]> {
    try {
      const res = (await apiClient.get("/api/newspaper/issue-pricing/", {
        params: { media_type: mediaType, page_size: 200 },
      })) as any;
      const payload = res?.data ?? res;

      return payload?.data?.results ?? payload?.results ?? [];
    } catch (error) {
      console.error("❌ Error fetching issue pricing list:", error);
      return [];
    }
  },
};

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
  const [selectedPosition, setSelectedPosition] = useState<AdPosition | null>(
    null,
  );
  const [selectedDays, setSelectedDays] = useState<string[]>(["Mon"]);
  const [dailyPricing, setDailyPricing] = useState<Record<string, number>>({});
  const [issuePricing, setIssuePricing] = useState<IssuePricingItem[]>([]);
  const [selectedIssueIds, setSelectedIssueIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [gstRate, setGstRate] = useState<number>(5);
  const [gstLoading, setGstLoading] = useState<boolean>(true);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [selectedDimensionId, setSelectedDimensionId] = useState<string | null>(
    null,
  );

  const toggleDay = (day: string) => {
    setSelectedDays((prev) => {
      if (prev.includes(day)) {
        return prev.length === 1 ? prev : prev.filter((d) => d !== day);
      }
      return [...prev, day];
    });
  };

  const getBasePrice = (format: AdFormat) => {
    if (isCustomFormat(format)) {
      return getDimensionPrice(getSelectedDimension(format));
    }

    const value = format.base_price ?? format.price ?? 0;
    const parsed = typeof value === "string" ? parseFloat(value) : value;
    return Number.isFinite(parsed) ? parsed : 0;
  };

  const calculateIssuePrice = (
    format: AdFormat,
    position: AdPosition,
    issue: IssuePricingItem,
  ) => {
    const issueMultiplier = Number(issue.price_multiplier) || 1;
    const positionMultiplier = Number(position.price_multiplier) || 1;

    return Math.round(
      getBasePrice(format) * issueMultiplier * positionMultiplier,
    );
  };

  const calculateSelectionTotal = (format: AdFormat, position: AdPosition) => {
    if (mediaType === "magazine") {
      return issuePricing
        .filter((issue) => selectedIssueIds.includes(issue.id))
        .reduce(
          (sum, issue) => sum + calculateIssuePrice(format, position, issue),
          0,
        );
    }

    return selectedDays.reduce(
      (sum, day) => sum + calculatePrice(format, position, day),
      0,
    );
  };

  const toggleIssue = (issueId: string) => {
    setSelectedIssueIds((prev) =>
      prev.includes(issueId)
        ? prev.filter((id) => id !== issueId)
        : [...prev, issueId],
    );
  };

  useEffect(() => {
    loadData();
    loadGST();
  }, [refreshTrigger, mediaType]);

  useEffect(() => {
    setCurrentImageIndex(0);

    const firstDimension = selectedFormat?.custom_dimensions?.[0];
    setSelectedDimensionId(
      firstDimension?.id ? String(firstDimension.id) : null,
    );
  }, [selectedFormat?.id]);

  useEffect(() => {
    setCurrentImageIndex(0);
  }, [selectedDimensionId]);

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
      const [formatsData, positionsData, dailyData, issuesData] =
        await Promise.all([
          adFormatsAPI.getAll(mediaType),
          adPositionsAPI.getAll(mediaType),
          mediaType === "newsagency"
            ? pricingRulesAPI.getDailyPricing(mediaType)
            : Promise.resolve([]),
          mediaType === "magazine"
            ? issuePricingAPI.getAll("magazine")
            : Promise.resolve([]),
        ]);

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
      setIssuePricing(issuesData);
      setSelectedIssueIds(
        issuesData.length > 0 ? [String(issuesData[0].id)] : [],
      );

      if (formatsData.length > 0) setSelectedFormat(formatsData[0]);
      if (positionsData.length > 0) setSelectedPosition(positionsData[0]);
    } catch (error) {
      console.error("Error loading data:", error);
      toast.error("Failed to load preview data");
    } finally {
      setLoading(false);
    }
  };

  const isCustomFormat = (format?: AdFormat | null) =>
    Boolean(
      format &&
      (String(format.format_type || "").toLowerCase() === "custom" ||
        format.custom_dimensions?.length),
    );

  const getSelectedDimension = (format?: AdFormat | null) => {
    if (!format?.custom_dimensions?.length) return null;

    return (
      format.custom_dimensions.find(
        (dimension) => String(dimension.id) === selectedDimensionId,
      ) ?? format.custom_dimensions[0]
    );
  };

  const getDimensionPrice = (dimension: any): number => {
    const value =
      typeof dimension?.price === "string"
        ? parseFloat(dimension.price)
        : dimension?.price;

    return Number.isFinite(value) ? value : 0;
  };

  const calculatePrice = (
    format: AdFormat,
    position: AdPosition,
    day: string,
  ) => {
    const dayName = dayMapping[day];
    const dayMultiplier = dailyPricing[dayName] || 1.0;
    const positionMultiplier = position.price_multiplier || 1.0;
    const basePrice = getBasePrice(format);
    return Math.round(basePrice * dayMultiplier * positionMultiplier);
  };

  const getFormatName = (format: AdFormat): string => {
    if (format.name && format.name.trim() !== "") return format.name;
    if (isCustomFormat(format)) return "Custom Dimensions";
    return "Standard Format";
  };

  const formatDimensions = (format: AdFormat) => {
  
    if (isCustomFormat(format)) {
      const count = format.custom_dimensions?.length || 0;
      return `${count} custom size${count !== 1 ? "s" : ""}`;
    }
    if (format.area_sq_cm && format.area_sq_cm < 10) return format.tagline;
    return format.length_cm && format.width_cm
      ? `${format.length_cm}cm × ${format.width_cm}cm`
      : "—";
  };

  const formatArea = (format: AdFormat) => {
    if (
      format.name?.toLowerCase().includes("jacket") ||
      format.name?.toLowerCase().includes("wrap")
    )
      return "";
    if (isCustomFormat(format)) return "Varies by selection";
    if (format.area_sq_cm && format.area_sq_cm < 10)
      return `${format.area_sq_cm} sq cm`;
    return format.area_sq_cm ? `${format.area_sq_cm} sq cm` : "";
  };

  const getFormatDisplayPrice = (format: AdFormat): string => {
    if (isCustomFormat(format)) {
      const totalPrice =
        selectedFormat && selectedPosition
          ? calculateSelectionTotal(selectedFormat, selectedPosition)
          : 0;
      if (totalPrice === 0) {
        const perSqCm =
          typeof format.price === "string"
            ? parseFloat(format.price)
            : (format.price ?? 0);
        return perSqCm > 0
          ? `₹${Math.round(perSqCm).toLocaleString("en-IN")}/sq cm`
          : "—";
      }
      return `₹${Math.round(totalPrice).toLocaleString("en-IN")}`;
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

  // Group formats by category — same as DetailsDrawer
  const formatsByCategory: Record<string, AdFormat[]> = {};
  formats.forEach((fmt) => {
    const key = getCategoryName(fmt.category) || "Standard";
    if (!formatsByCategory[key]) formatsByCategory[key] = [];
    formatsByCategory[key].push(fmt);
  });

  const baseCost =
    selectedFormat && selectedPosition
      ? calculateSelectionTotal(selectedFormat, selectedPosition)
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

  const PreviewCard = () => {
    if (!selectedFormat) return null;
    const price = selectedPosition
      ? calculateSelectionTotal(selectedFormat, selectedPosition)
      : 0;

    const selectedDimension = getSelectedDimension(selectedFormat);
    const dimensionImages = (selectedDimension?.ad_format_image ?? [])
      .map((item: any) => (typeof item === "string" ? item : item?.image))
      .filter(Boolean);

    const regularImages = [
      ...(selectedFormat.images ?? []),
      ...((selectedFormat as any).ad_format_image ?? []).map((item: any) =>
        typeof item === "string" ? item : item?.image,
      ),
      ...(!selectedFormat.images?.length && selectedFormat.image
        ? [selectedFormat.image]
        : []),
      ...(!selectedFormat.images?.length && (selectedFormat as any).image_url
        ? [(selectedFormat as any).image_url]
        : []),
      ...(!selectedFormat.images?.length && (selectedFormat as any).imageUrl
        ? [(selectedFormat as any).imageUrl]
        : []),
    ];

    const previewImages = (
      isCustomFormat(selectedFormat) ? dimensionImages : regularImages
    ).filter(
      (url: string, index: number, images: string[]) =>
        Boolean(url) && images.indexOf(url) === index,
    );

    const previewImg =
      previewImages[currentImageIndex] ?? previewImages[0] ?? null;
    const hasMultipleImages = previewImages.length > 1;
    return (
      <div className="bg-white dark:bg-gray-900 rounded-xl border border-slate-200 dark:border-gray-800 overflow-hidden">
        <div className="flex flex-col sm:flex-row">
          {/* LEFT INFO */}
          <div className="p-5 w-full sm:w-[38%]">
            <div className="flex flex-col gap-2 mb-3">
              <h3 className="text-xl font-bold text-slate-900 dark:text-white leading-tight">
                {getFormatName(selectedFormat)}
              </h3>
              <span className="w-fit px-2 py-0.5 rounded-md text-xs font-medium bg-slate-100 dark:bg-gray-800 border border-slate-200 dark:border-gray-700 text-slate-600 dark:text-gray-300">
                {getCategoryName((selectedFormat as any).category) ||
                  "Standard"}
              </span>
            </div>
            <div className="text-[14px] text-slate-500 dark:text-gray-400 space-y-0.5">
              <div>{formatDimensions(selectedFormat)}</div>
              {formatArea(selectedFormat) && (
                <div>{formatArea(selectedFormat)}</div>
              )}
            </div>
            <div className="mt-5">
              <div className="text-2xl font-bold text-slate-900 dark:text-white">
                ₹{Math.round(price).toLocaleString("en-IN")}
              </div>
              <div className="text-xs text-slate-500 dark:text-gray-400 mt-0.5">
                Base Price
              </div>
            </div>
          </div>
          {/* RIGHT PREVIEW */}
          <div className="w-full sm:w-[62%] bg-slate-50 dark:bg-gray-950 border-t sm:border-t-0 sm:border-l border-slate-200 dark:border-gray-800 flex items-center justify-center p-5 min-h-[200px]">
            {previewImg ? (
              <div className="flex h-full w-full items-stretch gap-3">
                <div className="flex min-w-0 flex-1 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-white p-2 dark:border-gray-800 dark:bg-gray-900">
                  <img
                    key={previewImg}
                    src={previewImg}
                    alt={`${getFormatName(selectedFormat)} preview ${currentImageIndex + 1}`}
                    className="max-h-[180px] w-full object-contain"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                  />
                </div>

                {hasMultipleImages && (
                  <div className="flex w-[64px] shrink-0 flex-col gap-1 overflow-y-auto pr-1">
                    {previewImages.map((image, index) => {
                      const isActive = currentImageIndex === index;

                      return (
                        <button
                          key={`${image}-${index}`}
                          type="button"
                          onClick={() => setCurrentImageIndex(index)}
                          aria-label={`Show image ${index + 1}`}
                          aria-pressed={isActive}
                          className={`relative h-[54px] w-full shrink-0 overflow-hidden rounded-md border-2 bg-white  transition-all dark:bg-gray-900 ${
                            isActive
                              ? "border-[#4880FF] ring-2 ring-[#4880FF]/20"
                              : "border-slate-200 hover:border-[#4880FF]/50 dark:border-gray-700"
                          }`}
                        >
                          <img
                            src={image}
                            alt={`${getFormatName(selectedFormat)} thumbnail ${index + 1}`}
                            className="h-full w-full object-cover"
                          />
                          {/* <span className="absolute bottom-0.5 right-0.5 rounded bg-black/60 px-1 text-[9px] font-medium text-white">
                            {index + 1}
                          </span> */}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center text-slate-400">
                <div className="mx-auto mb-2 w-10 h-10 rounded-md bg-white dark:bg-gray-900 border border-slate-200 dark:border-gray-800 flex items-center justify-center">
                  <Newspaper className="w-5 h-5" />
                </div>
                <div className="text-xs font-medium">No Preview</div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* ━━━ Newspaper Header — DetailsDrawer style ━━━ */}
      <div className="rounded-xl border border-border bg-white dark:bg-gray-900 px-4 py-4 space-y-3">
        <div className="flex justify-between items-start gap-4">
          <div className="flex-1 space-y-2">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
              {publicationData?.newspaperName?.trim() || "Publication"}
            </h1>
            {/* Description — left border accent */}
            <div className="pl-3 border-l-2 border-slate-300 dark:border-slate-600 py-0.5">
              <p className="text-[14px] text-slate-600 dark:text-gray-400 leading-relaxed line-clamp-2">
                {publicationData?.description?.trim() ||
                  "No description provided."}
              </p>
            </div>
            {/* Info pill badges */}
            {/* <div className="flex flex-wrap gap-2">
              <div className="flex items-center gap-1.5 px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-gray-800 text-slate-700 dark:text-gray-300 text-xs font-semibold border border-slate-200 dark:border-gray-700">
                <Newspaper className="w-3.5 h-3.5 text-slate-500" />
                <span>{publicationData?.schedule || "—"}</span>
              </div>
              <div className="flex items-center gap-1.5 px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-gray-800 text-slate-700 dark:text-gray-300 text-xs font-semibold border border-slate-200 dark:border-gray-700">
                <MapPin className="w-3.5 h-3.5 text-slate-500" />
                <span>{publicationData?.language || "—"}</span>
              </div>
              <div className="flex items-center gap-1.5 px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-gray-800 text-slate-700 dark:text-gray-300 text-xs font-semibold border border-slate-200 dark:border-gray-700">
                <Tag className="w-3.5 h-3.5 text-slate-500" />
                <span>{publicationData?.circulation || "—"}</span>
              </div>
              <div className="flex items-center gap-1.5 px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-gray-800 text-slate-700 dark:text-gray-300 text-xs font-semibold border border-slate-200 dark:border-gray-700">
                <Users className="w-3.5 h-3.5 text-slate-500" />
                <span>{publicationData?.readership ? `${publicationData.readership} Readership` : "—"}</span>
              </div>
              {(publicationData as any)?.establishedYear && (
                <div className="flex items-center gap-1.5 px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-gray-800 text-slate-700 dark:text-gray-300 text-xs font-semibold border border-slate-200 dark:border-gray-700">
                  <Calendar className="w-3.5 h-3.5 text-slate-500" />
                  <span>{(publicationData as any).establishedYear}</span>
                </div>
              )}
            </div> */}
            <div className="flex flex-wrap items-center gap-y-3 gap-x-6 text-sm text-slate-600 dark:text-gray-400">
              <div className="flex items-center gap-2 group">
                <div className="p-1.5 rounded-full bg-slate-100 dark:bg-gray-800 group-hover:bg-[#4880FF]/10 transition-colors">
                  <Languages className="w-4 h-4 text-slate-500 dark:text-gray-400 group-hover:text-[#4880FF]" />
                </div>
                <span className="font-semibold">
                  {publicationData?.language}
                </span>
              </div>
              <div className="flex items-center gap-2 group">
                <div className="p-1.5 rounded-full bg-slate-100 dark:bg-gray-800 group-hover:bg-[#4880FF]/10 transition-colors">
                  <Calendar className="w-4 h-4 text-slate-500 dark:text-gray-400 group-hover:text-[#4880FF]" />
                </div>
                <span className="font-semibold">
                  {publicationData?.schedule}
                </span>
              </div>
              <div className="flex items-center gap-2 group">
                <div className="p-1.5 rounded-full bg-slate-100 dark:bg-gray-800 group-hover:bg-[#4880FF]/10 transition-colors">
                  <Users className="w-4 h-4 text-slate-500 dark:text-gray-400 group-hover:text-[#4880FF]" />
                </div>
                <span className="font-semibold">
                  {publicationData?.readership} Readership
                </span>
              </div>
              <div className="flex items-center gap-2 group">
                <div className="p-1.5 rounded-full bg-slate-100 dark:bg-gray-800 group-hover:bg-[#4880FF]/10 transition-colors">
                  <Newspaper className="w-4 h-4 text-slate-500 dark:text-gray-400 group-hover:text-[#4880FF]" />
                </div>
                <span className="font-semibold">
                  {publicationData?.circulation} Circulation
                </span>
              </div>
              <div className="flex items-center gap-2 group">
                <div className="p-1.5 rounded-full bg-slate-100 dark:bg-gray-800 group-hover:bg-[#4880FF]/10 transition-colors">
                  <Calendar className="w-4 h-4 text-slate-500 dark:text-gray-400 group-hover:text-[#4880FF]" />
                </div>
                <span className="font-semibold">
                  {publicationData?.establishedYear}
                </span>
              </div>
            </div>
          </div>
          <span className="px-3 py-1 rounded-md text-xs font-semibold bg-emerald-600 text-white flex-shrink-0 mt-1">
            Live Preview
          </span>
        </div>
      </div>

      {/* ━━━ Main 3-col grid ━━━ */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6">
        {/* ──  — DetailsDrawer sidebar style ── */}
        <div className="lg:col-span-1 bg-white dark:bg-gray-900 rounded-xl border border-slate-200 dark:border-gray-800 flex flex-col overflow-hidden max-h-[800px]">
          {/* Header */}
          <div className="px-4 py-3 border-b border-border bg-white dark:bg-gray-900 flex-shrink-0">
            <h4 className="text-sm flex items-center gap-2.5 text-slate-900 dark:text-white font-semibold">
              <div className="flex items-center justify-center w-6 h-6 rounded bg-[#4880FF]/10 text-[#4880FF]">
                <Ruler className="w-3.5 h-3.5" />
              </div>
              Select Ad Format
            </h4>
          </div>

          {/* Format list */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50 dark:bg-gray-900">
            {Object.entries(formatsByCategory).map(
              ([category, categoryFormats]) => (
                <div key={category}>
                  {/* Category heading — blue bar accent, same as DetailsDrawer */}
                  <div className="text-[14px] font-semibold text-slate-900 dark:text-white mb-2 flex items-center gap-2">
                    <div className="w-1 h-4 bg-[#4880FF] rounded-full" />
                    {category}
                  </div>
                  <div className="space-y-1.5">
                    {categoryFormats.map((fmt) => {
                      const isSelected = selectedFormat?.id === fmt.id;
                      return (
                        <button
                          key={fmt.id}
                          onClick={() => setSelectedFormat(fmt)}
                          className={`w-full text-left px-3 py-2.5 rounded-lg text-xs transition-all border ${
                            isSelected
                              ? "bg-[#4880FF]/5 text-[#4880FF] border-[#4880FF]/50 ring-1 ring-[#4880FF]/30 shadow-sm"
                              : "bg-white dark:bg-gray-900 text-slate-600 dark:text-gray-400 border-slate-200 dark:border-gray-700 hover:border-[#4880FF]/30 hover:bg-slate-50 hover:text-slate-900"
                          }`}
                        >
                          <div className="flex justify-between items-start gap-2">
                            <div className="flex-1 min-w-0">
                              <div
                                className={`font-semibold text-[14px] mb-0.5 ${isSelected ? "text-[#4880FF]" : "text-slate-900 dark:text-white"}`}
                              >
                                {getFormatName(fmt)}
                              </div>
                              {formatDimensions(fmt) !== "—" && (
                                <div
                                  className={`text-[12px] ${isSelected ? "text-[#4880FF]/70" : "text-slate-500"}`}
                                >
                                  {formatDimensions(fmt)}
                                </div>
                              )}
                              {fmt.tagline && (
                                <div
                                  className={`text-[12px] ${isSelected ? "text-[#4880FF]/70" : "text-slate-500"}`}
                                >
                                  {fmt.tagline}
                                </div>
                              )}
                              {/* Custom dimensions preview */}
                              {fmt.custom_dimensions &&
                                fmt.custom_dimensions.length > 0 && (
                                  <div className="mt-1 space-y-0.5">
                                    {fmt.custom_dimensions
                                      .slice(0, 2)
                                      .map((dim, idx) => {
                                        const dimPrice =
                                          typeof dim.price === "string"
                                            ? parseFloat(dim.price)
                                            : dim.price || 0;
                                        return (
                                          <div
                                            key={idx}
                                            className={`text-[12px] ${isSelected ? "text-[#4880FF]/60" : "text-slate-400"}`}
                                          >
                                            • {dim.length} × {dim.width} cm
                                            {dimPrice > 0 && (
                                              <span className="ml-1">
                                                (₹
                                                {Math.round(
                                                  dimPrice,
                                                ).toLocaleString("en-IN")}
                                                )
                                              </span>
                                            )}
                                          </div>
                                        );
                                      })}
                                    {fmt.custom_dimensions.length > 2 && (
                                      <div
                                        className={`text-[14px] italic ${isSelected ? "text-[#4880FF]/60" : "text-slate-400"}`}
                                      >
                                        +{fmt.custom_dimensions.length - 2} more
                                      </div>
                                    )}
                                  </div>
                                )}
                            </div>
                            <div className="text-right shrink-0">
                              <div
                                className={`font-semibold text-[14px] ${isSelected ? "text-[#4880FF]" : "text-slate-800 dark:text-gray-400"}`}
                              >
                                {getFormatDisplayPrice(fmt)}
                              </div>
                              {formatArea(fmt) && (
                                <div
                                  className={`text-[12px] mt-0.5 ${isSelected ? "text-[#4880FF]/60" : "text-slate-600"}`}
                                >
                                  {formatArea(fmt)}
                                </div>
                              )}
                              
                              {(fmt.format_type === "custom" ||
                                !!fmt.custom_dimensions?.length) &&
                                (() => {
                                  const perSqCm =
                                    typeof fmt.price === "string"
                                      ? parseFloat(fmt.price)
                                      : (fmt.price ?? 0);
                                  return perSqCm > 0 ? (
                                    <div
                                      className={`text-[10px] mt-0.5 ${isSelected ? "text-[#4880FF]/60" : "text-slate-600"}`}
                                    >
                                      ₹
                                      {Math.round(perSqCm).toLocaleString(
                                        "en-IN",
                                      )}
                                      /sq cm
                                    </div>
                                  ) : null;
                                })()}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ),
            )}
            {formats.length === 0 && (
              <div className="text-center py-8 text-xs text-slate-500">
                <Tag className="w-10 h-10 mx-auto mb-2 opacity-30" />
                No formats available
              </div>
            )}
          </div>
        </div>

        {/* ── Right col: PreviewCard + Position + Days + Total ── */}
        <div className="lg:col-span-2 space-y-4 md:space-y-5">
          <PreviewCard />

          {selectedFormat && isCustomFormat(selectedFormat) && (
            <div className="bg-white dark:bg-gray-900 rounded-xl border border-slate-200 dark:border-gray-800 overflow-hidden">
              <div className="px-4 py-3 border-b border-border bg-white dark:bg-gray-900">
                <label className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <div className="w-1 h-3 bg-[#4880FF]" />
                  Ad Size & Pricing
                </label>
              </div>

              <div className="p-3 bg-slate-50/50 dark:bg-gray-900">
                <div className="flex gap-2 w-full overflow-x-auto pb-1">
                  {selectedFormat.custom_dimensions?.map((dimension) => {
                    const dimensionId = String(dimension.id);
                    const isSelected =
                      String(getSelectedDimension(selectedFormat)?.id) ===
                      dimensionId;
                    const dimensionPrice = getDimensionPrice(dimension);
                    const area =
                      Number(dimension.length || 0) *
                      Number(dimension.width || 0);

                    return (
                      <button
                        key={dimensionId}
                        type="button"
                        onClick={() => setSelectedDimensionId(dimensionId)}
                        className={`w-[50%] rounded-lg border px-3 py-2.5 text-left transition-all ${
                          isSelected
                            ? "border-[#4880FF] bg-[#4880FF]/5 ring-1 ring-[#4880FF]/20"
                            : "border-slate-200 bg-white hover:border-[#4880FF]/40 dark:border-gray-700 dark:bg-gray-900"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <div
                              className={`text-[14px] font-semibold ${
                                isSelected
                                  ? "text-[#4880FF]"
                                  : "text-slate-900 dark:text-white"
                              }`}
                            >
                              {dimension.length} × {dimension.width} cm
                            </div>
                            <div className="mt-0.5 text-[11px] text-slate-500">
                              {area.toLocaleString("en-IN")} cm²
                            </div>
                          </div>
                          <div
                            className={`text-[13px] font-semibold ${
                              isSelected
                                ? "text-[#4880FF]"
                                : "text-slate-700 dark:text-gray-300"
                            }`}
                          >
                            ₹
                            {Math.round(dimensionPrice).toLocaleString("en-IN")}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Position + Days — 2-col grid, DetailsDrawer style */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Position */}
            <div className="bg-white dark:bg-gray-900 rounded-xl border border-slate-200 dark:border-gray-800 overflow-hidden">
              <div className="px-4 py-3 border-b border-border bg-white dark:bg-gray-900">
                <label className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <div className="w-1 h-3 bg-[#4880FF]" />
                  Position
                </label>
              </div>
              <div className="p-3 space-y-1 max-h-64 overflow-y-auto bg-slate-50/50 dark:bg-gray-900">
                {positions.map((position) => {
                  const isSelected = selectedPosition?.id === position.id;
                  const multiplierPercent = Math.round(
                    ((position.price_multiplier ?? 1) - 1) * 100,
                  );
                  return (
                    <button
                      key={position.id}
                      onClick={() => setSelectedPosition(position)}
                      className={`w-full text-left px-3 py-2 rounded-none text-xs transition-all border flex items-center justify-between gap-2 shadow-sm group ${
                        isSelected
                          ? "bg-[#4880FF]/5 border-[#4880FF]/40 text-[#4880FF] z-10 relative"
                          : "bg-white dark:bg-gray-900 text-slate-700 dark:text-gray-300 border-slate-200 dark:border-gray-700 hover:border-slate-300 hover:bg-slate-50 font-medium"
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        {/* Radio indicator */}
                        <div
                          className={`w-3.5 h-3.5 rounded-full border shrink-0 flex items-center justify-center transition-all ${
                            isSelected
                              ? "border-[#4880FF] bg-[#4880FF]"
                              : "border-slate-300 bg-white group-hover:border-slate-400"
                          }`}
                        >
                          {isSelected && (
                            <div className="w-1 h-1 rounded-full bg-white shadow-sm" />
                          )}
                        </div>
                        <span className="font-semibold text-[14px] text-slate-900 dark:text-white">
                          {position.name}
                        </span>
                      </div>
                      <span
                        className={`text-[14px] font-semibold ${isSelected ? "text-[#4880FF]" : "text-slate-900 dark:text-white"}`}
                      >
                        {multiplierPercent > 0
                          ? `+${multiplierPercent}%`
                          : "Std"}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Publication Dates */}
            <div className="bg-white dark:bg-gray-900 rounded-xl border border-slate-200 dark:border-gray-800 overflow-hidden">
              <div className="px-4 py-3 border-b border-border bg-white dark:bg-gray-900 flex items-center justify-between">
                <label className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <div className="w-1 h-3 bg-[#4880FF]" />
                  {mediaType === "magazine"
                    ? "Publication Dates"
                    : "Select Days"}
                  <span className="text-[#4880FF] bg-[#4880FF]/10 px-1.5 py-0 rounded text-[9px] font-bold ml-1">
                    (
                    {mediaType === "magazine"
                      ? selectedIssueIds.length
                      : selectedDays.length}
                    )
                  </span>
                </label>
              </div>

              <div className="p-3 space-y-1 max-h-64 overflow-y-auto bg-slate-50/50 dark:bg-gray-900">
                {mediaType === "magazine" ? (
                  issuePricing.length > 0 ? (
                    issuePricing.map((issue) => {
                      const isSelected = selectedIssueIds.includes(issue.id);
                      const price =
                        selectedFormat && selectedPosition
                          ? calculateIssuePrice(
                              selectedFormat,
                              selectedPosition,
                              issue,
                            )
                          : 0;

                      return (
                        <button
                          key={issue.id}
                          type="button"
                          onClick={() => toggleIssue(issue.id)}
                          disabled={!issue.is_active || issue.is_expired}
                          className={`w-full text-left px-3 py-2 rounded-none text-xs transition-all border flex items-center justify-between gap-2 shadow-sm group disabled:cursor-not-allowed disabled:opacity-50 ${
                            isSelected
                              ? "bg-[#4880FF]/5 border-[#4880FF]/40 text-[#4880FF] z-10 relative"
                              : "bg-white dark:bg-gray-900 text-slate-700 dark:text-gray-300 border-slate-200 dark:border-gray-700 hover:border-slate-300 hover:bg-slate-50 font-medium"
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <div
                              className={`w-3.5 h-3.5 rounded-[3px] border shrink-0 flex items-center justify-center transition-all ${
                                isSelected
                                  ? "bg-[#4880FF] border-[#4880FF]"
                                  : "bg-white border-slate-300 group-hover:border-slate-400"
                              }`}
                            >
                              {isSelected && (
                                <svg
                                  width="8"
                                  height="6"
                                  viewBox="0 0 8 6"
                                  fill="none"
                                  xmlns="http://www.w3.org/2000/svg"
                                >
                                  <path
                                    d="M1 3L3 5L7 1"
                                    stroke="white"
                                    strokeWidth="1.5"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                  />
                                </svg>
                              )}
                            </div>
                            <span className="font-semibold text-[14px] text-slate-900 dark:text-white">
                              {issue.name}
                            </span>
                          </div>

                          <span
                            className={`text-[11px] font-semibold ${
                              isSelected ? "text-[#4880FF]" : "text-slate-500"
                            }`}
                          >
                            ₹{Math.round(price).toLocaleString("en-IN")}
                          </span>
                        </button>
                      );
                    })
                  ) : (
                    <div className="py-8 text-center text-xs text-slate-500">
                      No publication dates available
                    </div>
                  )
                ) : (
                  daysOfWeek.map((day) => {
                    const isSelected = selectedDays.includes(day);
                    const price =
                      selectedFormat && selectedPosition
                        ? calculatePrice(selectedFormat, selectedPosition, day)
                        : 0;
                    return (
                      <button
                        key={day}
                        type="button"
                        onClick={() => toggleDay(day)}
                        className={`w-full text-left px-3 py-2 rounded-none text-xs transition-all border flex items-center justify-between gap-2 shadow-sm group ${
                          isSelected
                            ? "bg-[#4880FF]/5 border-[#4880FF]/40 text-[#4880FF] z-10 relative"
                            : "bg-white dark:bg-gray-900 text-slate-700 dark:text-gray-300 border-slate-200 dark:border-gray-700 hover:border-slate-300 hover:bg-slate-50 font-medium"
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <div
                            className={`w-3.5 h-3.5 rounded-[3px] border shrink-0 flex items-center justify-center transition-all ${
                              isSelected
                                ? "bg-[#4880FF] border-[#4880FF]"
                                : "bg-white border-slate-300 group-hover:border-slate-400"
                            }`}
                          >
                            {isSelected && (
                              <svg
                                width="8"
                                height="6"
                                viewBox="0 0 8 6"
                                fill="none"
                                xmlns="http://www.w3.org/2000/svg"
                              >
                                <path
                                  d="M1 3L3 5L7 1"
                                  stroke="white"
                                  strokeWidth="1.5"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                              </svg>
                            )}
                          </div>
                          <span className="font-semibold text-[14px] text-slate-900 dark:text-white">
                            {dayMapping[day]}
                          </span>
                        </div>
                        <span
                          className={`text-[11px] font-semibold ${
                            isSelected ? "text-[#4880FF]" : "text-slate-500"
                          }`}
                        >
                          ₹{Math.round(price).toLocaleString("en-IN")}
                        </span>
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          </div>

          {/* ━━━ Total & Add to Plan — DetailsDrawer price summary style ━━━ */}
          <div className="bg-white dark:bg-gray-900 rounded-xl border border-[#4880FF]/20 shadow-sm overflow-hidden relative">
            <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-[#4880FF] to-[#3870EF]" />
            <div className="p-4 space-y-3">
              {/* Selection tags */}
              {selectedFormat && (
                <div className="flex flex-wrap gap-1.5">
                  <div className="px-2 py-0.5 rounded text-[11px] font-medium bg-[#4880FF]/5 text-[#4880FF] border border-[#4880FF]/20">
                    {getFormatName(selectedFormat)}
                  </div>
                  {isCustomFormat(selectedFormat) &&
                    getSelectedDimension(selectedFormat) && (
                      <div className="px-2 py-0.5 rounded text-[11px] font-medium bg-[#4880FF]/5 text-[#4880FF] border border-[#4880FF]/20">
                        {getSelectedDimension(selectedFormat)?.length} ×{" "}
                        {getSelectedDimension(selectedFormat)?.width} cm
                      </div>
                    )}
                  {selectedPosition && (
                    <div className="px-2 py-0.5 rounded text-[11px] font-medium bg-[#4880FF]/5 text-[#4880FF] border border-[#4880FF]/20">
                      {selectedPosition.name}
                    </div>
                  )}
                  <div className="px-2 py-0.5 rounded text-[11px] font-medium bg-[#4880FF]/5 text-[#4880FF] border border-[#4880FF]/20">
                    {mediaType === "magazine"
                      ? `${selectedIssueIds.length} ${selectedIssueIds.length === 1 ? "issue" : "issues"}`
                      : `${selectedDays.length} ${selectedDays.length === 1 ? "day" : "days"}`}
                  </div>
                </div>
              )}

              {/* Breakdown */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[14px] text-slate-900">
                  <span>
                    Base Cost (
                    {mediaType === "magazine"
                      ? `${selectedIssueIds.length} issue${selectedIssueIds.length === 1 ? "" : "s"}`
                      : `${selectedDays.length} day${selectedDays.length === 1 ? "" : "s"}`}
                    )
                  </span>
                  <span className="font-medium text-[14px] text-slate-700 dark:text-white">
                    ₹{Math.round(baseCost).toLocaleString("en-IN")}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[14px]  text-slate-900">
                  <span>GST ({gstLoading ? "…" : gstRate}%)</span>
                  <span className="font-medium text-[14px] text-slate-700 dark:text-white">
                    ₹{Math.round(gstAmount).toLocaleString("en-IN")}
                  </span>
                </div>
              </div>

              <Separator className="bg-[#4880FF]/10" />

              {/* Total + Button row */}
              <div className="flex flex-col-reverse sm:flex-row items-center justify-end gap-3">
                {/* <motion.button
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={() => toast.success(`Added ₹${Math.round(totalPayable).toLocaleString("en-IN")} to cart!`)}
                  className="w-full sm:w-auto bg-[#4880FF] hover:bg-[#3870EF] text-white h-10 px-7 text-sm font-medium shadow-md hover:shadow-lg transition-all rounded-lg flex items-center justify-center gap-2 active:scale-95"
                  disabled={!selectedFormat || !selectedPosition}
                >
                  <Plus className="w-4 h-4" />
                  Add to Plan
                </motion.button> */}

                <div className="text-right w-full sm:w-auto">
                  <p className="text-[12px] text-slate-500 dark:text-gray-400 uppercase font-bold tracking-wide">
                    Total Pay
                  </p>
                  <div className="text-2xl font-bold text-black dark:text-white tracking-tight">
                    ₹{Math.round(totalPayable).toLocaleString("en-IN")}
                  </div>
                  <p className="text-[12px] text-slate-600 mt-0.5">
                    Inc. of all taxes
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
