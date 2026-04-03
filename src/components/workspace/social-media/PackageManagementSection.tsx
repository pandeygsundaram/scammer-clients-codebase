// components/workspace/social-media/PackageManagementSection.tsx
// Design: exact match Doc 11 (PackageManagement mock) + Doc 4 integration

"use client";

import { useState, useCallback } from "react";
import {
  Plus, Search, Grid3x3, List, Loader2, AlertTriangle,
  IndianRupee, Youtube, Facebook, Instagram, Twitter, Linkedin,
  Eye, EyeOff, Pencil, Trash2, Calendar,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Package, PlatformType } from "@/types/package";
import { PackageCard } from "@/components/workspace/social-media/PackageCard";
import { PackageDrawer } from "@/components/workspace/social-media/PackageDrawer";
import { useSocialMediaPackages } from "@/hooks/use-social-media-packages";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";

type ViewMode = "grid" | "list";

export function PackageManagementSection() {
  const [searchQuery, setSearchQuery]     = useState("");
  const [viewMode, setViewMode]           = useState<ViewMode>("grid");
  const [drawerOpen, setDrawerOpen]       = useState(false);
  const [drawerMode, setDrawerMode]       = useState<"create" | "edit">("create");
  const [selectedPackage, setSelectedPackage] = useState<Package | null>(null);
  const { toast } = useToast();

  const {
    packages, isLoading, error, refetch,
    createPackage, updatePackage, deletePackage,
  } = useSocialMediaPackages();

  const filteredPackages = packages.filter(
    (pkg) =>
      pkg.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      pkg.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleCreatePackage = () => {
    setSelectedPackage(null);
    setDrawerMode("create");
    setDrawerOpen(true);
  };

  const handleEditPackage = useCallback((pkg: Package) => {
    setSelectedPackage(pkg);
    setDrawerMode("edit");
    setDrawerOpen(true);
  }, []);

  const handleDeletePackage = useCallback(
    async (pkg: Package) => {
      try {
        await deletePackage(pkg.id);
        toast({ title: "Package Deleted ✓", description: `"${pkg.name}" has been removed successfully.` });
      } catch {
        toast({ title: "Error", description: "Failed to delete package", variant: "destructive" });
      }
    },
    [deletePackage, toast]
  );

  const handleSavePackage = async (
    data: Omit<Package, "id" | "createdAt" | "updatedAt">
  ) => {
    try {
      if (drawerMode === "create") {
        await createPackage(data);
        toast({ title: "Package Created ✓", description: `"${data.name}" created successfully.` });
      } else if (selectedPackage) {
        await updatePackage(selectedPackage.id, data);
        toast({ title: "Package Updated ✓", description: `"${data.name}" updated successfully.` });
      }
      setDrawerOpen(false);
    } catch {
      toast({ title: "Error", description: `Failed to ${drawerMode} package`, variant: "destructive" });
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 font-sans">

      {/* ── Header (Doc 11 exact) ── */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl md:text-2xl text-slate-900 font-bold tracking-tight mb-0.5">
            Package Management
          </h1>
          <p className="text-slate-500 font-medium text-sm">
            Create and manage your multi-platform service packages
          </p>
        </div>
        <Button
          onClick={handleCreatePackage}
          disabled={isLoading}
          className="bg-[#4880FF] text-white hover:bg-[#4880FF]/90 shadow-lg shadow-[#4880FF]/20 font-bold h-10 px-5 rounded-xl transition-all hover:scale-[1.02] active:scale-[0.98] text-sm"
        >
          <Plus className="w-4 h-4 mr-2" />
          Create New Package
        </Button>
      </div>

      {/* ── Error ── */}
      {error && (
        <Alert variant="destructive" className="rounded-xl">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription className="flex items-center justify-between">
            <span>{error.message}</span>
            <Button variant="outline" size="sm" onClick={refetch} className="ml-3 h-7">
              Retry
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {/* ── Toolbar (Doc 11 exact — plain input, not shadcn) ── */}
      {!isLoading && packages.length > 0 && (
        <div className="bg-white p-2 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          {/* Total count */}
          <div className="hidden md:block pl-4 pr-6 py-2 border-r border-slate-100">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-700">
              <div className="w-2 h-2 rounded-full bg-[#4880FF]" />
              Total Packages: <span className="text-slate-900">{packages.length}</span>
            </div>
          </div>

          {/* Search */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search packages..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border-0 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#4880FF]/20 transition-all font-medium text-sm"
            />
          </div>

          {/* View toggle (Doc 11 exact) */}
          <div className="flex items-center gap-1 bg-slate-100/50 p-1 rounded-lg border border-slate-100">
            <button
              onClick={() => setViewMode("grid")}
              className={`px-3 py-1.5 rounded-md transition-all flex items-center gap-2 text-xs font-bold ${
                viewMode === "grid"
                  ? "bg-white text-[#4880FF] shadow-sm ring-1 ring-slate-200"
                  : "text-slate-500 hover:text-slate-700"
              }`}
            >
              <Grid3x3 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Grid</span>
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={`px-3 py-1.5 rounded-md transition-all flex items-center gap-2 text-xs font-bold ${
                viewMode === "list"
                  ? "bg-white text-[#4880FF] shadow-sm ring-1 ring-slate-200"
                  : "text-slate-500 hover:text-slate-700"
              }`}
            >
              <List className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">List</span>
            </button>
          </div>
        </div>
      )}

      {/* ── Loading ── */}
      {isLoading && (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-7 h-7 animate-spin text-[#4880FF]" />
          <span className="ml-3 text-slate-500 text-sm font-medium">Loading packages...</span>
        </div>
      )}

      {/* ── Grid view (Doc 11 exact) ── */}
      {!isLoading && viewMode === "grid" && filteredPackages.length > 0 && (
        <motion.div
          layout
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
        >
          <AnimatePresence mode="popLayout">
            {filteredPackages.map((pkg) => (
              <PackageCard
                key={pkg.id}
                package_={pkg}
                onEdit={handleEditPackage}
                onDelete={handleDeletePackage}
              />
            ))}
          </AnimatePresence>
        </motion.div>
      )}

      {/* ── List view (Doc 11 exact) ── */}
      {!isLoading && viewMode === "list" && filteredPackages.length > 0 && (
        <div className="space-y-4">
          <AnimatePresence mode="popLayout">
            {filteredPackages.map((pkg) => {
              const isActive = pkg.status === "active";
              const activePlatforms = (
                Object.entries(pkg.platforms) as [PlatformType, boolean][]
              ).filter(([, enabled]) => enabled).map(([p]) => p);

              return (
                <motion.div
                  key={pkg.id}
                  layout
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.2 }}
                  className={`p-5 rounded-xl border transition-all hover:shadow-md ${
                    isActive ? "bg-white border-slate-200" : "bg-slate-50 border-slate-200 opacity-60"
                  }`}
                >
                  <div className="flex items-center gap-6">
                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg text-slate-900 font-bold truncate">{pkg.name}</h3>
                        <span className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider shrink-0 border ${
                          isActive
                            ? "bg-green-50 text-green-600 border-green-200"
                            : "bg-slate-100 text-slate-500 border-slate-200"
                        }`}>
                          {isActive ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                          {isActive ? "Active" : "Hidden"}
                        </span>
                      </div>
                      <p className="text-sm text-slate-600 font-medium line-clamp-1 mb-4">{pkg.description}</p>

                      {/* Platform icons row (Doc 11 list view) */}
                      <div className="flex items-center gap-8">
                        {pkg.platforms.youtube && (
                          <div className="flex items-center gap-3">
                            <Youtube className="w-5 h-5 text-red-600" />
                            <div className="flex flex-col">
                              <span className="text-xs font-bold text-slate-900">YouTube</span>
                              <span className="text-[10px] text-slate-500 font-medium">
                                {pkg.youtubeContent.onDemand ? "Unlimited" : `${pkg.youtubeContent.totalCount} videos`}
                              </span>
                            </div>
                          </div>
                        )}
                        {pkg.platforms.meta && (
                          <div className="flex items-center gap-3">
                            <Instagram className="w-5 h-5 text-pink-600" />
                            <div className="flex flex-col">
                              <span className="text-xs font-bold text-slate-900">Meta</span>
                              <span className="text-[10px] text-slate-500 font-medium">
                                {pkg.metaContent.onDemand ? "Demand" : `${pkg.metaContent.totalCount} posts`}
                              </span>
                            </div>
                          </div>
                        )}
                        {pkg.platforms.twitter && (
                          <div className="flex items-center gap-3">
                            <Twitter className="w-5 h-5 text-slate-900" />
                            <div className="flex flex-col">
                              <span className="text-xs font-bold text-slate-900">X (Twitter)</span>
                              <span className="text-[10px] text-slate-500 font-medium">
                                {pkg.twitterContent.onDemand ? "Demand" : `${pkg.twitterContent.totalCount} tweets`}
                              </span>
                            </div>
                          </div>
                        )}
                        {pkg.platforms.linkedin && (
                          <div className="flex items-center gap-3">
                            <Linkedin className="w-5 h-5 text-blue-700" />
                            <div className="flex flex-col">
                              <span className="text-xs font-bold text-slate-900">LinkedIn</span>
                              <span className="text-[10px] text-slate-500 font-medium">
                                {pkg.linkedInContent.onDemand ? "Demand" : `${pkg.linkedInContent.totalCount} posts`}
                              </span>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Price */}
                    <div className="text-right shrink-0">
                      <div className="flex items-baseline gap-1 mb-1 justify-end">
                        <IndianRupee className="w-5 h-5 text-green-600" />
                        <span className="text-2xl text-slate-900 font-bold">
                          {pkg.price.toLocaleString("en-IN")}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 font-medium">per package</p>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2 shrink-0">
                      <button
                        onClick={() => handleEditPackage(pkg)}
                        className="bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 h-9 w-9 p-0 flex items-center justify-center rounded-xl transition-colors"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeletePackage(pkg)}
                        className="bg-red-50 border border-red-200 text-red-600 hover:bg-red-100 h-9 w-9 p-0 flex items-center justify-center rounded-xl transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      {/* ── Empty: no packages (Doc 11 exact) ── */}
      {!isLoading && packages.length === 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center py-16"
        >
          <div className="w-20 h-20 bg-gradient-to-br from-[#4880FF]/10 to-[#E63946]/10 rounded-full flex items-center justify-center mx-auto mb-4">
            <Plus className="w-10 h-10 text-slate-400" />
          </div>
          <h3 className="text-xl text-slate-900 font-bold mb-2">No Packages Yet</h3>
          <p className="text-slate-600 mb-6 max-w-md mx-auto font-medium text-sm">
            Create your first multi-platform service package to start offering comprehensive digital marketing solutions
          </p>
          <Button
            onClick={handleCreatePackage}
            className="bg-[#4880FF] text-white hover:bg-[#4880FF]/90 font-bold rounded-xl shadow-lg shadow-[#4880FF]/20"
          >
            <Plus className="w-4 h-4 mr-2" />
            Create Your First Package
          </Button>
        </motion.div>
      )}

      {/* ── Empty: no search results (Doc 11 exact) ── */}
      {!isLoading && packages.length > 0 && filteredPackages.length === 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-16"
        >
          <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Search className="w-10 h-10 text-slate-400" />
          </div>
          <h3 className="text-xl text-slate-900 font-bold mb-2">No Packages Found</h3>
          <p className="text-slate-600 mb-6 font-medium text-sm">
            No packages match your search for &quot;{searchQuery}&quot;
          </p>
          <Button
            onClick={() => setSearchQuery("")}
            variant="outline"
            className="bg-white border-slate-300 text-slate-700 hover:bg-slate-50 font-semibold rounded-xl"
          >
            Clear Search
          </Button>
        </motion.div>
      )}

      {/* ── Drawer ── */}
      <PackageDrawer
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        package_={selectedPackage}
        onSave={handleSavePackage}
        mode={drawerMode}
      />
    </div>
  );
}
