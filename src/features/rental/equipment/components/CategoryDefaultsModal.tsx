"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import Modal from "@/components/ui/Modal";
import { cn } from "@/lib/utils";
import {
  Aperture,
  ArrowLeft,
  Camera as CameraIcon,
  Check,
  Film,
  Info,
  Lightbulb,
  Mic,
  Percent,
  Plus,
  Pencil,
  Save,
  Trash2,
  Users,
  Wind,
  Zap,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import { useRentalCategories } from "@/features/rental/studio/api/queries";
import { useSaveCategoryConfig, useCategoryConfigs, useDeleteCategoryAddon, useDeleteCategoryPolicy } from "../api/queries";

interface PersonnelItem {
  id: string;
  roleName: string;
  rate: string;
  rateType: string;
  notes: string;
}

interface DefaultPolicyItem {
  id: string;
  heading: string;
  details: string;
  isEditing: boolean;
}

interface CategoryDefaults {
  configId?: string;
  roles: PersonnelItem[];
  gstSlab: string | null;
  policies: DefaultPolicyItem[];
}

interface CategoryDefaultsModalProps {
  open: boolean;
  onClose: () => void;
}

const CATEGORIES = [
  { id: "camera", label: "Camera", Icon: CameraIcon },
  { id: "lens", label: "Lenses", Icon: Aperture },
  { id: "light", label: "Lights", Icon: Lightbulb },
  { id: "drone", label: "Drone", Icon: Wind },
  { id: "generator", label: "Generator", Icon: Zap },
  { id: "audio", label: "Audio", Icon: Mic },
];

const SUGGESTED_ROLES: Record<string, string[]> = {
  camera: [
    "Camera Operator (DOP)",
    "1st Assistant Camera (1st AC / Focus Puller)",
    "2nd Assistant Camera (2nd AC / Clapper Loader)",
    "DIT (Digital Imaging Technician)",
    "Camera Trainee",
  ],
  lens: [
    "Lens Technician",
    "Focus Puller",
    "Assistant Lens Technician",
  ],
  light: [
    "Gaffer",
    "Best Boy",
    "Key Grip",
    "Light Board Operator",
    "Electrician",
  ],
  drone: [
    "Drone Pilot",
    "Gimbal Operator",
    "Spotter / Assistant",
  ],
  generator: [
    "Generator Operator",
    "Electrician",
  ],
  audio: [
    "Sound Mixer",
    "Boom Operator",
    "Audio Utility",
  ],
};

const SUGGESTED_POLICIES = [
  { title: "Insurance Requirement", desc: "Equipment must be fully insured by the production house before dispatch." },
  { title: "Accessory Returns", desc: "All cables, batteries, and smaller accessories must be checked and returned in original boxes." },
  { title: "Sensor Damage Policy", desc: "Laser burns or sensor damage during shooting is the sole financial responsibility of the client." },
  { title: "Late Return Penalty", desc: "Late returns beyond 2 hours of booking slot end will trigger a half-day additional rental charge." },
  { title: "No Firmware Changes", desc: "Firmware updates or custom configuration profiles are locked. Please contact support to customize." },
  { title: "Transport Requirements", desc: "Equipment must be transported in official hard cases provided. No loose bags allowed." },
];

export const CategoryDefaultsModal = ({ open, onClose }: CategoryDefaultsModalProps) => {
  const [activeCategory, setActiveCategory] = useState("camera");
  const [defaultsMap, setDefaultsMap] = useState<Record<string, CategoryDefaults>>({});

  // Fetch real categories to get real UUIDs for API calls
  const { data: categoriesData } = useRentalCategories("equipment");
  const rawCategories: any[] = categoriesData?.data?.results || [];
  const saveCategoryConfigMutation = useSaveCategoryConfig();
  const deleteCategoryAddonMutation = useDeleteCategoryAddon();
  const deleteCategoryPolicyMutation = useDeleteCategoryPolicy();

  // Fetch category configurations on open to fill the existing data
  const { data: configsData } = useCategoryConfigs(open);

  // Personnel Form State
  const [roleName, setRoleName] = useState("");
  const [rate, setRate] = useState("");
  const [rateType, setRateType] = useState("Per day");
  const [notes, setNotes] = useState("");

  // Map configsData to defaultsMap when loaded or opened
  useEffect(() => {
    if (!open || !configsData || !rawCategories.length) return;

    const list = configsData.data?.results || configsData.data || configsData || [];
    if (!Array.isArray(list)) return;

    const newDefaultsMap: Record<string, CategoryDefaults> = {};

    list.forEach((config: any) => {
      // Find category ID/code from config
      const configCatId = typeof config.category === "object" ? config.category?.id : config.category;
      if (!configCatId) return;

      // Find which static category code corresponds to configCatId
      const matchingCategory = rawCategories.find((c: any) => c.id === configCatId);
      if (!matchingCategory) return;

      const staticCatId = matchingCategory.code?.toLowerCase();
      if (!staticCatId) return;

      // Map addons (supporting default_addons, addons, addon)
      const rawAddons = config.default_addons || config.addon || config.addons || [];
      const roles: PersonnelItem[] = rawAddons.map((addon: any) => {
        // Clean price string, e.g. "1000.00" -> "1000"
        let cleanPrice = "0";
        if (addon.price !== undefined && addon.price !== null) {
          const parsed = parseFloat(addon.price);
          if (!isNaN(parsed)) {
            cleanPrice = parsed.toString();
          }
        }
        return {
          id: addon.id || Math.random().toString(),
          roleName: addon.name || "",
          rate: cleanPrice,
          rateType: addon.per_day ? "Per day" : "Fixed",
          notes: addon.description || "",
        };
      });

      // Map policies (supporting default_policy, policies, policy)
      const rawPolicies = config.default_policy || config.policy || config.policies || [];
      const policies: DefaultPolicyItem[] = rawPolicies.map((p: any) => ({
        id: p.id || Math.random().toString(),
        heading: p.title || p.heading || "",
        details: p.description || p.details || "",
        isEditing: false,
      }));

      // Clean campaign_tax, e.g. "5.00" -> "5"
      let cleanTax = "18";
      if (config.campaign_tax !== undefined && config.campaign_tax !== null) {
        const parsed = parseFloat(config.campaign_tax);
        if (!isNaN(parsed)) {
          cleanTax = parsed.toString();
        }
      }

      newDefaultsMap[staticCatId] = {
        configId: config.id,
        roles,
        gstSlab: cleanTax,
        policies,
      };
    });

    setDefaultsMap(newDefaultsMap);
  }, [open, configsData, rawCategories]);

  // Reset form inputs when modal opens
  useEffect(() => {
    if (!open) return;
    setRoleName("");
    setRate("");
    setRateType("Per day");
    setNotes("");
  }, [open]);

  if (!open) return null;

  const currentDefaults = defaultsMap[activeCategory] || {
    roles: [],
    gstSlab: "18", // default to 18% matching screenshot
    policies: [],
  };

  const updateActiveDefaults = (updater: (prev: CategoryDefaults) => CategoryDefaults) => {
    setDefaultsMap((prev) => ({
      ...prev,
      [activeCategory]: updater(prev[activeCategory] || { roles: [], gstSlab: "18", policies: [] }),
    }));
  };

  // Personnel Action Handlers
  const handleAddRole = () => {
    if (!roleName.trim()) {
      toast.error("Role/Service name is required");
      return;
    }
    const newRole: PersonnelItem = {
      id: Math.random().toString(36).substring(2, 9),
      roleName: roleName.trim(),
      rate: rate.trim() || "0",
      rateType,
      notes: notes.trim(),
    };

    updateActiveDefaults((prev) => ({
      ...prev,
      roles: [...prev.roles, newRole],
    }));

    // Reset Form
    setRoleName("");
    setRate("");
    setRateType("Per day");
    setNotes("");
  };

  const handleDeleteRole = async (id: string) => {
    if (id.length === 36 && currentDefaults.configId) {
      try {
        await toast.promise(
          deleteCategoryAddonMutation.mutateAsync({
            configId: currentDefaults.configId,
            addonId: id,
          }),
          {
            loading: "Removing addon...",
            success: "Addon removed successfully!",
            error: "Failed to remove addon. Please try again.",
          }
        );
      } catch (err) {
        console.error("Delete category addon error:", err);
        return;
      }
    }

    updateActiveDefaults((prev) => ({
      ...prev,
      roles: prev.roles.filter((r) => r.id !== id),
    }));
  };

  // GST Action Handlers
  const handleSelectGst = (slab: string | null) => {
    updateActiveDefaults((prev) => ({
      ...prev,
      gstSlab: slab,
    }));
  };

  // Policies Action Handlers
  const handleAddPolicy = () => {
    const newPolicy: DefaultPolicyItem = {
      id: Math.random().toString(36).substring(2, 9),
      heading: "",
      details: "",
      isEditing: true,
    };
    updateActiveDefaults((prev) => ({
      ...prev,
      policies: [...prev.policies, newPolicy],
    }));
  };

  const handleUpdatePolicy = (id: string, field: keyof DefaultPolicyItem, value: any) => {
    updateActiveDefaults((prev) => ({
      ...prev,
      policies: prev.policies.map((p) => (p.id === id ? { ...p, [field]: value } : p)),
    }));
  };

  const handleDeletePolicy = async (id: string) => {
    if (id.length === 36 && currentDefaults.configId) {
      try {
        await toast.promise(
          deleteCategoryPolicyMutation.mutateAsync({
            configId: currentDefaults.configId,
            policyId: id,
          }),
          {
            loading: "Removing policy...",
            success: "Policy removed successfully!",
            error: "Failed to remove policy. Please try again.",
          }
        );
      } catch (err) {
        console.error("Delete category policy error:", err);
        return;
      }
    }

    updateActiveDefaults((prev) => ({
      ...prev,
      policies: prev.policies.filter((p) => p.id !== id),
    }));
  };

  const handleFillPolicy = (title: string, desc: string) => {
    // Add filled policy
    const newPolicy: DefaultPolicyItem = {
      id: Math.random().toString(36).substring(2, 9),
      heading: title,
      details: desc,
      isEditing: false,
    };
    updateActiveDefaults((prev) => ({
      ...prev,
      policies: [...prev.policies, newPolicy],
    }));
  };

  // Save Config — POSTs active category to backend
  const handleSave = async () => {
    // Find real category UUID by matching the static category code/name
    const activeCatMeta = CATEGORIES.find((c) => c.id === activeCategory);
    const realCat = rawCategories.find(
      (c: any) =>
        c.code?.toLowerCase() === activeCategory ||
        c.name?.toLowerCase() === activeCatMeta?.label?.toLowerCase()
    );

    if (!realCat?.id) {
      toast.error("Could not find category ID. Please try again.");
      return;
    }

    const defaults = defaultsMap[activeCategory] || { roles: [], gstSlab: null, policies: [] };

    // Send ONLY new data (items added in frontend session whose id is not a 36-char backend UUID)
    const newRoles = defaults.roles.filter((r) => !r.id || r.id.length !== 36);
    const newPolicies = defaults.policies.filter((p) => (!p.id || p.id.length !== 36) && p.heading.trim());

    const addons = newRoles.map((r) => ({
      name: r.roleName,
      description: r.notes || "",
      price: r.rate || "0",
      per_day: r.rateType.toLowerCase().includes("day"),
    }));

    const policies = newPolicies.map((p) => ({
      title: p.heading,
      description: p.details || "",
    }));

    try {
      await toast.promise(
        saveCategoryConfigMutation.mutateAsync({
          categoryId: realCat.id,
          campaign_tax: defaults.gstSlab || "",
          addons,
          policies,
        }),
        {
          loading: `Saving ${activeCatMeta?.label} defaults...`,
          success: `${activeCatMeta?.label} defaults saved!`,
          error: "Failed to save. Please try again.",
        }
      );
      onClose();
    } catch (err) {
      console.error("Save category defaults error:", err);
    }
  };

  const selectedCategoryObj = CATEGORIES.find((c) => c.id === activeCategory);
  const activeCategoryLabel = selectedCategoryObj?.label || "Camera";
  const activeSuggestedRoles = SUGGESTED_ROLES[activeCategory] || [];
  const rolesList = currentDefaults.roles || [];
  const policiesList = currentDefaults.policies || [];
  const shiftsCount = rolesList.length; // placeholder or computed for UI
  const numOperators = 2; // matching UI
  const operatorRate = 5000; // matching UI

  return (
    <Modal onClose={onClose}>
      <div className="relative z-10 w-full max-w-[1300px] bg-[#f8f9fa] shadow-2xl flex flex-col animate-in zoom-in-95 fade-in duration-200 rounded-2xl h-[90vh] overflow-hidden">
        {/* 1. Header */}
        <header className="bg-white border-b border-zinc-200 px-6 py-4 flex items-center justify-between sticky top-0 z-10 shadow-sm rounded-t-2xl shrink-0">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              className="h-9 w-9 rounded-xl bg-zinc-50 border border-zinc-200"
              onClick={onClose}
            >
              <ArrowLeft className="h-4 w-4 text-zinc-700" />
            </Button>
            <div>
              <h2 className="text-[17px] font-bold text-zinc-900 leading-tight">Category Defaults</h2>
              <p className="text-[11px] text-zinc-500 font-semibold mt-0.5">
                Set Personnel & Policies once per category — auto-applied to all items
              </p>
            </div>
          </div>
            <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              className="border-zinc-200 text-zinc-700 font-bold h-9 rounded-lg px-4 text-xs bg-white hover:bg-zinc-50"
              onClick={onClose}
              disabled={saveCategoryConfigMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              className="bg-[#007FFF] hover:bg-[#0066CC] text-white font-bold h-9 rounded-lg px-4 gap-1.5 shadow-sm text-xs disabled:opacity-70"
              onClick={handleSave}
              disabled={saveCategoryConfigMutation.isPending}
            >
              <Save className="h-3.5 w-3.5" />
              {saveCategoryConfigMutation.isPending ? "Saving..." : "Save"}
            </Button>
          </div>
        </header>

        {/* Scrollable Content Container */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* 2. One-Time Setup Banner */}
          <div className="relative overflow-hidden bg-[#007FFF]/5 border border-[#007FFF]/20 py-3 px-5 pl-[26px] rounded-2xl flex items-center gap-3 w-full min-h-[62px]">
            {/* Left Accent Stripe */}
            <div className="absolute left-0 top-0 bottom-0 w-[6px] bg-[#007FFF80]" />
            {/* Icon Container */}
            <div className="h-7 w-7 bg-[#007FFF]/10 rounded-[10px] flex items-center justify-center shrink-0">
              <Info className="h-3.5 w-3.5 text-[#007FFF]" />
            </div>
            {/* Text Container */}
            <div className="flex flex-col gap-0.5">
              <h4 className="font-semibold text-[12px] leading-[18px] text-[#007FFF]">
                One-Time Setup for Each Category
              </h4>
              <p className="font-normal text-[11px] leading-[18px] text-[#71717B]">
                Define Personnel & Add-ons and Policies here once per category. They will automatically apply to every new item you add in that category — no need to repeat for each of 40-100+ items.
              </p>
            </div>
          </div>

          {/* 3. Main Workspace columns layout */}
          <main className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-6 items-start w-full">
        
        {/* Left Column: Sidebar & Summary */}
        <aside className="flex flex-col gap-6 w-full">
          {/* Categories Card */}
          <div className="bg-white border border-zinc-200/80 rounded-[20px] p-4 shadow-sm flex flex-col gap-2">
            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider px-1 mb-1 block">
              Categories
            </span>
            {CATEGORIES.map((cat) => {
              const isActive = cat.id === activeCategory;
              const catData = defaultsMap[cat.id] || { roles: [], gstSlab: null, policies: [] };
              const hasDefaults = catData.roles?.length > 0 || catData.gstSlab !== null || catData.policies?.length > 0;
              
              return (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={cn(
                    "flex items-center gap-3 p-2.5 border rounded-xl w-full text-left transition-all duration-200 relative cursor-pointer",
                    isActive
                      ? "border-[#007FFF] bg-[#007FFF]/5"
                      : "border-zinc-200 bg-white hover:bg-zinc-50/50 hover:border-zinc-300"
                  )}
                >
                  {/* Left Icon Wrapper */}
                  <div className={cn(
                    "h-8 w-8 rounded-lg flex items-center justify-center shrink-0 transition-colors",
                    isActive ? "bg-[#007FFF]/10 text-[#007FFF]" : "bg-zinc-50 text-zinc-400"
                  )}>
                    <cat.Icon className="h-4.5 w-4.5" />
                  </div>

                  {/* Text Details */}
                  <div className="flex-1 min-w-0">
                    <span className={cn(
                      "text-[13px] font-semibold block transition-colors leading-tight",
                      isActive ? "text-[#007FFF]" : "text-zinc-800"
                    )}>
                      {cat.label}
                    </span>
                    <span className="text-[11px] text-zinc-400 font-normal block mt-0.5 leading-tight">
                      {hasDefaults 
                        ? `${catData.roles?.length || 0} roles • ${catData.policies?.length || 0} policies` 
                        : "No defaults yet"}
                    </span>
                  </div>

                  {/* Overlapping Top-Right Checkmark Circle Badge */}
                  {isActive && (
                    <div className="absolute -top-1.5 -right-1.5 h-4 w-4 bg-[#007FFF] text-white rounded-full flex items-center justify-center shadow-sm animate-in scale-in duration-150">
                      <Check className="h-2.5 w-2.5 stroke-[4.5px]" />
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Summary Card */}
          <div className="bg-white border border-zinc-200/80 rounded-[20px] p-5 shadow-sm space-y-3">
            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">
              Summary
            </span>
            <div className="space-y-2">
              {CATEGORIES.map((cat) => {
                const catData = defaultsMap[cat.id] || { roles: [], gstSlab: null, policies: [] };
                const hasDefaults = catData.roles?.length > 0 || catData.gstSlab !== null || catData.policies?.length > 0;
                
                return (
                  <div key={cat.id} className="flex justify-between items-center text-xs">
                    <span className="text-zinc-500 font-bold">{cat.label}</span>
                    <span className="text-zinc-800 font-semibold">
                      {hasDefaults ? (
                        <span className="text-[#008A5D] bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-150 text-[10px] font-bold">
                          Configured
                        </span>
                      ) : (
                        <span className="text-zinc-400">--</span>
                      )}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </aside>

        {/* Right Column: Setup Panel fields */}
        <section className="flex flex-col gap-6 w-full">
          {/* Header defaults status */}
          <div className="bg-white border border-zinc-200/80 rounded-[20px] p-6 shadow-sm flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-blue-50 flex items-center justify-center border border-blue-100 text-[#007FFF] shrink-0">
                {(() => {
                  const SelectedIcon = selectedCategoryObj?.Icon || Users;
                  return <SelectedIcon className="h-5 w-5" />;
                })()}
              </div>
              <div>
                <h3 className="text-[15px] font-bold text-zinc-900">{activeCategoryLabel} Defaults</h3>
                <p className="text-[12px] text-zinc-500 mt-0.5 font-medium">
                  Personnel & Policies for all {activeCategoryLabel} items
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <span className="bg-zinc-50 text-zinc-600 border border-zinc-200 rounded-xl px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider">
                {rolesList.length} roles
              </span>
              <span className="bg-zinc-50 text-zinc-600 border border-zinc-200 rounded-xl px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider">
                {policiesList.length} policies
              </span>
            </div>
          </div>

          {/* A. Personnel & Add-ons */}
          <div className="bg-white border border-zinc-200/80 rounded-[20px] p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
              <div className="space-y-0.5">
                <h3 className="text-[14px] font-bold text-zinc-900">Personnel & Add-ons</h3>
                <p className="text-[12px] text-zinc-500 font-medium">
                  Default crew roles and add-on services for {activeCategoryLabel}
                </p>
              </div>
            </div>

            {/* Input fields */}
            <div className="bg-[#FAFAFA4D] rounded-2xl border border-zinc-150 p-4 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="space-y-1 md:col-span-2">
                  <Label className="text-[10px] font-bold text-zinc-500 uppercase">
                    Role / Service name
                  </Label>
                  <Input
                    value={roleName}
                    onChange={(e) => setRoleName(e.target.value)}
                    placeholder="Enter crew role or add-on service"
                    className="h-9 text-xs border-zinc-200 bg-white"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-[10px] font-bold text-zinc-500 uppercase">Rate</Label>
                  <div className="flex gap-2">
                    <Input
                      type="number"
                      value={rate}
                      onChange={(e) => setRate(e.target.value)}
                      placeholder="₹ Rate"
                      className="h-9 text-xs border-zinc-200 bg-white flex-1"
                    />
                    <select
                      value={rateType}
                      onChange={(e) => setRateType(e.target.value)}
                      className="h-9 rounded-lg border border-zinc-200 bg-white text-xs px-2 focus:ring-1 focus:ring-[#007FFF] outline-none"
                    >
                      <option>Per day</option>
                      <option>Per hour</option>
                      <option>Fixed</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <Label className="text-[10px] font-bold text-zinc-500 uppercase">
                  Notes (optional)
                </Label>
                <Input
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Additional conditions, inclusion guidelines, etc."
                  className="h-9 text-xs border-zinc-200 bg-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-1 border-t border-zinc-200/50">
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 text-xs font-semibold text-zinc-500 rounded-lg"
                  onClick={() => {
                    setRoleName("");
                    setRate("");
                    setNotes("");
                  }}
                >
                  Clear
                </Button>
                <Button
                  size="sm"
                  className="h-8 text-xs font-semibold bg-[#007FFF] hover:bg-[#0066CC] text-white rounded-lg px-4"
                  onClick={handleAddRole}
                >
                  + Add Role
                </Button>
              </div>
            </div>

            {/* Suggested Roles */}
            {activeSuggestedRoles.length > 0 && (
              <div className="space-y-1.5 pt-1">
                <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wide block">
                  Suggested Roles
                </span>
                <div className="flex flex-wrap gap-2">
                  {activeSuggestedRoles.map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setRoleName(r)}
                      className="text-xs bg-zinc-50 hover:bg-zinc-100 text-zinc-700 px-3 py-1.5 rounded-lg border border-zinc-200/80 font-medium transition-colors"
                    >
                      + {r}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Configured Roles List */}
            {rolesList.length > 0 && (
              <div className="space-y-2 pt-2">
                <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wide block">
                  Configured Roles ({rolesList.length})
                </span>
                <div className="border border-zinc-150 rounded-xl overflow-hidden divide-y divide-zinc-100">
                  {rolesList.map((r) => (
                    <div key={r.id} className="flex justify-between items-center p-3 bg-white text-xs">
                      <div className="space-y-0.5">
                        <span className="font-bold text-zinc-800">{r.roleName}</span>
                        {r.notes && <span className="block text-[10px] text-zinc-400">{r.notes}</span>}
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-bold text-zinc-900">
                          ₹{parseFloat(r.rate).toLocaleString()}
                        </span>
                        <span className="text-[10.5px] font-semibold text-zinc-400 uppercase">
                          {r.rateType}
                        </span>
                        <button
                          type="button"
                          className="text-zinc-400 hover:text-red-500 p-1 rounded transition-colors"
                          onClick={() => handleDeleteRole(r.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* B. Taxation & GST */}
          <div className="bg-white border border-zinc-200/80 rounded-[20px] p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
              <div>
                <h3 className="text-[14px] font-bold text-zinc-900">Taxation & GST</h3>
                <p className="text-[12px] text-zinc-500 font-medium">
                  Configure your compliance and invoice labels.
                </p>
              </div>
              {currentDefaults.gstSlab && (
                <span className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-xl px-3 py-1.5 text-[12px] font-bold shadow-sm">
                  {currentDefaults.gstSlab === "0" ? "GST Exempt" : `${currentDefaults.gstSlab}% GST Active`}
                </span>
              )}
            </div>

            <div className="space-y-3.5">
              <div className="flex items-center justify-between">
                <Label className="text-[12px] font-bold text-zinc-700 uppercase tracking-wider">
                  Select GST Slab
                </Label>
                <Button
                  onClick={() => handleSelectGst(null)}
                  className="flex items-center bg-transparent hover:bg-transparent gap-1.5 hover:text-[#007FFF] transition-colors font-medium text-[12px] text-[#242426] p-0 h-auto"
                >
                  <X className="h-3.5 w-3.5" />
                  Clear
                </Button>
              </div>
              <div className="grid grid-cols-4 gap-3">
                {[
                  { value: "0", label: "Exempt" },
                  { value: "5", label: "Reduced" },
                  { value: "18", label: "Standard" },
                  { value: "40", label: "Special" },
                ].map((slab) => {
                  const isSelected = currentDefaults.gstSlab === slab.value;
                  return (
                    <button
                      key={slab.value}
                      type="button"
                      onClick={() => handleSelectGst(isSelected ? null : slab.value)}
                      className={cn(
                        "group relative flex flex-col items-center h-16 justify-center rounded-xl border-2 transition-all duration-300 py-3.5 px-3 cursor-pointer",
                        isSelected
                          ? "border-[#007FFF] bg-[#007FFF]/5 shadow-sm"
                          : "border-zinc-100 bg-zinc-50/40 hover:border-zinc-300 hover:bg-white",
                      )}
                    >
                      <div
                        className={cn(
                          "flex items-baseline gap-0.5 transition-transform duration-300",
                          isSelected ? "scale-105" : "group-hover:scale-102",
                        )}
                      >
                        <span
                          className={cn(
                            "text-[22px] font-black tracking-tighter leading-none",
                            isSelected ? "text-[#007FFF]" : "text-zinc-800",
                          )}
                        >
                          {slab.value}
                        </span>
                        <span
                          className={cn(
                            "font-bold text-[11px] transition-colors",
                            isSelected ? "text-[#007FFF]/70" : "text-zinc-400",
                          )}
                        >
                          %
                        </span>
                      </div>
                      {isSelected && (
                        <div className="absolute top-1.5 right-1.5 h-4 w-4 rounded-full bg-[#007FFF] flex items-center justify-center shadow-md animate-scaleIn">
                          <Check className="text-white p-0.5 stroke-[4px] h-3 w-3" />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Banner info */}
            <div className={cn(
              "rounded-xl border transition-all duration-300 px-4 py-3 flex items-center gap-3",
              currentDefaults.gstSlab
                ? "bg-[#007FFF]/5 border-[#007FFF]/20"
                : "bg-amber-50/50 border-amber-200/50",
            )}>
              <div className={cn(
                "h-8 w-8 rounded-lg flex items-center justify-center shrink-0 border",
                currentDefaults.gstSlab
                  ? "bg-white border-[#007FFF]/10 shadow-sm"
                  : "bg-amber-100 border-amber-200",
              )}>
                {currentDefaults.gstSlab ? (
                  <Percent className="h-4 w-4 text-[#007FFF]" />
                ) : (
                  <Info className="h-4 w-4 text-amber-600" />
                )}
              </div>
              <div className="flex-1">
                <p className={cn("text-[13px] font-bold leading-none", currentDefaults.gstSlab ? "text-zinc-900" : "text-amber-800")}>
                  {currentDefaults.gstSlab
                    ? currentDefaults.gstSlab === "0"
                      ? "GST Exempt Policy"
                      : `${currentDefaults.gstSlab}% GST Active`
                    : "No Slab Selected"}
                </p>
                <p className="text-[11px] mt-1 font-semibold text-zinc-500">
                  Applied to all bookings and service charges.
                </p>
              </div>
            </div>
          </div>

          {/* C. Policies */}
          <div className="bg-white border border-zinc-200/80 rounded-[20px] p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
              <div className="space-y-0.5">
                <h3 className="text-[14px] font-bold text-zinc-900">Policies</h3>
                <p className="text-[12px] text-zinc-500 font-medium">
                  Default rental terms, insurance & damage policies for {activeCategoryLabel}
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-8 text-xs font-semibold gap-1 bg-white hover:bg-zinc-50 text-zinc-700"
                onClick={handleAddPolicy}
              >
                <Plus className="h-3.5 w-3.5" /> Add Policy
              </Button>
            </div>

            {/* List Policies */}
            <div className="space-y-3">
              {policiesList.map((policy) => (
                <div
                  key={policy.id}
                  className="group rounded-xl border border-zinc-200 bg-white p-4 hover:border-zinc-300 transition-all shadow-sm"
                >
                  {policy.isEditing ? (
                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        <Input
                          value={policy.heading}
                          onChange={(e) => handleUpdatePolicy(policy.id, "heading", e.target.value)}
                          placeholder="Policy heading"
                          className="h-9 text-[13px] font-semibold flex-1 focus-visible:ring-[#007FFF] border-zinc-200 rounded-lg shadow-sm"
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-9 w-9 text-zinc-400 hover:text-zinc-650 hover:bg-zinc-100 rounded-md shrink-0"
                          onClick={() => handleDeletePolicy(policy.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                        <Button
                          type="button"
                          size="icon"
                          disabled={!policy.heading.trim()}
                          className="h-9 w-9 bg-[#007FFF] hover:bg-[#0066CC] rounded-lg shrink-0 text-white shadow-sm disabled:opacity-40 disabled:pointer-events-none"
                          onClick={() => handleUpdatePolicy(policy.id, "isEditing", false)}
                        >
                          <Check className="h-4 w-4" />
                        </Button>
                      </div>
                      <Textarea
                        value={policy.details}
                        onChange={(e: any) => handleUpdatePolicy(policy.id, "details", e.target.value)}
                        placeholder="Enter policy details..."
                        className="min-h-[60px] text-[13px] bg-[#F3F3F5] border border-transparent focus-visible:!border-[#007FFF] focus-visible:!ring-0 focus-visible:!ring-offset-0 outline-none focus:outline-none rounded-lg resize-none p-3 placeholder:text-zinc-450 shadow-none"
                      />
                    </div>
                  ) : (
                    <div className="flex items-start gap-3 w-full">
                        <div className="mt-2 h-1.5 w-1.5 rounded-full bg-zinc-200 shrink-0 group-hover:bg-[#007FFF] transition-colors" />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <p className="font-semibold text-zinc-900 leading-tight py-0.5 text-[14px]">
                              {policy.heading}
                            </p>
                            <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity -mt-0.5 -mr-1 shrink-0">
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="h-7 w-7 text-zinc-400 hover:text-zinc-650 rounded-md"
                                onClick={() => handleUpdatePolicy(policy.id, "isEditing", true)}
                              >
                                <Pencil className="h-3.5 w-3.5" />
                              </Button>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="h-7 w-7 text-zinc-400 hover:text-red-500 rounded-md"
                                onClick={() => handleDeletePolicy(policy.id)}
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </Button>
                            </div>
                          </div>
                          <p className="text-[12px] text-zinc-500 leading-relaxed mt-0.5 font-normal">
                            {policy.details}
                          </p>
                        </div>
                      </div>
                    )}
                </div>
              ))}
            </div>

          </div>
        </section>
      </main>

      </div>
    </div>
  </Modal>
  );
};
