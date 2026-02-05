"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Plus, Calendar, Tag } from "lucide-react";
import { adFormatsAPI, AdFormat } from "@/lib/api/adFormats";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface AdFormatListProps {
  refreshTrigger?: number;
}

// ── Helper: get category badge color ───────────────────────────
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

export default function AdFormatList({ refreshTrigger }: AdFormatListProps) {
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
      const sorted = [...data].sort((a, b) => {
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
      <Card className="border-slate-200">
        <CardHeader className="bg-gradient-to-r from-emerald-50 to-teal-50 border-b">
          <CardTitle className="text-slate-800">Recently Added</CardTitle>
          <p className="text-xs text-slate-600 mt-1">Last 10 formats added to the system</p>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="text-center py-12">
            <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent"></div>
            <p className="mt-3 text-sm text-slate-600">Loading formats...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (formats.length === 0) {
    return (
      <Card className="border-slate-200">
        <CardHeader className="bg-gradient-to-r from-emerald-50 to-teal-50 border-b">
          <CardTitle className="text-slate-800">Recently Added</CardTitle>
          <p className="text-xs text-slate-600 mt-1">Last 10 formats added to the system</p>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="text-center py-8 text-slate-400">
            <Plus size={48} className="mx-auto mb-3 opacity-30" />
            <p className="text-sm">No formats added yet</p>
            <p className="text-xs mt-1">Add your first format to see it here</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-slate-200">
      <CardHeader className="bg-gradient-to-r from-emerald-50 to-teal-50 border-b">
        <CardTitle className="text-slate-800">Recently Added</CardTitle>
        <p className="text-xs text-slate-600 mt-1">Last 10 formats added to the system</p>
      </CardHeader>
      <CardContent className="pt-6">
        <div className="max-h-[500px] overflow-y-auto space-y-2 pr-2">
          {formats.map((format, index) => {
            // ══════════════════════════════════════════════════════
            // EXTRACT CATEGORY NAME from object
            // ══════════════════════════════════════════════════════
            let categoryDisplay = 'Uncategorized';
            
            if (format.category) {
              if (typeof format.category === 'object' && format.category !== null) {
                const catObj = format.category as any;
                if (catObj.name) {
                  categoryDisplay = catObj.name;
                } else {
                  console.warn('Category object missing name:', catObj);
                }
              } else if (typeof format.category === 'string') {
                categoryDisplay = format.category;
              }
            }

            // ══════════════════════════════════════════════════════
            // DETERMINE FORMAT TYPE AND DISPLAY NAME
            // ══════════════════════════════════════════════════════
            // ✅ Handle case-insensitive format_type (backend returns "Custom" with capital C)
            const isCustom = format.format_type?.toLowerCase() === 'custom';
            const formatType = isCustom ? "Custom" : "Standard";
            
            // ✅ FIXED: Display name logic - prioritize Custom Format label for custom formats
            let displayName = 'Unnamed Format';
            if (isCustom) {
              // For custom formats, ALWAYS show "Custom Format" regardless of name field
              displayName = 'Custom Format';
            } else if (format.name && format.name.trim()) {
              // For standard formats, use the name if available
              displayName = format.name;
            }
            
            const categoryColor = getCategoryColor(categoryDisplay);

            // ══════════════════════════════════════════════════════
            // HANDLE DIMENSIONS DISPLAY
            // ══════════════════════════════════════════════════════
            const hasCustomDimensions = format.custom_dimensions && 
                                       Array.isArray(format.custom_dimensions) && 
                                       format.custom_dimensions.length > 0;

            let dimensionsDisplay = "No dimensions";
            let totalArea: number = 0;

            if (isCustom && hasCustomDimensions) {
              const customDims = format.custom_dimensions!;
              
              // ✅ Calculate total area from all dimensions
              customDims.forEach(dim => {
                const length = parseFloat(String(dim.length)) || 0;
                const width = parseFloat(String(dim.width)) || 0;
                totalArea += length * width;
              });

              if (customDims.length === 1) {
                // Single dimension - show it directly
                const dim = customDims[0];
                const length = parseFloat(String(dim.length)) || 0;
                const width = parseFloat(String(dim.width)) || 0;
                dimensionsDisplay = `${length} × ${width} cm`;
              } else {
                // Multiple dimensions - show count and total area
                dimensionsDisplay = `${customDims.length} dimensions`;
              }
            } else if (format.dimensions) {
              // Standard format with dimensions string
              dimensionsDisplay = format.dimensions;
              // Calculate area if we have it
              if (format.area_sq_cm) {
                totalArea = Number(format.area_sq_cm) || 0;
              } else if (format.length_cm && format.width_cm) {
                totalArea = (Number(format.length_cm) || 0) * (Number(format.width_cm) || 0);
              }
            }

            // ══════════════════════════════════════════════════════
            // PRICE DISPLAY LOGIC - FIXED
            // ══════════════════════════════════════════════════════
            let priceDisplay: number = 0;
            let priceLabel = "";

            if (isCustom && hasCustomDimensions) {
              // ✅ For custom formats: Sum up all dimension prices from backend
              const customDims = format.custom_dimensions!;
              
              customDims.forEach(dim => {
                if (dim.price) {
                  // Backend returns price as string, convert to number
                  priceDisplay += parseFloat(String(dim.price)) || 0;
                }
              });
              
              // Show the rate per sq cm for reference
              const pricePerSqCm = parseFloat(String(format.price)) || 0;
              priceLabel = `₹${pricePerSqCm.toFixed(2)}/sq cm`;
            } else {
              // Standard format - use price directly
              priceDisplay = parseFloat(String(format.price || format.base_price)) || 0;
              priceLabel = "Base Price";
            }

            return (
              <motion.div
                key={format.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.03 }}
                className="p-3 bg-white border border-slate-200 rounded-lg hover:border-emerald-300 hover:shadow-sm transition-all group"
              >
                <div className="flex items-start gap-3">
                  {/* ── Rank badge ── */}
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-xs font-medium group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                    #{index + 1}
                  </div>

                  <div className="flex-1 min-w-0">
                    {/* ── Top row: Name + Type badge ── */}
                    <div className="flex justify-between items-start mb-1.5">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-slate-800 font-medium truncate">
                          {displayName}
                        </p>
                      </div>
                      <Badge 
                        variant="outline" 
                        className="text-xs ml-2 whitespace-nowrap shrink-0"
                      >
                        {formatType}
                      </Badge>
                    </div>

                    {/* ── Category badge ── */}
                    <div className="flex items-center gap-1.5 mb-2">
                      <Tag className="w-3 h-3 text-slate-400" />
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-medium border ${categoryColor}`}>
                        {categoryDisplay}
                      </span>
                    </div>

                    {/* ── Dimensions row ── */}
                    <div className="flex items-center gap-2 mb-2">
                      <p className="text-xs text-slate-500">
                        {dimensionsDisplay}
                      </p>
                      {totalArea > 0 && (
                        <>
                          <span className="text-slate-300">•</span>
                          <p className="text-xs text-slate-400">
                            {totalArea.toFixed(2)} sq cm
                          </p>
                        </>
                      )}
                    </div>

                    {/* ── Price display - FIXED formatting ── */}
                    <div className="flex justify-between items-center">
                      <div>
                        <p className="text-sm font-medium text-emerald-600">
                          ₹{Math.round(priceDisplay).toLocaleString('en-IN')}
                        </p>
                        {isCustom && priceLabel && (
                          <p className="text-[10px] text-slate-400 mt-0.5">
                            {priceLabel}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-1 text-xs text-emerald-600 font-medium">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        <span>Recently Added</span>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}