// components/workspace/live-preview/LivePreviewSection.tsx - FULLY FIXED
"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Newspaper, MapPin, Users, Tag, Plus, Star } from "lucide-react";
import { adFormatsAPI, AdFormat } from "@/lib/api/adFormats";
import { adPositionsAPI, AdPosition } from "@/lib/api/adPositions";
import { pricingRulesAPI } from "@/lib/api/pricingRules";
import toast from "react-hot-toast";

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

interface LivePreviewSectionProps {
  refreshTrigger?: number;
}

export default function LivePreviewSection({ refreshTrigger = 0 }: LivePreviewSectionProps) {
  const [formats, setFormats] = useState<AdFormat[]>([]);
  const [positions, setPositions] = useState<AdPosition[]>([]);
  const [selectedFormat, setSelectedFormat] = useState<AdFormat | null>(null);
  const [selectedPosition, setSelectedPosition] = useState<AdPosition | null>(
    null
  );
  const [selectedDay, setSelectedDay] = useState<string>("Mon");
  const [dailyPricing, setDailyPricing] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [refreshTrigger]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [formatsData, positionsData, dailyData] = await Promise.all([
        adFormatsAPI.getAll(),
        adPositionsAPI.getAll(),
        pricingRulesAPI.getDailyPricing(),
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

  const calculatePrice = (
    format: AdFormat,
    position: AdPosition,
    day: string
  ) => {
    const dayName = dayMapping[day];
    const dayMultiplier = dailyPricing[dayName] || 1.0;
    const positionMultiplier = position.price_multiplier || 1.0;
    const basePrice = format.base_price || format.price || 0;
    return Math.round(basePrice * dayMultiplier * positionMultiplier);
  };

  // ✅ FIXED: Better format name for custom dimensions
  const getFormatName = (format: AdFormat): string => {
    if (format.name && format.name.trim() !== "") {
      return format.name;
    }
    
    // ✅ FIX: Check if it's custom format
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
    
    // ✅ FIX: Better custom dimension display
    if (format.format_type === "custom" || 
        (format.custom_dimensions && format.custom_dimensions.length > 0)) {
      const count = format.custom_dimensions?.length || 0;
      return `${count} custom size${count !== 1 ? 's' : ''}`;
    }
    
    if (format.area_sq_cm && format.area_sq_cm < 10) {
      return "Flexible";
    }
    return `${format.length_cm || 0}cm × ${format.width_cm || 0}cm`;
  };

  const formatArea = (format: AdFormat) => {
    if (
      format.name?.toLowerCase().includes("jacket") ||
      format.name?.toLowerCase().includes("wrap")
    ) {
      return "";
    }
    
    // ✅ FIX: Custom format area display
    if (format.format_type === "custom" || 
        (format.custom_dimensions && format.custom_dimensions.length > 0)) {
      return "Varies by selection";
    }
    
    if (format.area_sq_cm && format.area_sq_cm < 10) {
      return `${format.area_sq_cm} sq cm`;
    }
    return format.area_sq_cm ? `${format.area_sq_cm} sq cm` : "";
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

  // ✅ FIXED: Generate position label from multiplier
  const generatePositionLabel = (multiplier: number): string => {
    const percentage = ((multiplier - 1) * 100).toFixed(0);
    if (percentage === "0") return "Std";
    return `${Number(percentage) >= 0 ? "+" : ""}${percentage}%`;
  };

  const totalPrice =
    selectedFormat && selectedPosition
      ? calculatePrice(selectedFormat, selectedPosition, selectedDay)
      : 0;

  if (loading) {
    return (
      <div className="text-center py-12 text-gray-500 dark:text-gray-400">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent mx-auto mb-4"></div>
        Loading preview...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Newspaper Header */}
      <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/10 dark:to-indigo-900/10 rounded-xl p-4 md:p-6 border-2 border-blue-200 dark:border-blue-800">
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 mb-4">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white mb-3">
              The Daily Tribune
            </h2>
            <div className="flex flex-wrap gap-3 md:gap-4 text-xs md:text-sm text-gray-600 dark:text-gray-400">
              <div className="flex items-center gap-1.5">
                <Newspaper className="w-4 h-4" />
                <span>Daily Newspaper</span>
              </div>
              <div className="flex items-center gap-1.5">
                <MapPin className="w-4 h-4" />
                <span>English, Hindi</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Tag className="w-4 h-4" />
                <span>2.5L Circulation</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Users className="w-4 h-4" />
                <span>12 Editions</span>
              </div>
            </div>
          </div>
          <span className="px-4 py-2 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-sm font-bold rounded-lg border-2 border-green-300 dark:border-green-700 whitespace-nowrap self-start shadow-md">
            Live Preview
          </span>
        </div>
        <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
          Leading national daily with strong readership across major metros.
          Premium positioning for brand visibility with verified circulation and
          ABC certified. Ideal for corporate announcements, product launches,
          and mass-market campaigns.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6">
        {/* Select Ad Format */}
        <div className="lg:col-span-1 bg-white dark:bg-gray-900 rounded-xl p-4 md:p-6 border-2 border-gray-200 dark:border-gray-800 max-h-[800px] overflow-y-auto">
          <div className="flex items-center gap-2 mb-4 sticky top-0 bg-white dark:bg-gray-900 pb-3 z-10">
            <Tag className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">
              Select Ad Format
            </h3>
          </div>

          <div className="space-y-5">
            {/* Standard Formats */}
            {groupedFormats.standard.length > 0 && (
              <div>
                <h4 className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
                  Standard Formats
                </h4>
                <div className="space-y-2">
                  {groupedFormats.standard.map((format) => (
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
                          <div className="font-bold text-gray-900 dark:text-white text-sm mb-1 truncate">
                            {/* ✅ FIXED: Use getFormatName */}
                            {getFormatName(format)}
                          </div>
                          <div className="text-xs text-gray-600 dark:text-gray-400">
                            {formatDimensions(format)}
                          </div>
                          {formatArea(format) && (
                            <div className="text-xs text-gray-500 dark:text-gray-500">
                              {formatArea(format)}
                            </div>
                          )}
                          
                          {/* ✅ FIXED: Show custom dimensions details */}
                          {format.custom_dimensions && format.custom_dimensions.length > 0 && (
                            <div className="mt-2 space-y-1">
                              {format.custom_dimensions.slice(0, 2).map((dim, idx) => (
                                <div key={idx} className="text-xs text-gray-500">
                                  • {dim.length} × {dim.width} cm
                                </div>
                              ))}
                              {format.custom_dimensions.length > 2 && (
                                <div className="text-xs text-gray-400 italic">
                                  +{format.custom_dimensions.length - 2} more
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                        <div className="text-right flex-shrink-0">
                          <div className="text-sm font-bold text-gray-900 dark:text-white whitespace-nowrap">
                            ₹
                            {(
                              (format.base_price || format.price) / 1000
                            ).toFixed(0)}
                            k
                          </div>
                        </div>
                      </div>
                      
                      {/* ✅ FIXED: Display uploaded image */}
                      {format.image && (
                        <div className="mt-3 pt-3 border-t border-gray-200">
                          <img 
                            src={format.image} 
                            alt={getFormatName(format)}
                            className="w-full h-24 object-cover rounded-lg border border-gray-200"
                          />
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Premium Jacket Ads */}
            {groupedFormats.premium.length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <Star className="w-4 h-4 text-yellow-500" />
                  <h4 className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Premium Jacket Ads
                  </h4>
                </div>
                <div className="space-y-2">
                  {groupedFormats.premium.map((format) => (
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
                          <div className="font-bold text-gray-900 dark:text-white text-sm mb-1 truncate">
                            {getFormatName(format)}
                          </div>
                          <div className="text-xs text-gray-600 dark:text-gray-400">
                            {formatDimensions(format)}
                          </div>
                        </div>
                        <div className="text-right flex-shrink-0">
                          <div className="text-sm font-bold text-gray-900 dark:text-white whitespace-nowrap">
                            ₹
                            {(
                              (format.base_price || format.price) / 1000
                            ).toFixed(0)}
                            k
                          </div>
                        </div>
                      </div>
                      
                      {/* ✅ FIXED: Display uploaded image */}
                      {format.image && (
                        <div className="mt-3 pt-3 border-t border-gray-200">
                          <img 
                            src={format.image} 
                            alt={getFormatName(format)}
                            className="w-full h-24 object-cover rounded-lg border border-gray-200"
                          />
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Special Ad Types */}
            {groupedFormats.special.length > 0 && (
              <div>
                <h4 className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
                  Special Ad Types
                </h4>
                <div className="space-y-2">
                  {groupedFormats.special.map((format) => (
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
                          <div className="font-bold text-gray-900 dark:text-white text-sm mb-1 truncate">
                            {getFormatName(format)}
                          </div>
                          <div className="text-xs text-gray-600 dark:text-gray-400">
                            {formatDimensions(format)}
                          </div>
                        </div>
                        <div className="text-right flex-shrink-0">
                          <div className="text-sm font-bold text-gray-900 dark:text-white whitespace-nowrap">
                            ₹
                            {(
                              (format.base_price || format.price) / 1000
                            ).toFixed(0)}
                            k
                          </div>
                        </div>
                      </div>
                      
                      {/* ✅ FIXED: Display uploaded image */}
                      {format.image && (
                        <div className="mt-3 pt-3 border-t border-gray-200">
                          <img 
                            src={format.image} 
                            alt={getFormatName(format)}
                            className="w-full h-24 object-cover rounded-lg border border-gray-200"
                          />
                        </div>
                      )}
                    </button>
                  ))}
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
          {/* Position Selection */}
          <div className="bg-white dark:bg-gray-900 rounded-xl p-4 md:p-6 border-2 border-gray-200 dark:border-gray-800">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
              Position
            </h3>

            <div className="space-y-3">
              {positions.map((position) => {
                const isSelected = selectedPosition?.id === position.id;
                
                // ✅ FIXED: Generate label from multiplier, use backend label as fallback
                const displayLabel = position.label || generatePositionLabel(position.price_multiplier);

                return (
                  <button
                    key={position.id}
                    onClick={() => setSelectedPosition(position)}
                    className={`w-full text-left px-4 py-3 rounded-lg transition-all border-2 ${isSelected
                        ? "bg-black dark:bg-gray-800 text-white border-black dark:border-gray-700 shadow-lg"
                        : "bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-750 border-gray-200 dark:border-gray-700"
                      }`}
                  >
                    <div className="flex justify-between items-center gap-2">
                      <div className="flex-1 min-w-0">
                        <div
                          className={`font-bold text-sm truncate ${isSelected
                              ? "text-white"
                              : "text-gray-900 dark:text-white"
                            }`}
                        >
                          {position.name}
                        </div>
                        <div
                          className={`text-xs mt-1 ${isSelected
                              ? "text-gray-300"
                              : "text-gray-500 dark:text-gray-400"
                            }`}
                        >
                          Multiplier: {position.price_multiplier}x
                        </div>
                      </div>
                      {/* ✅ FIXED: Show correct label from response */}
                      {displayLabel && displayLabel !== "Std" && (
                        <span
                          className={`px-3 py-1 rounded-lg text-xs font-bold whitespace-nowrap ${isSelected
                              ? "bg-white text-gray-900"
                              : "bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400 border border-orange-300 dark:border-orange-700"
                            }`}
                        >
                          {displayLabel}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}

              {positions.length === 0 && (
                <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                  <MapPin className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p>No positions available</p>
                </div>
              )}
            </div>
          </div>

          {/* Days Selection */}
          <div className="bg-white dark:bg-gray-900 rounded-xl p-4 md:p-6 border-2 border-gray-200 dark:border-gray-800">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
              Days (1)
            </h3>

            <div className="space-y-2">
              {daysOfWeek.map((day) => {
                const price =
                  selectedFormat && selectedPosition
                    ? calculatePrice(selectedFormat, selectedPosition, day)
                    : 0;
                const isSelected = selectedDay === day;
                const dayMultiplier = dailyPricing[dayMapping[day]] || 1.0;
                const increase = ((dayMultiplier - 1) * 100).toFixed(0);

                return (
                  <button
                    key={day}
                    onClick={() => setSelectedDay(day)}
                    className={`w-full px-4 py-3 rounded-lg transition-all text-left border-2 ${isSelected
                        ? "bg-black dark:bg-gray-800 text-white border-black dark:border-gray-700 shadow-lg"
                        : "bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-750 border-gray-200 dark:border-gray-700"
                      }`}
                  >
                    <div className="flex justify-between items-center">
                      <div>
                        <span
                          className={`font-bold text-base ${isSelected
                              ? "text-white"
                              : "text-gray-900 dark:text-white"
                            }`}
                        >
                          {day}
                        </span>
                        {increase !== "0" && (
                          <span
                            className={`ml-2 text-xs ${isSelected
                                ? "text-gray-300"
                                : "text-gray-500 dark:text-gray-400"
                              }`}
                          >
                            {increase.startsWith("-")
                              ? increase
                              : `+${increase}`}
                            %
                          </span>
                        )}
                      </div>
                      <span
                        className={`font-bold text-base ${isSelected
                            ? "text-white"
                            : "text-gray-900 dark:text-white"
                          }`}
                      >
                        ₹{(price / 1000).toFixed(0)}k
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Total Price & Add Button */}
          <div className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/10 dark:to-emerald-900/10 rounded-xl p-4 md:p-6 border-2 border-green-200 dark:border-green-800">
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4">
              <div>
                <div className="text-sm text-gray-600 dark:text-gray-400 font-semibold mb-1">
                  Total Price
                </div>
                <div className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white">
                  ₹{totalPrice.toLocaleString()}
                </div>
                <div className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                  1 day × {selectedPosition?.name || "Position"} ×{" "}
                  {selectedFormat ? getFormatName(selectedFormat) : "Format"}
                </div>
              </div>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() =>
                  toast.success(
                    `Added ₹${(totalPrice / 1000).toFixed(0)}k to cart!`
                  )
                }
                className="bg-gradient-to-r from-green-600 to-emerald-600 text-white px-6 py-4 rounded-lg font-bold flex items-center justify-center gap-2 hover:from-green-700 hover:to-emerald-700 transition-all text-base w-full sm:w-auto shadow-lg shadow-green-500/50"
              >
                <Plus className="w-5 h-5" />
                Add ₹{(totalPrice / 1000).toFixed(0)}k
              </motion.button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
  