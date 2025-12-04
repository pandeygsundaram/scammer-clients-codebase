"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Plus, TrendingUp } from "lucide-react";
import { adFormatsAPI, AdFormat } from "@/lib/api/adFormats";

interface AdFormatListProps {
  refreshTrigger?: number;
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
      const data = await adFormatsAPI.getRecent(10);
      console.log("AdFormatList: Loaded formats:", data);
      setFormats(data);
    } catch (error) {
      console.error("Error loading formats:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="border-2 border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden bg-transparent">
        <div className="bg-green-50 dark:bg-green-900/20 px-6 py-4 border-b-2 border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            Recently Added
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
            Last 10 formats added to the system
          </p>
        </div>
        <div className="text-center py-12">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400">
            Loading formats...
          </p>
        </div>
      </div>
    );
  }

  if (formats.length === 0) {
    return (
      <div className="border-2 border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden bg-transparent">
        <div className="bg-green-50 dark:bg-green-900/20 px-6 py-4 border-b-2 border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            Recently Added
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
            Last 10 formats added to the system
          </p>
        </div>
        <div className="text-center py-12">
          <Plus className="w-16 h-16 text-gray-400 dark:text-gray-600 mx-auto mb-4" />
          <p className="text-gray-600 dark:text-gray-400 text-lg font-medium mb-2">
            No formats added yet
          </p>
          <p className="text-gray-500 dark:text-gray-500 text-sm">
            Add your first format to see it here
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="border-2 border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden bg-transparent">
      <div className="bg-green-50 dark:bg-green-900/20 px-6 py-4 border-b-2 border-gray-200 dark:border-gray-700">
        <h3 className="text-[14px] tracking-wider text-gray-900 dark:text-white">
          Recently Added ({formats.length})
        </h3>
        <p className="text-[12px] text-gray-500 dark:text-gray-400 mt-2">
          Last {formats.length} format{formats.length !== 1 ? "s" : ""} added to
          the system
        </p>
      </div>

      <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {formats.map((format, index) => {
          // Determine if it's standard or custom based on data available
          const isStandard = format.dimensions && format.area_sq_cm;
          const formatType = isStandard ? "Standard" : "Custom";

          return (
            <motion.div
              key={format.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white dark:bg-gray-800 rounded-lg border-2 border-gray-200 dark:border-gray-700 p-4 hover:border-blue-500 dark:hover:border-blue-400 transition-all hover:shadow-lg"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <h4 className="font-bold text-gray-900 dark:text-white text-lg">
                    {format.name || "Unnamed Format"}
                  </h4>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {formatType}
                  </p>
                </div>
                <span className="px-3 py-1 bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 rounded-full text-xs font-semibold">
                  ₹{format.price?.toLocaleString() || 0}
                </span>
              </div>

              {isStandard ? (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600 dark:text-gray-400">
                      Dimensions:
                    </span>
                    <span className="font-semibold text-gray-900 dark:text-white">
                      {format.dimensions}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600 dark:text-gray-400">
                      Area:
                    </span>
                    <span className="font-semibold text-gray-900 dark:text-white">
                      {format.area_sq_cm} cm²
                    </span>
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  {format.custom_dimensions &&
                  format.custom_dimensions.length > 0 ? (
                    <>
                      <div className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                        {format.custom_dimensions.length} custom dimension
                        {format.custom_dimensions.length !== 1 ? "s" : ""}
                      </div>
                      <div className="space-y-1">
                        {format.custom_dimensions.map((dim, idx) => (
                          <div
                            key={idx}
                            className="text-xs text-gray-500 dark:text-gray-400"
                          >
                            {dim.length} × {dim.width} cm
                          </div>
                        ))}
                      </div>
                    </>
                  ) : (
                    <div className="text-sm text-gray-500 dark:text-gray-400 italic">
                      No dimension details available
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
