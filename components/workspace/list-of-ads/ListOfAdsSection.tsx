"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Edit2, Trash2, Eye } from "lucide-react";
import { adFormatsAPI, AdFormat } from "@/lib/api/adFormats";
import toast from "react-hot-toast";

interface ListOfAdsSectionProps {
  onEditFormat?: (formatId: string | number) => void;
  onSwitchToManageSettings?: () => void;
  refreshTrigger?: number;
}

export default function ListOfAdsSection({
  onEditFormat,
  onSwitchToManageSettings,
  refreshTrigger = 0
}: ListOfAdsSectionProps) {
  const [formats, setFormats] = useState<AdFormat[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadFormats();
  }, [refreshTrigger]);

  const loadFormats = async () => {
    try {
      const data = await adFormatsAPI.getAll();
      setFormats(data);
    } catch (error) {
      console.error("Error loading formats:", error);
      toast.error("Failed to load formats");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string | number) => {
    if (!confirm("Are you sure you want to delete this format?")) return;

    try {
      await adFormatsAPI.delete(id);
      toast.success("Format deleted successfully");
      await loadFormats();
    } catch (error) {
      console.error("Error deleting format:", error);
      toast.error("Failed to delete format");
    }
  };

  const handleEdit = (id: string | number) => {
    // If parent provides edit handler, use it
    if (onEditFormat) {
      onEditFormat(id);
    }

    // Switch to Manage Settings tab
    if (onSwitchToManageSettings) {
      onSwitchToManageSettings();
      toast.success("Switched to Manage Settings");
    } else {
      toast.success("Please go to Manage Settings tab to edit");
    }
  };

  const handleView = (format: AdFormat) => {
    // Show format details in a toast
    toast.success(
      `${format.name} - ₹${((format.base_price || format.price) / 1000).toFixed(0)}k`,
      { duration: 3000 }
    );
  };

  // FIXED: Extract category name from object or string
  const getCategoryName = (category: any): string => {
    if (!category) return "Standard";

    // If it's an object with name property
    if (typeof category === 'object' && category !== null) {
      return category.name || "Standard";
    }

    // If it's already a string
    return String(category);
  };

  // FIXED: Safe category handling
  const getCategoryColor = (category: any) => {
    const catName = getCategoryName(category);
    const cat = catName.toLowerCase();

    if (cat.includes("premium") || cat.includes("jacket")) {
      return "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400 border border-yellow-300 dark:border-yellow-700";
    }

    if (cat.includes("special")) {
      return "bg-cyan-100 dark:bg-cyan-900/30 text-cyan-700 dark:text-cyan-400 border border-cyan-300 dark:border-cyan-700";
    }

    return "bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 border border-blue-300 dark:border-blue-700";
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
      return "N/A";
    }
    if (format.area_sq_cm && format.area_sq_cm < 10) {
      return `${format.area_sq_cm} sq cm`;
    }
    return `${format.area_sq_cm || 0} sq cm`;
  };

  if (loading) {
    return (
      <div className="bg-white dark:bg-gray-900 rounded-xl border-2 border-gray-200 dark:border-gray-800 p-6">
        <div className="text-center py-12 text-gray-500 dark:text-gray-400">
          Loading...
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-900 rounded-xl border-2 border-gray-200 dark:border-gray-800 overflow-hidden">
      <div className="p-4 md:p-6 border-b-2 border-gray-200 dark:border-gray-800 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/10 dark:to-indigo-900/10">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
              All Advertising Formats
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Complete list of all formats available in the system
            </p>
          </div>
          <div className="text-right">
            <span className="text-3xl font-bold text-blue-600 dark:text-blue-400">
              {formats.length}
            </span>
            <p className="text-sm text-gray-600 dark:text-gray-400 font-semibold">
              Total
            </p>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 dark:bg-gray-800 border-b-2 border-gray-200 dark:border-gray-700">
            <tr>
              <th className="px-4 md:px-6 py-4 text-left text-xs font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                Format Name
              </th>
              <th className="px-4 md:px-6 py-4 text-left text-xs font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                Type
              </th>
              <th className="px-4 md:px-6 py-4 text-left text-xs font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wider hidden md:table-cell">
                Dimensions
              </th>
              <th className="px-4 md:px-6 py-4 text-left text-xs font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wider hidden md:table-cell">
                Area
              </th>
              <th className="px-4 md:px-6 py-4 text-left text-xs font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                Category
              </th>
              <th className="px-4 md:px-6 py-4 text-left text-xs font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                Base Price
              </th>
              <th className="px-4 md:px-6 py-4 text-left text-xs font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-800">
            {formats.map((format, index) => (
              <motion.tr
                key={format.id}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.02 }}
                className="hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
              >
                <td className="px-4 md:px-6 py-4 whitespace-nowrap">
                  <span className="text-sm font-bold text-gray-900 dark:text-white">
                    {format.name}
                  </span>
                </td>
                <td className="px-4 md:px-6 py-4 whitespace-nowrap">
                  <span className="inline-flex px-3 py-1 rounded-lg text-xs font-bold bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 border border-blue-300 dark:border-blue-700">
                    {format.format_type}
                  </span>
                </td>
                <td className="px-4 md:px-6 py-4 whitespace-nowrap text-sm text-gray-600 dark:text-gray-400 font-medium hidden md:table-cell">
                  {formatDimensions(format)}
                </td>
                <td className="px-4 md:px-6 py-4 whitespace-nowrap text-sm text-gray-600 dark:text-gray-400 font-medium hidden md:table-cell">
                  {formatArea(format)}
                </td>
                <td className="px-4 md:px-6 py-4 whitespace-nowrap">
                  <span
                    className={`inline-flex px-3 py-1 rounded-lg text-xs font-bold ${getCategoryColor(
                      format.category
                    )}`}
                  >
                    {getCategoryName(format.category)}
                  </span>
                </td>
                <td className="px-4 md:px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900 dark:text-white">
                  ₹{((format.base_price || format.price) / 1000).toFixed(0)}k
                </td>
                <td className="px-4 md:px-6 py-4 whitespace-nowrap text-sm">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleView(format)}
                      className="p-2 hover:bg-green-100 dark:hover:bg-green-900/30 text-green-600 dark:text-green-400 rounded-lg transition-colors"
                      title="View details"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleEdit(format.id)}
                      className="p-2 hover:bg-blue-100 dark:hover:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-lg transition-colors"
                      title="Edit in Manage Settings"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(format.id)}
                      className="p-2 hover:bg-red-100 dark:hover:bg-red-900/30 text-red-600 dark:text-red-400 rounded-lg transition-colors"
                      title="Delete format"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>

        {formats.length === 0 && (
          <div className="text-center py-16 text-gray-500 dark:text-gray-400">
            <p className="text-lg font-semibold mb-2">
              No advertising formats found
            </p>
            <p className="text-sm">Add formats in the Manage Settings tab</p>
          </div>
        )}
      </div>
    </div>
  );
}