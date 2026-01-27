// components/radio/RecentlyAddedAds.tsx - COMPLETE

"use client";

import { useState, useEffect } from "react";
import { radioAdFormatAPI } from "@/lib/api/radioAdFormat";
import { AdFormat } from "@/types/radio";
import { Edit2, Trash2, Clock } from "lucide-react";
import toast from "react-hot-toast";

interface RecentlyAddedAdsProps {
  mediaId: string;
  refreshKey: number;
}

export function RecentlyAddedAds({
  mediaId,
  refreshKey,
}: RecentlyAddedAdsProps) {
  const [formats, setFormats] = useState<AdFormat[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadFormats();
  }, [refreshKey, mediaId]);

  const loadFormats = async () => {
    try {
      setIsLoading(true);
      console.log('📋 Loading ad formats...');
      
      const response = await radioAdFormatAPI.getAll();
      console.log('📋 Response:', response);
      
      const data = response.data;
      let items: AdFormat[] = [];

      // Extract items from response
      if (Array.isArray(data)) {
        items = data;
      } else if (data && 'results' in data && Array.isArray(data.results)) {
        items = data.results;
      } else if (data && 'ad_formats' in data && Array.isArray(data.ad_formats)) {
        items = data.ad_formats;
      }

      console.log('📋 Total items found:', items.length);

      // ✅ DON'T filter by mediaId - backend already filters by media_type=radio
      // All returned formats are already for this radio station
      
      // Sort by creation date (newest first)
      const sorted = items.sort((a, b) => {
        const dateA = a.created_at ? new Date(a.created_at).getTime() : 0;
        const dateB = b.created_at ? new Date(b.created_at).getTime() : 0;
        return dateB - dateA;
      });

      console.log('📋 Final sorted items:', sorted.length);
      setFormats(sorted.slice(0, 10));
    } catch (error) {
      console.error('❌ Error loading formats:', error);
      setFormats([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete "${name}"?`)) return;

    try {
      await radioAdFormatAPI.delete(id);
      toast.success("Format deleted");
      loadFormats();
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to delete";
      toast.error(errorMessage);
    }
  };

  if (isLoading) {
    return (
      <div>
        <h3 className="text-base font-semibold text-gray-900 mb-1">
          Recently Added Ads
        </h3>
        <p className="text-sm text-gray-500 mb-5">
          Your latest ad format additions with pricing
        </p>
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-32 bg-gray-100 rounded-lg animate-pulse"
            ></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      <h3 className="text-base font-semibold text-gray-900 mb-1">
        Recently Added Ads
      </h3>
      <p className="text-sm text-gray-500 mb-5">
        Your latest ad format additions with pricing
      </p>

      {formats.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Clock className="w-8 h-8 text-gray-400" />
          </div>
          <p className="text-gray-600 font-medium mb-1">No ad formats yet</p>
          <p className="text-sm text-gray-500">
            Create your first ad format to get started
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {formats.map((format) => (
            <FormatCard
              key={format.id}
              format={format}
              onDelete={() => handleDelete(format.id, format.name)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function FormatCard({
  format,
  onDelete,
}: {
  format: AdFormat;
  onDelete: () => void;
}) {
  const unit = format.duration_unit === "second" ? "s" : "";
  const unitFull = format.duration_unit === "second" ? "sec" : "min";

  const getDurationRange = () => {
    if (format.duration_option === "range") {
      return `${format.min_duration || 0}${unit} - ${format.max_duration || 0}${unit}`;
    }
    return null;
  };

  const getDurationChips = () => {
    if (
      format.duration_option === "fixed" &&
      format.adformat_fixed_price?.length
    ) {
      return format.adformat_fixed_price.map((fp) => ({
        duration: fp.duration,
        price: fp.price,
      }));
    }
    return [];
  };

  const getBaseRate = () => {
    const price = format.price || 0;
    const baseDuration = format.base_duration || 1;
    const rate = (price / baseDuration).toFixed(2);
    return {
      rate: `₹${rate}/${unitFull}`,
      total: `₹${price.toLocaleString("en-IN")} @ ${baseDuration}${unit}`,
    };
  };

  const baseRate = getBaseRate();
  const durationRange = getDurationRange();
  const chips = getDurationChips();

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <h4 className="text-sm font-semibold text-gray-900">
              {format.name}
            </h4>
            {format.is_active ? (
              <span className="px-2 py-0.5 bg-green-100 text-green-700 text-xs font-medium rounded">
                Active
              </span>
            ) : (
              <span className="px-2 py-0.5 bg-gray-100 text-gray-600 text-xs font-medium rounded">
                Inactive
              </span>
            )}
          </div>
          {format.description && (
            <p className="text-xs text-gray-600 line-clamp-2">
              {format.description}
            </p>
          )}
        </div>

        <div className="flex items-center gap-1 ml-3">
          <button
            className="p-1.5 hover:bg-gray-100 rounded transition-colors"
            title="Edit"
          >
            <Edit2 className="w-3.5 h-3.5 text-gray-600" />
          </button>
          <button
            onClick={onDelete}
            className="p-1.5 hover:bg-red-50 rounded transition-colors"
            title="Delete"
          >
            <Trash2 className="w-3.5 h-3.5 text-red-600" />
          </button>
        </div>
      </div>

      {/* Duration Range */}
      {durationRange && (
        <div className="flex items-center gap-2 text-xs text-gray-600 mb-3">
          <Clock className="w-3.5 h-3.5" />
          <span className="font-medium">Duration:</span>
          <span>{durationRange}</span>
        </div>
      )}

      {/* Duration Chips for Fixed Mode */}
      {chips.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-3">
          {chips.map((chip, idx) => (
            <span
              key={idx}
              className="px-2.5 py-1 bg-blue-50 text-blue-700 text-xs font-medium rounded"
            >
              {chip.duration}
              {unit}
            </span>
          ))}
        </div>
      )}

      {/* Base Rate for Range Mode */}
      {format.duration_option === "range" && format.price && (
        <div className="bg-gray-50 rounded px-3 py-2 mb-3">
          <p className="text-xs text-gray-600 mb-0.5">Base Rate</p>
          <p className="text-sm font-semibold text-gray-900">{baseRate.rate}</p>
          <p className="text-xs text-gray-500">{baseRate.total}</p>
        </div>
      )}

      {/* Price Breakdown for Fixed Mode */}
      {chips.length > 0 && (
        <div className="space-y-2 pt-3 border-t border-gray-100">
          <p className="text-xs font-medium text-gray-700">Pricing Options:</p>
          {chips.map((chip, idx) => {
            const perUnit = (chip.price / chip.duration).toFixed(2);
            return (
              <div
                key={idx}
                className="flex items-center justify-between text-xs bg-gray-50 rounded px-3 py-2"
              >
                <span className="font-medium text-gray-900">
                  {chip.duration}
                  {unit}
                </span>
                <div className="text-right">
                  <p className="font-semibold text-blue-600">
                    ₹{chip.price.toLocaleString("en-IN")}
                  </p>
                  <p className="text-gray-500">
                    ₹{perUnit}/{unitFull}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
