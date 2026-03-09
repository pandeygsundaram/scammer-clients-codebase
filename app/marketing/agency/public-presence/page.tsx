"use client";

import React, { useState, useMemo } from "react";
import { Search, Filter, LayoutGrid, List, Plus } from "lucide-react";
import { SocialMediaTopbar } from "@/components/workspace/social-media/SocialMediaTopbar";
import { ServiceCard } from "./components/ServiceCard";
import { ServiceDrawer } from "./components/ServiceDrawer";
import { ServiceViewDialog } from "./components/ServiceViewDialog";
import { DeleteConfirmDialog } from "./components/DeleteConfirmDialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { mockServices, categories } from "./data/mockServices";
import { Service, TabType, ViewMode } from "./types/service";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export default function ServicesPage() {
  const [services, setServices] = useState<Service[]>(mockServices);
  const [activeTab, setActiveTab] = useState<TabType>("services");
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All Categories");

  // Drawer state (for create/edit)
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [editingService, setEditingService] = useState<Service | null>(null);

  // View dialog state (for eye icon)
  const [viewDialog, setViewDialog] = useState<{
    open: boolean;
    service: Service | null;
  }>({
    open: false,
    service: null,
  });

  const [deleteDialog, setDeleteDialog] = useState<{
    open: boolean;
    service: Service | null;
  }>({
    open: false,
    service: null,
  });

  const filteredServices = useMemo(() => {
    return services.filter((service) => {
      const matchesSearch =
        service.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        service.platform.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory =
        selectedCategory === "All Categories" ||
        service.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [services, searchQuery, selectedCategory]);

  const handleCreateService = () => {
    setEditingService(null);
    setIsDrawerOpen(true);
  };

  const handleEditService = (service: Service) => {
    setEditingService(service);
    setIsDrawerOpen(true);
  };

  const handleViewService = (service: Service) => {
    setViewDialog({ open: true, service });
  };

  const handleDeleteService = (id: string) => {
    const service = services.find((s) => s.id === id);
    if (service) {
      setDeleteDialog({ open: true, service });
    }
  };

  const confirmDelete = () => {
    if (deleteDialog.service) {
      setServices(services.filter((s) => s.id !== deleteDialog.service!.id));
      toast.success(`"${deleteDialog.service.name}" has been deleted`);
      setDeleteDialog({ open: false, service: null });
    }
  };

  const handleToggleActive = (id: string, isActive: boolean) => {
    setServices(services.map((s) => (s.id === id ? { ...s, isActive } : s)));
    toast.success(isActive ? "Service activated" : "Service deactivated");
  };

  const handleSaveService = (serviceData: Partial<Service>) => {
    if (editingService) {
      // Update existing service
      setServices(
        services.map((s) =>
          s.id === editingService.id ? { ...s, ...serviceData } : s,
        ),
      );
      toast.success("Service updated successfully");
    } else {
      // Create new service
      const newService: Service = {
        id: Date.now().toString(),
        name: serviceData.name || "New Service",
        description: serviceData.description || "",
        category: serviceData.category || "Public Reputation",
        platform: serviceData.platform || "Custom",
        price: serviceData.price || 0,
        deliveryTime: serviceData.deliveryTime || "7d",
        addOns: 0,
        isActive: true,
        createdAt: new Date().toISOString().split("T")[0],
        ...serviceData,
      };
      setServices([newService, ...services]);
      toast.success("Service created successfully");
    }
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {/* Topbar - Fixed at top with sidebar offset */}
      <div className="fixed top-0 left-64 right-0 z-50">
        <SocialMediaTopbar />
      </div>

      {/* Scrollable content area with topbar offset */}
      <div className="flex-1 overflow-y-auto pt-16">
        <div className="max-w-[1400px] mx-auto p-6 space-y-6">
          {/* Header */}
          <div>
            <h1 className="text-3xl font-bold text-foreground">
              Services & Packages
            </h1>
            <p className="text-muted-foreground mt-1">
              Manage your services, packages, and bundles
            </p>
          </div>

          {/* Tabs */}
          <Tabs
            value={activeTab}
            onValueChange={(v) => setActiveTab(v as TabType)}
          >
            <TabsList className="bg-muted p-1 rounded-lg w-full max-w-md">
              <TabsTrigger value="services" className="flex-1 rounded-md">
                Services
              </TabsTrigger>
              <TabsTrigger value="packages" className="flex-1 rounded-md">
                Packages
              </TabsTrigger>
              <TabsTrigger value="bundles" className="flex-1 rounded-md">
                Bundles
              </TabsTrigger>
            </TabsList>

            <TabsContent value="services" className="mt-6 space-y-6">
              {/* Subheader with Add Button */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <p className="text-muted-foreground">
                  Individual service offerings
                </p>
                <button
                  onClick={handleCreateService}
                  className="flex items-center justify-center gap-2 px-4 py-2.5 bg-destructive text-destructive-foreground rounded-lg font-medium hover:bg-destructive/90 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  Add New Service
                </button>
              </div>

              {/* Search & Filters */}
              <div className="flex flex-col lg:flex-row gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <Input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search services by name or platform..."
                    className="pl-10 bg-card border-border"
                  />
                </div>

                <div className="flex gap-3">
                  <Select
                    value={selectedCategory}
                    onValueChange={setSelectedCategory}
                  >
                    <SelectTrigger className="w-[180px] bg-card">
                      <Filter className="w-4 h-4 mr-2 text-muted-foreground" />
                      <SelectValue placeholder="All Categories" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((cat) => (
                        <SelectItem key={cat} value={cat}>
                          {cat}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <div className="flex border border-border rounded-lg overflow-hidden">
                    <button
                      onClick={() => setViewMode("grid")}
                      className={cn(
                        "p-2.5 transition-colors",
                        viewMode === "grid"
                          ? "bg-muted text-foreground"
                          : "text-muted-foreground hover:bg-muted/50",
                      )}
                      aria-label="Grid view"
                    >
                      <LayoutGrid className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => setViewMode("list")}
                      className={cn(
                        "p-2.5 transition-colors",
                        viewMode === "list"
                          ? "bg-muted text-foreground"
                          : "text-muted-foreground hover:bg-muted/50",
                      )}
                      aria-label="List view"
                    >
                      <List className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Services Grid */}
              <div
                className={cn(
                  "grid gap-6",
                  viewMode === "grid"
                    ? "grid-cols-1 md:grid-cols-2 xl:grid-cols-3"
                    : "grid-cols-1",
                )}
              >
                {filteredServices.map((service) => (
                  <ServiceCard
                    key={service.id}
                    service={service}
                    viewMode={viewMode}
                    onEdit={handleEditService}
                    onDelete={handleDeleteService}
                    onToggleActive={handleToggleActive}
                    onView={handleViewService}
                  />
                ))}
              </div>

              {filteredServices.length === 0 && (
                <div className="text-center py-12">
                  <p className="text-muted-foreground">
                    No services found matching your criteria.
                  </p>
                </div>
              )}
            </TabsContent>

            <TabsContent value="packages" className="mt-6">
              <div className="text-center py-12">
                <p className="text-muted-foreground">
                  Package management coming soon.
                </p>
              </div>
            </TabsContent>

            <TabsContent value="bundles" className="mt-6">
              <div className="text-center py-12">
                <p className="text-muted-foreground">
                  Bundle management coming soon.
                </p>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>

      {/* Drawer for Create/Edit */}
      <ServiceDrawer
        isOpen={isDrawerOpen}
        onClose={() => {
          setIsDrawerOpen(false);
          setEditingService(null);
        }}
        service={editingService}
        onSave={handleSaveService}
      />

      {/* View Dialog for Eye Icon */}
      <ServiceViewDialog
        isOpen={viewDialog.open}
        onClose={() => setViewDialog({ open: false, service: null })}
        service={viewDialog.service}
        onEdit={handleEditService}
      />

      {/* Delete Confirmation */}
      <DeleteConfirmDialog
        isOpen={deleteDialog.open}
        onClose={() => setDeleteDialog({ open: false, service: null })}
        onConfirm={confirmDelete}
        serviceName={deleteDialog.service?.name || ""}
      />
    </div>
  );
}
