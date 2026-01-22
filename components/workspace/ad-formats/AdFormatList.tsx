  "use client";

  import { useEffect, useState } from "react";
  import { motion } from "framer-motion";
  import { Plus } from "lucide-react";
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
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="px-6 py-5 border-b border-gray-200">
            <h3 className="text-xl font-semibold text-gray-900">
              Recently Added
            </h3>
            <p className="text-sm text-gray-500 mt-1">
              History of added formats
            </p>
          </div>
          <div className="text-center py-16">
            <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent"></div>
            <p className="mt-4 text-gray-600">
              Loading formats...
            </p>
          </div>
        </div>
      );
    }

    if (formats.length === 0) {
      return (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="px-6 py-5 border-b border-gray-200">
            <h3 className="text-xl font-semibold text-gray-900">
              Recently Added
            </h3>
            <p className="text-sm text-gray-500 mt-1">
              History of added formats
            </p>
          </div>
          <div className="text-center py-16">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Plus className="w-8 h-8 text-gray-400" />
            </div>
            <p className="text-gray-900 text-base font-medium mb-1">
              No formats added yet
            </p>
            <p className="text-gray-500 text-sm">
              Add your first format to see it here
            </p>
          </div>
        </div>
      );
    }

    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="px-6 py-5 border-b border-gray-200">
          <h3 className="text-xl font-semibold text-gray-900">
            Recently Added
          </h3>
          <p className="text-sm text-gray-500 mt-1">
            History of added formats
          </p>
        </div>

        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {formats.map((format, index) => {
              // Determine if it's standard or custom based on data available
              const isStandard = format.dimensions && format.area_sq_cm;
              const formatType = isStandard ? "Standard" : "Custom";

              return (
                <motion.div
                  key={format.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="bg-white rounded-lg border border-gray-200 p-4 hover:border-blue-400 hover:shadow-md transition-all"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-900 text-base">
                        {format.name || "Unnamed Format"}
                      </h4>
                      <p className="text-sm text-gray-500 mt-0.5">
                        {formatType}
                      </p>
                    </div>
                    <span className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-xs font-semibold whitespace-nowrap ml-2">
                      ₹{format.price?.toLocaleString() || 0}
                    </span>
                  </div>

                  {isStandard ? (
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center justify-between">
                        <span className="text-gray-600">
                          Dimensions:
                        </span>
                        <span className="font-medium text-gray-900">
                          {format.dimensions}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-gray-600">
                          Area:
                        </span>
                        <span className="font-medium text-gray-900">
                          {format.area_sq_cm} cm²
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {format.custom_dimensions &&
                      format.custom_dimensions.length > 0 ? (
                        <>
                          <div className="text-sm text-gray-600 mb-2">
                            {format.custom_dimensions.length} custom dimension
                            {format.custom_dimensions.length !== 1 ? "s" : ""}
                          </div>
                          <div className="space-y-1">
                            {format.custom_dimensions.slice(0, 3).map((dim, idx) => (
                              <div
                                key={idx}
                                className="text-xs text-gray-500"
                              >
                                {dim.length} × {dim.width} cm
                              </div>
                            ))}
                            {format.custom_dimensions.length > 3 && (
                              <div className="text-xs text-gray-400 italic">
                                +{format.custom_dimensions.length - 3} more
                              </div>
                            )}
                          </div>
                        </>
                      ) : (
                        <div className="text-sm text-gray-500 italic">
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
      </div>
    );
  }