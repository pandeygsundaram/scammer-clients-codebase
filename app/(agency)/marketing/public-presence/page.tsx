"use client";
import { motion } from "framer-motion";
import React, { useState, useMemo, useEffect, useCallback } from "react";
import { Search, Filter, LayoutGrid, List, Plus, Settings, Tag, DollarSign, Globe } from "lucide-react";
import { SocialMediaTopbar } from "@/components/workspace/social-media/SocialMediaTopbar";
import { ServiceCard } from "./components/ServiceCard";
import { ServiceDrawer } from "./components/ServiceDrawer";
import { ServiceViewDialog } from "./components/ServiceViewDialog";
import { getUserInfo } from "@/lib/utils/getUserInfo";
import {
  seoAgencyProfileAPI,
  SEOAgencyProfile,
} from "@/lib/api/SEOProfiles/seoAgencyProfile";
import {
  SEOProfileDetails,
  SEOProfileDetailsData,
} from "@/components/workspace/seo/SEOProfileDetails";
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
import { AgencyTopBar } from "@/components/workspace/layout/AgencyTopBar";
import { Inter } from "next/font/google";
type SetupStep      = "profile_setup" | "complete";

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});
type MainTabType    = "List of Ads" | "Profile Setting";

export default function ServicesPage() {
  const [services, setServices] = useState<Service[]>(mockServices);
  const [activeTab, setActiveTab] = useState<TabType>("services");
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All Categories");
    const [currentStep,         setCurrentStep]         = useState<SetupStep>("complete");
    const [isLoadingSetup,      setIsLoadingSetup]      = useState(true);
  const [showForm,            setShowForm]            = useState(false);
    const [activeMainTab,       setActiveMainTab] = useState<MainTabType>("List of Ads");
  
  // Drawer state (for create/edit)
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [editingService, setEditingService] = useState<Service | null>(null);

const [profileData, setProfileData] = useState<SEOProfileDetailsData>({
    agencyName:  "",
    description: "",
    campaignTax: "0",
    isActive:    true,
    tags:        { seo: false, marketing: false },
    logo:        "",
    logoFile:    null,
  });

  // ── User info ─────────────────────────────────────────────────────────────────
  const [userInfo, setUserInfo] = useState({
    name:        "User",
    email:       "user@cineartery.com",
    role:        "Admin",
    accountType: "Agency",
  });
    useEffect(() => {
      initializeWorkspace();
      setUserInfo(getUserInfo());
    }, []);
        const initializeWorkspace = async () => {
    try {
      setIsLoadingSetup(true);

      const profile = await seoAgencyProfileAPI.getProfile();

      if (!profile || !profile.id) {
        console.log("ℹ️ No SEO profile found — showing setup wizard");
        setCurrentStep("profile_setup");
        setIsLoadingSetup(false);
        return;
      }

      const hasRequiredFields = profile.name && profile.name.trim() !== "";
      if (!hasRequiredFields) {
        console.log("ℹ️ SEO profile incomplete — showing setup wizard");
        setCurrentStep("profile_setup");
        setIsLoadingSetup(false);
        return;
      }

      loadProfileIntoState(profile);
      setCurrentStep("complete");
    } catch (error) {
      console.error("Error initializing SEO workspace:", error);
      setCurrentStep("profile_setup");
    } finally {
      setIsLoadingSetup(false);
    }
  };


  const isSameProfile = (a: SEOProfileDetailsData, b: SEOProfileDetailsData) =>
      a.agencyName  === b.agencyName  &&
      a.description === b.description &&
      a.campaignTax === b.campaignTax &&
      a.isActive    === b.isActive    &&
      JSON.stringify(a.tags) === JSON.stringify(b.tags) &&
      a.logo        === b.logo;
  
    const handleProfileUpdate = useCallback((details: SEOProfileDetailsData) => {
      setProfileData(prev => (isSameProfile(prev, details) ? prev : details));
    }, []);
  

    const loadProfileIntoState = (profile: SEOAgencyProfile) => {
    setProfileData({
      agencyName:  profile.name        || "",
      description: profile.description || "",
      campaignTax: String(profile.campaign_tax ?? 0),
      isActive:    profile.is_active   ?? true,
      tags:        profile.tags        || { seo: false, marketing: false },
      logo:        profile.image       || "",
      logoFile:    null,
    });
    console.log("✅ SEO profile loaded into state:", profile.name);
  };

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
  const activeTags = Object.entries(profileData.tags)
    .filter(([, v]) => v === true)
    .map(([k]) => k.charAt(0).toUpperCase() + k.slice(1));
  const handleEditService = (service: Service) => {
    setEditingService(service);
    setIsDrawerOpen(true);
  };

  const handleProfileSave = (details: SEOProfileDetailsData) => {
    console.log("✅ SEO profile saved, updating header:", details);
    setProfileData(details);
    setCurrentStep("complete");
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
   if (isLoadingSetup) {
    return (
      <>
        <AgencyTopBar
          userName={userInfo.name}
          userEmail={userInfo.email}
          userRole={userInfo.role}
          accountType={userInfo.accountType}
        />
        <main className={`flex-1 overflow-y-auto pt-16 bg-gray-50 dark:bg-gray-950 ${inter.className}`}>
          <div className="p-4 md:p-6 flex items-center justify-center min-h-[60vh]">
                   <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white dark:bg-gray-900 rounded-2xl border border-slate-200 dark:border-gray-800 overflow-hidden mb-6 shadow-sm w-full"
          >
            <div className="p-6">
              <div className="flex flex-col md:flex-row gap-8 items-start">

                {/* Logo / Avatar */}
                <div className="w-36 h-36 rounded-2xl bg-slate-50 dark:bg-gray-800 border border-slate-100 dark:border-gray-700 flex items-center justify-center flex-shrink-0 shadow-sm overflow-hidden">
                  {profileData.logo ? (
                    <img
                      src={profileData.logo}
                      alt={profileData.agencyName}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-4xl font-bold text-gray-400 dark:text-gray-600">
                      {profileData.agencyName ? profileData.agencyName.charAt(0).toUpperCase() : "A"}
                    </span>
                  )}
                </div>

                {/* Agency details */}
                <div className="flex-1 min-w-0 py-1">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
                    <div>
                      <div className="flex items-center gap-3 mb-2">
                        <h1 className="text-4xl font-bold text-slate-900 dark:text-white tracking-tight">
                          {profileData.agencyName || "Agency Name"}
                        </h1>
                        {/* Active/Inactive badge */}
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold border-0 ${
                          profileData.isActive
                            ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400"
                            : "bg-slate-100 text-slate-500 dark:bg-gray-800 dark:text-gray-400"
                        }`}>
                          {profileData.isActive ? "Active" : "Inactive"}
                        </span>
                        {/* Verified badge (same as newspaper) */}
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-[#4880FF]/10 text-[#4880FF] border-0">
                          Verified Agency
                        </span>
                      </div>
                      <p className="text-slate-600 dark:text-gray-400 text-sm leading-relaxed line-clamp-2">
                        {profileData.description || "No description provided"}
                      </p>
                    </div>
                  </div>

                  {/* Meta row — mirrors newspaper's language/schedule/readership row */}
                  <div className="flex flex-wrap items-center gap-y-3 gap-x-6 text-sm text-slate-600 dark:text-gray-400">

                    {/* Service Tags */}
                    {activeTags.length > 0 && activeTags.map(tag => (
                      <div key={tag} className="flex items-center gap-2 group">
                        <div className="p-1.5 rounded-full bg-slate-100 dark:bg-gray-800 group-hover:bg-[#4880FF]/10 transition-colors">
                          <Tag className="w-4 h-4 text-slate-500 dark:text-gray-400 group-hover:text-[#4880FF]" />
                        </div>
                        <span className="font-semibold">{tag}</span>
                      </div>
                    ))}

                    {/* Campaign Tax */}
                    {profileData.campaignTax && profileData.campaignTax !== "0" && (
                      <div className="flex items-center gap-2 group">
                        <div className="p-1.5 rounded-full bg-slate-100 dark:bg-gray-800 group-hover:bg-[#4880FF]/10 transition-colors">
                          <DollarSign className="w-4 h-4 text-slate-500 dark:text-gray-400 group-hover:text-[#4880FF]" />
                        </div>
                        <span className="font-semibold">{profileData.campaignTax}% GST</span>
                      </div>
                    )}

                    {/* SEO icon */}
                    <div className="flex items-center gap-2 group">
                      <div className="p-1.5 rounded-full bg-slate-100 dark:bg-gray-800 group-hover:bg-[#4880FF]/10 transition-colors">
                        <Globe className="w-4 h-4 text-slate-500 dark:text-gray-400 group-hover:text-[#4880FF]" />
                      </div>
                      <span className="font-semibold">Public Presence & SEO</span>
                    </div>

                  </div>
                </div>
              </div>
            </div>

            {/* ── Main Navigation Tabs (identical to newspaper) ── */}
            <div className="px-6 border-t border-slate-100 bg-slate-50/50">
              <div className="flex gap-6">
                {(["List of Ads", "Profile Setting"] as MainTabType[]).map(tab => (
                  <button
                    key={tab}
                    onClick={() => setActiveMainTab(tab)}
                    className={`py-3 text-sm font-semibold transition-all border-b-2 -mb-[1px] ${
                      activeMainTab === tab
                        ? "text-blue-600 border-blue-600"
                        : "text-slate-500 border-transparent hover:text-slate-900 hover:border-slate-300"
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
            <div className="text-center">
              <div className="w-16 h-16 border-4 border-[#4880FF] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
              <p className="text-gray-600 dark:text-gray-400 text-sm font-medium">
                Loading workspace...
              </p>
            </div>
          </div>
        </main>
      </>
    );
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // SETUP STATE — new user, no profile yet (mirrors newspaper publication_profile step)
  // ─────────────────────────────────────────────────────────────────────────────
  if (currentStep === "profile_setup") {
    return (
      <div className={`flex flex-col min-h-screen ${inter.className}`}>
        <AgencyTopBar
          userName={userInfo.name}
          userEmail={userInfo.email}
          userRole={userInfo.role}
          accountType={userInfo.accountType}
        />
        <main className="flex-1 overflow-y-auto pt-16 bg-gray-50 dark:bg-gray-950">
          <div className="p-4 md:p-6 max-w-5xl mx-auto space-y-6 pb-12">

            {/* Welcome banner (mirrors newspaper welcome banner exactly) */}
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-6 shadow-sm"
            >
              <div className="flex items-center justify-between gap-6">
                <div className="flex items-center gap-5">
                  <div className="w-20 h-20 bg-blue-50 dark:bg-blue-900/30 rounded-2xl flex items-center justify-center flex-shrink-0">
                    <Search className="w-9 h-9 text-[#4880FF]" strokeWidth={2} />
                  </div>
                  <div>
                    <h1 className="text-2xl font-semibold text-gray-900 dark:text-white mb-2 tracking-tight">
                      Welcome to your Workspace
                    </h1>
                    <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed max-w-xl font-normal">
                      Your Public Presence & SEO workspace is ready. To get started, please set up your agency profile so producers can discover your services.
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* "Start Configuration" landing card (mirrors newspaper exactly) */}
            {!showForm && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-16 shadow-sm text-center"
              >
                <div className="flex justify-center mb-8">
                  <div className="w-32 h-32 bg-blue-50 dark:bg-blue-900/20 rounded-full flex items-center justify-center ring-8 ring-blue-50/50 dark:ring-blue-900/10">
                    <Search className="w-16 h-16 text-[#4880FF]" strokeWidth={1.5} />
                  </div>
                </div>
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4 tracking-tight">
                  Agency Profile Setup Required
                </h2>
                <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed max-w-lg mx-auto mb-8 font-normal">
                  To start managing your SEO and public presence services, please configure your agency profile first. It only takes a moment to get started.
                </p>
                <button
                  onClick={() => setShowForm(true)}
                  className="inline-flex items-center gap-2.5 px-8 py-3.5 bg-[#4880FF] hover:bg-[#386fe5] text-white rounded-full font-medium text-sm shadow-lg shadow-[#4880FF]/25 transition-all hover:-translate-y-0.5"
                >
                  <Settings className="w-5 h-5" strokeWidth={2.5} />
                  <span>Start Configuration</span>
                </button>
              </motion.div>
            )}

            {/* Profile form (same animated reveal as newspaper) */}
            {showForm && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <SEOProfileDetails
                  onSave={handleProfileSave}
                  onUpdate={handleProfileUpdate}
                  initialData={profileData}
                  isInitialSetup={true}
                />
              </motion.div>
            )}

          </div>
        </main>
      </div>
    );
  }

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
