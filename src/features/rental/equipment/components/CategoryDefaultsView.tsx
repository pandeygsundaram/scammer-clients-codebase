"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import {
  Aperture,
  ArrowLeft,
  Camera as CameraIcon,
  Check,
  ChevronDown,
  Info,
  Lightbulb,
  Mic,
  Percent,
  Plus,
  Pencil,
  RotateCcw,
  Save,
  Sliders,
  Trash2,
  User,
  Users,
  Wind,
  X,
  Zap,
} from "lucide-react";
import { toast } from "react-hot-toast";
import { useRentalCategories } from "@/features/rental/studio/api/queries";
import {
  useSaveCategoryConfig,
  useCategoryConfigs,
  useDeleteCategoryAddon,
  useDeleteCategoryPolicy,
} from "../api/queries";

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

const CATEGORIES = [
  { id: "camera", label: "Camera", Icon: CameraIcon },
  { id: "lens", label: "Lenses", Icon: Aperture },
  { id: "light", label: "Lights", Icon: Lightbulb },
  { id: "drone", label: "Drone", Icon: Wind },
  { id: "generator", label: "Generator", Icon: Zap },
  { id: "audio", label: "Audio", Icon: Mic },
  { id: "stabiliser", label: "Stabiliser", Icon: Sliders },
];

const SUGGESTED_ROLES: Record<string, string[]> = {
  camera: [
    "Camera Operator (DOP)",
    "1st Assistant Camera (1st AC / Focus Puller)",
    "2nd Assistant Camera (2nd AC / Clapper Loader)",
    "DIT (Digital Imaging Technician)",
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
  stabiliser: [
    "Gimbal Operator",
    "Steadicam Operator",
    "Rigging Technician",
  ],
};

const SUGGESTED_POLICIES = [
  { title: "Insurance Requirement", desc: "Equipment must be fully insured by the production house before dispatch." },
  { title: "Accessory Returns", desc: "All cables, batteries, and smaller accessories must be checked and returned in original boxes." },
  { title: "Sensor Damage Policy", desc: "Laser burns or sensor damage during shooting is the sole financial responsibility of the client." },
  { title: "Late Return Penalty", desc: "Late returns beyond 2 hours of booking slot end will trigger a half-day additional rental charge." },
];

const RATE_TYPE_OPTIONS = [
  "Per day",
  "Per call sheet",
  "Per week",
  "Per project",
];

function RateTypeSelect({
  value,
  onChange,
}: {
  value: string;
  onChange: (val: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const activeOption = value || "Per day";

  return (
    <div className="relative inline-block text-left" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="h-9 min-w-[160px] px-3.5 bg-white dark:bg-gray-900 border border-zinc-200/90 dark:border-gray-700 rounded-lg flex items-center justify-between gap-3 text-xs font-semibold text-zinc-900 dark:text-gray-100 hover:bg-zinc-50 dark:hover:bg-gray-800/80 transition-all shadow-xs cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#007FFF]/20"
      >
        <span>{activeOption}</span>
        <ChevronDown className={cn("h-4 w-4 text-zinc-400 transition-transform duration-200", open && "rotate-180")} />
      </button>

      {open && (
        <div className="absolute right-0 mt-1.5 w-48 rounded-2xl bg-white dark:bg-gray-900 border border-zinc-200/90 dark:border-gray-800 shadow-xl p-1.5 z-50 animate-in fade-in-80 zoom-in-95 duration-100">
          {RATE_TYPE_OPTIONS.map((option) => {
            const isSelected = activeOption.toLowerCase() === option.toLowerCase();
            return (
              <button
                key={option}
                type="button"
                onClick={() => {
                  onChange(option);
                  setOpen(false);
                }}
                className={cn(
                  "w-full text-left px-3.5 py-2.5 rounded-xl text-xs flex items-center justify-between transition-colors cursor-pointer",
                  isSelected
                    ? "bg-zinc-100/90 dark:bg-gray-800 text-zinc-900 dark:text-white font-semibold"
                    : "text-zinc-700 dark:text-gray-300 font-medium hover:bg-zinc-50 dark:hover:bg-gray-800/50"
                )}
              >
                <span>{option}</span>
                {isSelected && <Check className="h-4 w-4 text-zinc-900 dark:text-white stroke-[2.5px]" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export const CategoryDefaultsView = () => {
  const router = useRouter();
  const [activeCategory, setActiveCategory] = useState("camera");
  const [defaultsMap, setDefaultsMap] = useState<Record<string, CategoryDefaults>>({});

  // Fetch categories & configs
  const { data: categoriesData } = useRentalCategories("equipment");
  const rawCategories: any[] = categoriesData?.data?.results || [];
  const saveCategoryConfigMutation = useSaveCategoryConfig();
  const deleteCategoryAddonMutation = useDeleteCategoryAddon();
  const deleteCategoryPolicyMutation = useDeleteCategoryPolicy();

  const { data: configsData } = useCategoryConfigs(true);

  // Personnel Form State
  const [roleName, setRoleName] = useState("");
  const [rate, setRate] = useState("");
  const [rateType, setRateType] = useState("Per day");
  const [notes, setNotes] = useState("");

  // Map configsData to defaultsMap when loaded
  useEffect(() => {
    if (!configsData || !rawCategories.length) return;

    const list = configsData.data?.results || configsData.data || configsData || [];
    if (!Array.isArray(list)) return;

    const newDefaultsMap: Record<string, CategoryDefaults> = {};

    list.forEach((config: any) => {
      const configCatId = typeof config.category === "object" ? config.category?.id : config.category;
      if (!configCatId) return;

      const matchingCategory = rawCategories.find((c: any) => c.id === configCatId);
      if (!matchingCategory) return;

      const staticCatId = matchingCategory.code?.toLowerCase();
      if (!staticCatId) return;

      const rawAddons = config.default_addons || config.addon || config.addons || [];
      const roles: PersonnelItem[] = rawAddons.map((addon: any) => {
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

      const rawPolicies = config.default_policy || config.policy || config.policies || [];
      const policies: DefaultPolicyItem[] = rawPolicies.map((p: any) => ({
        id: p.id || Math.random().toString(),
        heading: p.title || p.heading || "",
        details: p.description || p.details || "",
        isEditing: false,
      }));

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
  }, [configsData, rawCategories]);

  const currentDefaults = defaultsMap[activeCategory] || {
    roles: [],
    gstSlab: "18",
    policies: [],
  };

  const updateActiveDefaults = (updater: (prev: CategoryDefaults) => CategoryDefaults) => {
    setDefaultsMap((prev) => ({
      ...prev,
      [activeCategory]: updater(prev[activeCategory] || { roles: [], gstSlab: "18", policies: [] }),
    }));
  };

  // Personnel Handlers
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

  // GST Handlers
  const handleSelectGst = (slab: string | null) => {
    updateActiveDefaults((prev) => ({
      ...prev,
      gstSlab: slab,
    }));
  };

  // Policies Handlers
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

  // Save Logic
  const handleSave = async (shouldNavigateBack: boolean = false) => {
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

      if (shouldNavigateBack) {
        router.push("/rental/inventory-equipment");
      }
    } catch (err) {
      console.error("Save category defaults error:", err);
    }
  };

  const selectedCategoryObj = CATEGORIES.find((c) => c.id === activeCategory);
  const activeCategoryLabel = selectedCategoryObj?.label || "Camera";
  const activeSuggestedRoles = SUGGESTED_ROLES[activeCategory] || [];
  const rolesList = currentDefaults.roles || [];
  const policiesList = currentDefaults.policies || [];

  return (
    <div className="w-full space-y-6">
      <div className="w-full space-y-6">
        {/* Category Defaults Header Card matching Figma */}
        <div className="bg-white dark:bg-gray-900 border border-zinc-200/80 dark:border-gray-800 rounded-2xl p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <button
              type="button"
              onClick={() => router.push("/rental/inventory-equipment")}
              className="h-9 w-9 rounded-xl bg-zinc-100 dark:bg-gray-800 flex items-center justify-center text-zinc-600 dark:text-gray-300 hover:bg-zinc-200 dark:hover:bg-gray-700 transition-colors shrink-0 cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <div>
              <h1 className="text-lg font-bold text-zinc-900 dark:text-white leading-tight">Category Defaults</h1>
              <p className="text-xs text-zinc-500 dark:text-gray-400 font-medium mt-0.5">
                Set Personnel & Policies once per category — auto-applied to all items
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Button
              type="button"
              className="bg-[#007FFF] hover:bg-[#0066CC] text-white font-semibold h-9 rounded-lg px-4 gap-2 shadow-xs text-xs transition-all"
              onClick={() => handleSave(true)}
              disabled={saveCategoryConfigMutation.isPending}
            >
              <Save className="h-4 w-4" />
              {saveCategoryConfigMutation.isPending ? "Saving..." : "Save & Go Back"}
            </Button>
          </div>
        </div>

        {/* Banner */}
        <div className="relative overflow-hidden bg-[#007FFF]/5 border border-[#007FFF]/20 py-3.5 px-5 pl-6 rounded-2xl flex items-center gap-3.5 w-full">
          <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-[#007FFF]" />
          <div className="h-8 w-8 bg-[#007FFF]/10 rounded-xl flex items-center justify-center shrink-0">
            <Info className="h-4 w-4 text-[#007FFF]" />
          </div>
          <div className="flex flex-col gap-0.5">
            <h4 className="font-semibold text-xs text-[#007FFF]">
              One-Time Setup for Each Category
            </h4>
            <p className="text-xs text-zinc-600 dark:text-gray-300">
              Define Personnel & Add-ons and Policies here once per category. They will automatically apply to every new item you add in that category — no need to repeat for each of 40-100+ items.
            </p>
          </div>
        </div>

        {/* Main Grid Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-[220px_1fr] gap-6 items-start">
          {/* Left Column: Sidebar & Summary matching Figma */}
          <aside className="flex flex-col gap-3 w-full max-w-[220px]">
            {/* Standalone CATEGORIES Header */}
            <span className="text-xs font-bold text-zinc-400 dark:text-gray-500 uppercase tracking-wider px-1 block">
              CATEGORIES
            </span>

            {/* Individual Category Cards */}
            <div className="space-y-2.5">
              {CATEGORIES.map((cat) => {
                const isActive = cat.id === activeCategory;
                const catData = defaultsMap[cat.id] || { roles: [], gstSlab: null, policies: [] };
                const hasDefaults = catData.roles?.length > 0 || catData.policies?.length > 0;

                return (
                  <button
                    key={cat.id}
                    onClick={() => setActiveCategory(cat.id)}
                    className={cn(
                      "flex items-center gap-3.5 p-3 rounded-2xl w-full text-left transition-all duration-200 relative cursor-pointer border bg-white dark:bg-gray-900",
                      isActive
                        ? "border-2 border-[#007FFF] bg-[#007FFF]/5 shadow-xs"
                        : "border-zinc-200/80 dark:border-gray-800 hover:border-zinc-300 dark:hover:border-gray-700"
                    )}
                  >
                    {/* Left Icon Box */}
                    <div className={cn(
                      "h-9 w-9 rounded-xl flex items-center justify-center shrink-0 transition-colors",
                      isActive
                        ? "bg-[#007FFF]/10 text-[#007FFF]"
                        : "bg-zinc-100 dark:bg-gray-800 text-zinc-400 dark:text-gray-500"
                    )}>
                      <cat.Icon className="h-4.5 w-4.5" />
                    </div>

                    {/* Text Details */}
                    <div className="flex-1 min-w-0">
                      <span className={cn(
                        "text-sm font-bold block transition-colors leading-tight",
                        isActive ? "text-[#007FFF]" : "text-zinc-800 dark:text-gray-200"
                      )}>
                        {cat.label}
                      </span>
                      <span className="text-xs text-zinc-400 dark:text-gray-500 font-normal block mt-0.5 leading-tight">
                        {hasDefaults
                          ? `${catData.roles?.length || 0} roles • ${catData.policies?.length || 0} policies`
                          : "No defaults yet"}
                      </span>
                    </div>

                    {/* Overlapping Top-Right Checkmark Badge */}
                    {isActive && (
                      <div className="absolute -top-1.5 -right-1.5 h-4.5 w-4.5 bg-[#007FFF] text-white rounded-full flex items-center justify-center shadow-xs">
                        <Check className="h-3 w-3 stroke-[3.5px]" />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Divider */}
            <div className="border-t border-zinc-200/80 dark:border-gray-800 my-2" />

            {/* Summary Card */}
            <div className="bg-white dark:bg-gray-900 border border-zinc-200/80 dark:border-gray-800 rounded-2xl p-4.5 shadow-xs space-y-3">
              <h3 className="text-sm font-bold text-zinc-800 dark:text-gray-200">
                Summary
              </h3>
              <div className="space-y-2.5">
                {CATEGORIES.map((cat) => {
                  const catData = defaultsMap[cat.id] || { roles: [], gstSlab: null, policies: [] };
                  const hasDefaults = catData.roles?.length > 0 || catData.policies?.length > 0;

                  return (
                    <div key={cat.id} className="flex justify-between items-center text-xs">
                      <div className="flex items-center gap-2 text-zinc-500 dark:text-gray-400 font-medium">
                        <cat.Icon className="h-3.5 w-3.5 text-zinc-400" />
                        <span>{cat.label}</span>
                      </div>
                      <span>
                        {hasDefaults ? (
                          <span className="text-[#008A5D] bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800 text-[10px] font-bold">
                            Configured
                          </span>
                        ) : (
                          <span className="text-zinc-400 dark:text-gray-600 font-normal">--</span>
                        )}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </aside>

          {/* Right Column: Active Category Configuration */}
          <section className="flex flex-col gap-6 w-full">
            {/* Active Header Card */}
            <div className="bg-white dark:bg-gray-900 border border-zinc-200/80 dark:border-gray-800 rounded-2xl p-5 shadow-sm flex items-center justify-between">
              <div className="flex items-center gap-3.5">
                <div className="h-11 w-11 rounded-xl bg-[#007FFF]/10 flex items-center justify-center border border-[#007FFF]/20 text-[#007FFF] shrink-0">
                  {(() => {
                    const SelectedIcon = selectedCategoryObj?.Icon || Users;
                    return <SelectedIcon className="h-5 w-5" />;
                  })()}
                </div>
                <div>
                  <h3 className="text-base font-bold text-zinc-900 dark:text-white">{activeCategoryLabel} Defaults</h3>
                  <p className="text-xs text-zinc-500 dark:text-gray-400 font-medium mt-0.5">
                    Personnel & Policies for all {activeCategoryLabel} items
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="bg-[#F4F4F6] dark:bg-gray-800 text-[#616168] dark:text-gray-300 border border-zinc-200/60 dark:border-gray-700 rounded-full px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider">
                  {rolesList.length} ROLES
                </span>
                <span className="bg-[#F4F4F6] dark:bg-gray-800 text-[#616168] dark:text-gray-300 border border-zinc-200/60 dark:border-gray-700 rounded-full px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider">
                  {policiesList.length} POLICIES
                </span>
              </div>
            </div>

            {/* Personnel & Add-ons Section */}
            <div className="bg-white dark:bg-gray-900 border border-zinc-200/80 dark:border-gray-800 rounded-2xl p-6 shadow-sm space-y-5">
              <div className="flex items-center justify-between pb-4 border-b border-zinc-100 dark:border-gray-800">
                <div className="flex items-center gap-2.5">
                  <div className="h-8 w-8 rounded-lg bg-blue-50 dark:bg-blue-950/40 text-[#007FFF] flex items-center justify-center">
                    <Users className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-zinc-900 dark:text-white">Personnel & Add-ons</h3>
                    <p className="text-xs text-zinc-500 dark:text-gray-400 font-medium">
                      Default crew roles and add-on services for {activeCategoryLabel}
                    </p>
                  </div>
                </div>
                <Button
                  size="sm"
                  className="bg-[#007FFF] hover:bg-[#0066CC] text-white rounded-lg px-3.5 text-xs font-semibold gap-1.5"
                  onClick={() => {
                    const el = document.getElementById("role-input-field");
                    el?.focus();
                  }}
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add
                </Button>
              </div>

              {/* Configured Roles List */}
              {rolesList.length > 0 && (
                <div className="space-y-2.5">
                  {rolesList.map((r) => (
                    <div
                      key={r.id}
                      className="group flex items-start justify-between p-4 rounded-xl border border-zinc-200/80 dark:border-gray-800 bg-white dark:bg-gray-900 hover:border-zinc-300 dark:hover:border-gray-700 transition-all shadow-sm"
                    >
                      <div className="flex items-start gap-3">
                        <div className="mt-1 h-2 w-2 rounded-full bg-[#007FFF] shrink-0" />
                        <div>
                          <p className="font-bold text-sm text-zinc-900 dark:text-white leading-tight">
                            {r.roleName}
                          </p>
                          {r.notes && (
                            <p className="text-xs text-zinc-500 dark:text-gray-400 mt-1 font-normal leading-relaxed">
                              {r.notes}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-4 shrink-0">
                        <div className="text-right">
                          <span className="font-bold text-sm text-zinc-900 dark:text-white">
                            ₹{parseFloat(r.rate).toLocaleString()}
                          </span>
                          <span className="text-xs text-zinc-500 dark:text-gray-400 font-medium ml-1">
                            / {r.rateType}
                          </span>
                        </div>
                        <button
                          type="button"
                          className="text-zinc-400 hover:text-red-500 p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
                          onClick={() => handleDeleteRole(r.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Inline Add Role Form matching Figma */}
              <div className="bg-white dark:bg-gray-900 rounded-2xl border border-zinc-200/80 dark:border-gray-800 p-4 space-y-3">
                {/* Row 1: Role/Service Name (flex-1), ₹ Rate (w-36), Rate Type Dropdown */}
                <div className="flex flex-col sm:flex-row items-center gap-3 w-full">
                  <div className="relative flex-1 min-w-0 w-full">
                    <Users className="absolute left-3.5 top-2.5 h-4 w-4 text-zinc-400" />
                    <Input
                      id="role-input-field"
                      value={roleName}
                      onChange={(e) => setRoleName(e.target.value)}
                      placeholder="E.g. Equipment, Role, Service, tripods, Microphones"
                      className="h-9 text-xs pl-10 border-zinc-200/80 dark:border-gray-700 bg-white dark:bg-gray-900 rounded-lg w-full"
                    />
                  </div>

                  <div className="relative w-full sm:w-36 shrink-0">
                    <span className="absolute left-3.5 top-2.5 text-xs font-medium text-zinc-400">₹</span>
                    <Input
                      type="number"
                      value={rate}
                      onChange={(e) => setRate(e.target.value)}
                      placeholder="Rate"
                      className="h-9 text-xs pl-8 border-zinc-200/80 dark:border-gray-700 bg-white dark:bg-gray-900 rounded-lg w-full"
                    />
                  </div>

                  <div className="shrink-0 w-full sm:w-auto">
                    <RateTypeSelect value={rateType} onChange={setRateType} />
                  </div>
                </div>

                {/* Row 2: Notes/Description (flex-1), Clear Button with refresh icon, Add Role Button */}
                <div className="flex flex-col sm:flex-row items-center gap-3 w-full">
                  <div className="flex-1 min-w-0 w-full">
                    <Input
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Notes, Description (optional)"
                      className="h-9 text-xs border-zinc-200/80 dark:border-gray-700 bg-white dark:bg-gray-900 rounded-lg w-full"
                    />
                  </div>

                  <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto justify-end">
                    <Button
                      type="button"
                      variant="outline"
                      disabled={!roleName.trim() && !rate.trim() && !notes.trim()}
                      className="h-9 text-xs font-medium border-zinc-200/80 dark:border-gray-700 text-zinc-600 dark:text-gray-300 rounded-lg px-4 bg-white dark:bg-gray-900 hover:bg-zinc-50 dark:hover:bg-gray-800 gap-1.5 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                      onClick={() => {
                        setRoleName("");
                        setRate("");
                        setNotes("");
                      }}
                    >
                      <RotateCcw className="h-3.5 w-3.5 text-zinc-500" />
                      Clear
                    </Button>
                    <Button
                      type="button"
                      disabled={!roleName.trim()}
                      className="h-9 text-xs font-semibold bg-[#007FFF] hover:bg-[#0066CC] text-white rounded-lg px-4 gap-1.5 shadow-xs cursor-pointer disabled:bg-[#85C2FF] disabled:opacity-80 disabled:cursor-not-allowed disabled:shadow-none"
                      onClick={handleAddRole}
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add Role
                    </Button>
                  </div>
                </div>
              </div>

              {/* Suggestions */}
              {activeSuggestedRoles.length > 0 && (
                <div className="space-y-2 pt-1">
                  <div className="relative flex items-center justify-center">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-zinc-200/60 dark:border-gray-800" />
                    </div>
                    <span className="relative bg-white dark:bg-gray-900 px-3 text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
                      Suggestions — Click to fill form
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {activeSuggestedRoles.map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setRoleName(r)}
                        className="text-xs bg-zinc-50 dark:bg-gray-800 hover:bg-zinc-100 dark:hover:bg-gray-700 text-zinc-700 dark:text-gray-300 px-3 py-1.5 rounded-lg border border-zinc-200/80 dark:border-gray-700 font-medium transition-colors cursor-pointer"
                      >
                        + {r}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Taxation & GST Section */}
            <div className="bg-white dark:bg-gray-900 border border-zinc-200/80 dark:border-gray-800 rounded-2xl p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-zinc-100 dark:border-gray-800">
                <div>
                  <h3 className="text-sm font-bold text-zinc-900 dark:text-white">Taxation & GST</h3>
                  <p className="text-xs text-zinc-500 dark:text-gray-400 font-medium">
                    Configure your compliance and invoice labels.
                  </p>
                </div>
                {currentDefaults.gstSlab && (
                  <span className="inline-flex items-center gap-1.5 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 rounded-xl px-3 py-1.5 text-xs font-bold shadow-xs">
                    {currentDefaults.gstSlab === "0" ? "GST Exempt" : `${currentDefaults.gstSlab}% GST Active`}
                  </span>
                )}
              </div>

              <div className="space-y-3.5">
                <div className="flex items-center justify-between">
                  <Label className="text-xs font-bold text-zinc-700 dark:text-gray-300 uppercase tracking-wider">
                    Select GST Slab
                  </Label>
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => handleSelectGst(null)}
                    className="flex items-center bg-transparent hover:bg-transparent gap-1.5 text-xs text-zinc-600 dark:text-gray-400 hover:text-[#007FFF] p-0 h-auto font-medium"
                  >
                    <X className="h-3.5 w-3.5" />
                    Clear
                  </Button>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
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
                          "group relative flex flex-col items-center h-16 justify-center rounded-xl border-2 transition-all duration-200 py-3.5 px-3 cursor-pointer",
                          isSelected
                            ? "border-[#007FFF] bg-[#007FFF]/5 shadow-xs"
                            : "border-zinc-100 dark:border-gray-800 bg-zinc-50/40 dark:bg-gray-800/40 hover:border-zinc-300 dark:hover:border-gray-700 hover:bg-white dark:hover:bg-gray-800",
                        )}
                      >
                        <div
                          className={cn(
                            "flex items-baseline gap-0.5 transition-transform duration-200",
                            isSelected ? "scale-105" : "group-hover:scale-102",
                          )}
                        >
                          <span
                            className={cn(
                              "text-xl font-black tracking-tighter leading-none",
                              isSelected ? "text-[#007FFF]" : "text-zinc-800 dark:text-gray-200",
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
                          <div className="absolute top-1.5 right-1.5 h-4 w-4 rounded-full bg-[#007FFF] flex items-center justify-center shadow-xs">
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
                "rounded-xl border transition-all duration-200 px-4 py-3 flex items-center gap-3",
                currentDefaults.gstSlab
                  ? "bg-[#007FFF]/5 border-[#007FFF]/20"
                  : "bg-amber-50/50 dark:bg-amber-950/20 border-amber-200/50 dark:border-amber-800/50",
              )}>
                <div className={cn(
                  "h-8 w-8 rounded-lg flex items-center justify-center shrink-0 border",
                  currentDefaults.gstSlab
                    ? "bg-white dark:bg-gray-900 border-[#007FFF]/10 shadow-xs"
                    : "bg-amber-100 dark:bg-amber-900/40 border-amber-200 dark:border-amber-800",
                )}>
                  {currentDefaults.gstSlab ? (
                    <Percent className="h-4 w-4 text-[#007FFF]" />
                  ) : (
                    <Info className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                  )}
                </div>
                <div className="flex-1">
                  <p className={cn("text-xs font-bold leading-none", currentDefaults.gstSlab ? "text-zinc-900 dark:text-white" : "text-amber-800 dark:text-amber-300")}>
                    {currentDefaults.gstSlab
                      ? currentDefaults.gstSlab === "0"
                        ? "GST Exempt Policy"
                        : `${currentDefaults.gstSlab}% GST Active`
                      : "No Slab Selected"}
                  </p>
                  <p className="text-[11px] mt-1 font-medium text-zinc-500 dark:text-gray-400">
                    Applied to all bookings and service charges.
                  </p>
                </div>
              </div>
            </div>

            {/* Policies Section */}
            <div className="bg-white dark:bg-gray-900 border border-zinc-200/80 dark:border-gray-800 rounded-2xl p-6 shadow-sm space-y-5">
              <div className="flex items-center justify-between pb-4 border-b border-zinc-100 dark:border-gray-800">
                <div>
                  <h3 className="text-sm font-bold text-zinc-900 dark:text-white">Policies</h3>
                  <p className="text-xs text-zinc-500 dark:text-gray-400 font-medium">
                    Default rental terms, insurance & damage policies for {activeCategoryLabel}
                  </p>
                </div>
                <Button
                  type="button"
                  size="sm"
                  className="h-8 text-xs font-semibold gap-1 bg-[#007FFF] hover:bg-[#0066CC] text-white rounded-lg px-3.5"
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
                    className="group rounded-xl border border-zinc-200/80 dark:border-gray-800 bg-white dark:bg-gray-900 p-4 hover:border-zinc-300 dark:hover:border-gray-700 transition-all shadow-sm"
                  >
                    {policy.isEditing ? (
                      <div className="space-y-3">
                        <div className="flex items-center gap-2">
                          <Input
                            value={policy.heading}
                            onChange={(e) => handleUpdatePolicy(policy.id, "heading", e.target.value)}
                            placeholder="New Policy"
                            className="h-9 text-xs font-semibold flex-1 border-zinc-200/80 dark:border-gray-700 rounded-lg shadow-sm"
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="h-9 w-9 text-zinc-400 hover:text-zinc-600 rounded-lg shrink-0"
                            onClick={() => handleDeletePolicy(policy.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                          <Button
                            type="button"
                            size="icon"
                            disabled={!policy.heading.trim()}
                            className="h-9 w-9 bg-[#007FFF] hover:bg-[#0066CC] rounded-lg shrink-0 text-white shadow-sm disabled:opacity-40"
                            onClick={() => handleUpdatePolicy(policy.id, "isEditing", false)}
                          >
                            <Check className="h-4 w-4" />
                          </Button>
                        </div>
                        <Textarea
                          value={policy.details}
                          onChange={(e: any) => handleUpdatePolicy(policy.id, "details", e.target.value)}
                          placeholder="Policy details..."
                          className="min-h-[70px] text-xs bg-zinc-50 dark:bg-gray-800 border border-zinc-200/80 dark:border-gray-700 rounded-lg p-3 placeholder:text-zinc-400"
                        />
                      </div>
                    ) : (
                      <div className="flex items-start gap-3 w-full">
                        <div className="mt-2 h-1.5 w-1.5 rounded-full bg-zinc-300 dark:bg-gray-600 shrink-0 group-hover:bg-[#007FFF] transition-colors" />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <p className="font-semibold text-zinc-900 dark:text-white leading-tight py-0.5 text-sm">
                              {policy.heading}
                            </p>
                            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="h-7 w-7 text-zinc-400 hover:text-zinc-700 dark:hover:text-gray-200 rounded-md"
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
                          <p className="text-xs text-zinc-500 dark:text-gray-400 leading-relaxed mt-0.5 font-normal">
                            {policy.details}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Policy Suggestions */}
              <div className="space-y-2 pt-1">
                <div className="relative flex items-center justify-center">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-zinc-200/60 dark:border-gray-800" />
                  </div>
                  <span className="relative bg-white dark:bg-gray-900 px-3 text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
                    Suggestions — Click to fill form
                  </span>
                </div>
                <div className="flex flex-wrap gap-2 pt-1">
                  {SUGGESTED_POLICIES.map((p) => (
                    <button
                      key={p.title}
                      type="button"
                      onClick={() => handleFillPolicy(p.title, p.desc)}
                      className="text-xs bg-zinc-50 dark:bg-gray-800 hover:bg-zinc-100 dark:hover:bg-gray-700 text-zinc-700 dark:text-gray-300 px-3 py-1.5 rounded-lg border border-zinc-200/80 dark:border-gray-700 font-medium transition-colors cursor-pointer"
                    >
                      + {p.title}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Form Action Card matching Figma */}
            <div className="bg-white dark:bg-gray-900 border border-zinc-200/80 dark:border-gray-800 rounded-2xl p-5 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
              <p className="text-xs text-zinc-400 dark:text-gray-500 font-normal">
                Defaults will auto-apply to all new items in each category
              </p>

              <div className="flex items-center gap-3">
                <Button
                  type="button"
                  variant="outline"
                  className="border-zinc-200/80 dark:border-gray-700 text-zinc-700 dark:text-gray-300 font-semibold h-9 rounded-xl px-5 text-xs bg-white dark:bg-gray-900 hover:bg-zinc-50 dark:hover:bg-gray-800 transition-colors"
                  onClick={() => router.push("/rental/inventory-equipment")}
                  disabled={saveCategoryConfigMutation.isPending}
                >
                  Cancel
                </Button>
                <Button
                  className="bg-[#007FFF] hover:bg-[#0066CC] text-white font-semibold h-9 rounded-xl px-5 gap-2 text-xs shadow-xs transition-all"
                  onClick={() => handleSave(false)}
                  disabled={saveCategoryConfigMutation.isPending}
                >
                  <Check className="h-4 w-4 stroke-[2.5px]" />
                  {saveCategoryConfigMutation.isPending ? "Saving..." : "Save Defaults"}
                </Button>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
