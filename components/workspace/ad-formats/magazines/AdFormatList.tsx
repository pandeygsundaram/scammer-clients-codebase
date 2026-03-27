"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
// FONT_DISABLED import { Inter } from "next/font/google";
import { Plus, Ruler } from "lucide-react";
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

// ── Category badge color helper (preserved exactly) ──────────────────────────
function getCategoryColor(category: string): string {
  const normalized = category.toLowerCase().trim();
  const colorMap: Record<string, string> = {
    classified:   "bg-blue-100 text-blue-700 border-blue-200",
    display:      "bg-purple-100 text-purple-700 border-purple-200",
    premium:      "bg-amber-100 text-amber-700 border-amber-200",
    special:      "bg-amber-100 text-amber-700 border-amber-200",
    "front page": "bg-red-100 text-red-700 border-red-200",
    "back page":  "bg-orange-100 text-orange-700 border-orange-200",
    jacket:       "bg-pink-100 text-pink-700 border-pink-200",
    insert:       "bg-teal-100 text-teal-700 border-teal-200",
    supplement:   "bg-cyan-100 text-cyan-700 border-cyan-200",
  };
  if (colorMap[normalized]) return colorMap[normalized];
  for (const [key, value] of Object.entries(colorMap)) {
    if (normalized.includes(key) || key.includes(normalized)) return value;
  }
  return "bg-slate-100 text-slate-600 border-slate-200";
}

export default function AdFormatList({
  refreshTrigger,
  mediaType = "newsagency",
}: AdFormatListProps) {
  const [formats, setFormats] = useState<AdFormat[]>([]);
  const [loading, setLoading] = useState(true);

  console.log("AdFormatList: Refresh triggered", refreshTrigger);

  useEffect(() => {
    loadFormats();
  }, [refreshTrigger]);

  // ── All API + filter + sort logic preserved exactly ───────────────────────
  const loadFormats = async () => {
    try {
      console.log("AdFormatList: Loading formats...");
      setLoading(true);

      const data = await adFormatsAPI.getRecent(10);

      const filtered = data.filter(
        (f) => (f.media_type || "newsagency") === mediaType
      );

      console.log("AdFormatList: Loaded", data.length, "formats");

      if (data.length > 0) {
        console.log("First format structure:", JSON.stringify(data[0], null, 2));
        console.log("Format type:", data[0].format_type);
        console.log("Custom dimensions:", data[0].custom_dimensions);
        console.log("Name:", data[0].name);
        console.log("Category:", data[0].category);
      }

      const sorted = [...filtered].sort((a, b) => {
        const idA = String(a.id);
        const idB = String(b.id);
        const numA = Number(idA);
        const numB = Number(idB);
        if (!isNaN(numA) && !isNaN(numB)) return numB - numA;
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

  // ── Loading state — exact Figma header ───────────────────────────────────
  if (loading) {
    return (
      <div className={`bg-white border border-slate-200 shadow-sm rounded-xl overflow-hidden flex flex-col h-full ${inter.className}`}>
        <div className="bg-[#F0F5FF] px-6 py-4 border-b border-[#D6E4FF]">
          <h3 className="text-lg font-medium text-slate-800">Recently Added</h3>
          <p className="text-sm text-slate-500 mt-1">History of added formats</p>
        </div>
        <div className="p-6 bg-white flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-r-transparent mx-auto mb-3" />
            <p className="text-sm text-slate-600 font-normal">Loading formats...</p>
          </div>
        </div>
      </div>
    );
  }

  // ── Empty state — exact Figma style ──────────────────────────────────────
  if (formats.length === 0) {
    return (
      <div className={`bg-white border border-slate-200 shadow-sm rounded-xl overflow-hidden flex flex-col h-full ${inter.className}`}>
        <div className="bg-[#F0F5FF] px-6 py-4 border-b border-[#D6E4FF]">
          <h3 className="text-lg font-medium text-slate-800">Recently Added</h3>
          <p className="text-sm text-slate-500 mt-1">History of added formats</p>
        </div>
        <div className="p-6 bg-white flex-1">
          <div className="flex flex-col items-center justify-center h-64 text-slate-400 border-2 border-dashed border-slate-100 rounded-xl bg-slate-50/50">
            <div className="w-14 h-14 bg-white rounded-full flex items-center justify-center mb-4 shadow-sm border border-slate-100">
              <Plus size={24} className="opacity-50" />
            </div>
            <p className="text-sm font-medium text-slate-600">No formats added yet</p>
            <p className="text-xs mt-1 text-slate-400">Add your first format to see it here</p>
          </div>
        </div>
      </div>
    );
  }

  // ── Populated list — exact Figma card design ──────────────────────────────
  return (
    <div className={`bg-white border border-slate-200 shadow-sm rounded-xl overflow-hidden flex flex-col h-full ${inter.className}`}>

      {/* Header — exact Figma */}
      <div className="bg-[#F0F5FF] px-6 py-4 border-b border-[#D6E4FF]">
        <h3 className="text-lg font-medium text-slate-800">Recently Added</h3>
        <p className="text-sm text-slate-500 mt-1">History of added formats</p>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto max-h-[700px] p-6 bg-white">
        <div className="space-y-4">
          {formats.map((format, index) => {

            // ── Category display (preserved exactly) ────────────────────────
            let categoryDisplay = "Uncategorized";
            if (format.category) {
              if (typeof format.category === "object" && format.category !== null) {
                categoryDisplay = (format.category as any).name || "Uncategorized";
              } else if (typeof format.category === "string") {
                categoryDisplay = format.category;
              }
            }

            // ── Format type / name (preserved exactly) ──────────────────────
            const isCustom = format.format_type?.toLowerCase() === "custom";
            let displayName = "Unnamed Format";
            if (isCustom) {
              displayName = "Custom Format";
            } else if (format.name?.trim()) {
              displayName = format.name;
            }

            const categoryColor = getCategoryColor(categoryDisplay);

            // ── Description (new field) ─────────────────────────────────────
            const description = (format as any).description as string | undefined;

            // ── Dimensions (preserved exactly) ──────────────────────────────
            const hasCustomDimensions =
              Array.isArray(format.custom_dimensions) && format.custom_dimensions.length > 0;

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
              dimensionsDisplay = format.dimensions
                .replaceAll("*", " × ")
                .replaceAll("x", " × ")
                .replaceAll("X", " × ");
              totalArea = Number(format.area_sq_cm) || 0;
            }

            // ── Price (preserved exactly) ───────────────────────────────────
            let priceDisplay = 0;
            if (isCustom && hasCustomDimensions) {
              format.custom_dimensions!.forEach((dim) => { priceDisplay += Number(dim.price) || 0; });
            } else {
              priceDisplay = Number(format.price || format.base_price) || 0;
            }

            return (
              /* Card — matches Figma exactly */
              <motion.div
                key={format.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.03 }}
                className="p-5 rounded-xl border border-slate-100 bg-white shadow-sm hover:shadow-md hover:border-[#D6E4FF] transition-all flex items-start gap-4"
              >
                {/* Rank badge */}
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-[#F0F5FF] text-[#4880FF] flex items-center justify-center text-xs font-bold mt-1">
                  {index + 1}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-start mb-2">
                    <div className="min-w-0 flex-1">
                      <p className="text-base font-medium text-slate-900 leading-tight">
                        {displayName}
                      </p>
                      <p className="text-sm text-slate-500 mt-1 font-normal">
                        {dimensionsDisplay}
                        {totalArea > 0 && (
                          <><span className="text-slate-300 mx-1">•</span>{totalArea.toFixed(2)} sq cm</>
                        )}
                      </p>
                    </div>
                    {/* Category badge — exact Figma */}
                    <span className={`flex-shrink-0 text-[10px] font-medium border px-2 py-0.5 rounded ml-3 ${categoryColor}`}>
                      {categoryDisplay}
                    </span>
                  </div>

                  {/* Description — shown when present */}
                  {description && (
                    <p className="text-xs text-slate-500 leading-relaxed mb-2 line-clamp-2 font-normal">
                      {description}
                    </p>
                  )}

                  {/* Bottom row — price + time */}
                  <div className="flex justify-between items-center mt-3 pt-3 border-t border-slate-50">
                    <p className="text-sm font-semibold text-slate-900">
                      ₹{Math.round(priceDisplay).toLocaleString("en-IN")}
                    </p>
                    {format.created_at && (
                      <p className="text-xs text-slate-400 flex items-center gap-1 font-normal">
                        <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none">
                          <path d="M8 7V3M16 7V3M4 11H20M6 5H18C19.1046 5 20 5.89543 20 7V19C20 20.1046 19.1046 21 18 21H6C4.89543 21 4 20.1046 4 19V7C4 5.89543 4.89543 5 6 5Z"
                            stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                        </svg>
                        {new Date(format.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </p>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}