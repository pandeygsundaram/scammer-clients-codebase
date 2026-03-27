"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
// FONT_DISABLED import { Inter } from "next/font/google";
import { Plus, Tag, Ruler } from "lucide-react";
import { adFormatsAPI, AdFormat } from "@/lib/api/adFormats";

const inter = Inter({ 
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-inter",
});
type MediaType = "newsagency" | "magazine";

interface AdFormatListProps {
  refreshTrigger?: number;
    mediaType?: MediaType;
}

// ── Helper: get category badge color ───────────────────────────
// ✅ KEPT: This function is preserved for potential future use
function getCategoryColor(category: string): string {
  const normalized = category.toLowerCase().trim();
  
  const colorMap: Record<string, string> = {
    'classified': 'bg-blue-100 text-blue-700 border-blue-200',
    'display': 'bg-purple-100 text-purple-700 border-purple-200',
    'premium': 'bg-amber-100 text-amber-700 border-amber-200',
    'special': 'bg-amber-100 text-amber-700 border-amber-200',
    'front page': 'bg-red-100 text-red-700 border-red-200',
    'back page': 'bg-orange-100 text-orange-700 border-orange-200',
    'jacket': 'bg-pink-100 text-pink-700 border-pink-200',
    'insert': 'bg-teal-100 text-teal-700 border-teal-200',
    'supplement': 'bg-cyan-100 text-cyan-700 border-cyan-200',
  };
  
  // Check for exact match
  if (colorMap[normalized]) {
    return colorMap[normalized];
  }
  
  // Check for partial match
  for (const [key, value] of Object.entries(colorMap)) {
    if (normalized.includes(key) || key.includes(normalized)) {
      return value;
    }
  }
  
  // Default color
  return 'bg-slate-100 text-slate-700 border-slate-200';
}

export default function AdFormatList({ refreshTrigger,  mediaType = "newsagency", }: AdFormatListProps) {
  const [formats, setFormats] = useState<AdFormat[]>([]);
  const [loading, setLoading] = useState(true);

  console.log("AdFormatList: Refresh triggered", refreshTrigger);

  useEffect(() => {
    loadFormats();
  }, [refreshTrigger]);

  const loadFormats = async () => {
    try {
      console.log("AdFormatList: Loading formats...");
      setLoading(true);

const data = await adFormatsAPI.getRecent(10);

const filtered = data.filter(
  (f) => (f.media_type || "newsagency") === mediaType
);

      console.log("AdFormatList: Loaded", data.length, "formats");

      // Log first format to debug structure
      if (data.length > 0) {
        console.log("First format structure:", JSON.stringify(data[0], null, 2));
        console.log("Format type:", data[0].format_type);
        console.log("Custom dimensions:", data[0].custom_dimensions);
        console.log("Name:", data[0].name);
        console.log("Category:", data[0].category);
      }

      // Sort by ID descending (newest first)
   const sorted = [...filtered].sort((a, b) => {
  const idA = String(a.id);
  const idB = String(b.id);

  const numA = Number(idA);
  const numB = Number(idB);

  if (!isNaN(numA) && !isNaN(numB)) {
    return numB - numA;
  }

  return idB.localeCompare(idA);
});


      console.log("AdFormatList: Sorted", sorted.length, "formats");
      setFormats(sorted);
    } catch (error) {
      console.error("Error loading formats:", error);
      setFormats([]);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className={`bg-white border border-slate-200 shadow-sm rounded-xl overflow-hidden flex flex-col h-full ${inter.className}`}>
        {/* Header */}
        <div className="bg-[#F0F5FF] px-6 py-4 border-b border-[#D6E4FF]">
          <h3 className="text-base font-semibold text-slate-800">
            Recently Added
          </h3>
          <p className="text-sm text-slate-500 mt-1 font-normal">
            Last 10 formats added to the system
          </p>
        </div>

        {/* Content */}
        <div className="p-6 bg-white flex-1">
          <div className="flex flex-col items-center justify-center py-12">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-r-transparent"></div>
            <p className="mt-3 text-sm text-slate-600 font-normal">
              Loading formats...
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (formats.length === 0) {
    return (
      <div className={`bg-white border border-slate-200 shadow-sm rounded-xl overflow-hidden flex flex-col h-full ${inter.className}`}>
        {/* Header */}
        <div className="bg-[#F0F5FF] px-6 py-4 border-b border-[#D6E4FF]">
          <h3 className="text-base font-semibold text-slate-800">
            Recently Added
          </h3>
          <p className="text-sm text-slate-500 mt-1 font-normal">
            Last 10 formats added to the system
          </p>
        </div>

        {/* Empty state */}
        <div className="p-6 bg-white flex-1">
          <div className="flex flex-col items-center justify-center h-64 text-slate-400 border-2 border-dashed border-slate-100 rounded-xl bg-slate-50/50">
            <div className="w-14 h-14 bg-white rounded-full flex items-center justify-center mb-4 shadow-sm border border-slate-100">
              <Ruler size={24} className="opacity-50" />
            </div>

            <p className="text-sm font-medium text-slate-600">
              No formats added yet
            </p>
            <p className="text-xs mt-1 text-slate-400 font-normal">
              Add your first format to see it here
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-white border border-slate-200 shadow-sm rounded-xl overflow-hidden flex flex-col h-full ${inter.className}`}>
      {/* ── Header ───────────────────────────── */}
      <div className="bg-[#F0F5FF] px-6 py-4 border-b border-[#D6E4FF]">
        <h3 className="text-base font-semibold text-slate-800">
          Recently Added
        </h3>
        <p className="text-sm text-slate-500 mt-1 font-normal">
          Last 10 formats added to the system
        </p>
      </div>

      {/* ── Content ──────────────────────────── */}
      <div className="p-6 bg-white flex-1 overflow-y-auto max-h-[700px]">
        <div className="space-y-4">
          {formats.map((format, index) => {
            // ═══════════════════════════════════════
            // CATEGORY DISPLAY
            // ✅ KEPT: All category logic preserved
            // ═══════════════════════════════════════
            let categoryDisplay = "Uncategorized";

            if (format.category) {
              if (typeof format.category === "object" && format.category !== null) {
                const catObj = format.category as any;
                if (catObj.name) categoryDisplay = catObj.name;
              } else if (typeof format.category === "string") {
                categoryDisplay = format.category;
              }
            }

            // ═══════════════════════════════════════
            // FORMAT TYPE / NAME
            // ✅ KEPT: All format type logic preserved
            // ═══════════════════════════════════════
            const isCustom = format.format_type?.toLowerCase() === "custom";
            const formatType = isCustom ? "Custom" : "Standard";

            let displayName = "Unnamed Format";
            if (isCustom) {
              displayName = "Custom Format";
            } else if (format.name && format.name.trim()) {
              displayName = format.name;
            }

            // ✅ KEPT: Category color calculation preserved
            const categoryColor = getCategoryColor(categoryDisplay);

            // ═══════════════════════════════════════
            // DIMENSIONS
            // ✅ KEPT: All dimensions logic preserved
            // ═══════════════════════════════════════
            const hasCustomDimensions =
              Array.isArray(format.custom_dimensions) &&
              format.custom_dimensions.length > 0;

            let dimensionsDisplay = "No dimensions";
            let totalArea = 0;

            if (isCustom && hasCustomDimensions) {
              format.custom_dimensions!.forEach((dim) => {
                const length = Number(dim.length) || 0;
                const width = Number(dim.width) || 0;
                totalArea += length * width;
              });

              if (format.custom_dimensions!.length === 1) {
                const dim = format.custom_dimensions![0];
                dimensionsDisplay = `${dim.length} × ${dim.width} cm`;
              } else {
                dimensionsDisplay = `${format.custom_dimensions!.length} dimensions`;
              }
            } else if (format.dimensions) {
  // convert "72*50" → "72 × 50"
  dimensionsDisplay = format.dimensions
    .replaceAll("*", " × ")
    .replaceAll("x", " × ")
    .replaceAll("X", " × ");

  totalArea = Number(format.area_sq_cm) || 0;
}

            // ═══════════════════════════════════════
            // PRICE
            // ✅ KEPT: All price logic preserved
            // ═══════════════════════════════════════
            let priceDisplay = 0;
            let priceLabel = "";

            if (isCustom && hasCustomDimensions) {
              format.custom_dimensions!.forEach((dim) => {
                priceDisplay += Number(dim.price) || 0;
              });
              priceLabel = `₹${Number(format.price || 0).toFixed(2)}/sq cm`;
            } else {
              priceDisplay = Number(format.price || format.base_price) || 0;
              priceLabel = "Base Price";
            }

            return (
              <motion.div
  key={format.id}
  initial={{ opacity: 0, y: 10 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ delay: index * 0.03 }}
  className="p-5 rounded-xl border border-slate-100 bg-white shadow-sm hover:shadow-md hover:border-[#D6E4FF] transition-all"
>
  {/* TOP (same spacing as before) */}
  <div className="flex justify-between items-start mb-3">
    <div className="flex items-start gap-4">
      {/* Rank Badge (same size as before) */}
      <div className="flex-shrink-0 w-7 h-7 rounded-full bg-[#F0F5FF] text-[#4880FF] flex items-center justify-center text-xs font-bold">
        {index + 1}
      </div>

      <div>
        {/* Name (same typography as before) */}
        <h4 className="text-[16px] font-semibold text-slate-900 -mt-[4px]">
          {displayName}
        </h4>

        {/* Dimensions (same typography as before) */}
        <p className="text-[14px] text-slate-600 mt-0.5 font-normal">
          {dimensionsDisplay}
          {totalArea > 0 && (
            <span className="text-slate-500">
              {" "}
              • {totalArea.toFixed(2)} sq cm
            </span>
          )}
        </p>
      </div>
    </div>

    {/* Type badge (same as before) */}
    <div className="flex items-center gap-2">
      <span className="text-[11px] font-medium border border-[#D6E4FF] text-slate-500 bg-[#F0F5FF] px-2 py-0.5 rounded whitespace-nowrap">
        {formatType}
      </span>
    </div>
  </div>

  {/* Divider like screenshot but subtle */}
  <div className="h-px bg-slate-100 my-3" />

  {/* BOTTOM (price row) */}
  <div className="flex items-center justify-between">
    {/* Price big, but not too big (match card scale) */}
    <div className="text-[14px] font-semibold text-slate-900 ml-11">
      <span className={inter.className}>₹</span>
      {Math.round(priceDisplay).toLocaleString("en-IN")}
    </div>
    {/* Time optional (kept small to match original card) */}
    {format.created_at && (
      <div className="flex items-center gap-2 text-slate-500 font-normal">
        <svg
          className="w-3 h-3"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M8 7V3M16 7V3M4 11H20M6 5H18C19.1046 5 20 5.89543 20 7V19C20 20.1046 19.1046 21 18 21H6C4.89543 21 4 20.1046 4 19V7C4 5.89543 4.89543 5 6 5Z"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>

        <span className="text-[12px]">
          {new Date(format.created_at).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })}
        </span>
      </div>
    )}
  </div>
</motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}