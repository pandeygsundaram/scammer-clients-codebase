// components/workspace/list-of-ads/ListOfAdsSection.tsx
// Figma design with shadcn components + existing backend logic

"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Inter } from "next/font/google";
import {
  Search,
  Edit2,
  Trash2,
  Ruler,
  Library,
  AlertCircle,
} from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { adFormatsAPI, AdFormat } from "@/lib/api/adFormats";
import toast from "react-hot-toast";

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-inter",
});
type MediaType = "newsagency" | "magazines";

interface ListOfAdsSectionProps {
  onEditFormat?: (format: AdFormat) => void;
  onSwitchToManageSettings?: () => void;
  refreshTrigger?: number;
    mediaType?: MediaType;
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
   mediaType = "newsagency",
}: ListOfAdsSectionProps) {
  const [formats, setFormats] = useState<AdFormat[]>([]);
  const [filteredFormats, setFilteredFormats] = useState<AdFormat[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedType, setSelectedType] = useState("all");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [deleteDialog, setDeleteDialog] = useState<DeleteDialogState>({
    isOpen: false,
    formatId: null,
    formatName: "",
  });
  const [isDeleting, setIsDeleting] = useState(false);

  // ── Data Loading ──────────────────────────────────────────────
  useEffect(() => {
    loadFormats();
  }, [refreshTrigger]);

  useEffect(() => {
    filterFormats();
  }, [searchQuery, selectedType, selectedCategory, formats]);

  const loadFormats = async () => {
    try {
      setLoading(true);
      const data = await adFormatsAPI.getAll(mediaType);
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
            .includes(searchQuery.toLowerCase())
      );
    }

    if (selectedType !== "all") {
      filtered = filtered.filter(
        (format) =>
          format.format_type?.toLowerCase() === selectedType.toLowerCase()
      );
    }

    if (selectedCategory !== "all") {
      filtered = filtered.filter(
        (format) =>
          getCategoryName(format.category).toLowerCase() ===
          selectedCategory.toLowerCase()
      );
    }

    setFilteredFormats(filtered);
  };

  // ── CRUD Handlers ─────────────────────────────────────────────
  const openDeleteDialog = (id: string | number, name: string) => {
    setDeleteDialog({
      isOpen: true,
      formatId: id,
      formatName: name || "this format",
    });
  };

  const closeDeleteDialog = () => {
    setDeleteDialog({ isOpen: false, formatId: null, formatName: "" });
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
    if (onSwitchToManageSettings) onSwitchToManageSettings();
    if (onEditFormat) onEditFormat(format);
  };

  // ── Helpers ───────────────────────────────────────────────────
  const getCategoryName = (category: any): string => {
    if (!category) return "Standard";
    if (typeof category === "object" && category !== null)
      return category.name || "Standard";
    return String(category);
  };

  const getCategoryBadgeClass = (category: any): string => {
    const cat = getCategoryName(category).toLowerCase();
    if (cat.includes("premium") || cat.includes("jacket"))
      return "bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100";
    if (cat.includes("special"))
      return "bg-cyan-50 text-cyan-700 border-cyan-200 hover:bg-cyan-100";
    return "bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200";
  };

  const formatDimensions = (format: AdFormat): string => {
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
    )
      return "As per requirement";
    if (format.area_sq_cm && format.area_sq_cm < 10) return "Flexible";
    return `${format.length_cm || 0}cm × ${format.width_cm || 0}cm`;
  };

  const formatArea = (format: AdFormat): string => {
    if (
      format.name?.toLowerCase().includes("jacket") ||
      format.name?.toLowerCase().includes("wrap")
    )
      return "Full wrap";
    if (
      format.format_type === "custom" ||
      (format.custom_dimensions && format.custom_dimensions.length > 0)
    )
      return "Calculated at booking";
    return format.area_sq_cm ? `${format.area_sq_cm} sq cm` : "";
  };

  const getBasePrice = (format: AdFormat): number => {
    return format.base_price || format.price || 0;
  };

  const formatPrice = (price: number): string => {
    if (!price || price <= 0) return "On request";
    return `₹${price.toLocaleString("en-IN")}`;
  };

  const formatPricePerSqCm = (format: AdFormat): string => {
    const price = getBasePrice(format);
    const isCustom =
      format.format_type === "custom" ||
      (format.custom_dimensions && format.custom_dimensions.length > 0);
    if (isCustom || !price || price <= 0) return "On request";
    const area = format.area_sq_cm || 1;
    return `₹${Math.round(price / area)} / sq cm`;
  };

  const getUniqueCategories = (): string[] => {
    const categories = new Set(formats.map((f) => getCategoryName(f.category)));
    return Array.from(categories);
  };

  // ── Loading State ─────────────────────────────────────────────
  if (loading) {
    return (
      <div
        className={`bg-white rounded-lg border border-slate-200 shadow-sm p-6 ${inter.className}`}
      >
        <div className="text-center py-12 text-slate-500">
          <div className="w-10 h-10 border-3 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          Loading formats...
        </div>
      </div>
    );
  }

  // ── Main Render ───────────────────────────────────────────────
  return (
    <>
      <div className={`space-y-6 ${inter.className}`}>
        {/* ─── Header Section ─── */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
                Format Library
              </h2>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Manage print and digital advertising specifications
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                placeholder="Search formats..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 w-full sm:w-64"
              />
            </div>

            {/* Type Filter */}
            <Select value={selectedType} onValueChange={setSelectedType}>
              <SelectTrigger className="w-full sm:w-36">
                <SelectValue placeholder="All Types" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="standard">Standard</SelectItem>
                <SelectItem value="custom">Custom</SelectItem>
              </SelectContent>
            </Select>

            {/* Category Filter */}
            <Select
              value={selectedCategory}
              onValueChange={setSelectedCategory}
            >
              <SelectTrigger className="w-full sm:w-40">
                <SelectValue placeholder="All Categories" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {getUniqueCategories().map((cat) => (
                  <SelectItem key={cat} value={cat.toLowerCase()}>
                    {cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* ─── Table Section ─── */}
        <div className="bg-white dark:bg-gray-900 rounded-lg border border-slate-200 dark:border-gray-800 shadow-sm overflow-hidden">
          <Table>
            <TableHeader className="bg-slate-50/50 dark:bg-gray-800/50">
              <TableRow>
                <TableHead className="w-[200px] font-medium text-slate-600 dark:text-slate-300">
                  Format Name
                </TableHead>
                <TableHead className="font-medium text-slate-600 dark:text-slate-300">
                  Ad Type
                </TableHead>
                <TableHead className="font-medium text-slate-600 dark:text-slate-300">
                  Category
                </TableHead>
                <TableHead className="w-[250px] font-medium text-slate-600 dark:text-slate-300">
                  Dimensions
                </TableHead>
                <TableHead className="text-right font-medium text-slate-600 dark:text-slate-300">
                  Pricing
                </TableHead>
                <TableHead className="text-center font-medium text-slate-600 dark:text-slate-300">
                  Status
                </TableHead>
                <TableHead className="text-right font-medium text-slate-600 dark:text-slate-300">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {filteredFormats.map((format, index) => {
                const basePrice = getBasePrice(format);
                const categoryName = getCategoryName(format.category);

                return (
                  <TableRow
                    key={format.id}
                    className="hover:bg-slate-50/50 dark:hover:bg-gray-800/50 transition-colors"
                  >
                    {/* Format Name */}
                    <TableCell className="font-medium text-slate-900 dark:text-white">
                      {format.name || (
                        <span className="text-slate-400 italic font-normal">
                          Custom
                        </span>
                      )}
                    </TableCell>

                    {/* Ad Type */}
                    <TableCell>
                      <Badge
                        variant="secondary"
                        className="bg-blue-50 text-blue-700 hover:bg-blue-100 border-blue-200 font-normal dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-800"
                      >
                        {format.format_type === "standard"
                          ? "Standard"
                          : "Custom"}
                      </Badge>
                    </TableCell>

                    {/* Category */}
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={`${getCategoryBadgeClass(format.category)} font-normal`}
                      >
                        {categoryName}
                      </Badge>
                    </TableCell>

                    {/* Dimensions */}
                    <TableCell>
                      <div className="flex items-start gap-3">
                        <div className="mt-0.5 p-1.5 rounded bg-slate-100 dark:bg-gray-800 text-slate-400 dark:text-gray-500">
                          <Ruler size={14} />
                        </div>
                        <div>
                          <p className="text-sm text-slate-900 dark:text-white">
                            {formatDimensions(format)}
                          </p>
                          {formatArea(format) && (
                            <p className="text-xs text-slate-500 dark:text-gray-400 mt-0.5">
                              {formatArea(format)}
                            </p>
                          )}
                        </div>
                      </div>
                    </TableCell>

                    {/* Pricing */}
                    <TableCell className="text-right">
                      <div className="flex flex-col items-end">
                        <span className="font-semibold text-slate-900 dark:text-white">
                          {formatPrice(basePrice)}
                        </span>
                        <span className="text-xs text-slate-500 dark:text-gray-400 mt-0.5">
                          {formatPricePerSqCm(format)}
                        </span>
                      </div>
                    </TableCell>

                    {/* Status */}
                    <TableCell className="text-center">
                      <div className="flex items-center justify-center gap-2">
                        <Switch defaultChecked />
                        <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                          Active
                        </span>
                      </div>
                    </TableCell>

                    {/* Actions */}
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-slate-400 hover:text-slate-600 dark:hover:text-white"
                          onClick={() => handleEdit(format)}
                        >
                          <Edit2 size={14} />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
                          onClick={() =>
                            openDeleteDialog(format.id, format.name || "")
                          }
                        >
                          <Trash2 size={14} />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>

          {/* Empty State */}
          {filteredFormats.length === 0 && !loading && (
            <div className="text-center py-16 px-6">
              <div className="w-16 h-16 bg-slate-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
                <Library className="w-8 h-8 text-slate-400 dark:text-gray-500" />
              </div>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
                No formats found
              </h3>
              <p className="text-sm text-slate-500 dark:text-gray-400">
                {searchQuery ||
                selectedType !== "all" ||
                selectedCategory !== "all"
                  ? "Try adjusting your filters"
                  : "Add formats in the Manage Settings tab"}
              </p>
            </div>
          )}

          {/* Footer */}
          <div className="flex items-center justify-between px-4 py-4 border-t border-slate-100 dark:border-gray-800 bg-slate-50/30 dark:bg-gray-900/50">
            <div className="flex items-center gap-4 text-sm text-slate-500 dark:text-gray-400">
              <span className="font-medium text-slate-700 dark:text-gray-300">
                Total Formats: {filteredFormats.length}
              </span>
              <span className="h-4 w-[1px] bg-slate-200 dark:bg-gray-700" />
              <span>
                Last updated:{" "}
                <span className="font-medium text-slate-700 dark:text-gray-300">
                  Today
                </span>
              </span>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                className="h-8 text-slate-500"
                disabled
              >
                Previous
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="h-8 text-slate-500"
                disabled
              >
                Next
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* ─── Delete Confirmation Dialog ─── */}
      {deleteDialog.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className={`bg-white dark:bg-gray-900 rounded-2xl shadow-2xl max-w-md w-full overflow-hidden ${inter.className}`}
          >
            {/* Dialog Header */}
            <div className="p-6 border-b border-gray-100 dark:border-gray-800">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-red-50 dark:bg-red-900/20 rounded-xl flex items-center justify-center flex-shrink-0">
                  <AlertCircle className="w-6 h-6 text-red-600 dark:text-red-400" />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    Delete Format
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                    This action cannot be undone
                  </p>
                </div>
              </div>
            </div>

            {/* Dialog Content */}
            <div className="p-6">
              <p className="text-sm text-gray-600 dark:text-gray-300">
                Are you sure you want to delete{" "}
                <span className="font-semibold text-gray-900 dark:text-white">
                  {deleteDialog.formatName}
                </span>
                ? All associated data will be permanently removed from the
                system.
              </p>
            </div>

            {/* Dialog Actions */}
            <div className="px-6 py-4 bg-gray-50 dark:bg-gray-800/50 border-t border-gray-100 dark:border-gray-800 flex items-center justify-end gap-3">
              <Button
                variant="outline"
                onClick={closeDeleteDialog}
                disabled={isDeleting}
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={handleDelete}
                disabled={isDeleting}
                className="flex items-center gap-2"
              >
                {isDeleting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Deleting...
                  </>
                ) : (
                  "Yes, delete"
                )}
              </Button>
            </div>
          </motion.div>
        </div>
      )}
    </>
  );
}