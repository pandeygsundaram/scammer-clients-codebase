"use client";
import { motion } from "framer-motion";
import React, { useState, useMemo, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import { useResolvedUser } from "@/hooks/useResolvedUser";
import { Search, Filter, LayoutGrid, List, Plus, Settings, Tag, DollarSign, Globe, Loader2 } from "lucide-react";
import { ServiceCard } from "./components/ServiceCard";
import { ServiceDrawer } from "./components/ServiceDrawer";
import { ServiceViewDialog } from "./components/ServiceViewDialog";
import {
  seoAgencyProfileAPI, SEOAgencyProfile,
} from "@/lib/api/SEOProfiles/seoAgencyProfile";
import {
  SEOProfileDetails, SEOProfileDetailsData,
} from "@/components/workspace/seo/SEOProfileDetails";
import { DeleteConfirmDialog } from "./components/DeleteConfirmDialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  getSEOServices, getSEOCategories, deleteSEOService,
  SEOServiceListItem, SEOCategory,
} from "@/lib/api/seoService";
import { Service, TabType, ViewMode } from "./types/service";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { AgencyTopBar } from "@/components/workspace/layout/AgencyTopBar";
// FONT_DISABLED import { Inter } from "next/font/google";

type SetupStep   = "profile_setup" | "complete";
type MainTabType = "List of Ads" | "Profile Setting";

const inter = Inter({ subsets: ["latin"], weight: ["300", "400", "500", "600", "700"] });

// Map API list item → frontend Service shape
function mapAPIToService(item: SEOServiceListItem, categories: SEOCategory[]): Service {
  const cat = categories.find((c) => c.id === item.category);
  const platform = cat?.seo_platforms.find((p) => p.id === item.platform);
  return {
    id: item.id,
    name: item.base_package_name || "Unnamed Service",
    description: item.description,
    category: (cat?.name as Service["category"]) || "Public Reputation",
    platform: platform?.name || item.platform,
    price: parseFloat(item.base_package_price) || 0,
    deliveryTime: item.base_package_delivery || `${item.delivery_time}d`,
    addOns: item.no_of_addon,
    isActive: true,
    createdAt: item.created_at,
    imageUrl: item.service_image?.[0]?.image || undefined,
    // store raw IDs for form use
    _categoryId: item.category,
    _platformId: item.platform,
  } as Service;
}

export default function ServicesPage() {
  const { data: session, status } = useSession();
  const { name, email, role } = useResolvedUser();

  // Sync token
  useEffect(() => {
    if (status !== "authenticated" || !session) return;
    const token = (session as any).accessToken;
    if (token) localStorage.setItem("cineartery_auth_token", token);
  }, [session, status]);

  const [services, setServices]         = useState<Service[]>([]);
  const [categories, setCategories]     = useState<SEOCategory[]>([]);
  const [isLoadingServices, setIsLoadingServices] = useState(false);
  const [activeTab, setActiveTab]       = useState<TabType>("services");
  const [viewMode, setViewMode]         = useState<ViewMode>("grid");
  const [searchQuery, setSearchQuery]   = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All Categories");

  const [currentStep, setCurrentStep]   = useState<SetupStep>("complete");
  const [isLoadingSetup, setIsLoadingSetup] = useState(true);
  const [showForm, setShowForm]         = useState(false);
  const [activeMainTab, setActiveMainTab] = useState<MainTabType>("List of Ads");

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [editingService, setEditingService] = useState<Service | null>(null);

  const [profileData, setProfileData] = useState<SEOProfileDetailsData>({
    agencyName: "", description: "", campaignTax: "0",
    isActive: true, tags: { seo: false, marketing: false }, logo: "", logoFile: null,
  });

  const [viewDialog, setViewDialog] = useState<{ open: boolean; service: Service | null }>({ open: false, service: null });
  const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; service: Service | null }>({ open: false, service: null });

  // ── Load categories once ────────────────────────────────────────────────
  useEffect(() => {
    getSEOCategories()
      .then(setCategories)
      .catch((e) => console.error("Failed to load categories:", e));
  }, []);

  // ── Load services ───────────────────────────────────────────────────────
  const loadServices = useCallback(async (search?: string) => {
    try {
      setIsLoadingServices(true);
      const items = await getSEOServices(search || undefined);
      setServices(items.map((item) => mapAPIToService(item, categories)));
    } catch (e) {
      console.error("Failed to load services:", e);
      toast.error("Failed to load services");
    } finally {
      setIsLoadingServices(false);
    }
  }, [categories]);

  useEffect(() => {
    if (categories.length > 0 && currentStep === "complete") {
      loadServices();
    }
  }, [categories, currentStep, loadServices]);

  // ── Workspace init ──────────────────────────────────────────────────────
  useEffect(() => { initializeWorkspace(); }, []);

  const initializeWorkspace = async () => {
    try {
      setIsLoadingSetup(true);
      const profile = await seoAgencyProfileAPI.getProfile();
      if (!profile?.id || !profile.name?.trim()) {
        setCurrentStep("profile_setup");
        setIsLoadingSetup(false);
        return;
      }
      loadProfileIntoState(profile);
      setCurrentStep("complete");
    } catch {
      setCurrentStep("profile_setup");
    } finally {
      setIsLoadingSetup(false);
    }
  };

  const loadProfileIntoState = (profile: SEOAgencyProfile) => {
    setProfileData({
      agencyName: profile.name || "",
      description: profile.description || "",
      campaignTax: String(profile.campaign_tax ?? 0),
      isActive: profile.is_active ?? true,
      tags: profile.tags || { seo: false, marketing: false },
      logo: profile.image || "",
      logoFile: null,
    });
  };

  const isSameProfile = (a: SEOProfileDetailsData, b: SEOProfileDetailsData) =>
    a.agencyName === b.agencyName && a.description === b.description &&
    a.campaignTax === b.campaignTax && a.isActive === b.isActive &&
    JSON.stringify(a.tags) === JSON.stringify(b.tags) && a.logo === b.logo;

  const handleProfileUpdate = useCallback((details: SEOProfileDetailsData) => {
    setProfileData((prev) => isSameProfile(prev, details) ? prev : details);
  }, []);

  const handleProfileSave = (details: SEOProfileDetailsData) => {
    setProfileData(details);
    setCurrentStep("complete");
  };

  // ── Service handlers ────────────────────────────────────────────────────
  const handleCreateService = () => { setEditingService(null); setIsDrawerOpen(true); };
  const handleEditService   = (s: Service) => { setEditingService(s); setIsDrawerOpen(true); };
  const handleViewService   = (s: Service) => setViewDialog({ open: true, service: s });
  const handleDeleteService = (id: string) => {
    const s = services.find((x) => x.id === id);
    if (s) setDeleteDialog({ open: true, service: s });
  };

  const confirmDelete = async () => {
    if (!deleteDialog.service) return;
    try {
      await deleteSEOService(deleteDialog.service.id);
      setServices((prev) => prev.filter((s) => s.id !== deleteDialog.service!.id));
      toast.success(`"${deleteDialog.service.name}" deleted`);
    } catch {
      toast.error("Failed to delete service");
    } finally {
      setDeleteDialog({ open: false, service: null });
    }
  };

  const handleToggleActive = (id: string, isActive: boolean) => {
    setServices((prev) => prev.map((s) => s.id === id ? { ...s, isActive } : s));
    toast.success(isActive ? "Service activated" : "Service deactivated");
  };

  // Called by ServiceDrawer after successful API save
  const handleSaveService = useCallback(async () => {
    await loadServices();
    setIsDrawerOpen(false);
    setEditingService(null);
  }, [loadServices]);

  // Debounced search
  useEffect(() => {
    const t = setTimeout(() => {
      if (currentStep === "complete") loadServices(searchQuery);
    }, 400);
    return () => clearTimeout(t);
  }, [searchQuery, currentStep, loadServices]);

  const filteredServices = useMemo(() => {
    return services.filter((s) => {
      const matchesCat = selectedCategory === "All Categories" || s.category === selectedCategory;
      return matchesCat;
    });
  }, [services, selectedCategory]);

  const activeTags = Object.entries(profileData.tags)
    .filter(([, v]) => v === true)
    .map(([k]) => k.charAt(0).toUpperCase() + k.slice(1));

  const allCategories = ["All Categories", ...categories.map((c) => c.name)];

  // ── Loading state ──────────────────────────────────────────────────────
  if (isLoadingSetup) {
    return (
      <>
        <AgencyTopBar userName={name} userEmail={email} userRole={role} accountType={role} />
        <main className={`flex-1 overflow-y-auto pt-16 bg-gray-50 dark:bg-gray-950 ${inter.className}`}>
          <div className="p-4 md:p-6 flex items-center justify-center min-h-[60vh]">
            <div className="text-center">
              <div className="w-16 h-16 border-4 border-[#4880FF] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
              <p className="text-gray-600 dark:text-gray-400 text-sm font-medium">Loading workspace...</p>
            </div>
          </div>
        </main>
      </>
    );
  }

  // ── Profile setup state ────────────────────────────────────────────────
  if (currentStep === "profile_setup") {
    return (
      <div className={`flex flex-col min-h-screen ${inter.className}`}>
        <AgencyTopBar userName={name} userEmail={email} userRole={role} accountType={role} />
        <main className="flex-1 overflow-y-auto pt-16 bg-gray-50 dark:bg-gray-950">
          <div className="p-4 md:p-6 max-w-5xl mx-auto space-y-6 pb-12">
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
              className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-6 shadow-sm">
              <div className="flex items-center gap-5">
                <div className="w-20 h-20 bg-blue-50 dark:bg-blue-900/30 rounded-2xl flex items-center justify-center flex-shrink-0">
                  <Search className="w-9 h-9 text-[#4880FF]" strokeWidth={2} />
                </div>
                <div>
                  <h1 className="text-2xl font-semibold text-gray-900 dark:text-white mb-2 tracking-tight">Welcome to your Workspace</h1>
                  <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed max-w-xl font-normal">
                    Your Public Presence & SEO workspace is ready. Set up your agency profile so producers can discover your services.
                  </p>
                </div>
              </div>
            </motion.div>

            {!showForm && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
                className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-16 shadow-sm text-center">
                <div className="flex justify-center mb-8">
                  <div className="w-32 h-32 bg-blue-50 dark:bg-blue-900/20 rounded-full flex items-center justify-center ring-8 ring-blue-50/50">
                    <Search className="w-16 h-16 text-[#4880FF]" strokeWidth={1.5} />
                  </div>
                </div>
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">Agency Profile Setup Required</h2>
                <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed max-w-lg mx-auto mb-8">
                  Configure your agency profile to start managing SEO and public presence services.
                </p>
                <button onClick={() => setShowForm(true)}
                  className="inline-flex items-center gap-2.5 px-8 py-3.5 bg-[#4880FF] hover:bg-[#386fe5] text-white rounded-full font-medium text-sm shadow-lg shadow-[#4880FF]/25 transition-all hover:-translate-y-0.5">
                  <Settings className="w-5 h-5" strokeWidth={2.5} /> Start Configuration
                </button>
              </motion.div>
            )}

            {showForm && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                <SEOProfileDetails onSave={handleProfileSave} onUpdate={handleProfileUpdate}
                  initialData={profileData} isInitialSetup={true} />
              </motion.div>
            )}
          </div>
        </main>
      </div>
    );
  }

  // ── Main workspace ─────────────────────────────────────────────────────
  return (
    <div className={`flex flex-col min-h-screen ${inter.className}`}>
      <AgencyTopBar userName={name} userEmail={email} userRole={role} accountType={role} />

      <main className="flex-1 overflow-y-auto pt-16 bg-gray-50 dark:bg-gray-950">
        <div className="p-4 md:p-6 max-w-7xl mx-auto">

          {/* Profile header card */}
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
            className="bg-white dark:bg-gray-900 rounded-2xl border border-slate-200 dark:border-gray-800 overflow-hidden mb-6 shadow-sm w-full">
            <div className="p-6">
              <div className="flex flex-col md:flex-row gap-8 items-start">
                <div className="w-36 h-36 rounded-2xl bg-slate-50 dark:bg-gray-800 border border-slate-100 dark:border-gray-700 flex items-center justify-center flex-shrink-0 shadow-sm overflow-hidden">
                  {profileData.logo
                    ? <img src={profileData.logo} alt={profileData.agencyName} className="w-full h-full object-cover" />
                    : <span className="text-4xl font-bold text-gray-400 dark:text-gray-600">{profileData.agencyName ? profileData.agencyName.charAt(0).toUpperCase() : "A"}</span>}
                </div>
                <div className="flex-1 min-w-0 py-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h1 className="text-4xl font-bold text-slate-900 dark:text-white tracking-tight">{profileData.agencyName || "Agency Name"}</h1>
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold border-0 ${profileData.isActive ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>
                      {profileData.isActive ? "Active" : "Inactive"}
                    </span>
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-[#4880FF]/10 text-[#4880FF] border-0">
                      Verified Agency
                    </span>
                  </div>
                  <p className="text-slate-600 dark:text-gray-400 text-sm leading-relaxed line-clamp-2 mb-4">
                    {profileData.description || "No description provided"}
                  </p>
                  <div className="flex flex-wrap items-center gap-y-3 gap-x-6 text-sm text-slate-600 dark:text-gray-400">
                    {activeTags.map((tag) => (
                      <div key={tag} className="flex items-center gap-2 group">
                        <div className="p-1.5 rounded-full bg-slate-100 dark:bg-gray-800 group-hover:bg-[#4880FF]/10 transition-colors">
                          <Tag className="w-4 h-4 text-slate-500 group-hover:text-[#4880FF]" />
                        </div>
                        <span className="font-semibold">{tag}</span>
                      </div>
                    ))}
                    {profileData.campaignTax && profileData.campaignTax !== "0" && (
                      <div className="flex items-center gap-2 group">
                        <div className="p-1.5 rounded-full bg-slate-100 dark:bg-gray-800 group-hover:bg-[#4880FF]/10 transition-colors">
                          <DollarSign className="w-4 h-4 text-slate-500 group-hover:text-[#4880FF]" />
                        </div>
                        <span className="font-semibold">{profileData.campaignTax}% GST</span>
                      </div>
                    )}
                    <div className="flex items-center gap-2 group">
                      <div className="p-1.5 rounded-full bg-slate-100 dark:bg-gray-800 group-hover:bg-[#4880FF]/10 transition-colors">
                        <Globe className="w-4 h-4 text-slate-500 group-hover:text-[#4880FF]" />
                      </div>
                      <span className="font-semibold">Public Presence & SEO</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="px-6 border-t border-slate-100 bg-slate-50/50">
              <div className="flex gap-6">
                {(["List of Ads", "Profile Setting"] as MainTabType[]).map((tab) => (
                  <button key={tab} onClick={() => setActiveMainTab(tab)}
                    className={`py-3 text-sm font-semibold transition-all border-b-2 -mb-[1px] ${
                      activeMainTab === tab ? "text-blue-600 border-blue-600" : "text-slate-500 border-transparent hover:text-slate-900 hover:border-slate-300"
                    }`}>
                    {tab}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Content area */}
          {activeMainTab === "Profile Setting" && (
            <SEOProfileDetails onSave={handleProfileSave} onUpdate={handleProfileUpdate}
              initialData={profileData} isInitialSetup={false} />
          )}

          {activeMainTab === "List of Ads" && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Services</h2>
                  <p className="text-slate-500 text-sm mt-0.5">Individual service offerings</p>
                </div>
                <button onClick={handleCreateService}
                  className="flex items-center justify-center gap-2 px-5 py-2.5 bg-[#4880FF] text-white rounded-lg font-medium hover:bg-[#386fe5] transition-colors shadow-sm shadow-blue-500/20">
                  <Plus className="w-4 h-4" /> Add New Service
                </button>
              </div>

              {/* Search & Filters */}
              <div className="flex flex-col lg:flex-row gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <Input value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search services..." className="pl-10 bg-white border-slate-200" />
                </div>
                <div className="flex gap-3">
                  <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                    <SelectTrigger className="w-[200px] bg-white border-slate-200">
                      <Filter className="w-4 h-4 mr-2 text-slate-400" />
                      <SelectValue placeholder="All Categories" />
                    </SelectTrigger>
                    <SelectContent>
                      {allCategories.map((cat) => (
                        <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <div className="flex border border-slate-200 rounded-lg overflow-hidden bg-white">
                    <button onClick={() => setViewMode("grid")}
                      className={cn("p-2.5 transition-colors", viewMode === "grid" ? "bg-slate-100 text-slate-900" : "text-slate-400 hover:bg-slate-50")}>
                      <LayoutGrid className="w-5 h-5" />
                    </button>
                    <button onClick={() => setViewMode("list")}
                      className={cn("p-2.5 transition-colors", viewMode === "list" ? "bg-slate-100 text-slate-900" : "text-slate-400 hover:bg-slate-50")}>
                      <List className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Loading */}
              {isLoadingServices && (
                <div className="flex items-center justify-center py-16">
                  <Loader2 className="w-8 h-8 animate-spin text-[#4880FF]" />
                </div>
              )}

              {/* Grid/List */}
              {!isLoadingServices && (
                <>
                  <div className={cn("grid gap-6", viewMode === "grid"
                    ? "grid-cols-1 md:grid-cols-2 xl:grid-cols-3"
                    : "grid-cols-1")}>
                    {filteredServices.map((service) => (
                      <ServiceCard key={service.id} service={service} viewMode={viewMode}
                        onEdit={handleEditService} onDelete={handleDeleteService}
                        onToggleActive={handleToggleActive} onView={handleViewService} />
                    ))}
                  </div>
                  {filteredServices.length === 0 && (
                    <div className="text-center py-16">
                      <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Search className="w-8 h-8 text-slate-300" />
                      </div>
                      <p className="text-slate-500 font-medium">No services found</p>
                      <p className="text-slate-400 text-sm mt-1">
                        {searchQuery ? "Try a different search term" : "Create your first service"}
                      </p>
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      </main>

      <ServiceDrawer isOpen={isDrawerOpen} onClose={() => { setIsDrawerOpen(false); setEditingService(null); }}
        service={editingService} onSave={handleSaveService} categories={categories} />

      <ServiceViewDialog isOpen={viewDialog.open} onClose={() => setViewDialog({ open: false, service: null })}
        service={viewDialog.service} onEdit={handleEditService} />

      <DeleteConfirmDialog isOpen={deleteDialog.open} onClose={() => setDeleteDialog({ open: false, service: null })}
        onConfirm={confirmDelete} serviceName={deleteDialog.service?.name || ""} />
    </div>
  );
}