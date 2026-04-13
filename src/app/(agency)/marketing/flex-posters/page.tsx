/* eslint-disable @typescript-eslint/ban-ts-comment */
// @ts-nocheck
"use client";
// app/(agency)/marketing/flex-posters/page.tsx

import { useState, useEffect, useCallback, Suspense, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useResolvedUser } from "@/hooks/useResolvedUser";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus, Search, Filter, MoreVertical, Edit, Trash2,
  Megaphone, Calendar, LayoutGrid, List, Check, ChevronDown,
  FileImage, Layers, Shirt, AlertTriangle, X, Loader2, Presentation,
  Settings, Save, Building2, MapPin, Percent,
} from "lucide-react";
import { AgencyTopBar } from "@/components/workspace/layout/AgencyTopBar";
import { Inter } from "next/font/google";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { getPosterList, deletePosterDetails, type PrintMasterRecord } from "@/lib/api/printMaster";
import {
  printMasterProfileAPI,
  type PrintMasterProfile,
  type PrintMasterProfilePayload,
} from "@/lib/api/printMasterProfile";

const inter = Inter({ subsets: ["latin"], weight: ["300", "400", "500", "600", "700"] });

/* ─── Types & constants ──────────────────────────────────────────────────── */

const BUILDER_ROUTES = {
  poster:  "/marketing/posters",
  flex:    "/marketing/flex",
  merch:   "/marketing/merch",
  standee: "/marketing/standee",
} as const;

type AdTab = "poster" | "flex" | "merch" | "standee";
const VALID_TABS: AdTab[] = ["poster", "flex", "merch", "standee"];

const TABS: { id: AdTab; label: string; icon: React.ReactNode }[] = [
  { id: "poster",  label: "Posters",  icon: <FileImage    className="w-4 h-4" /> },
  { id: "flex",    label: "Flex",     icon: <Layers       className="w-4 h-4" /> },
  { id: "merch",   label: "Merch",    icon: <Shirt        className="w-4 h-4" /> },
  { id: "standee", label: "Standees", icon: <Presentation className="w-4 h-4" /> },
];

const TAB_TO_API_TYPE: Record<AdTab, string> = {
  poster: "poster", flex: "flex", merch: "merch", standee: "standee",
};

type MainTab = "inventory" | "profile";

/* ─── Helpers ────────────────────────────────────────────────────────────── */

function recordToDisplayAd(r: PrintMasterRecord, tab: AdTab) {
  const firstFormat   = r.ad_format?.[0];
  const firstMaterial = r.price_rule?.material?.[0];
  const firstAddon    = r.price_rule?.addon?.[0];
  const material      = firstMaterial?.name ?? firstFormat?.name ?? "—";
  const tech          = tab === "merch" ? "Unit Based" : tab === "standee" ? "Eco Solvent" : tab === "flex" ? "UV Printing" : "Digital Offset";
  const pricingModel  = tab === "standee" ? "Hybrid (Area+Unit)" : tab === "merch" ? "Unit Based" : "Area Based (Sq.Ft)";
  return {
    id: r.id,
    title: r.name ?? "Untitled",
    type: tab.charAt(0).toUpperCase() + tab.slice(1),
    tab,
    status: "active" as const,
    material, tech,
    minQty: r.min_quantity ? `${r.min_quantity} Unit${r.min_quantity !== 1 ? "s" : ""}` : "—",
    delivery: firstAddon?.name ?? "Standard",
    pricingModel,
    lastUpdated: "—",
  };
}

type DisplayAd = ReturnType<typeof recordToDisplayAd>;

/* ─── Sub-components ──────────────────────────────────────────────────────── */

function StatusBadge({ status }: { status: "active" | "draft" | "paused" }) {
  const cfg = {
    active: { dot: "bg-green-400", text: "text-green-700", bg: "bg-green-50 border-green-200",  label: "Active" },
    paused: { dot: "bg-amber-400", text: "text-amber-700", bg: "bg-amber-50 border-amber-200",  label: "Paused" },
    draft:  { dot: "bg-slate-400", text: "text-slate-600", bg: "bg-slate-50 border-slate-200",  label: "Draft"  },
  }[status];
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-semibold ${cfg.bg} ${cfg.text}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} /> {cfg.label}
    </span>
  );
}

function DeleteConfirm({ title, onConfirm, onCancel, isDeleting }: {
  title: string;
  onConfirm: () => void;
  onCancel: () => void;
  isDeleting: boolean;
}) {
  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={!isDeleting ? onCancel : undefined} />
      <div className="relative bg-white rounded-2xl shadow-2xl p-6 w-full max-w-sm mx-4">
        <div className="flex items-start gap-4 mb-5">
          <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0">
            <AlertTriangle className="w-5 h-5 text-red-500" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 text-base">Delete Ad</h3>
            <p className="text-slate-500 text-sm mt-1">
              Delete <span className="font-semibold text-slate-800">&quot;{title}&quot;</span>? This cannot be undone.
            </p>
          </div>
        </div>
        <div className="flex gap-3 justify-end">
          <button
            onClick={onCancel}
            disabled={isDeleting}
            className="px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 rounded-lg disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={isDeleting}
            className="px-4 py-2 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg disabled:opacity-50 flex items-center gap-2"
          >
            {isDeleting ? <><Loader2 className="w-4 h-4 animate-spin" /> Deleting…</> : "Delete"}
          </button>
        </div>
      </div>
    </div>
  );
}

function AdCardGrid({ ad, onEdit, onDelete }: { ad: DisplayAd; onEdit: () => void; onDelete: () => void }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const tabColor  = { poster: "from-blue-50 to-indigo-100", flex: "from-indigo-50 to-purple-100", merch: "from-purple-50 to-pink-100", standee: "from-emerald-50 to-teal-100" }[ad.tab];
  const iconColor = { poster: "text-blue-500", flex: "text-indigo-500", merch: "text-purple-500", standee: "text-emerald-500" }[ad.tab];
  return (
    <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden hover:shadow-lg transition-all duration-300 group flex flex-col h-full">
      <div className={`relative h-40 bg-gradient-to-br ${tabColor} flex flex-col items-center justify-center overflow-hidden`}>
        <div className="w-12 h-12 rounded-full bg-white/70 flex items-center justify-center mb-2 shadow-sm">
          {ad.tab === "poster"  && <FileImage    className={`w-6 h-6 ${iconColor}`} />}
          {ad.tab === "flex"    && <Layers       className={`w-6 h-6 ${iconColor}`} />}
          {ad.tab === "merch"   && <Shirt        className={`w-6 h-6 ${iconColor}`} />}
          {ad.tab === "standee" && <Presentation className={`w-6 h-6 ${iconColor}`} />}
        </div>
        <p className={`text-xs font-bold ${iconColor}`}>{ad.type}</p>
        <div className="absolute top-2.5 left-2.5"><StatusBadge status={ad.status} /></div>
        <div className="absolute top-2.5 right-2.5">
          <div className="relative">
            <button onClick={e => { e.stopPropagation(); setMenuOpen(p => !p); }}
              className="w-7 h-7 bg-white/80 backdrop-blur-sm rounded-lg flex items-center justify-center shadow-sm hover:bg-white">
              <MoreVertical className="w-3.5 h-3.5 text-slate-600" />
            </button>
            {menuOpen && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
                <div className="absolute right-0 top-8 w-36 bg-white border border-slate-200 rounded-xl shadow-lg py-1 z-20">
                  <button onClick={() => { setMenuOpen(false); onEdit(); }}
                    className="w-full px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2">
                    <Edit className="w-3.5 h-3.5" /> Edit
                  </button>
                  <div className="my-1 border-t border-slate-100" />
                  <button onClick={() => { setMenuOpen(false); onDelete(); }}
                    className="w-full px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-2">
                    <Trash2 className="w-3.5 h-3.5" /> Delete
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
      <div className="p-4 flex flex-col flex-1">
        <div className="mb-3">
          <h3 className="font-bold text-slate-900 text-sm leading-snug line-clamp-2 group-hover:text-blue-600 transition-colors cursor-pointer" onClick={onEdit}>{ad.title}</h3>
          <p className="text-[11px] text-slate-400 mt-0.5">#{ad.id.slice(0, 8)}</p>
        </div>
        <div className="grid grid-cols-2 gap-x-4 gap-y-2.5 mb-3">
          {[{ label: "Material", value: ad.material }, { label: "Tech", value: ad.tech }, { label: "Min Qty", value: ad.minQty }, { label: "Delivery", value: ad.delivery }].map(({ label, value }) => (
            <div key={label}>
              <p className="text-[10px] uppercase tracking-wide text-slate-400 font-medium mb-0.5">{label}</p>
              <p className="text-xs font-semibold text-slate-700 truncate">{value}</p>
            </div>
          ))}
        </div>
        <div className="bg-slate-50 border border-slate-100 rounded-lg px-3 py-2 mb-3">
          <p className="text-[10px] uppercase tracking-wide text-slate-400 font-medium mb-0.5">Pricing Model</p>
          <p className="text-xs font-bold text-slate-800">{ad.pricingModel}</p>
        </div>
        <div className="mt-auto flex gap-2">
          <button onClick={onEdit}
            className="flex-1 flex items-center justify-center gap-1.5 h-9 border border-slate-200 rounded-lg text-xs font-semibold text-slate-600 hover:border-blue-500 hover:text-blue-600 hover:bg-blue-50">
            <Edit className="w-3.5 h-3.5" /> Edit
          </button>
          <button onClick={onDelete}
            className="w-9 h-9 border border-slate-200 rounded-lg flex items-center justify-center text-slate-400 hover:border-red-400 hover:text-red-500 hover:bg-red-50">
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
        {ad.lastUpdated !== "—" && (
          <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-medium mt-3 pt-3 border-t border-slate-100 uppercase tracking-wider">
            <Calendar className="w-3 h-3" /> Updated {ad.lastUpdated}
          </div>
        )}
      </div>
    </div>
  );
}

function AdCardList({ ad, onEdit, onDelete }: { ad: DisplayAd; onEdit: () => void; onDelete: () => void }) {
  const iconColor = { poster: "text-blue-400", flex: "text-indigo-400", merch: "text-purple-400", standee: "text-emerald-400" }[ad.tab];
  const bgColor   = { poster: "from-blue-50 to-indigo-50", flex: "from-indigo-50 to-purple-50", merch: "from-purple-50 to-pink-50", standee: "from-emerald-50 to-teal-50" }[ad.tab];
  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden hover:shadow-md transition-all flex group">
      <div className={`w-20 bg-gradient-to-b ${bgColor} flex items-center justify-center flex-shrink-0`}>
        {ad.tab === "poster"  && <FileImage    className={`w-7 h-7 ${iconColor}`} />}
        {ad.tab === "flex"    && <Layers       className={`w-7 h-7 ${iconColor}`} />}
        {ad.tab === "merch"   && <Shirt        className={`w-7 h-7 ${iconColor}`} />}
        {ad.tab === "standee" && <Presentation className={`w-7 h-7 ${iconColor}`} />}
      </div>
      <div className="flex-1 p-4 flex items-center gap-5 min-w-0">
        <div className="min-w-0 flex-[2]">
          <div className="flex items-center gap-2.5 mb-1 flex-wrap">
            <h3 className="font-bold text-slate-900 text-sm truncate cursor-pointer group-hover:text-blue-600" onClick={onEdit}>{ad.title}</h3>
            <StatusBadge status={ad.status} />
          </div>
          <p className="text-[11px] text-slate-400">#{ad.id.slice(0, 8)} · {ad.type}</p>
        </div>
        <div className="hidden md:flex items-center gap-5 flex-shrink-0">
          {[{ label: "Material", value: ad.material }, { label: "Min Qty", value: ad.minQty }, { label: "Pricing", value: ad.pricingModel }].map(({ label, value }) => (
            <div key={label} className="text-center">
              <p className="text-[10px] uppercase tracking-wide text-slate-400 font-medium">{label}</p>
              <p className="text-xs font-semibold text-slate-700 mt-0.5 whitespace-nowrap">{value}</p>
            </div>
          ))}
        </div>
        <div className="flex items-center gap-2 flex-shrink-0 ml-auto">
          <button onClick={onEdit}
            className="flex items-center gap-1.5 px-3 h-8 border border-slate-200 rounded-lg text-xs font-semibold text-slate-600 hover:border-blue-500 hover:text-blue-600 hover:bg-blue-50">
            <Edit className="w-3 h-3" /> Edit
          </button>
          <button onClick={onDelete}
            className="w-8 h-8 border border-slate-200 rounded-lg flex items-center justify-center text-slate-400 hover:border-red-400 hover:text-red-500 hover:bg-red-50">
            <Trash2 className="w-3 h-3" />
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─── Profile Form ────────────────────────────────────────────────────────── */

interface ProfileFormProps {
  initialData: Partial<PrintMasterProfile>;
  cities: Array<{ id: string; name: string }>;
  isInitialSetup?: boolean;
  onSave: (profile: PrintMasterProfile) => void;
}

function ProfileForm({ initialData, cities, isInitialSetup = false, onSave }: ProfileFormProps) {
  const [name,         setName]         = useState(initialData.name           ?? "");
  const [cityId,       setCityId]       = useState(initialData.city?.id       ?? "");
  const [campaignTax,  setCampaignTax]  = useState(String(initialData.campaign_tax ?? ""));
  const [imageFile,    setImageFile]    = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>(initialData.image  ?? "");
  const [isSaving,     setIsSaving]     = useState(false);
  const isDirty = useRef(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) { toast.error("Agency name is required"); return; }
    setIsSaving(true);
    try {
      const payload: PrintMasterProfilePayload = {
        name: name.trim(),
        city: cityId || undefined,
        campaign_tax: campaignTax ? Number(campaignTax) : undefined,
        is_active: true,
      };
      if (imageFile) payload.image = imageFile;
      const saved = await printMasterProfileAPI.saveProfile(payload);
      toast.success("Profile saved successfully!");
      onSave(saved);
    } catch (err: any) {
      toast.error(err.message ?? "Failed to save profile");
    } finally {
      setIsSaving(false);
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    isDirty.current = true;
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
      <div className="bg-gradient-to-r from-slate-50 to-white px-8 py-6 border-b border-slate-200">
        <h3 className="text-xl font-semibold text-slate-900 mb-1">Agency Profile</h3>
        <p className="text-sm text-slate-500">
          {isInitialSetup ? "Set up your Flex and Posters profile to get started." : "Update your agency's profile information."}
        </p>
      </div>
      <form onSubmit={handleSubmit} className="p-8 space-y-6">
        {/* Logo */}
        <div className="flex items-center gap-6">
          <div className="w-24 h-24 rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center overflow-hidden flex-shrink-0">
            {imagePreview
              ? <img src={imagePreview} alt="Logo" className="w-full h-full object-cover" />
              : <Building2 className="w-10 h-10 text-slate-400" />}
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900 mb-1">Agency Logo</p>
            <p className="text-xs text-slate-500 mb-3">PNG, JPG up to 2MB</p>
            <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 bg-white border border-slate-300 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors">
              <Plus className="w-4 h-4" /> Upload Logo
              <input type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
            </label>
          </div>
        </div>

        {/* Name + City */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-slate-900">
              Agency Name <span className="text-red-500">*</span>
            </label>
            <input type="text" value={name}
              onChange={e => { setName(e.target.value); isDirty.current = true; }}
              placeholder="e.g. StarPrint Solutions"
              className="w-full text-[14px] px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 text-slate-900 placeholder:text-slate-400 transition-all" />
          </div>
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-slate-900">City</label>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
              <select value={cityId}
                onChange={e => { setCityId(e.target.value); isDirty.current = true; }}
                className="w-full text-[14px] pl-9 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 text-slate-900 appearance-none cursor-pointer transition-all">
                <option value="">Select City</option>
                {cities.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center">
                <ChevronDown className="w-4 h-4 text-slate-400" />
              </div>
            </div>
          </div>
        </div>

        {/* GST */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-slate-900">GST / Campaign Tax (%)</label>
            <div className="relative">
              <Percent className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
              <input type="number" min={0} max={100} step={0.01} value={campaignTax}
                onChange={e => { setCampaignTax(e.target.value); isDirty.current = true; }}
                placeholder="18"
                className="w-full text-[14px] pl-9 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 text-slate-900 placeholder:text-slate-400 transition-all" />
            </div>
            <p className="text-xs text-slate-500">Applied to all campaign pricing. e.g. 18 for 18% GST</p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
          <button type="submit" disabled={isSaving}
            className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold transition-all disabled:opacity-50 flex items-center gap-2.5 min-w-[160px] justify-center shadow-lg shadow-blue-600/25">
            {isSaving
              ? <><Loader2 className="w-5 h-5 animate-spin" /> Saving...</>
              : <><Save className="w-5 h-5" /> {isInitialSetup ? "Complete Setup" : "Save Changes"}</>}
          </button>
        </div>
      </form>
    </motion.div>
  );
}

/* ─── Inner Page ─────────────────────────────────────────────────────────── */

function PrintMediaInner() {
  const router       = useRouter();
  const searchParams = useSearchParams();
  const { name, email, role } = useResolvedUser();

  const [profile,        setProfile]        = useState<PrintMasterProfile | null>(null);
  const [profileLoading, setProfileLoading] = useState(true);
  const [showSetupForm,  setShowSetupForm]  = useState(false);
  const [cities,         setCities]         = useState<Array<{ id: string; name: string }>>([]);
  const [mainTab,        setMainTab]        = useState<MainTab>("inventory");

  const tabFromUrl  = searchParams.get("tab");
  const initialTab: AdTab = VALID_TABS.includes(tabFromUrl as AdTab) ? (tabFromUrl as AdTab) : "poster";

  const [activeTab,    setActiveTab]    = useState<AdTab>(initialTab);
  const [viewMode,     setViewMode]     = useState<"grid" | "list">("grid");
  const [search,       setSearch]       = useState("");
  const [filterStatus, setFilterStatus] = useState<"active" | "draft" | "paused" | null>(null);
  const [filterOpen,   setFilterOpen]   = useState(false);

  const [adsByTab, setAdsByTab] = useState<Record<AdTab, DisplayAd[]>>({ poster: [], flex: [], merch: [], standee: [] });
  const [loading,  setLoading]  = useState<Record<AdTab, boolean>>({ poster: true, flex: false, merch: false, standee: false });
  const [errors,   setErrors]   = useState<Record<AdTab, string | null>>({ poster: null, flex: null, merch: null, standee: null });
  const [fetched,  setFetched]  = useState<Record<AdTab, boolean>>({ poster: false, flex: false, merch: false, standee: false });

  const [deleteTarget, setDeleteTarget] = useState<DisplayAd | null>(null);
  const [deleting,     setDeleting]     = useState(false);

  // ── Load profile + cities ────────────────────────────────────────────────
  useEffect(() => {
    const init = async () => {
      setProfileLoading(true);
      try {
        const [prof, citiesRes] = await Promise.all([
          printMasterProfileAPI.getProfile(),
          printMasterProfileAPI.getCities(),
        ]);
        setProfile(prof);
        setCities(citiesRes);
        console.log("✅ Cities loaded:", citiesRes.length, citiesRes);
      } catch (err) {
        console.error("❌ [flex-posters] init error:", err);
      } finally {
        setProfileLoading(false);
      }
    };
    void init();
  }, []);

  // ── Sync tab from URL ────────────────────────────────────────────────────
  useEffect(() => {
    const t = searchParams.get("tab");
    if (t && VALID_TABS.includes(t as AdTab)) setActiveTab(t as AdTab);
  }, [searchParams]);

  const handleTabClick = (tab: AdTab) => {
    setActiveTab(tab);
    router.replace(`/marketing/flex-posters?tab=${tab}`, { scroll: false });
  };

  // ── Fetch ad data ────────────────────────────────────────────────────────
  const fetchTab = useCallback(async (tab: AdTab) => {
    setLoading(p => ({ ...p, [tab]: true }));
    setErrors(p =>  ({ ...p, [tab]: null }));
    try {
      const records = await getPosterList(TAB_TO_API_TYPE[tab] as any);
      const ads = records.map(r => recordToDisplayAd(r, tab));
      setAdsByTab(p => ({ ...p, [tab]: ads }));
      setFetched(p =>  ({ ...p, [tab]: true }));
    } catch (e: any) {
      setErrors(p => ({ ...p, [tab]: e.message ?? "Failed to load" }));
    } finally {
      setLoading(p => ({ ...p, [tab]: false }));
    }
  }, []);

  useEffect(() => {
    if (profile && !fetched[activeTab]) void fetchTab(activeTab);
  }, [activeTab, fetched, fetchTab, profile]);

  // ── Delete ───────────────────────────────────────────────────────────────
  // KEY FIX: after a successful DELETE we re-fetch from the API
  // instead of only removing from local state, so the list stays
  // in sync with the backend even across page refreshes.
  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);

    const tabToRefresh = deleteTarget.tab;

    try {
      console.log("🗑️ Deleting id:", deleteTarget.id, "type:", tabToRefresh);
      await deletePosterDetails(deleteTarget.id);
      console.log("✅ Delete API call succeeded");

      // Optimistically remove from UI immediately
      setAdsByTab(p => ({
        ...p,
        [tabToRefresh]: p[tabToRefresh].filter(a => a.id !== deleteTarget.id),
      }));

      // ── THE FIX: mark tab as un-fetched so the next render
      //    re-fetches fresh data from the server ──────────────
      setFetched(p => ({ ...p, [tabToRefresh]: false }));

      toast.success(`"${deleteTarget.title}" deleted`);
    } catch (e: any) {
      console.error("❌ Delete failed:", e);
      toast.error(e.message ?? "Failed to delete");

      // If delete failed, re-fetch to restore accurate state
      setFetched(p => ({ ...p, [tabToRefresh]: false }));
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
    }
  };

  const handleCreate = () => router.push(BUILDER_ROUTES[activeTab]);
  const handleEdit   = (ad: DisplayAd) => router.push(BUILDER_ROUTES[ad.tab] + "?id=" + ad.id);

  const currentAds = adsByTab[activeTab] ?? [];
  const filtered   = currentAds.filter(ad => {
    if (filterStatus && ad.status !== filterStatus) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return ad.title.toLowerCase().includes(q) || ad.type.toLowerCase().includes(q);
    }
    return true;
  });

  const tabCounts       = VALID_TABS.reduce((acc, t) => { acc[t] = adsByTab[t].length; return acc; }, {} as Record<AdTab, number>);
  const activeTabConfig = TABS.find(t => t.id === activeTab)!;
  const isLoading       = loading[activeTab];
  const loadError       = errors[activeTab];

  /* ── Global loading ──────────────────────────────────────────────────── */
  if (profileLoading) {
    return (
      <div className={`flex flex-col min-h-screen bg-gray-50 ${inter.className}`}>
        <AgencyTopBar userName={name} userEmail={email} userRole={role} accountType={role} />
        <main className="flex-1 flex items-center justify-center pt-16">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-gray-500 text-sm font-medium">Loading workspace…</p>
          </div>
        </main>
      </div>
    );
  }

  /* ── Profile setup gate ──────────────────────────────────────────────── */
  if (!profile) {
    return (
      <div className={`flex flex-col min-h-screen bg-gray-50 ${inter.className}`}>
        <AgencyTopBar userName={name} userEmail={email} userRole={role} accountType={role} />
        <main className="flex-1 overflow-y-auto pt-16">
          <div className="max-w-4xl mx-auto p-6 space-y-6">
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
              <div className="flex items-center gap-5">
                <div className="w-20 h-20 bg-blue-50 rounded-2xl flex items-center justify-center flex-shrink-0">
                  <Megaphone className="w-9 h-9 text-blue-500" strokeWidth={2} />
                </div>
                <div>
                  <h1 className="text-2xl font-semibold text-slate-900 mb-2">Welcome to Print Media Manager</h1>
                  <p className="text-sm text-slate-500 leading-relaxed max-w-xl">
                    Manage posters, flex banners, merchandise and standees from one place.
                    Set up your agency profile to get started.
                  </p>
                </div>
              </div>
            </motion.div>

            {!showSetupForm ? (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
                className="bg-white rounded-2xl border border-slate-200 p-16 shadow-sm text-center">
                <div className="w-32 h-32 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-8 ring-8 ring-blue-50/50">
                  <Building2 className="w-16 h-16 text-blue-400" strokeWidth={1.5} />
                </div>
                <h2 className="text-2xl font-semibold text-slate-900 mb-4">Agency Profile Required</h2>
                <p className="text-sm text-slate-500 leading-relaxed max-w-md mx-auto mb-8">
                  Before creating or managing print media ads, please configure your agency profile. It only takes a moment.
                </p>
                <button onClick={() => setShowSetupForm(true)}
                  className="inline-flex items-center gap-2.5 px-8 py-3.5 bg-blue-600 hover:bg-blue-700 text-white rounded-full font-medium text-sm shadow-lg shadow-blue-600/25 transition-all hover:-translate-y-0.5">
                  <Settings className="w-5 h-5" strokeWidth={2.5} /> Start Configuration
                </button>
              </motion.div>
            ) : (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
                <ProfileForm initialData={{}} cities={cities} isInitialSetup onSave={saved => setProfile(saved)} />
              </motion.div>
            )}
          </div>
        </main>
      </div>
    );
  }

  /* ── Main workspace ──────────────────────────────────────────────────── */
  return (
    <div className={`flex flex-col min-h-screen bg-gray-50 ${inter.className}`}>
      <AgencyTopBar userName={name} userEmail={email} userRole={role} accountType={role} />

      {deleteTarget && (
        <DeleteConfirm
          title={deleteTarget.title}
          onConfirm={confirmDelete}
          onCancel={() => { if (!deleting) setDeleteTarget(null); }}
          isDeleting={deleting}
        />
      )}

      <main className="flex-1 overflow-y-auto pt-16">
        <div className="max-w-7xl mx-auto p-6 space-y-5">

          {/* Profile header */}
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-6">
              <div className="flex flex-col md:flex-row gap-8 items-start">
                <div className="w-28 h-28 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center flex-shrink-0 shadow-sm overflow-hidden">
                  {profile.image
                    ? <img src={profile.image} alt={profile.name} className="w-full h-full object-cover" />
                    : <span className="text-4xl font-bold text-slate-400">{profile.name?.charAt(0) ?? "A"}</span>}
                </div>
                <div className="flex-1 min-w-0 py-1">
                  <div className="flex items-center gap-3 mb-3">
                    <h1 className="text-3xl font-bold text-slate-900 tracking-tight">{profile.name}</h1>
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-blue-500/10 text-blue-600">
                    Flex & Posters Agency
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-y-3 gap-x-6 text-sm text-slate-600">
                    {profile.city && (
                      <div className="flex items-center gap-2 group">
                        <div className="p-1.5 rounded-full bg-slate-100 group-hover:bg-blue-500/10 transition-colors">
                          <MapPin className="w-4 h-4 text-slate-500 group-hover:text-blue-500" />
                        </div>
                        <span className="font-semibold">{profile.city.name}</span>
                      </div>
                    )}
                    {profile.campaign_tax > 0 && (
                      <div className="flex items-center gap-2 group">
                        <div className="p-1.5 rounded-full bg-slate-100 group-hover:bg-blue-500/10 transition-colors">
                          <Percent className="w-4 h-4 text-slate-500 group-hover:text-blue-500" />
                        </div>
                        <span className="font-semibold">{profile.campaign_tax}% GST</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Main nav tabs */}
            <div className="px-6 border-t border-slate-100 bg-slate-50/50">
              <div className="flex gap-6">
                {(["inventory", "profile"] as const).map(t => (
                  <button key={t} onClick={() => setMainTab(t)}
                    className={`py-3 text-sm font-semibold transition-all border-b-2 -mb-[1px] flex items-center gap-2 ${
                      mainTab === t
                        ? "text-blue-600 border-blue-600"
                        : "text-slate-500 border-transparent hover:text-slate-900 hover:border-slate-300"
                    }`}>
                    {t === "inventory" ? <><Megaphone className="w-4 h-4" /> Print Media</> : <><Settings className="w-4 h-4" /> Profile Settings</>}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>

          <AnimatePresence mode="wait">

            {/* Profile Settings */}
            {mainTab === "profile" && (
              <motion.div key="profile-tab"
                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.15 }}>
                <ProfileForm
                  initialData={profile}
                  cities={cities}
                  isInitialSetup={false}
                  onSave={saved => { setProfile(saved); toast.success("Profile updated!"); }}
                />
              </motion.div>
            )}

            {/* Inventory */}
            {mainTab === "inventory" && (
              <motion.div key="inventory-tab"
                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.15 }}
                className="space-y-5">

                {/* Type tabs + create */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                  <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <p className="text-slate-500 text-sm">Manage posters, flex banners, merchandise and standees</p>
                    <button onClick={handleCreate}
                      className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold shadow-sm transition-all hover:-translate-y-0.5 active:translate-y-0">
                      <Plus className="w-4 h-4" /> Create New {activeTabConfig.label.replace(/s$/, "")}
                    </button>
                  </div>
                  <div className="px-6 border-t border-slate-100 bg-slate-50/50">
                    <div className="flex gap-1">
                      {TABS.map(tab => (
                        <button key={tab.id} onClick={() => handleTabClick(tab.id)}
                          className={cn("flex items-center gap-2 px-4 py-3 text-sm font-semibold border-b-2 -mb-px transition-all",
                            activeTab === tab.id ? "border-blue-600 text-blue-600" : "border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300")}>
                          {tab.icon} {tab.label}
                          <span className={cn("text-[11px] font-bold px-1.5 py-0.5 rounded-full",
                            activeTab === tab.id ? "bg-blue-100 text-blue-700" : "bg-slate-200 text-slate-500")}>
                            {loading[tab.id] ? "…" : tabCounts[tab.id]}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Filters */}
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
                  <div className="flex flex-col sm:flex-row gap-3 items-center">
                    <div className="relative flex-1 w-full">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <input value={search} onChange={e => setSearch(e.target.value)}
                        placeholder={`Search ${activeTabConfig.label.toLowerCase()}...`}
                        className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
                      {search && (
                        <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <div className="flex border border-slate-200 rounded-lg p-1 bg-slate-50">
                        {(["grid", "list"] as const).map(m => (
                          <button key={m} onClick={() => setViewMode(m)}
                            className={cn("w-8 h-8 rounded-md flex items-center justify-center transition-colors",
                              viewMode === m ? "bg-white shadow-sm text-slate-900" : "text-slate-400 hover:text-slate-600")}>
                            {m === "grid" ? <LayoutGrid className="w-4 h-4" /> : <List className="w-4 h-4" />}
                          </button>
                        ))}
                      </div>
                      <button onClick={() => fetchTab(activeTab)} disabled={isLoading}
                        className="w-9 h-9 border border-slate-200 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-50 disabled:opacity-50 transition-colors">
                        <Loader2 className={cn("w-4 h-4", isLoading && "animate-spin")} />
                      </button>
                      <div className="relative">
                        <button onClick={() => setFilterOpen(p => !p)}
                          className={cn("flex items-center gap-2 px-3 py-2 border rounded-lg text-sm font-medium transition-colors",
                            filterStatus ? "border-blue-500 text-blue-600 bg-blue-50" : "border-slate-200 text-slate-600 bg-white hover:bg-slate-50")}>
                          <Filter className="w-4 h-4" />
                          {filterStatus ? filterStatus.charAt(0).toUpperCase() + filterStatus.slice(1) : "Filter"}
                          <ChevronDown className={cn("w-3.5 h-3.5 transition-transform", filterOpen && "rotate-180")} />
                        </button>
                        {filterOpen && (
                          <>
                            <div className="fixed inset-0 z-10" onClick={() => setFilterOpen(false)} />
                            <div className="absolute right-0 top-11 w-44 bg-white border border-slate-200 rounded-xl shadow-lg py-1.5 z-20">
                              {([null, "active", "paused", "draft"] as const).map(s => (
                                <button key={s ?? "all"} onClick={() => { setFilterStatus(s); setFilterOpen(false); }}
                                  className={cn("w-full px-3 py-2 text-left text-sm flex items-center gap-2.5 hover:bg-slate-50",
                                    filterStatus === s ? "text-blue-600 font-semibold" : "text-slate-700")}>
                                  {s && <span className={cn("w-2 h-2 rounded-full flex-shrink-0",
                                    s === "active" ? "bg-green-400" : s === "paused" ? "bg-amber-400" : "bg-slate-400")} />}
                                  <span className="flex-1">{s ? s.charAt(0).toUpperCase() + s.slice(1) : "All"}</span>
                                  {filterStatus === s && <Check className="w-3.5 h-3.5 ml-auto" />}
                                </button>
                              ))}
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {(search || filterStatus) && !isLoading && (
                  <p className="text-sm text-slate-500 px-1">
                    {filtered.length} result{filtered.length !== 1 ? "s" : ""}
                    {search && <span> for <strong className="text-slate-700">&quot;{search}&quot;</strong></span>}
                    {filterStatus && <span> · status: <strong className="text-slate-700">{filterStatus}</strong></span>}
                  </p>
                )}

                {/* Content */}
                {isLoading ? (
                  <div className="flex items-center justify-center py-24">
                    <div className="flex flex-col items-center gap-3 text-slate-400">
                      <Loader2 className="w-10 h-10 animate-spin text-blue-500" />
                      <p className="text-sm font-medium">Loading {activeTabConfig.label.toLowerCase()}…</p>
                    </div>
                  </div>
                ) : loadError ? (
                  <div className="bg-white rounded-2xl border border-red-100 p-12 text-center">
                    <AlertTriangle className="w-10 h-10 text-red-400 mx-auto mb-3" />
                    <p className="font-semibold text-slate-800 mb-1">Failed to load {activeTabConfig.label.toLowerCase()}</p>
                    <p className="text-sm text-slate-400 mb-5">{loadError}</p>
                    <button onClick={() => fetchTab(activeTab)} className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold">Retry</button>
                  </div>
                ) : (
                  <AnimatePresence mode="wait">
                    <motion.div key={activeTab + viewMode}
                      initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.15 }}>
                      {filtered.length === 0 ? (
                        <div className="bg-white rounded-2xl border-2 border-dashed border-slate-200 p-16 text-center">
                          <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-400">
                            {activeTab === "poster"  && <FileImage    className="w-8 h-8" />}
                            {activeTab === "flex"    && <Layers       className="w-8 h-8" />}
                            {activeTab === "merch"   && <Shirt        className="w-8 h-8" />}
                            {activeTab === "standee" && <Presentation className="w-8 h-8" />}
                          </div>
                          <h3 className="text-lg font-bold text-slate-800 mb-2">
                            {search || filterStatus ? "No results found" : `No ${activeTabConfig.label} yet`}
                          </h3>
                          <p className="text-slate-400 text-sm mb-6 max-w-xs mx-auto">
                            {search || filterStatus ? "Try adjusting your search or filters."
                              : `Create your first ${activeTabConfig.label.toLowerCase().replace(/s$/, "")} to start.`}
                          </p>
                          {!search && !filterStatus && (
                            <button onClick={handleCreate}
                              className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold">
                              <Plus className="w-4 h-4" /> Create {activeTabConfig.label.replace(/s$/, "")}
                            </button>
                          )}
                        </div>
                      ) : viewMode === "grid" ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-5">
                          {filtered.map((ad, i) => (
                            <motion.div key={ad.id} layout initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1, transition: { delay: i * 0.04 } }}>
                              <AdCardGrid ad={ad} onEdit={() => handleEdit(ad)} onDelete={() => setDeleteTarget(ad)} />
                            </motion.div>
                          ))}
                          <button onClick={handleCreate}
                            className="min-h-[340px] border-2 border-dashed border-slate-200 rounded-2xl flex flex-col items-center justify-center gap-3 text-slate-400 hover:border-blue-400 hover:text-blue-500 hover:bg-blue-50/40 transition-all group">
                            <div className="w-14 h-14 rounded-full bg-slate-100 group-hover:bg-blue-100 flex items-center justify-center">
                              <Plus className="w-7 h-7" />
                            </div>
                            <div className="text-center">
                              <p className="font-bold text-base">Create New</p>
                              <p className="text-sm opacity-70 mt-0.5">{activeTabConfig.label.replace(/s$/, "")}</p>
                            </div>
                          </button>
                        </div>
                      ) : (
                        <div className="flex flex-col gap-3">
                          {filtered.map((ad, i) => (
                            <motion.div key={ad.id} layout initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0, transition: { delay: i * 0.04 } }}>
                              <AdCardList ad={ad} onEdit={() => handleEdit(ad)} onDelete={() => setDeleteTarget(ad)} />
                            </motion.div>
                          ))}
                          <button onClick={handleCreate}
                            className="min-h-[72px] border-2 border-dashed border-slate-200 rounded-xl flex items-center justify-center gap-3 text-slate-400 hover:border-blue-400 hover:text-blue-500 hover:bg-blue-50/40 transition-all group">
                            <div className="w-9 h-9 rounded-full bg-slate-100 group-hover:bg-blue-100 flex items-center justify-center">
                              <Plus className="w-4 h-4" />
                            </div>
                            <span className="font-bold text-sm">Create New {activeTabConfig.label.replace(/s$/, "")}</span>
                          </button>
                        </div>
                      )}
                    </motion.div>
                  </AnimatePresence>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}

/* ─── Export ─────────────────────────────────────────────────────────────── */

function PrintMediaListingPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
      </div>
    }>
      <PrintMediaInner />
    </Suspense>
  );
}

export default function SuspenseWrapper(props: any) {
  return (
    <Suspense fallback={null}>
      <PrintMediaListingPage {...props} />
    </Suspense>
  );
}
