// components/radio/AdFormatCard.tsx - FIXED with null safety
"use client";

import { AdFormat } from "@/types/radio";
import { radioAdFormatAPI } from "@/lib/api/radioAdFormat";
import toast from "react-hot-toast";
import { Edit2, Trash2 } from "lucide-react";
import { useState } from "react";

interface AdFormatCardProps {
  adFormat: AdFormat;
  onDelete: () => void;
  onEdit: () => void;
}

export function AdFormatCard({
  adFormat,
  onDelete,
  onEdit,
}: AdFormatCardProps) {
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    if (!confirm(`Are you sure you want to delete "${adFormat.name}"?`)) {
      return;
    }

    setIsDeleting(true);
    try {
      await radioAdFormatAPI.delete(adFormat.id);
      toast.success("Ad format deleted successfully");
      onDelete();
    } catch (error: any) {
      console.error("Error deleting ad format:", error);
      toast.error(error.message || "Failed to delete ad format");
    } finally {
      setIsDeleting(false);
    }
  };

  // Format duration display with null safety
  const getDurationDisplay = () => {
    const unit = adFormat.duration_unit === "second" ? "s" : "min";

    if (adFormat.duration_option === "range") {
      const min = adFormat.min_duration || 0;
      const max = adFormat.max_duration || 0;
      return `${min}${unit} - ${max}${unit}`;
    } else {
      const base = adFormat.base_duration || 0;
      return `${base}${unit}`;
    }
  };

  // Format price display with null safety
  const getPriceDisplay = () => {
    const price = adFormat.price || 0;
    const baseDuration = adFormat.base_duration || 1;
    const unit = adFormat.duration_unit === "second" ? "sec" : "min";

    const priceFormatted = price.toLocaleString("en-IN");
    const perUnitPrice = (price / baseDuration).toFixed(2);

    return {
      base: `₹${priceFormatted}/${unit}`,
      perUnit: `₹${perUnitPrice} @ ${baseDuration}${unit === "sec" ? "s" : unit}`,
    };
  };

  const priceDisplay = getPriceDisplay();

  return (
    <div className="border border-gray-200 rounded-lg p-3 sm:p-4 hover:border-blue-300 hover:shadow-sm transition-all bg-white">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          {/* Header */}
          <div className="flex items-center gap-2 mb-1.5">
            <h4 className="text-sm sm:text-base font-semibold text-gray-900 truncate">
              {adFormat.name}
            </h4>
            <span
              className={`px-2 py-0.5 text-xs font-medium rounded-full flex-shrink-0 ${
                adFormat.is_active
                  ? "bg-green-100 text-green-700"
                  : "bg-gray-100 text-gray-600"
              }`}
            >
              {adFormat.is_active ? "Active" : "Inactive"}
            </span>
          </div>

          {/* Description */}
          {adFormat.description && (
            <p className="text-xs sm:text-sm text-gray-600 mb-2 line-clamp-2">
              {adFormat.description}
            </p>
          )}

          {/* Duration and Price Info */}
          <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm">
            {/* Duration */}
            <div className="flex items-center gap-1.5 text-gray-600">
              <svg
                className="w-4 h-4 flex-shrink-0"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <span>{getDurationDisplay()}</span>
            </div>

            {/* Base Price */}
            <div className="flex items-center gap-1.5 text-blue-600 font-medium">
              <svg
                className="w-4 h-4 flex-shrink-0"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <span className="font-semibold">Base: {priceDisplay.base}</span>
            </div>

            {/* Per Unit Price */}
            <div className="text-xs text-gray-500">{priceDisplay.perUnit}</div>
          </div>

          {/* Prices (if available) */}
          {adFormat.adformat_fixed_price &&
            adFormat.adformat_fixed_price.length > 0 && (
              <div className="mt-2 pt-2 border-t border-gray-100">
                <div className="flex flex-wrap gap-2">
                  {adFormat.adformat_fixed_price.slice(0, 3).map((fp, idx) => (
                    <span
                      key={idx}
                      className="text-xs bg-gray-50 text-gray-700 px-2 py-1 rounded"
                    >
                      {fp.duration}
                      {adFormat.duration_unit === "second" ? "s" : "min"}: ₹
                      {(fp.price || 0).toLocaleString("en-IN")}
                    </span>
                  ))}
                  {adFormat.adformat_fixed_price.length > 3 && (
                    <span className="text-xs text-gray-500 px-2 py-1">
                      +{adFormat.adformat_fixed_price.length - 3} more
                    </span>
                  )}
                </div>
              </div>
            )}
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-1 flex-shrink-0">
          <button
            onClick={onEdit}
            className="p-1.5 sm:p-2 hover:bg-blue-50 rounded-lg transition-colors group"
            title="Edit"
          >
            <Edit2 className="w-4 h-4 text-gray-400 group-hover:text-blue-600" />
          </button>
          <button
            onClick={handleDelete}
            disabled={isDeleting}
            className="p-1.5 sm:p-2 hover:bg-red-50 rounded-lg transition-colors group disabled:opacity-50 disabled:cursor-not-allowed"
            title="Delete"
          >
            <Trash2 className="w-4 h-4 text-gray-400 group-hover:text-red-600" />
          </button>
        </div>
      </div>
    </div>
  );
}
