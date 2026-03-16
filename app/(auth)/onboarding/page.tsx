"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useSession, getSession } from "next-auth/react";
import { motion, AnimatePresence } from "motion/react";
import type { Variants } from "motion/react";
import { cn } from "@/lib/utils";
import { accountTypeAPI, AccountType } from "@/lib/api/accountType";
import { accountServicesAPI, AccountService, ACCOUNT_TYPE_IDS } from "@/lib/api/accountServices";
import { userProfileAPI } from "@/lib/api/userProfile";
import { departmentAPI, Department } from "@/lib/api/department";
import {
  Users, Clapperboard, Film, Building2, Tv, Camera, Warehouse, Truck,
  MapPin, Package, Megaphone, Star, Newspaper, Globe, Radio, PlayCircle,
  BarChart3, Search, Instagram, MonitorPlay, ShieldAlert, Share2, Theater,
  Projector, ShoppingBag, Satellite, Music, BookOpen, Plane, Languages,
  Shirt, Network, ArrowLeft, ArrowRight, Check, AlertCircle,
} from "lucide-react";
import cineArteryLogo from "@/public/logo.png";

// ─── Types ────────────────────────────────────────────────────────────────────

interface MappedCategory {
  id: string;
  accountTypeId: string;
  name: string;
  shortName: string;
  description: string;
  tags: string[];
  icon: React.ElementType;
  isMultiSelect: boolean;
  isCastCrew: boolean;
  isProduction: boolean;
}

interface MappedService {
  id: string;
  name: string;
  description: string;
  tags: string[];
  icon: React.ElementType;
}

// ─── Icon & Display Mapping ───────────────────────────────────────────────────

const ACCOUNT_TYPE_DISPLAY: Record<string, {
  shortName: string;
  icon: React.ElementType;
  isMultiSelect: boolean;
  isCastCrew: boolean;
  isProduction: boolean;
}> = {
  "Cast & Crew": {
    shortName: "Cast & Crew",
    icon: Users,
    isMultiSelect: false,
    isCastCrew: true,
    isProduction: false,
  },
  "Production": {
    shortName: "Production",
    icon: Clapperboard,
    isMultiSelect: false,
    isCastCrew: false,
    isProduction: false,
  },
  "Rental your Gear Easily": {
    shortName: "Rentals",
    icon: Camera,
    isMultiSelect: true,
    isCastCrew: false,
    isProduction: false,
  },
  "Marketing,Publicity & Promotion": {
    shortName: "Marketing",
    icon: Megaphone,
    isMultiSelect: true,
    isCastCrew: false,
    isProduction: false,
  },
  "Movie Distribution Network": {
    shortName: "Distribution",
    icon: Network,
    isMultiSelect: false,
    isCastCrew: false,
    isProduction: false,
  },
  "Content Acquisition": {
    shortName: "Acquisition",
    icon: ShoppingBag,
    isMultiSelect: true,
    isCastCrew: false,
    isProduction: false,
  },
};

const SERVICE_ICONS: Record<string, React.ElementType> = {
  "Film Production House": Film,
  "Corporate Company": Building2,
  "Commercial (Ads) Production": Tv,
  "Shooting Equipment": Camera,
  "Studio": Warehouse,
  "Production Vehicles": Truck,
  "Shooting Location": MapPin,
  "Costume": Shirt,
  "Shooting Props": Package,
  "PRO & Ad Agency": Star,
  "Print Media": Newspaper,
  "Web Portal News": Globe,
  "Broadcast Media": Radio,
  "OTT Streaming": PlayCircle,
  "Digital Paid Advertising": BarChart3,
  "Public Presence & SEO": Search,
  "Social Media & Influencer": Instagram,
  "Cinema Hall": MonitorPlay,
  "Transit Media": Truck,
  "Movie Piracy Control": ShieldAlert,
  "Hoardings / Out of Home": MapPin,
  "Flex & Poster Printing": Newspaper,
  "Distributors": Share2,
  "Exhibitors": Theater,
  "Theatrical Projection Networks": Projector,
  "OTT/Streaming": PlayCircle,
  "Satellite/TV": Satellite,
  "Music & Audio": Music,
  "Remake & Adoption": BookOpen,
  "Ancillary Rights": Plane,
  "Dubbing Rights": Languages,
  "Digital Media & Social Rights": Share2,
};

function getServiceIcon(name: string): React.ElementType {
  for (const [key, icon] of Object.entries(SERVICE_ICONS)) {
    if (name.toLowerCase().includes(key.toLowerCase())) return icon;
  }
  return Film;
}

// ─── Animation Variants ───────────────────────────────────────────────────────

const pageVariants: Variants = {
  enter: (direction: number) => ({
    x: direction > 0 ? 60 : -60,
    opacity: 0,
  }),
  center: { x: 0, opacity: 1 },
  exit: (direction: number) => ({
    x: direction < 0 ? 60 : -60,
    opacity: 0,
  }),
};

const containerStagger: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.05, delayChildren: 0.1 },
  },
};

const itemFadeUp: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] },
  },
};

// ─── Main Component ───────────────────────────────────────────────────────────

export default function OnboardingPage() {
  const router = useRouter();
  const { data: session, status, update: updateSession } = useSession();

  // API data
  const [accountTypes, setAccountTypes] = useState<AccountType[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [services, setServices] = useState<AccountService[]>([]);

  // Loading & error
  const [isLoadingTypes, setIsLoadingTypes] = useState(true);
  const [isLoadingServices, setIsLoadingServices] = useState(false);
  const [isLoadingDepts, setIsLoadingDepts] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Navigation
  const [step, setStep] = useState(1);
  const [direction, setDirection] = useState(1);

  // Selections
  const [selectedAccountType, setSelectedAccountType] = useState<AccountType | null>(null);
  const [selectedDepartmentId, setSelectedDepartmentId] = useState<string | null>(null);
  const [selectedSubCategories, setSelectedSubCategories] = useState<string[]>([]);

  // Dropdown state
  const [isDeptOpen, setIsDeptOpen] = useState(false);
  const [isSectorOpen, setIsSectorOpen] = useState(false);

  // ─── Derived state ──────────────────────────────────────────────────────────

  const categories: MappedCategory[] = useMemo(() =>
    accountTypes.map((at) => {
      const display = ACCOUNT_TYPE_DISPLAY[at.name] ?? {
        shortName: at.name,
        icon: Film,
        isMultiSelect: false,
        isCastCrew: false,
        isProduction: false,
      };
      return {
        id: at.id,
        accountTypeId: at.id,
        name: at.name,
        shortName: display.shortName,
        description: at.description,
        tags: at.tags,
        icon: display.icon,
        isMultiSelect: display.isMultiSelect,
        isCastCrew: display.isCastCrew,
        isProduction: display.isProduction,
      };
    }),
    [accountTypes],
  );

  const selectedCategory = useMemo(
    () => categories.find((c) => c.accountTypeId === selectedAccountType?.id) ?? null,
    [categories, selectedAccountType],
  );

  const currentDepartment = useMemo(
    () => departments.find((d) => d.id === selectedDepartmentId) ?? null,
    [departments, selectedDepartmentId],
  );

  const mappedServices: MappedService[] = useMemo(
    () =>
      services.map((s) => ({
        id: s.id,
        name: s.name,
        description: s.tags.join(" · ") || s.description || "",
        tags: s.tags,
        icon: getServiceIcon(s.name),
      })),
    [services],
  );

  const progress = ((step + 1) / 4) * 100;

  // ─── Auth guards ────────────────────────────────────────────────────────────

  useEffect(() => {
    if (status !== "unauthenticated") return;
    const check = async () => {
      const fresh = await getSession();
      if (!fresh) router.replace("/auth/login");
    };
    check();
  }, [status, router]);

  useEffect(() => {
    if (status !== "authenticated") return;
    const completed = sessionStorage.getItem("onboardingCompleted");
    const isNewUser = sessionStorage.getItem("isNewUser");
    if (completed === "true" || isNewUser === "false") {
      router.replace("/");
    }
  }, [status, router]);

  // ─── Fetch account types ────────────────────────────────────────────────────

  useEffect(() => {
    if (status !== "authenticated") return;
    const fetch = async () => {
      try {
        setIsLoadingTypes(true);
        const res = await accountTypeAPI.getAccountTypes();
        if (res.status_code === 200 && res.data) {
          setAccountTypes(
            res.data.filter((t) => t.is_active).sort((a, b) => a.group - b.group),
          );
        }
      } catch (e) {
        setError("Failed to load account types");
      } finally {
        setIsLoadingTypes(false);
      }
    };
    fetch();
  }, [status]);

  // ─── Fetch services when account type selected ──────────────────────────────

  useEffect(() => {
    if (!selectedAccountType) return;
    const cat = categories.find((c) => c.accountTypeId === selectedAccountType.id);
    if (!cat || cat.isCastCrew) return;

    const fetch = async () => {
      try {
        setIsLoadingServices(true);
        setError(null);
        const res = await accountServicesAPI.getAccountServices(selectedAccountType.id);
        if (res.status_code === 200 && res.data) {
          setServices(res.data.filter((s) => s.is_active));
        }
      } catch (e) {
        setError("Failed to load services");
      } finally {
        setIsLoadingServices(false);
      }
    };
    fetch();
  }, [selectedAccountType, categories]);

  // ─── Fetch departments for cast & crew ─────────────────────────────────────

  useEffect(() => {
    if (!selectedAccountType) return;
    const cat = categories.find((c) => c.accountTypeId === selectedAccountType.id);
    if (!cat?.isCastCrew) return;

    const fetch = async () => {
      try {
        setIsLoadingDepts(true);
        setError(null);
        const depts = await departmentAPI.getActiveDepartments();
        setDepartments(depts);
      } catch (e) {
        setError("Failed to load departments");
      } finally {
        setIsLoadingDepts(false);
      }
    };
    fetch();
  }, [selectedAccountType, categories]);

  // ─── Navigation ─────────────────────────────────────────────────────────────

  const goNext = useCallback(() => {
    setDirection(1);
    setStep((s) => s + 1);
  }, []);

  const goBack = useCallback(() => {
    if (step === 2) {
      setDirection(-1);
      setStep(1);
      setSelectedAccountType(null);
      setSelectedDepartmentId(null);
      setSelectedSubCategories([]);
      setServices([]);
      setDepartments([]);
      return;
    }
    setDirection(-1);
    setStep((s) => s - 1);
  }, [step]);

  // ─── Handlers ───────────────────────────────────────────────────────────────

  const handleCategorySelect = (at: AccountType) => {
    setSelectedAccountType(at);
    setSelectedDepartmentId(null);
    setSelectedSubCategories([]);
    setDirection(1);
    setStep(2);
  };

  const toggleSubCategory = (id: string) => {
    const cat = selectedCategory;
    if (!cat) return;
    if (cat.isMultiSelect) {
      setSelectedSubCategories((prev) =>
        prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id],
      );
    } else {
      setSelectedSubCategories([id]);
    }
  };

  const handleFinish = () => {
    if (selectedSubCategories.length > 0) {
      setDirection(1);
      setStep(3);
    }
  };

  const handleConfirm = async () => {
    if (!selectedAccountType || !selectedCategory) return;

    setIsSaving(true);
    setError(null);

    try {
      const token = (session as any)?.accessToken ?? localStorage.getItem("cineartery_auth_token");
      if (!token) throw new Error("No authentication token found");

      if (selectedCategory.isCastCrew) {
        // Cast & Crew: department + sub_department
        const [departmentId, subDepartmentId] = selectedSubCategories[0]?.split("::") ?? [];
        if (!departmentId || !subDepartmentId) throw new Error("Please select both department and role");

        await userProfileAPI.updateCastCrewProfile(
          token,
          selectedAccountType.id,
          departmentId,
          subDepartmentId,
        );
      } else {
        // All other types: account_type + services
        await userProfileAPI.updateAccountServices(
          token,
          [selectedAccountType.id],
          selectedSubCategories,
        );
      }

      // Fetch updated profile and update session
      const updatedProfile = await userProfileAPI.getProfile(token);
     if (updateSession) {
  await updateSession({
    onboardingComplete: true,  // ← signals JWT to clear isNewUser
    userProfile: updatedProfile.data,
  });
  await new Promise((r) => setTimeout(r, 500));
}

      sessionStorage.setItem("onboardingCompleted", "true");
      sessionStorage.setItem("isNewUser", "false");

      // Route based on account type
      const name = selectedAccountType.name.toLowerCase();
      if (name.includes("marketing")) {
        router.push("/pricing/marketing");
      } else if (name.includes("rental")) {
        router.push("/pricing/rental");
      } else if (name.includes("production") || name.includes("cast")) {
        router.push("/pricing/crew");
      } else {
        router.push("/");
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to save. Please try again.");
      setIsSaving(false);
    }
  };

  // ─── Render ──────────────────────────────────────────────────────────────────

  if (status === "loading" || isLoadingTypes) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-zinc-900" />
          <p className="text-zinc-400 text-sm">Loading...</p>
        </div>
      </div>
    );
  }

  if (status !== "authenticated") return null;

  const selectedNames = selectedSubCategories.map((id) => {
    if (selectedCategory?.isCastCrew) {
      const [deptId, subId] = id.split("::");
      const dept = departments.find((d) => d.id === deptId);
      const sub = dept?.sub_departments.find((s) => s.id === subId);
      return sub?.name ?? id;
    }
    return mappedServices.find((s) => s.id === id)?.name ?? id;
  });

  return (
    <div
      className="min-h-screen relative overflow-hidden flex flex-col bg-white"
      style={{ fontFamily: "'Inter', sans-serif" }}
    >
      {/* ─── Topbar ─────────────────────────────────────────────────────────── */}
      {step > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="sticky top-0 z-30 bg-white/80 backdrop-blur-xl border-b border-zinc-100"
        >
          <div className="max-w-screen-2xl mx-auto px-6 sm:px-12 h-16 flex items-center relative">
            {step > 1 && (
              <div className="flex-1">
                <button
                  onClick={goBack}
                  className="group flex items-center gap-4 focus:outline-none"
                >
                  <div className="flex items-center gap-2.5">
                    <ArrowLeft className="w-4 h-4 text-zinc-950 group-hover:-translate-x-1.5 transition-transform duration-300" />
                    <span className="text-[12px] font-black uppercase tracking-[0.1em] text-zinc-950 leading-none">
                      Back
                    </span>
                  </div>
                  <div className="w-[1px] h-8 bg-zinc-200 group-hover:bg-zinc-950 transition-colors duration-300 hidden sm:block" />
                </button>
              </div>
            )}
            <div className="absolute left-1/2 -translate-x-1/2 flex items-center justify-center pointer-events-none">
              <img src={cineArteryLogo.src} alt="CineArtery" className="h-10 w-auto" />
            </div>
            <div className="flex-1 flex justify-end items-center">
              <div className="flex items-center gap-5">
                <div className="hidden md:flex flex-col items-end leading-none">
                  <span className="text-[8px] font-bold text-zinc-400 uppercase tracking-[0.4em] mb-1">
                    Onboarding_Progress
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-black text-zinc-950 uppercase tracking-[0.1em]">
                      Step 0{step}
                    </span>
                    <span className="text-[10px] font-bold text-zinc-200 uppercase tracking-[0.1em]">
                      / 03
                    </span>
                  </div>
                </div>
                <div className="w-[1px] h-8 bg-zinc-200 hidden sm:block" />
                <div className="flex items-center gap-2.5 cursor-default group">
                  <div className="relative flex items-center justify-center w-1.5 h-1.5">
                    <div className="absolute inset-0 rounded-full bg-emerald-500/40 animate-ping" />
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  </div>
                  <span className="text-[9px] font-mono font-bold text-zinc-400 uppercase tracking-[0.4em]">
                    LIVE
                  </span>
                </div>
              </div>
            </div>
          </div>
          <div className="h-[3px] bg-zinc-100">
            <motion.div
              className="h-full bg-zinc-900 rounded-r-full"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.5, ease: "easeOut" }}
            />
          </div>
        </motion.div>
      )}

      {/* ─── Error Banner ────────────────────────────────────────────────────── */}
      {error && (
        <div className="mx-6 mt-4 p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
          <p className="text-sm text-red-700 flex-1">{error}</p>
          <button onClick={() => setError(null)} className="text-red-400 hover:text-red-600">
            ✕
          </button>
        </div>
      )}

      {/* ─── Content ─────────────────────────────────────────────────────────── */}
      <div className="flex-1 relative z-10 flex flex-col">
        <AnimatePresence mode="wait" custom={direction}>

          {/* ══ Step 1: Category Selection ══ */}
          {step === 1 && (
            <motion.div
              key="step1"
              custom={direction}
              variants={pageVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.4, ease: "easeInOut" }}
              className="flex-1 flex flex-col overflow-auto py-16 px-6 sm:px-12 bg-white items-center justify-center"
            >
              <div className="w-full max-w-4xl mx-auto flex flex-col items-center justify-center flex-1">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                  className="mb-4 sm:mb-6 w-full max-w-3xl"
                >
                  <h2 className="text-5xl sm:text-7xl font-semibold text-zinc-900 tracking-tighter leading-none mb-3">
                    Define Your <span className="text-zinc-300">Workspace</span>
                  </h2>
                  <p className="text-xl text-zinc-400 font-light max-w-3xl">
                    Select your operational domain. Your workspace and Cinema
                    industry network will be configured accordingly.
                  </p>
                </motion.div>

                <motion.div
                  variants={containerStagger}
                  initial="hidden"
                  animate="show"
                  className="flex flex-col w-full max-w-3xl"
                >
                  {categories.map((cat) => (
                    <motion.div key={cat.id} variants={itemFadeUp}>
                      <button
                        onClick={() => handleCategorySelect(
                          accountTypes.find((a) => a.id === cat.accountTypeId)!,
                        )}
                        className="group w-full py-4 flex items-center justify-between text-left border-b border-zinc-100 hover:border-zinc-300 transition-colors duration-500"
                      >
                        <div className="flex-1 pr-8">
                          <h3
                            className="text-zinc-300 group-hover:text-zinc-900 transition-colors duration-300 tracking-tight mb-0 text-[40px] leading-[1]"
                            style={{ fontWeight: 600 }}
                          >
                            {cat.shortName}
                          </h3>
                          <p className="text-base text-zinc-400 group-hover:text-zinc-600 transition-colors duration-300 font-light mt-0.5">
                            {cat.description}
                          </p>
                        </div>
                        <div className="shrink-0 opacity-0 -translate-x-4 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-500">
                          <ArrowRight className="w-6 h-6 text-zinc-900" />
                        </div>
                      </button>
                    </motion.div>
                  ))}
                </motion.div>
              </div>
            </motion.div>
          )}

          {/* ══ Step 2: Sub-selection ══ */}
          {step === 2 && selectedCategory && (
            <motion.div
              key="step2"
              custom={direction}
              variants={pageVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.4, ease: "easeInOut" }}
              className="flex-1 flex flex-col overflow-auto py-16 px-6 sm:px-12 bg-white items-center justify-center"
            >
              <div className="w-full max-w-4xl mx-auto flex flex-col items-center justify-center flex-1">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                  className="mb-4 sm:mb-6 w-full max-w-3xl"
                >
                  <h2 className="text-4xl sm:text-6xl font-semibold text-zinc-900 tracking-tighter leading-none mb-3">
                    {selectedCategory.shortName}{" "}
                    <span className="text-zinc-300">
                      {selectedCategory.isCastCrew ? "Department & Role" : "Services"}
                    </span>
                  </h2>
                  <p className="text-xl text-zinc-400 font-light max-w-3xl">
                    {selectedCategory.isMultiSelect
                      ? "Select all that apply. You may select multiple options."
                      : "Select the option that best describes your work."}
                  </p>
                </motion.div>

                {/* Loading */}
                {(isLoadingServices || isLoadingDepts) && (
                  <div className="flex items-center gap-3 py-12">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-zinc-900" />
                    <span className="text-zinc-400">Loading...</span>
                  </div>
                )}

                {/* Cast & Crew: Department + Sub-department dropdowns */}
                {selectedCategory.isCastCrew && !isLoadingDepts && (
                  <motion.div
                    variants={containerStagger}
                    initial="hidden"
                    animate="show"
                    className="flex flex-col w-full max-w-3xl flex-1 mb-32"
                  >
                    <div className="flex flex-col gap-0 w-full mt-6">
                      {/* Department */}
                      <div className="flex flex-col gap-2 pb-2">
                        <div className="relative">
                          <button
                            onClick={() => { setIsDeptOpen(!isDeptOpen); setIsSectorOpen(false); }}
                            className="w-full text-left group"
                          >
                            <h3
                              className={cn(
                                "text-4xl sm:text-5xl tracking-tight transition-colors duration-300",
                                selectedDepartmentId ? "text-zinc-900" : "text-zinc-300",
                              )}
                              style={{ fontWeight: 600 }}
                            >
                              {selectedDepartmentId
                                ? departments.find((d) => d.id === selectedDepartmentId)?.name
                                : "Department"}
                            </h3>
                            <p className="text-base text-zinc-400 font-light mt-1">
                              Select your working department
                            </p>
                          </button>
                          <div className="h-[1.5px] bg-zinc-100 mt-3" />

                          <AnimatePresence>
                            {isDeptOpen && (
                              <motion.div
                                initial={{ opacity: 0, y: 5 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: 5 }}
                                className="absolute top-full left-0 right-0 z-50 mt-1 bg-white border border-zinc-950 max-h-[320px] overflow-y-auto shadow-xl"
                              >
                                {departments.map((dept) => (
                                  <button
                                    key={dept.id}
                                    onClick={() => {
                                      setSelectedDepartmentId(dept.id);
                                      setSelectedSubCategories([]);
                                      setIsDeptOpen(false);
                                    }}
                                    className={cn(
                                      "w-full px-6 py-3.5 text-left transition-all border-b border-zinc-100 last:border-0 flex items-center justify-between gap-4",
                                      selectedDepartmentId === dept.id
                                        ? "bg-blue-50 text-blue-700"
                                        : "bg-white text-zinc-400 hover:text-zinc-900 hover:bg-zinc-50",
                                    )}
                                  >
                                    <span className="text-[16px]" style={{ fontWeight: 600 }}>
                                      {dept.name}
                                    </span>
                                    {selectedDepartmentId === dept.id && (
                                      <div className="w-5 h-5 rounded-full bg-blue-600 flex items-center justify-center shrink-0">
                                        <Check className="w-3 h-3 text-white" strokeWidth={3} />
                                      </div>
                                    )}
                                  </button>
                                ))}
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      </div>

                      {/* Sub-department */}
                      <div
                        className={cn(
                          "flex flex-col gap-2 pt-8 pb-2 transition-all duration-500",
                          !selectedDepartmentId ? "opacity-30 pointer-events-none" : "opacity-100",
                        )}
                      >
                        <div className="relative">
                          <button
                            onClick={() => { setIsSectorOpen(!isSectorOpen); setIsDeptOpen(false); }}
                            className="w-full text-left group"
                          >
                            <h3
                              className={cn(
                                "text-4xl sm:text-5xl tracking-tight transition-colors duration-300",
                                selectedSubCategories.length > 0 ? "text-zinc-900" : "text-zinc-300",
                              )}
                              style={{ fontWeight: 600 }}
                            >
                              {selectedSubCategories.length > 0
                                ? currentDepartment?.sub_departments.find(
                                    (s) => selectedSubCategories[0] === `${selectedDepartmentId}::${s.id}`,
                                  )?.name ?? "Role"
                                : "Role / Sector"}
                            </h3>
                            <p className="text-base text-zinc-400 font-light mt-1">
                              Choose the sector you primarily work in
                            </p>
                          </button>
                          <div className="h-[1.5px] bg-zinc-100 mt-3" />

                          <AnimatePresence>
                            {isSectorOpen && currentDepartment && (
                              <motion.div
                                initial={{ opacity: 0, y: 5 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: 5 }}
                                className="absolute top-full left-0 right-0 z-50 mt-1 bg-white border border-zinc-950 max-h-[320px] overflow-y-auto shadow-xl"
                              >
                                {currentDepartment.sub_departments.map((sub) => {
                                  const key = `${selectedDepartmentId}::${sub.id}`;
                                  return (
                                    <button
                                      key={sub.id}
                                      onClick={() => {
                                        setSelectedSubCategories([key]);
                                        setIsSectorOpen(false);
                                      }}
                                      className={cn(
                                        "w-full px-6 py-3.5 text-left transition-all border-b border-zinc-100 last:border-0 flex items-center justify-between gap-4",
                                        selectedSubCategories.includes(key)
                                          ? "bg-blue-50 text-blue-700"
                                          : "bg-white text-zinc-400 hover:text-zinc-900 hover:bg-zinc-50",
                                      )}
                                    >
                                      <span className="text-[16px]" style={{ fontWeight: 600 }}>
                                        {sub.name}
                                      </span>
                                      {selectedSubCategories.includes(key) && (
                                        <div className="w-5 h-5 rounded-full bg-blue-600 flex items-center justify-center shrink-0">
                                          <Check className="w-3 h-3 text-white" strokeWidth={3} />
                                        </div>
                                      )}
                                    </button>
                                  );
                                })}
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* All other categories: service list */}
                {!selectedCategory.isCastCrew && !isLoadingServices && (
                  <motion.div
                    variants={containerStagger}
                    initial="hidden"
                    animate="show"
                    className="flex flex-col w-full max-w-3xl flex-1 mb-32"
                  >
                    <div className="flex flex-col w-full">
                      {mappedServices.map((svc) => {
                        const isSelected = selectedSubCategories.includes(svc.id);
                        return (
                          <motion.div key={svc.id} variants={itemFadeUp}>
                            <button
                              onClick={() => toggleSubCategory(svc.id)}
                              className="group w-full py-4 flex items-center justify-between text-left border-b border-zinc-100 hover:border-zinc-300 transition-colors duration-500"
                            >
                              <div className="flex-1 pr-8">
                                <h3
                                  className={cn(
                                    "tracking-tight transition-colors duration-300 mb-0 text-[40px] leading-tight",
                                    isSelected
                                      ? "text-zinc-900"
                                      : "text-zinc-300 group-hover:text-zinc-900",
                                  )}
                                  style={{ fontWeight: 600 }}
                                >
                                  {svc.name}
                                </h3>
                                <p className="text-base text-zinc-400 group-hover:text-zinc-600 transition-colors duration-300 font-light mt-0.5">
                                  {svc.description}
                                </p>
                              </div>
                              <div
                                className={cn(
                                  "shrink-0 w-5 h-5 border-2 flex items-center justify-center transition-all duration-300",
                                  selectedCategory.isMultiSelect ? "rounded" : "",
                                  isSelected
                                    ? "bg-blue-600 border-blue-600"
                                    : "border-zinc-200 group-hover:border-zinc-400",
                                )}
                              >
                                {isSelected && <Check className="w-3 h-3 text-white" strokeWidth={4} />}
                              </div>
                            </button>
                          </motion.div>
                        );
                      })}
                    </div>
                  </motion.div>
                )}

                {/* Confirm button */}
                <motion.div
                  animate={{
                    opacity: selectedSubCategories.length > 0 ? 1 : 0,
                    y: selectedSubCategories.length > 0 ? 0 : 20,
                    pointerEvents: selectedSubCategories.length > 0 ? "auto" : "none",
                  }}
                  className="fixed bottom-12 left-0 right-0 z-50 px-6 flex justify-center"
                >
                  <button
                    onClick={handleFinish}
                    className="h-14 px-10 bg-blue-600 text-white rounded-full flex items-center gap-3 hover:bg-blue-700 hover:gap-5 transition-all duration-300 active:scale-95 group shadow-lg shadow-blue-600/25 mb-6"
                  >
                    <span className="font-black uppercase tracking-[0.25em] text-[16px]">
                      Confirm
                    </span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform duration-300" />
                  </button>
                </motion.div>
              </div>
            </motion.div>
          )}

          {/* ══ Step 3: Summary & Confirm ══ */}
          {step === 3 && selectedCategory && (
            <motion.div
              key="step3"
              custom={direction}
              variants={pageVariants}
              initial="enter"
              animate="center"
              exit="exit"
              className="flex-1 flex items-center justify-center bg-white"
            >
              <div className="max-w-3xl w-full px-12 pt-6 pb-6 text-left mt-2">
                <div className="flex items-center gap-4 mt-2 mb-3">
                  <div className="h-[2px] w-12 bg-zinc-950" />
                  <span
                    className="text-[10px] font-black uppercase tracking-[0.4em] text-zinc-950"
                    style={{ fontWeight: 900 }}
                  >
                    Setup Complete
                  </span>
                </div>

                <h2
                  className="font-black text-zinc-900 tracking-[-0.06em] leading-[0.82] uppercase mb-6 mt-0 text-[64px]"
                  style={{ fontWeight: 900 }}
                >
                  You&apos;re <span className="text-zinc-300">All Set.</span>
                </h2>

                <p className="text-zinc-400 text-lg font-light mb-12 max-w-2xl leading-relaxed">
                  Your workspace for{" "}
                  <span className="text-zinc-900 font-black" style={{ fontWeight: 900 }}>
                    {selectedCategory.shortName}
                  </span>{" "}
                  has been configured with{" "}
                  <span className="text-zinc-900 font-black" style={{ fontWeight: 900 }}>
                    {selectedSubCategories.length}
                  </span>{" "}
                  active module{selectedSubCategories.length > 1 ? "s" : ""}. Everything is
                  ready to go.
                </p>

                {/* Summary */}
                <div className="mb-12">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 py-4 border-b border-zinc-200 -mt-8">
                    <div className="flex flex-col gap-1">
                      <span className="text-[9px] font-black uppercase tracking-[0.3em] text-zinc-400">
                        Category
                      </span>
                      <span
                        className="text-[28px] font-black text-zinc-900 tracking-tight leading-none uppercase"
                        style={{ fontWeight: 900 }}
                      >
                        {selectedCategory.shortName}
                      </span>
                    </div>
                    <div className="flex flex-col gap-1 sm:border-l sm:border-zinc-100 sm:ml-16 sm:pl-6">
                      <span className="text-[9px] font-black uppercase tracking-[0.3em] text-zinc-400">
                        Status
                      </span>
                      <div className="flex items-center gap-3">
                        <div className="relative flex items-center justify-center w-2 h-2">
                          <div className="absolute inset-0 rounded-full bg-emerald-500/40 animate-ping" />
                          <div className="w-2 h-2 rounded-full bg-emerald-500" />
                        </div>
                        <span
                          className="text-[18px] font-black uppercase tracking-tight text-emerald-600"
                          style={{ fontWeight: 900 }}
                        >
                          Active
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col gap-3 py-6 border-b border-zinc-200">
                    <span className="text-[9px] font-black uppercase tracking-[0.3em] text-zinc-400">
                      Modules — {selectedNames.length}
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {selectedNames.map((name) => (
                        <span
                          key={name}
                          className="px-3 py-1.5 border border-zinc-200 font-black text-zinc-800 uppercase tracking-[0.05em] text-[14px]"
                          style={{ fontWeight: 900 }}
                        >
                          {name}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* CTA */}
                <div className="flex items-center justify-between gap-6">
                  <button onClick={goBack} className="group flex items-center gap-2">
                    <span
                      className="font-black uppercase tracking-[0.3em] text-zinc-300 group-hover:text-zinc-900 transition-colors duration-300 text-[14px]"
                      style={{ fontWeight: 900 }}
                    >
                      ← Modify
                    </span>
                  </button>

                  <button
                    onClick={handleConfirm}
                    disabled={isSaving}
                    className="group flex items-center gap-5 hover:gap-8 transition-all duration-500 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSaving ? (
                      <div className="flex items-center gap-3">
                        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-zinc-900" />
                        <span className="text-2xl font-black text-zinc-400 uppercase">
                          Saving...
                        </span>
                      </div>
                    ) : (
                      <span
                        className="text-4xl sm:text-5xl font-black text-zinc-900 tracking-tight uppercase leading-none group-hover:text-zinc-600 transition-colors duration-300"
                        style={{ fontWeight: 900 }}
                      >
                        Enter →
                      </span>
                    )}
                  </button>
                </div>

                {/* Footer */}
                <div className="mt-16 pt-5 border-t border-zinc-200">
                  <div className="flex items-baseline justify-center gap-3 sm:gap-5 mb-4">
                    <span
                      className="text-[36px] sm:text-[48px] font-black uppercase tracking-[-0.03em] leading-none text-zinc-200 italic"
                      style={{ fontWeight: 900 }}
                    >
                      Lights
                    </span>
                    <span
                      className="text-[36px] sm:text-[48px] font-black uppercase tracking-[-0.03em] leading-none text-zinc-400 italic"
                      style={{ fontWeight: 900 }}
                    >
                      Camera
                    </span>
                    <span
                      className="text-[36px] sm:text-[48px] font-black uppercase tracking-[-0.03em] leading-none text-zinc-900 italic"
                      style={{ fontWeight: 900 }}
                    >
                      Action!
                    </span>
                  </div>
                  <div className="flex items-center justify-center gap-3 -mt-1">
                    <div className="h-[1px] w-8 bg-zinc-300" />
                    <span
                      className="text-[8px] font-black uppercase tracking-[0.5em] text-zinc-500"
                      style={{ fontWeight: 900 }}
                    >
                      CineArtery
                    </span>
                    <span className="text-zinc-300">·</span>
                    <span
                      className="text-[8px] uppercase tracking-[0.3em] text-zinc-400"
                      style={{ fontWeight: 500 }}
                    >
                      V1.0 — 2026
                    </span>
                    <div className="h-[1px] w-8 bg-zinc-300" />
                  </div>
                </div>
              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </div>
    </div>
  );
}