// components/workspace/social-media/PackageManagementSection.tsx

"use client";

import { useState, useCallback } from "react";
import {
  Plus,
  Search,
  Grid,
  List,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Package } from "@/types/package";
import { PackageCard } from "@/components/workspace/social-media/PackageCard";
import { PackageDrawer } from "@/components/workspace/social-media/PackageDrawer";
import { useSocialMediaPackages } from "@/hooks/use-social-media-packages";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

export function PackageManagementSection() {
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerMode, setDrawerMode] = useState<"create" | "edit">("create");
  const [selectedPackage, setSelectedPackage] = useState<Package | null>(null);
  const { toast } = useToast();

  const {
    packages,
    platforms,
    isLoading,
    error,
    refetch,
    createPackage,
    updatePackage,
    deletePackage,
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
        toast({ title: "Package deleted", description: `${pkg.name} has been deleted.` });
      } catch (e) {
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
        toast({ title: "Package created", description: `${data.name} created successfully.` });
      } else if (selectedPackage) {
        await updatePackage(selectedPackage.id, data);
        toast({ title: "Package updated", description: `${data.name} updated successfully.` });
      }
      setDrawerOpen(false);
    } catch (e) {
      toast({
        title: "Error",
        description: `Failed to ${drawerMode} package`,
        variant: "destructive",
      });
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Package Management</h2>
          <p className="text-sm text-slate-500">
            Create and manage your multi-platform service packages
          </p>
        </div>
        <Button
          onClick={handleCreatePackage}
          disabled={isLoading}
          className="gap-2 bg-[#4880FF] hover:bg-[#3b6ed6] text-white rounded-xl h-9 px-4 text-sm font-semibold shadow-sm shadow-blue-500/20"
        >
          <Plus className="w-4 h-4" />
          Create New Package
        </Button>
      </div>

      {/* Error */}
      {error && (
        <Alert variant="destructive">
          <AlertDescription>
            {error.message}
            <Button variant="outline" size="sm" onClick={refetch} className="ml-3">
              Retry
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {/* Toolbar */}
      {!isLoading && packages.length > 0 && (
        <div className="flex items-center justify-between p-3 bg-white rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 pl-2">
              <span className="w-2 h-2 rounded-full bg-[#4880FF]" />
              <span className="text-sm font-semibold text-slate-700">
                {packages.length} Total
              </span>
            </div>
            <div className="relative w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input
                placeholder="Search packages..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 h-9 bg-slate-50 border-0 text-sm"
              />
            </div>
          </div>
          <div className="flex items-center gap-1 bg-slate-100/60 rounded-lg p-1">
            <Button
              variant={viewMode === "grid" ? "secondary" : "ghost"}
              size="sm"
              onClick={() => setViewMode("grid")}
              className="gap-1.5 h-7 px-3"
            >
              <Grid className="w-3.5 h-3.5" />
              <span className="hidden sm:inline text-xs">Grid</span>
            </Button>
            <Button
              variant={viewMode === "list" ? "secondary" : "ghost"}
              size="sm"
              onClick={() => setViewMode("list")}
              className="gap-1.5 h-7 px-3"
            >
              <List className="w-3.5 h-3.5" />
              <span className="hidden sm:inline text-xs">List</span>
            </Button>
          </div>
        </div>
      )}

      {/* Loading */}
      {isLoading && (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="w-7 h-7 animate-spin text-[#4880FF]" />
          <span className="ml-3 text-slate-500 text-sm">Loading packages...</span>
        </div>
      )}

      {/* Packages */}
      {!isLoading && (
        <>
          <div
            className={cn(
              "grid gap-5",
              viewMode === "grid"
                ? "grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
                : "grid-cols-1"
            )}
          >
            {filteredPackages.map((pkg) => (
              <PackageCard
                key={pkg.id}
                package_={pkg}
                onEdit={handleEditPackage}
                onDelete={handleDeletePackage}
              />
            ))}
          </div>

          {filteredPackages.length === 0 && (
            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
              <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
                <Plus className="w-8 h-8 text-slate-300" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">
                {searchQuery ? "No packages found" : "No Packages Yet"}
              </h3>
              <p className="text-slate-500 text-sm mb-4">
                {searchQuery
                  ? `No packages match "${searchQuery}"`
                  : "Create your first package to start offering services to producers."}
              </p>
              {!searchQuery && (
                <Button
                  onClick={handleCreatePackage}
                  className="bg-[#4880FF] hover:bg-[#3b6ed6] text-white gap-2"
                >
                  <Plus className="w-4 h-4" />
                  Create Your First Package
                </Button>
              )}
              {searchQuery && (
                <Button variant="outline" onClick={() => setSearchQuery("")}>
                  Clear Search
                </Button>
              )}
            </div>
          )}
        </>
      )}

      {/* Package Drawer */}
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