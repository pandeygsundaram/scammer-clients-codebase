"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Edit2, Trash2, Search, Library } from "lucide-react";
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
  refreshTrigger = 0,
}: ListOfAdsSectionProps) {
  const [formats, setFormats] = useState<AdFormat[]>([]);
  const [filteredFormats, setFilteredFormats] = useState<AdFormat[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedType, setSelectedType] = useState("All Types");
  const [selectedCategory, setSelectedCategory] = useState("All Categories");

  useEffect(() => {
    loadFormats();
  }, [refreshTrigger]);

  useEffect(() => {
    filterFormats();
  }, [searchQuery, selectedType, selectedCategory, formats]);

  const loadFormats = async () => {
    try {
      const data = await adFormatsAPI.getAll();
      setFormats(data);
      setFilteredFormats(data);
    } catch (error) {
      console.error("Error loading formats:", error);
      toast.error("Failed to load formats");
    } finally {
      setLoading(false);
    }
  };

  const filterFormats = () => {
    let filtered = [...formats];

    // Search filter
    if (searchQuery) {
      filtered = filtered.filter(
        (format) =>
          format.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          getCategoryName(format.category)
            .toLowerCase()
            .includes(searchQuery.toLowerCase()),
      );
    }

    // Type filter
    if (selectedType !== "All Types") {
      filtered = filtered.filter(
        (format) =>
          format.format_type?.toLowerCase() === selectedType.toLowerCase(),
      );
    }

    // Category filter
    if (selectedCategory !== "All Categories") {
      filtered = filtered.filter(
        (format) =>
          getCategoryName(format.category).toLowerCase() ===
          selectedCategory.toLowerCase(),
      );
    }

    setFilteredFormats(filtered);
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
    if (onEditFormat) {
      onEditFormat(id);
    }
    if (onSwitchToManageSettings) {
      onSwitchToManageSettings();
    }
  };

  const getCategoryName = (category: any): string => {
    if (!category) return "Standard";
    if (typeof category === "object" && category !== null) {
      return category.name || "Standard";
    }
    return String(category);
  };

  const getCategoryColor = (category: any) => {
    const catName = getCategoryName(category);
    const cat = catName.toLowerCase();

    if (cat.includes("premium") || cat.includes("jacket")) {
      return "bg-orange-50 dark:bg-orange-900/20 text-orange-700 dark:text-orange-400 border border-orange-200 dark:border-orange-700";
    }
    if (cat.includes("special")) {
      return "bg-cyan-50 dark:bg-cyan-900/20 text-cyan-700 dark:text-cyan-400 border border-cyan-200 dark:border-cyan-700";
    }
    return "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-400 border-0";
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

    // For custom formats with multiple dimensions
    if (
      format.format_type === "custom" ||
      (format.custom_dimensions && format.custom_dimensions.length > 0)
    ) {
      return "As per requirement";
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

    // For custom formats
    if (
      format.format_type === "custom" ||
      (format.custom_dimensions && format.custom_dimensions.length > 0)
    ) {
      return "Calculated at booking";
    }

    return `${format.area_sq_cm || 0} sq cm`;
  };

  const formatPrice = (format: AdFormat, perSqCm: boolean = false) => {
    const price = format.base_price || format.price;

    // Check if custom format
    const isCustom =
      format.format_type === "custom" ||
      (format.custom_dimensions && format.custom_dimensions.length > 0);

    // Check if price is zero or invalid
    const hasValidPrice = price && price > 0;

    // For per sq cm display
    if (perSqCm) {
      // Show "On request" for custom formats or invalid prices
      if (isCustom || !hasValidPrice) {
        return "On request";
      }
      const area = format.area_sq_cm || 1;
      const pricePerSqCm = Math.round(price / area);
      return `₹${pricePerSqCm} / sq cm`;
    }

    // For main price display
    if (isCustom || !hasValidPrice) {
      return "On request";
    }

    if (price >= 100000) {
      return `₹${(price / 100000).toFixed(1).replace(".0", "")}L`;
    }
    if (price >= 1000) {
      return `₹${(price / 1000).toFixed(0)}k`;
    }
    return `₹${price}`;
  };

  const getUniqueCategories = () => {
    const categories = new Set(formats.map((f) => getCategoryName(f.category)));
    return ["All Categories", ...Array.from(categories)];
  };

  if (loading) {
    return (
      <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-6">
        <div className="text-center py-12 text-gray-500 dark:text-gray-400">
          Loading...
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800">
      {/* Header */}
      <div className="p-6 border-b border-gray-200 dark:border-gray-800">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-12 h-12 bg-blue-50 dark:bg-blue-900/20 rounded-lg flex items-center justify-center flex-shrink-0">
              <Library className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                Format Library
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                Manage print and digital advertising specifications
              </p>
            </div>
          </div>

          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-3">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search formats..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-4 py-2.5 w-full sm:w-64 bg-gray-50 dark:bg-gray-800 border-0 rounded-lg text-sm text-gray-900 dark:text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Type Filter */}
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="px-4 py-2.5 bg-gray-50 dark:bg-gray-800 border-0 rounded-lg text-sm text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
            >
              <option>All Types</option>
              <option>Standard</option>
              <option>Custom</option>
            </select>

            {/* Category Filter */}
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-4 py-2.5 bg-gray-50 dark:bg-gray-800 border-0 rounded-lg text-sm text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
            >
              {getUniqueCategories().map((cat) => (
                <option key={cat}>{cat}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Table Header */}
      <div className="px-6 py-4 bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800">
        <div className="grid grid-cols-12 gap-4 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
          <div className="col-span-3">Format Name</div>
          <div className="col-span-2">Ad Type</div>
          <div className="col-span-2">Category</div>
          <div className="col-span-2">Dimensions</div>
          <div className="col-span-2">Pricing</div>
          <div className="col-span-1 text-right">Actions</div>
        </div>
      </div>

      {/* Table Body */}
      <div className="divide-y divide-gray-100 dark:divide-gray-800">
        {filteredFormats.map((format, index) => (
          <motion.div
            key={format.id}
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.02 }}
            className="px-6 py-4 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
          >
            <div className="grid grid-cols-12 gap-4 items-center">
              {/* Format Name */}
              <div className="col-span-3">
                <div className="font-semibold text-gray-900 dark:text-white">
                  {format.name || (
                    <span className="text-gray-400 italic">Custom Format</span>
                  )}
                </div>
              </div>

              {/* Ad Type */}
              <div className="col-span-2">
                <span className="inline-flex px-3 py-1 rounded-md text-xs font-medium bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 border border-blue-100 dark:border-blue-800">
                  {format.format_type === "standard" ? "Standard" : "Custom"}
                </span>
              </div>

              {/* Category */}
              <div className="col-span-2">
                <span
                  className={`inline-flex px-3 py-1 rounded-md text-xs font-medium ${getCategoryColor(format.category)}`}
                >
                  {getCategoryName(format.category)}
                </span>
              </div>

              {/* Dimensions */}
              <div className="col-span-2">
                <div className="flex items-start gap-1 text-gray-600 dark:text-gray-400">
                  <svg
                    className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"
                    />
                  </svg>
                  <div className="text-sm">
                    <div className="font-medium">
                      {formatDimensions(format)}
                    </div>
                    {formatArea(format) && (
                      <div className="text-xs text-gray-500">
                        {formatArea(format)}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Pricing */}
              <div className="col-span-2">
                <div className="text-sm">
                  <div className="font-bold text-gray-900 dark:text-white">
                    {formatPrice(format, false)}
                  </div>
                  <div className="text-xs text-gray-500">
                    {formatPrice(format, true)}
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="col-span-1 flex items-center justify-end gap-2">
                {/* Active Toggle */}
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    className="sr-only peer"
                    defaultChecked
                  />
                  <div className="w-10 h-5 bg-gray-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-green-300 dark:peer-focus:ring-green-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all dark:border-gray-600 peer-checked:bg-green-500"></div>
                </label>

                {/* Edit Button */}
                <button
                  onClick={() => handleEdit(format.id)}
                  className="p-2 hover:bg-blue-50 dark:hover:bg-blue-900/20 text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 rounded-lg transition-colors"
                  title="Edit format"
                >
                  <Edit2 className="w-4 h-4" />
                </button>

                {/* Delete Button */}
                <button
                  onClick={() => handleDelete(format.id)}
                  className="p-2 hover:bg-red-50 dark:hover:bg-red-900/20 text-gray-600 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400 rounded-lg transition-colors"
                  title="Delete format"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Empty State */}
      {filteredFormats.length === 0 && (
        <div className="text-center py-16 px-6">
          <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
            <Library className="w-8 h-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
            No formats found
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {searchQuery ||
            selectedType !== "All Types" ||
            selectedCategory !== "All Categories"
              ? "Try adjusting your filters"
              : "Add formats in the Manage Settings tab"}
          </p>
        </div>
      )}

      {/* Footer */}
      <div className="px-6 py-4 bg-gray-50 dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800 flex items-center justify-between">
        <div className="text-sm text-gray-600 dark:text-gray-400">
          <span className="font-medium">Total Formats: </span>
          <span className="font-bold text-gray-900 dark:text-white">
            {filteredFormats.length}
          </span>
          {formats.length !== filteredFormats.length && (
            <span className="text-gray-500"> of {formats.length}</span>
          )}
          <span className="mx-3 text-gray-300">|</span>
          <span>
            Last updated:{" "}
            <span className="font-medium text-gray-900 dark:text-white">
              Today
            </span>
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            disabled
            className="px-4 py-2 text-sm font-medium text-gray-400 dark:text-gray-600 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg cursor-not-allowed"
          >
            Previous
          </button>
          <button
            disabled
            className="px-4 py-2 text-sm font-medium text-gray-400 dark:text-gray-600 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg cursor-not-allowed"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}
