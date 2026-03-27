"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
// FONT_DISABLED import { Inter } from "next/font/google";
import { Search, Edit2, Trash2, Ruler, Library, AlertCircle, Newspaper } from "lucide-react";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { adFormatsAPI, AdFormat } from "@/lib/api/adFormats";
import { API_ENDPOINTS, getAuthToken } from "@/lib/api/config";
import toast from "react-hot-toast";

const inter = Inter({ subsets: ["latin"], weight: ["300", "400", "500", "600", "700"] });

type MediaType = "newsagency" | "magazine";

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
  // ── Active state: keyed by format id, seeded from format.is_active ──
  const [activeStates, setActiveStates] = useState<Record<string | number, boolean>>({});
  // Track which toggles are mid-request so we can show a loading state
  const [togglingIds, setTogglingIds] = useState<Set<string | number>>(new Set());
  const [deleteDialog, setDeleteDialog] = useState<DeleteDialogState>({
    isOpen: false, formatId: null, formatName: "",
  });
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => { loadFormats(); }, [refreshTrigger]);
  useEffect(() => { filterFormats(); }, [searchQuery, selectedType, selectedCategory, formats]);

  const loadFormats = async () => {
    try {
      setLoading(true);
      const data = await adFormatsAPI.getAll(mediaType);
      setFormats(data);
      setFilteredFormats(data);
      // ── Seed active state from backend is_active field ──
      const states: Record<string | number, boolean> = {};
      data.forEach((f) => {
        // is_active may be undefined if backend doesn't return it yet — default true
        states[f.id] = (f as any).is_active !== false;
      });
      setActiveStates(states);
    } catch {
      toast.error("Failed to load formats");
    } finally {
      setLoading(false);
    }
  };

  const filterFormats = () => {
    let filtered = [...formats];
    if (searchQuery) filtered = filtered.filter(
      (f) => f.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
             getCategoryName(f.category).toLowerCase().includes(searchQuery.toLowerCase())
    );
    if (selectedType !== "all") filtered = filtered.filter(
      (f) => (f.format_type || "").toLowerCase() === selectedType.toLowerCase()
    );
    if (selectedCategory !== "all") filtered = filtered.filter(
      (f) => getCategoryName(f.category).toLowerCase() === selectedCategory.toLowerCase()
    );
    setFilteredFormats(filtered);
  };

  // ── Toggle active state and PATCH to backend ──────────────────
  const toggleActive = async (id: string | number) => {
    const newValue = !activeStates[id];

    // Optimistic update
    setActiveStates((prev) => ({ ...prev, [id]: newValue }));
    setTogglingIds((prev) => new Set(prev).add(id));

    try {
      const token = await getAuthToken();
      const fd = new FormData();
      fd.append("is_active", newValue.toString());

      const response = await fetch(API_ENDPOINTS.adFormat.update(id), {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}` },
        body: fd,
      });

      if (!response.ok) {
        // Revert on failure
        setActiveStates((prev) => ({ ...prev, [id]: !newValue }));
        const err = await response.json().catch(() => ({}));
        toast.error(err.message || err.detail || "Failed to update status");
      }
      // No success toast — toggle UX should be silent
    } catch (error) {
      // Revert on network failure
      setActiveStates((prev) => ({ ...prev, [id]: !newValue }));
      toast.error("Network error — status not saved");
    } finally {
      setTogglingIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
  };

  const openDeleteDialog = (id: string | number, name: string) =>
    setDeleteDialog({ isOpen: true, formatId: id, formatName: name || "this format" });
  const closeDeleteDialog = () =>
    setDeleteDialog({ isOpen: false, formatId: null, formatName: "" });

  const handleDelete = async () => {
    if (!deleteDialog.formatId) return;
    setIsDeleting(true);
    try {
      await adFormatsAPI.delete(deleteDialog.formatId);
      toast.success("Format deleted successfully");
      await loadFormats();
      closeDeleteDialog();
    } catch {
      toast.error("Failed to delete format");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleEdit = (format: AdFormat) => {
    if (onSwitchToManageSettings) onSwitchToManageSettings();
    if (onEditFormat) onEditFormat(format);
  };

  const getCategoryName = (category: any): string => {
    if (!category) return "Standard";
    if (typeof category === "object") return category.name || "Standard";
    return String(category);
  };

  const getCategoryStyle = (category: any) => {
    const cat = getCategoryName(category).toLowerCase();
    if (cat.includes("premium") || cat.includes("jacket"))
      return "bg-amber-50 text-amber-700 border border-amber-300 rounded-full px-3 py-0.5 text-xs font-[700]";
    if (cat.includes("special"))
      return "bg-cyan-50 text-cyan-700 border border-cyan-300 rounded-full px-3 py-0.5 text-xs font-[700]";
    return "bg-[#F8FAFC] text-[#45556C] border border-slate-300 rounded-full px-3 py-0.5 text-xs font-[700]";
  };

  const getAdTypeBadgeStyle = () =>
    "bg-[#EFF6FF] text-blue-600 border border-blue-300 rounded-full px-2 py-0.5 text-[12px] font-[700]";

  const formatDimensions = (format: AdFormat): string => {
    if (format.name?.toLowerCase().includes("jacket") || format.name?.toLowerCase().includes("wrap")) {
      return format.name?.includes("Front") ? "Front cover wrap"
           : format.name?.includes("Back") ? "Back cover wrap"
           : "Full wrap coverage";
    }
    if ((format.format_type || "").toLowerCase() === "custom") return "As per requirement";
    if (format.area_sq_cm && format.area_sq_cm < 10) return "Flexible";
    return `${format.length_cm || 0}cm × ${format.width_cm || 0}cm`;
  };

  const formatArea = (format: AdFormat): string => {
    if (format.name?.toLowerCase().includes("jacket") || format.name?.toLowerCase().includes("wrap")) return "";
    if ((format.format_type || "").toLowerCase() === "custom") return "";
    return format.area_sq_cm ? `${format.area_sq_cm} sq cm` : "";
  };

  const getBasePrice = (format: AdFormat): number => format.base_price || format.price || 0;

  const formatPrice = (price: number): string => {
    if (!price || price <= 0) return "On request";
    return `₹${price.toLocaleString("en-IN")}`;
  };

  const formatPricePerSqCm = (format: AdFormat): string => {
    const price = getBasePrice(format);
    if ((format.format_type || "").toLowerCase() === "custom" || !price || price <= 0 || !format.area_sq_cm) return "";
    return `₹${Math.round(price / format.area_sq_cm)} / sq cm`;
  };

  const getUniqueCategories = (): string[] =>
    Array.from(new Set(formats.map((f) => getCategoryName(f.category))));

  if (loading) {
    return (
      <div className={`bg-white rounded-2xl border border-slate-200 shadow-sm p-8 ${inter.className}`}>
        <div className="text-center py-12 text-slate-500">
          <div className="w-10 h-10 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm">Loading formats...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className={`bg-white dark:bg-gray-900 rounded-2xl border border-slate-200 dark:border-gray-800 shadow-sm overflow-hidden [&_th]:font-semibold ${inter.className}`}>

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 px-4 py-4">
          <div className="flex items-center gap-4">
            <div className="w-6 h-6 flex items-center justify-center shrink-0">
              <Newspaper className="w-6 h-6 text-slate-500 dark:text-gray-400" />
            </div>
            <div>
              <h2 className="text-[18px] font-semibold text-slate-900 dark:text-white leading-snug">
                Format Library
              </h2>
              <p className="text-[14px] font-normal text-[#62748E] dark:text-slate-400 mt-0.5">
                Manage print and digital advertising specifications
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                placeholder="Search formats..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 h-10 w-64 text-sm border border-slate-200 rounded-md bg-white shadow-sm focus-visible:ring-0 focus:ring-0 focus:border-blue-500 hover:border-blue-400 transition-colors"
              />
            </div>
            <div className="h-6 w-px bg-slate-200 mx-1" />
            <Select value={selectedType} onValueChange={setSelectedType}>
              <SelectTrigger className="h-10 w-40 text-sm border border-slate-200 rounded-md bg-white shadow-sm focus:ring-0 focus-visible:ring-0">
                <SelectValue placeholder="All Types" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="standard">Standard</SelectItem>
                <SelectItem value="custom">Custom</SelectItem>
              </SelectContent>
            </Select>
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="h-10 w-40 text-sm border border-slate-200 rounded-md bg-white shadow-sm focus:ring-0 focus-visible:ring-0">
                <SelectValue placeholder="All Categories" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {getUniqueCategories().map((cat) => (
                  <SelectItem key={cat} value={cat.toLowerCase()}>{cat}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="border-t border-slate-200 dark:border-gray-800" />

        {/* Table */}
        <Table>
          <TableHeader className="bg-slate-100/40 dark:bg-gray-800/50">
            <TableRow className="border-slate-100 dark:border-gray-800">
              <TableHead className="py-2 text-[#45556C] !font-bold pl-5 text-[14px]">Format Name</TableHead>
              <TableHead className="py-2 text-[#45556C] !font-bold text-[14px]">Ad Type</TableHead>
              <TableHead className="py-2 text-[#45556C] !font-bold text-[14px]">Category</TableHead>
              <TableHead className="py-2 text-[#45556C] !font-bold text-[14px] w-[220px]">Dimensions</TableHead>
              <TableHead className="py-2 text-[#45556C] !font-bold text-[14px] text-right">Pricing</TableHead>
              <TableHead className="py-2 text-[#45556C] !font-bold text-[14px] text-center">Status</TableHead>
              <TableHead className="py-2 text-[#45556C] !font-bold text-[14px] text-right pr-10">Actions</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {filteredFormats.map((format) => {
              const basePrice = getBasePrice(format);
              const isActive = activeStates[format.id] ?? true;
              const isToggling = togglingIds.has(format.id);
              const perSqCm = formatPricePerSqCm(format);
              const area = formatArea(format);

              return (
                <TableRow
                  key={format.id}
                  className="border-b border-slate-100 dark:border-gray-800 hover:bg-slate-50/60 dark:hover:bg-gray-800/40 transition-colors"
                >
                  <TableCell className="py-2 pl-6">
                    <span className="text-[14px] font-medium text-slate-900 dark:text-white">
                      {format.name || <span className="text-[14px] font-medium text-slate-900 dark:text-white ">Custom Sized Ad</span>}
                    </span>
                  </TableCell>

                  <TableCell className="py-2">
                    <span className={getAdTypeBadgeStyle()}>
                      {(format.format_type || "").toLowerCase() === "standard" ? "Standard" : "Custom"}
                    </span>
                  </TableCell>

                  <TableCell className="py-2">
                    <span className={getCategoryStyle(format.category)}>
                      {getCategoryName(format.category)}
                    </span>
                  </TableCell>

                  <TableCell className="py-2">
                    <div className="flex items-start gap-2">
                      <Ruler size={14} className="mt-0.5 text-slate-400 flex-shrink-0" />
                      <div>
                        <p className="text-[14px] text-[#314158] dark:text-white font-medium leading-tight">
                          {formatDimensions(format)}
                        </p>
                        {area && (
                          <p className="text-[12px] text-slate-500 dark:text-gray-500 mt-0.5">{area}</p>
                        )}
                      </div>
                    </div>
                  </TableCell>

                  <TableCell className="py-2 text-right">
                    <p className="text-[14px] font-semibold text-slate-800 dark:text-white leading-tight">
                      {formatPrice(basePrice)}
                    </p>
                    {perSqCm && (
                      <p className="text-[12px] text-slate-500 dark:text-gray-500 mt-0.5">{perSqCm}</p>
                    )}
                  </TableCell>

                  {/* Status — wired to is_active via PATCH */}
                  <TableCell className="py-2 text-center">
                    <div className="flex items-center justify-center gap-2">
                      <Switch
                        checked={isActive}
                        onCheckedChange={() => toggleActive(format.id)}
                        disabled={isToggling}
                        className={[
                          isActive
                            ? "data-[state=checked]:bg-emerald-500"
                            : "data-[state=unchecked]:bg-slate-300",
                          isToggling ? "opacity-60 cursor-not-allowed" : "",
                        ].join(" ")}
                      />
                      <span className={`text-[13px] font-medium w-14 ${isActive ? "text-emerald-600" : "text-slate-400"}`}>
                        {isToggling ? (
                          <span className="inline-flex items-center gap-1">
                            <span className="w-3 h-3 border border-current border-t-transparent rounded-full animate-spin" />
                          </span>
                        ) : isActive ? "Active" : "Inactive"}
                      </span>
                    </div>
                  </TableCell>

                  <TableCell className="py-2 text-right pr-6">
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        variant="ghost" size="icon"
                        className="h-8 w-8 text-slate-800 hover:text-slate-600 hover:bg-slate-100 rounded-lg"
                        onClick={() => handleEdit(format)}
                      >
                        <Edit2 size={14} />
                      </Button>
                      <Button
                        variant="ghost" size="icon"
                        className="h-8 w-8 text-slate-800 hover:text-red-500 hover:bg-red-50 rounded-lg"
                        onClick={() => openDeleteDialog(format.id, format.name || "")}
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

        {filteredFormats.length === 0 && !loading && (
          <div className="text-center py-16 px-6">
            <div className="w-14 h-14 bg-slate-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-3">
              <Library className="w-7 h-7 text-slate-400" />
            </div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-1">No formats found</h3>
            <p className="text-xs text-slate-500">
              {searchQuery || selectedType !== "all" || selectedCategory !== "all"
                ? "Try adjusting your filters"
                : "Add formats in the Manage Settings tab"}
            </p>
          </div>
        )}

        <div className="flex items-center justify-between px-6 py-4 border-t border-slate-100 dark:border-gray-800 bg-white dark:bg-gray-900">
          <div className="flex items-center gap-4 text-[13px] text-slate-500">
            <span>Total Formats: <span className="font-bold text-slate-800 dark:text-gray-300">{filteredFormats.length}</span></span>
            <span className="h-4 w-px bg-slate-200 dark:bg-gray-700" />
            <span>Last updated: <span className="font-bold text-slate-800 dark:text-gray-300">Today</span></span>
          </div>
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="sm" className="h-8 text-[13px] text-slate-400 px-3" disabled>Previous</Button>
            <Button variant="ghost" size="sm" className="h-8 text-[13px] text-slate-400 px-3" disabled>Next</Button>
          </div>
        </div>
      </div>

      {/* Delete Dialog */}
      {deleteDialog.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className={`bg-white dark:bg-gray-900 rounded-2xl shadow-2xl max-w-md w-full overflow-hidden ${inter.className}`}
          >
            <div className="p-6 border-b border-gray-100 dark:border-gray-800">
              <div className="flex items-start gap-4">
                <div className="w-11 h-11 bg-red-50 rounded-xl flex items-center justify-center flex-shrink-0">
                  <AlertCircle className="w-5 h-5 text-red-600" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-gray-900 dark:text-white">Delete Format</h3>
                  <p className="text-xs text-gray-500 mt-0.5">This action cannot be undone</p>
                </div>
              </div>
            </div>
            <div className="p-6">
              <p className="text-sm text-gray-600 dark:text-gray-300">
                Are you sure you want to delete{" "}
                <span className="font-semibold text-gray-900 dark:text-white">{deleteDialog.formatName}</span>?
                All associated data will be permanently removed.
              </p>
            </div>
            <div className="px-6 py-4 bg-gray-50 dark:bg-gray-800/50 border-t border-gray-100 dark:border-gray-800 flex justify-end gap-3">
              <Button variant="outline" size="sm" onClick={closeDeleteDialog} disabled={isDeleting}>Cancel</Button>
              <Button variant="destructive" size="sm" onClick={handleDelete} disabled={isDeleting} className="flex items-center gap-2">
                {isDeleting
                  ? <><div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />Deleting...</>
                  : "Yes, delete"}
              </Button>
            </div>
          </motion.div>
        </div>
      )}
    </>
  );
}