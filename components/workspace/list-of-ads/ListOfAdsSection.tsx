// components/workspace/list-of-ads/ListOfAdsSection.tsx 

"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Inter } from "next/font/google";
import { Edit2, Trash2, Search, Library, AlertCircle } from "lucide-react";
import { adFormatsAPI, AdFormat } from "@/lib/api/adFormats";
import toast from "react-hot-toast";

// ✅ STEP 1: Import and configure Inter font
const inter = Inter({ 
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-inter",
});

interface ListOfAdsSectionProps {
  onEditFormat?: (format: AdFormat) => void;
  onSwitchToManageSettings?: () => void;
  refreshTrigger?: number;
}

interface DeleteDialogState {
  isOpen: boolean;
  formatId: string | number | null;
  formatName: string;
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
  const [deleteDialog, setDeleteDialog] = useState<DeleteDialogState>({
    isOpen: false,
    formatId: null,
    formatName: "",
  });
  const [isDeleting, setIsDeleting] = useState(false);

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

    if (searchQuery) {
      filtered = filtered.filter(
        (format) =>
          format.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          getCategoryName(format.category)
            .toLowerCase()
            .includes(searchQuery.toLowerCase()),
      );
    }

    if (selectedType !== "All Types") {
      filtered = filtered.filter(
        (format) =>
          format.format_type?.toLowerCase() === selectedType.toLowerCase(),
      );
    }

    if (selectedCategory !== "All Categories") {
      filtered = filtered.filter(
        (format) =>
          getCategoryName(format.category).toLowerCase() ===
          selectedCategory.toLowerCase(),
      );
    }

    setFilteredFormats(filtered);
  };

  const openDeleteDialog = (id: string | number, name: string) => {
    setDeleteDialog({
      isOpen: true,
      formatId: id,
      formatName: name || "this format",
    });
  };

  const closeDeleteDialog = () => {
    setDeleteDialog({
      isOpen: false,
      formatId: null,
      formatName: "",
    });
  };

  const handleDelete = async () => {
    if (!deleteDialog.formatId) return;

    setIsDeleting(true);
    try {
      await adFormatsAPI.delete(deleteDialog.formatId);
      toast.success("Format deleted successfully");
      await loadFormats();
      closeDeleteDialog();
    } catch (error) {
      console.error("Error deleting format:", error);
      toast.error("Failed to delete format");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleEdit = (format: AdFormat) => {
    console.log("Edit clicked for format:", format);
    
    if (onSwitchToManageSettings) {
      onSwitchToManageSettings();
    }
    
    if (onEditFormat) {
      onEditFormat(format);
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
      return "bg-orange-50 text-orange-600";
    }
    if (cat.includes("special")) {
      return "bg-cyan-50 text-cyan-600";
    }
    return "bg-gray-100 text-gray-700";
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
    const isCustom =
      format.format_type === "custom" ||
      (format.custom_dimensions && format.custom_dimensions.length > 0);
    const hasValidPrice = price && price > 0;

    if (perSqCm) {
      if (isCustom || !hasValidPrice) {
        return "On request";
      }
      const area = format.area_sq_cm || 1;
      const pricePerSqCm = Math.round(price / area);
      return `₹${pricePerSqCm} / sq cm`;
    }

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
      <div className={`bg-white rounded-xl border border-gray-200 p-6 ${inter.className}`}>
        <div className="text-center py-12 text-gray-500 font-normal">Loading...</div>
      </div>
    );
  }

  // ✅ STEP 2: Apply Inter font to main container
  return (
    <>
      <div className={`bg-white rounded-xl border border-gray-200 ${inter.className}`}>
        {/* Header */}
        <div className="px-6 py-5 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
                <Library className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                {/* ✅ STEP 3: Main heading uses font-semibold */}
                <h2 className="text-lg font-semibold text-gray-900">
                  Format Library
                </h2>
                {/* ✅ STEP 3: Description uses font-normal */}
                <p className="text-xs font-normal text-gray-500">
                  Manage print and digital advertising specifications
                </p>
              </div>
            </div>

            {/* Filters */}
            <div className="flex items-center gap-2">
              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search formats..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 pr-3 py-2 w-56 bg-white border border-gray-200 rounded-lg text-sm font-normal text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              {/* Type Filter */}
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm font-normal text-gray-700 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 cursor-pointer"
              >
                <option>All Types</option>
                <option>Standard</option>
                <option>Custom</option>
              </select>

              {/* Category Filter */}
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm font-normal text-gray-700 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 cursor-pointer"
              >
                {getUniqueCategories().map((cat) => (
                  <option key={cat}>{cat}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Table Header */}
        <div className="px-6 py-3 bg-gray-50 border-b border-gray-200">
          {/* ✅ STEP 3: Table headers use font-medium */}
          <div className="grid grid-cols-12 gap-4 text-xs font-medium text-gray-500 uppercase">
            <div className="col-span-2">Format Name</div>
            <div className="col-span-2">Ad Type</div>
            <div className="col-span-2">Category</div>
            <div className="col-span-2">Dimensions</div>
            <div className="col-span-2">Pricing</div>
            <div className="col-span-2 text-right">Actions</div>
          </div>
        </div>

        {/* Table Body */}
        <div className="divide-y divide-gray-100">
          {filteredFormats.map((format, index) => (
            <motion.div
              key={format.id}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.02 }}
              className="px-6 py-3 hover:bg-gray-50 transition-colors"
            >
              <div className="grid grid-cols-12 gap-4 items-center">
                {/* Format Name */}
                <div className="col-span-2">
                  {/* ✅ STEP 3: Format names use font-semibold */}
                  <div className="text-sm font-semibold text-gray-900">
                    {format.name || (
                      <span className="text-gray-400 italic font-normal">
                        Custom
                      </span>
                    )}
                  </div>
                </div>

                {/* Ad Type */}
                <div className="col-span-2">
                  {/* ✅ STEP 3: Badges use font-medium */}
                  <span className="inline-block px-2 py-0.5 rounded text-xs font-medium bg-blue-50 text-blue-600">
                    {format.format_type === "standard" ? "Standard" : "Custom"}
                  </span>
                </div>

                {/* Category */}
                <div className="col-span-2">
                  {/* ✅ STEP 3: Category badges use font-medium */}
                  <span
                    className={`inline-block px-2 py-0.5 rounded text-xs font-medium ${getCategoryColor(format.category)}`}
                  >
                    {getCategoryName(format.category)}
                  </span>
                </div>

                {/* Dimensions */}
                <div className="col-span-2">
                  {/* ✅ STEP 3: Dimension text uses font-normal */}
                  <div className="text-sm font-normal text-gray-900">
                    <div className="flex items-center gap-1">
                      <svg
                        className="w-3.5 h-3.5 text-gray-400"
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
                      <span className="text-sm">{formatDimensions(format)}</span>
                    </div>
                    {formatArea(format) && (
                      <div className="text-xs font-normal text-gray-500 mt-0.5 ml-4.5">
                        {formatArea(format)}
                      </div>
                    )}
                  </div>
                </div>

                {/* Pricing */}
                <div className="col-span-2">
                  <div className="text-sm">
                    {/* ✅ STEP 3: Prices use font-bold for emphasis */}
                    <div className="font-bold text-gray-900">
                      {formatPrice(format, false)}
                    </div>
                    {/* ✅ STEP 3: Secondary price info uses font-normal */}
                    <div className="text-xs font-normal text-gray-500">
                      {formatPrice(format, true)}
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="col-span-2 flex items-center justify-end gap-2">
                  {/* Active Toggle */}
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      className="sr-only peer"
                      defaultChecked
                    />
                    <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-green-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-green-500"></div>
                  </label>

                  {/* Edit Button */}
                  <button
                    onClick={() => handleEdit(format)}
                    className="p-1.5 hover:bg-gray-100 text-gray-500 hover:text-gray-700 rounded transition-colors"
                    title="Edit format"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>

                  {/* Delete Button */}
                  <button
                    onClick={() =>
                      openDeleteDialog(format.id, format.name || "")
                    }
                    className="p-1.5 hover:bg-gray-100 text-gray-500 hover:text-gray-700 rounded transition-colors"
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
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Library className="w-8 h-8 text-gray-400" />
            </div>
            {/* ✅ STEP 3: Empty state heading uses font-semibold */}
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              No formats found
            </h3>
            {/* ✅ STEP 3: Empty state description uses font-normal */}
            <p className="text-sm font-normal text-gray-500">
              {searchQuery ||
              selectedType !== "All Types" ||
              selectedCategory !== "All Categories"
                ? "Try adjusting your filters"
                : "Add formats in the Manage Settings tab"}
            </p>
          </div>
        )}

        {/* Footer */}
        <div className="px-6 py-3 bg-white border-t border-gray-200 flex items-center justify-between">
          {/* ✅ STEP 3: Footer text uses font-normal with font-medium/font-semibold for emphasis */}
          <div className="text-xs font-normal text-gray-500">
            <span className="font-medium text-gray-700">Total Formats: </span>
            <span className="font-semibold text-gray-900">
              {filteredFormats.length}
            </span>
            <span className="mx-2 text-gray-300">|</span>
            <span className="font-medium text-gray-700">Last updated: </span>
            <span className="font-semibold text-gray-900">Today</span>
          </div>

          <div className="flex items-center gap-2">
            {/* ✅ STEP 3: Button text uses font-medium */}
            <button
              disabled
              className="px-3 py-1.5 text-xs font-medium text-gray-400 bg-white border border-gray-200 rounded cursor-not-allowed"
            >
              Previous
            </button>
            <button
              disabled
              className="px-3 py-1.5 text-xs font-medium text-gray-400 bg-white border border-gray-200 rounded cursor-not-allowed"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      {deleteDialog.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className={`bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden ${inter.className}`}
          >
            {/* Dialog Header */}
            <div className="p-6 border-b border-gray-100">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-red-50 rounded-xl flex items-center justify-center flex-shrink-0">
                  <AlertCircle className="w-6 h-6 text-red-600" />
                </div>
                <div className="flex-1">
                  {/* ✅ STEP 3: Dialog heading uses font-semibold */}
                  <h3 className="text-lg font-semibold text-gray-900">
                    Delete Format
                  </h3>
                  {/* ✅ STEP 3: Dialog description uses font-normal */}
                  <p className="text-sm font-normal text-gray-500 mt-1">
                    This action cannot be undone
                  </p>
                </div>
              </div>
            </div>

            {/* Dialog Content */}
            <div className="p-6">
              {/* ✅ STEP 3: Dialog content uses font-normal with font-semibold for emphasis */}
              <p className="text-sm font-normal text-gray-600">
                Are you sure you want to delete{" "}
                <span className="font-semibold text-gray-900">
                  {deleteDialog.formatName}
                </span>
                ? All associated data will be permanently removed from the
                system.
              </p>
            </div>

            {/* Dialog Actions */}
            <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex items-center justify-end gap-3">
              {/* ✅ STEP 3: Button text uses font-medium */}
              <button
                onClick={closeDeleteDialog}
                disabled={isDeleting}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={isDeleting}
                className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {isDeleting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    Deleting...
                  </>
                ) : (
                  <>Yes, delete</>
                )}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </>
  );
}
