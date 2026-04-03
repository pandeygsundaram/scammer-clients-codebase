"use client";

import { useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useSession, getSession } from "next-auth/react";
import { motion, AnimatePresence } from "motion/react";
import type { Variants } from "motion/react";
import { cn } from "@/lib/utils";
import { AccountType, accountTypeAPI } from "@/lib/api/accountType";
import { accountServicesAPI } from "@/lib/api/accountServices";
import { departmentAPI } from "@/lib/api/department";
import { userProfileAPI } from "@/lib/api/userProfile";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useOnboardingStore } from "@/store/useOnboardingStore";

import {
  Users, Clapperboard, Camera, Megaphone, Network, ShoppingBag,
  Film, ArrowLeft, ArrowRight, Check, AlertCircle,
} from "lucide-react";
import cineArteryLogo from "../../../../public/logo.png";

// ─── Types ────────────────────────────────────────────────────────────────────

interface CategoryDisplay {
  shortName: string;
  icon: React.ElementType;
  isMultiSelect: boolean;
  isCastCrew: boolean;
}

interface MappedCategory {
  id: string;
  accountTypeId: string;
  name: string;
  shortName: string;
  description: string;
  detailed_description: string;
  icon: React.ElementType;
  isMultiSelect: boolean;
  isCastCrew: boolean;
}

interface MappedService {
  id: string;
  name: string;
  description: string;
}

const CATEGORY_CONFIG: Record<string, CategoryDisplay> = {
  "Cast & Crew Talents": { shortName: "Cast & Crew", icon: Users, isMultiSelect: false, isCastCrew: true },
  "Film/ Ad/ Corporate Companies": { shortName: "Production", icon: Clapperboard, isMultiSelect: false, isCastCrew: false },
  "Rental Vendors": { shortName: "Rentals", icon: Camera, isMultiSelect: true, isCastCrew: false },
  "Marketing & Publicity Platform": { shortName: "Marketing", icon: Megaphone, isMultiSelect: true, isCastCrew: false },
};

const pageVariants: Variants = {
  enter: (d: number) => ({ x: d > 0 ? 60 : -60, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (d: number) => ({ x: d < 0 ? 60 : -60, opacity: 0 }),
};

const containerStagger: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.05, delayChildren: 0.1 } },
};

const itemFadeUp: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] } },
};

export default function OnboardingPage() {
  const router = useRouter();
  const { data: session, status, update: updateSession } = useSession();
  const store = useOnboardingStore();


  // Queries
  const { data: accountTypes = [], isLoading: isLoadingTypes } = useQuery({
    queryKey: ["account-types"],
    queryFn: async () => {
      const res = await accountTypeAPI.getAccountTypes();
      return res.data.filter(t => t.is_active).sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    },
    enabled: status === "authenticated",
  });

  const { data: services = [], isLoading: isLoadingServices } = useQuery({
    queryKey: ["services", store.selectedAccountType?.id],
    queryFn: async () => {
      const res = await accountServicesAPI.getAccountServices(store.selectedAccountType!.id);
      return res.data.filter(s => s.is_active).sort((a: any, b: any) => (a.order ?? 0) - (b.order ?? 0));
    },
    enabled: !!store.selectedAccountType && !CATEGORY_CONFIG[store.selectedAccountType.name]?.isCastCrew,
  });

  const { data: departments = [], isLoading: isLoadingDepts } = useQuery({
    queryKey: ["departments"],
    queryFn: async () => {
      const depts = await departmentAPI.getActiveDepartments();
      return [...depts].sort((a: any, b: any) => (a.order ?? 0) - (b.order ?? 0));
    },
    enabled: status === "authenticated" && CATEGORY_CONFIG[store.selectedAccountType?.name || ""]?.isCastCrew,

  });

  // Mutation
  const saveOnboardingMutation = useMutation({
    mutationFn: async () => {
      const { selectedAccountType, selectedSubCategories, otherSubDepartmentValue } = store;
      const isCastCrew = CATEGORY_CONFIG[selectedAccountType!.name]?.isCastCrew;

      if (isCastCrew) {
        const [departmentId, subDepartmentId] = selectedSubCategories[0]?.split("::") ?? [];
        if (!departmentId || !subDepartmentId) throw new Error("Please select both department and role");
        await userProfileAPI.updateCastCrewProfile(selectedAccountType!.id, departmentId, subDepartmentId, otherSubDepartmentValue || undefined);
      } else {
        await userProfileAPI.updateAccountServices([selectedAccountType!.id], selectedSubCategories);
      }
      return await userProfileAPI.getProfile().catch(() => null);

    },
    onSuccess: async (updatedProfile) => {
      if (updateSession) {
        await updateSession({ onboardingComplete: true, ...(updatedProfile?.data ? { userProfile: updatedProfile.data } : {}) });
      }
      sessionStorage.setItem("onboardingCompleted", "true");
      sessionStorage.setItem("isNewUser", "false");

      const name = store.selectedAccountType!.name.toLowerCase();
      if (name.includes("cast") || name.includes("crew")) router.push("/pricing/crew");
      else if (name.includes("rental")) router.push("/pricing/rental");
      else if (name.includes("marketing")) router.push("/pricing/marketing");
      else router.push("/");
    },
    onError: (err: any) => store.setError(err.message),
  });

  // Reset Onboarding on page reload if needed
  useEffect(() => { store.resetOnboarding(); }, []);

  // Derived
  const categories: MappedCategory[] = useMemo(() =>
    accountTypes.map((at) => {
      const config = CATEGORY_CONFIG[at.name];
      return {
        id: at.id,
        accountTypeId: at.id,
        name: at.name,
        shortName: config?.shortName ?? at.name,
        detailed_description: at.detailed_description ?? at.description,
        description: at.description,
        icon: config?.icon ?? Film,
        isMultiSelect: config?.isMultiSelect ?? false,
        isCastCrew: config?.isCastCrew ?? false,
      };
    }),
    [accountTypes]
  );

  const selectedCategory = useMemo(
    () => categories.find((c) => c.accountTypeId === store.selectedAccountType?.id) ?? null,
    [categories, store.selectedAccountType]
  );

  const currentDepartment = useMemo(
    () => departments.find((d) => d.id === store.selectedDepartmentId) ?? null,
    [departments, store.selectedDepartmentId]
  );

  const sortedSubDepartments = useMemo(() => {
    return currentDepartment ? [...currentDepartment.sub_departments].sort((a: any, b: any) => (a.order ?? 0) - (b.order ?? 0)) : [];
  }, [currentDepartment]);

  const mappedServices: MappedService[] = useMemo(() =>
    services.map((s) => ({
      id: s.id,
      name: s.name,
      description: s.tags?.join(" · ") || s.description || "",
    })),
    [services]
  );

  const selectedSubIsOther = useMemo(() => {
    if (!selectedCategory?.isCastCrew || store.selectedSubCategories.length === 0) return false;
    const [_, subId] = store.selectedSubCategories[0].split("::");
    const sub = currentDepartment?.sub_departments.find((s) => s.id === subId);
    return (sub as any)?.is_other === true;
  }, [store.selectedSubCategories, selectedCategory, currentDepartment]);

  const canConfirm = store.selectedSubCategories.length > 0
    && (!selectedSubIsOther || store.otherSubDepartmentValue.trim().length > 0);

  const selectedNames = useMemo(() => {
    if (selectedCategory?.isCastCrew) {
      if (store.selectedSubCategories.length === 0) return [];
      const [_, subId] = store.selectedSubCategories[0].split("::");
      const sub = currentDepartment?.sub_departments.find((s) => s.id === subId);
      return sub ? [sub.name] : [];
    }
    return store.selectedSubCategories
      .map((id) => mappedServices.find((s) => s.id === id)?.name)
      .filter(Boolean) as string[];
  }, [store.selectedSubCategories, selectedCategory, currentDepartment, mappedServices]);

  const progress = ((store.step + 1) / 4) * 100;

  const handleCategorySelect = (at: AccountType) => {
    store.selectAccountType(at);
  };

  // Effects
  useEffect(() => {
    if (status === "unauthenticated") router.replace("/auth/login");
  }, [status, router]);

  useEffect(() => {
    if (status === "authenticated") {
      const completed = sessionStorage.getItem("onboardingCompleted");
      const isNewUser = sessionStorage.getItem("isNewUser");
      if (completed === "true" || isNewUser === "false") router.replace("/");
    }
  }, [status, router]);

  if (status === "loading" || isLoadingTypes) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-zinc-900" />
          <p className="text-zinc-400 text-sm tracking-widest uppercase font-medium">Loading...</p>
        </div>
      </div>
    );
  }
  if (status !== "authenticated") return null;

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div
      className="min-h-screen relative overflow-hidden flex flex-col bg-white"
      style={{ fontFamily: "'Inter', sans-serif" }}
    >
      {/* Top nav (steps 2+) */}
      {store.step > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="sticky top-0 z-30 bg-white/80 backdrop-blur-xl border-b border-zinc-100"
        >
          <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 md:px-12 h-14 sm:h-16 flex items-center relative">
            {store.step > 1 && (
              <div className="flex-1">
                <button
                  onClick={() => store.goBack()}
                  className="group flex items-center gap-2 sm:gap-4 focus:outline-none min-h-[44px]"
                >
                  <div className="flex items-center gap-1.5 sm:gap-2.5">
                    <ArrowLeft className="w-4 h-4 text-zinc-950 group-hover:-translate-x-1.5 transition-transform duration-300" />
                    <span className="text-[11px] sm:text-[12px] font-black uppercase tracking-[0.1em] text-zinc-950 leading-none">Back</span>
                  </div>
                  <div className="w-[1px] h-6 sm:h-8 bg-zinc-200 group-hover:bg-zinc-950 transition-colors duration-300 hidden md:block" />
                </button>
              </div>
            )}
            {store.step === 1 && <div className="flex-1" />}

            <div className="absolute left-1/2 -translate-x-1/2 flex items-center justify-center pointer-events-none">
              <img src={cineArteryLogo.src} alt="CineArtery" className="h-8 sm:h-10 w-auto" />
            </div>

            <div className="flex-1 flex justify-end items-center">
              <div className="flex items-center gap-3 sm:gap-5">
                <div className="flex md:hidden items-center gap-1.5">
                  <span className="text-[10px] font-black text-zinc-950 uppercase tracking-[0.1em]">0{store.step}</span>
                  <span className="text-[10px] font-bold text-zinc-200 uppercase tracking-[0.1em]">/03</span>
                </div>
                <div className="hidden md:flex flex-col items-end leading-none">
                  <span className="text-[8px] font-bold text-zinc-400 uppercase tracking-[0.4em] mb-1">Onboarding_Progress</span>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-black text-zinc-950 uppercase tracking-[0.1em]">Step 0{store.step}</span>
                    <span className="text-[10px] font-bold text-zinc-200 uppercase tracking-[0.1em]">/ 03</span>
                  </div>
                </div>
                <div className="w-[1px] h-6 sm:h-8 bg-zinc-200 hidden sm:block" />
                <div className="hidden sm:flex items-center gap-2.5 cursor-default">
                  <div className="relative flex items-center justify-center w-1.5 h-1.5">
                    <div className="absolute inset-0 rounded-full bg-emerald-500/40 animate-ping" />
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  </div>
                  <span className="text-[9px] font-mono font-bold text-zinc-400 uppercase tracking-[0.4em]">LIVE</span>
                </div>
              </div>
            </div>
          </div>
          <div className="h-[2px] sm:h-[3px] bg-zinc-100">
            <motion.div
              className="h-full bg-zinc-900 rounded-r-full"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.5, ease: "easeOut" }}
            />
          </div>
        </motion.div>
      )}

      {/* Error banner */}
      {store.error && (
        <div className="mx-4 sm:mx-6 mt-4 p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
          <p className="text-sm text-red-700 flex-1">{store.error}</p>
          <button onClick={() => store.clearError()} className="text-red-400 hover:text-red-600 text-sm">✕</button>
        </div>
      )}

      <div className="flex-1 relative z-10 flex flex-col">
        <AnimatePresence mode="wait" custom={store.direction}>

          {/* ═══════════════ STEP 1 — Choose account type ═══════════════ */}
          {store.step === 1 && (
            <motion.div
              key="step1"
              custom={store.direction}
              variants={pageVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.4, ease: "easeInOut" }}
              className="flex-1 flex flex-col overflow-auto py-10 sm:py-12 md:py-16 px-4 sm:px-6 md:px-12 bg-white items-center justify-center"
            >
              <div className="w-full max-w-3xl xl:max-w-4xl mx-auto flex flex-col items-center justify-start pt-8 sm:pt-12 md:pt-16 lg:pt-20 flex-1">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                  className="mb-4 sm:mb-5 md:mb-6 w-full"
                >
                  <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-semibold text-zinc-900 tracking-tighter leading-none mb-2 sm:mb-3 text-left">
                    Define Your <span className="text-zinc-300">Workspace</span>
                  </h2>
                  <p className="text-sm sm:text-base md:text-lg lg:text-xl text-zinc-400 font-light max-w-xl lg:max-w-2xl text-left">
                    Select your operational domain. Your workspace and Cinema industry network will be configured accordingly.
                  </p>
                </motion.div>

                <motion.div
                  variants={containerStagger}
                  initial="hidden"
                  animate="show"
                  className="flex flex-col w-full gap-3 sm:gap-0"
                >
                  {/* Categories are already sorted by `order` from the thunk */}
                  {categories.map((cat) => (
                    <motion.div key={cat.id} variants={itemFadeUp}>
                      <button
                        onClick={() =>
                          handleCategorySelect(accountTypes.find((a) => a.id === cat.accountTypeId)!)
                        }
                        className={cn(
                          "group w-full min-h-[44px] py-3 sm:py-4 flex items-center justify-between text-left transition-colors duration-500",
                          "sm:border-b sm:border-zinc-100 sm:hover:border-zinc-300",
                          "rounded-xl sm:rounded-none bg-zinc-50/60 sm:bg-transparent px-4 sm:px-0",
                          "shadow-[0_1px_3px_rgba(0,0,0,0.04)] sm:shadow-none",
                        )}
                      >
                        <div className="flex-1 pr-4 sm:pr-8">
                          <h3
                            className="text-zinc-300 group-hover:text-zinc-900 transition-colors duration-300 tracking-tight mb-0 text-[22px] sm:text-[28px] md:text-[32px] lg:text-[36px] xl:text-[40px] leading-[1.1] sm:leading-[1]"
                            style={{ fontWeight: 600 }}
                          >
                            {cat.name}
                          </h3>
                          {/* detailed_description from API */}
                          <p className="text-xs sm:text-sm md:text-base text-zinc-400 group-hover:text-zinc-600 transition-colors duration-300 font-light mt-0.5 sm:mt-1">
                            {cat.description}
                          </p>
                        </div>
                        <div className="shrink-0 opacity-100 sm:opacity-0 sm:-translate-x-4 sm:group-hover:opacity-100 sm:group-hover:translate-x-0 transition-all duration-500">
                          <ArrowRight className="w-5 h-5 sm:w-6 sm:h-6 text-zinc-400 sm:text-zinc-900" />
                        </div>
                      </button>
                    </motion.div>
                  ))}
                </motion.div>
              </div>
            </motion.div>
          )}

          {/* ═══════════════ STEP 2 — Choose sub-category ═══════════════ */}
          {store.step === 2 && selectedCategory && (
            <motion.div
              key="step2"
              custom={store.direction}
              variants={pageVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.4, ease: "easeInOut" }}
              className="flex-1 flex flex-col overflow-auto py-10 sm:py-12 md:py-16 px-4 sm:px-6 md:px-12 bg-white items-center justify-center"
            >
              <div className="w-full max-w-3xl xl:max-w-4xl mx-auto flex flex-col items-center justify-center flex-1">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                  className="mb-4 sm:mb-5 md:mb-6 w-full"
                >
                  <h2 className={
                    selectedCategory.isCastCrew
                      // Cast & Crew: slightly smaller — matches mock exactly
                      ? "text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-semibold text-zinc-900 tracking-tighter leading-none mb-2 sm:mb-3"
                      // All others: full large size
                      : "text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-semibold text-zinc-900 tracking-tighter leading-none mb-2 sm:mb-3"
                  }>
                    {/* Primary word — dark */}
                    {selectedCategory.isCastCrew
                      ? "Department"
                      : selectedCategory.shortName}{" "}
                    {/* Secondary word — grey, per category */}
                    <span className="text-zinc-300">
                      {selectedCategory.isCastCrew
                        ? "& Sector/Role"
                        : selectedCategory.shortName === "Production"
                          ? "Type"
                          : selectedCategory.shortName === "Rentals"
                            ? "Services"
                            : selectedCategory.shortName === "Marketing"
                              ? "Platform"
                              : selectedCategory.shortName === "Distribution"
                                ? "Network"
                                : selectedCategory.shortName === "Acquisition"
                                  ? "Channel"
                                  : "Services"}
                    </span>
                  </h2>
                  <p className="text-base sm:text-lg md:text-xl text-zinc-400 font-light max-w-2xl">
                    {selectedCategory.detailed_description}
                  </p>
                </motion.div>

                {(isLoadingServices || isLoadingDepts) && (
                  <div className="flex items-center gap-3 py-12">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-zinc-900" />
                    <span className="text-zinc-400 text-sm tracking-widest uppercase">Loading...</span>
                  </div>
                )}

                {/* ─── Cast & Crew: dept + role dropdowns ─── */}
                {selectedCategory.isCastCrew && !isLoadingDepts && (
                  <motion.div
                    variants={containerStagger}
                    initial="hidden"
                    animate="show"
                    className="flex flex-col w-full flex-1 mb-24 sm:mb-32"
                  >
                    <div className="flex flex-col gap-0 w-full mt-4 sm:mt-6">

                      {/* Department dropdown */}
                      <div className="flex flex-col gap-2 pb-2">
                        <div className="relative">
                          <button
                            onClick={() => store.setIsDeptOpen(!store.isDeptOpen)}
                            className="w-full text-left group min-h-[44px]"
                          >
                            <h3
                              className={cn(
                                "text-2xl sm:text-3xl md:text-4xl lg:text-5xl tracking-tight transition-colors duration-300",
                                store.selectedDepartmentId ? "text-zinc-900" : "text-zinc-300",
                              )}
                              style={{ fontWeight: 600 }}
                            >
                              {store.selectedDepartmentId
                                ? departments.find((d) => d.id === store.selectedDepartmentId)?.name
                                : "Department"}
                            </h3>
                            <p className="text-sm sm:text-base text-zinc-400 font-light mt-1">
                              Select your working department
                            </p>
                          </button>
                          <div className="h-[1.5px] bg-zinc-100 mt-3" />

                          <AnimatePresence>
                            {store.isDeptOpen && (
                              <motion.div
                                initial={{ opacity: 0, y: 5 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: 5 }}
                                className="absolute top-full left-0 right-0 z-50 mt-1 bg-white border border-zinc-950 max-h-[320px] overflow-y-auto shadow-xl shadow-zinc-950/5"
                              >
                                {/* Departments are already sorted by `order` from thunk */}
                                {departments.map((dept) => (
                                  <button
                                    key={dept.id}
                                    onClick={() => {
                                      store.setSelectedDepartmentId(dept.id);
                                      store.setIsDeptOpen(false);
                                    }}
                                    className={cn(
                                      "w-full px-4 sm:px-6 py-3 sm:py-3.5 min-h-[44px] text-left transition-all border-b border-zinc-100 last:border-0 flex items-center justify-between gap-4",
                                      store.selectedDepartmentId === dept.id
                                        ? "bg-blue-50 text-blue-700"
                                        : "bg-white text-zinc-400 hover:text-zinc-900 hover:bg-zinc-50",
                                    )}
                                  >
                                    <span className="text-[15px] sm:text-[16px]" style={{ fontWeight: 600 }}>{dept.name}</span>
                                    {store.selectedDepartmentId === dept.id && (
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

                      {/* Role / Sector dropdown */}
                      <div
                        className={cn(
                          "flex flex-col gap-2 pt-6 sm:pt-8 pb-2 transition-all duration-500",
                          !store.selectedDepartmentId ? "opacity-30 pointer-events-none" : "opacity-100",
                        )}
                      >
                        <div className="relative">
                          <button
                            onClick={() => store.setIsSectorOpen(!store.isSectorOpen)}
                            className="w-full text-left group min-h-[44px]"
                          >
                            <h3
                              className={cn(
                                "text-2xl sm:text-3xl md:text-4xl lg:text-5xl tracking-tight transition-colors duration-300",
                                store.selectedSubCategories.length > 0 ? "text-zinc-900" : "text-zinc-300",
                              )}
                              style={{ fontWeight: 600 }}
                            >
                              {store.selectedSubCategories.length > 0
                                ? currentDepartment?.sub_departments.find(
                                  (s) => store.selectedSubCategories[0] === `${store.selectedDepartmentId}::${s.id}`,
                                )?.name ?? "Role"
                                : "Role / Sector"}
                            </h3>
                            <p className="text-sm sm:text-base text-zinc-400 font-light mt-1">
                              Choose the sector you primarily work in
                            </p>
                          </button>
                          <div className="h-[1.5px] bg-zinc-100 mt-3" />

                          <AnimatePresence>
                            {store.isSectorOpen && currentDepartment && (
                              <motion.div
                                initial={{ opacity: 0, y: 5 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: 5 }}
                                className="absolute top-full left-0 right-0 z-50 mt-1 bg-white border border-zinc-950 max-h-[320px] overflow-y-auto shadow-xl shadow-zinc-950/5"
                              >
                                {/* Sub-departments sorted by order */}
                                {sortedSubDepartments.map((sub) => {
                                  const key = `${store.selectedDepartmentId}::${sub.id}`;
                                  return (
                                    <button
                                      key={sub.id}
                                      onClick={() => {
                                        store.toggleSubCategory(key, false);
                                        store.setIsSectorOpen(false);
                                      }}
                                      className={cn(
                                        "w-full px-4 sm:px-6 py-3 sm:py-3.5 min-h-[44px] text-left transition-all border-b border-zinc-100 last:border-0 flex items-center justify-between gap-4",
                                        store.selectedSubCategories.includes(key)
                                          ? "bg-blue-50 text-blue-700"
                                          : "bg-white text-zinc-400 hover:text-zinc-900 hover:bg-zinc-50",
                                      )}
                                    >
                                      <div className="flex flex-col">
                                        <span className="text-[15px] sm:text-[16px]" style={{ fontWeight: 600 }}>
                                          {sub.name}
                                        </span>
                                        {/* Visual cue for "Other" entries */}
                                        {(sub as any).is_other && (
                                          <span className="text-[11px] text-zinc-400 font-normal mt-0.5">
                                            You&apos;ll be asked to specify below
                                          </span>
                                        )}
                                      </div>
                                      {store.selectedSubCategories.includes(key) && (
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

                      {/* ── "Other" free-text input ────────────────────────
                          Shown only when the user picks a sub-department with
                          is_other === true. The value is sent as
                          `other_sub_department` in the PATCH payload.        */}
                      <AnimatePresence>
                        {selectedSubIsOther && (
                          <motion.div
                            key="other-input"
                            initial={{ opacity: 0, y: -8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -8 }}
                            transition={{ duration: 0.3 }}
                            className="pt-6 sm:pt-8"
                          >
                            <div className="relative">
                              <label className="block text-sm sm:text-base text-zinc-400 font-light mb-3">
                                Please specify your role
                              </label>
                              <input
                                type="text"
                                value={store.otherSubDepartmentValue}
                                onChange={(e) =>
                                  store.setOtherSubDepartmentValue(e.target.value)
                                }
                                placeholder="e.g. Sound Recordist, Continuity Supervisor…"
                                autoFocus
                                className={cn(
                                  "w-full bg-transparent border-0 border-b-2 border-zinc-200 focus:border-zinc-900",
                                  "text-2xl sm:text-3xl md:text-4xl font-semibold text-zinc-900 tracking-tight",
                                  "placeholder:text-zinc-300 focus:outline-none transition-colors duration-300 pb-2",
                                )}
                              />
                            </div>
                            <div className="h-[1.5px] bg-zinc-100 mt-3" />
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </motion.div>
                )}

                {/* ─── Non-CastCrew: service list ─── */}
                {!selectedCategory.isCastCrew && !isLoadingServices && (
                  <motion.div
                    variants={containerStagger}
                    initial="hidden"
                    animate="show"
                    className="flex flex-col w-full flex-1 mb-24 sm:mb-32"
                  >
                    <div className="flex flex-col w-full gap-3 sm:gap-0">
                      {/* Services already sorted by `order` from thunk */}
                      {mappedServices.map((svc) => {
                        const isSelected = store.selectedSubCategories.includes(svc.id);
                        return (
                          <motion.div key={svc.id} variants={itemFadeUp}>
                            <button
                              onClick={() => store.toggleSubCategory(svc.id, selectedCategory!.isMultiSelect)}
                              className={cn(
                                "group w-full min-h-[44px] py-3 sm:py-4 flex items-center justify-between text-left transition-colors duration-500",
                                "sm:border-b sm:border-zinc-100 sm:hover:border-zinc-300",
                                "rounded-xl sm:rounded-none px-4 sm:px-0",
                                isSelected ? "bg-zinc-50 sm:bg-transparent" : "bg-zinc-50/40 sm:bg-transparent",
                                "shadow-[0_1px_3px_rgba(0,0,0,0.04)] sm:shadow-none",
                              )}
                            >
                              <div className="flex-1 pr-4 sm:pr-8 relative">
                                <div
                                  className={cn(
                                    "absolute top-0 right-0 sm:hidden w-5 h-5 border-2 flex items-center justify-center transition-all duration-300",
                                    selectedCategory.isMultiSelect ? "rounded" : "",
                                    isSelected ? "bg-blue-600 border-blue-600" : "border-zinc-200",
                                  )}
                                >
                                  {isSelected && <Check className="w-3 h-3 text-white" strokeWidth={4} />}
                                </div>
                                <h3
                                  className={cn(
                                    "tracking-tight transition-colors duration-300 mb-0 text-[22px] sm:text-[28px] md:text-[32px] lg:text-[36px] xl:text-[40px] leading-[1.1] sm:leading-tight pr-8 sm:pr-0",
                                    isSelected ? "text-zinc-900" : "text-zinc-300 group-hover:text-zinc-900",
                                  )}
                                  style={{ fontWeight: 600 }}
                                >
                                  {svc.name}
                                </h3>
                                <p className="text-xs sm:text-sm md:text-base text-zinc-400 group-hover:text-zinc-600 transition-colors duration-300 font-light mt-0.5 sm:mt-1">
                                  {svc.description}
                                </p>
                              </div>
                              <div
                                className={cn(
                                  "hidden sm:flex shrink-0 w-5 h-5 border-2 items-center justify-center transition-all duration-300",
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

                {/* Confirm button — disabled until canConfirm */}
                <motion.div
                  animate={{
                    opacity: canConfirm ? 1 : 0,
                    y: canConfirm ? 0 : 20,
                    pointerEvents: canConfirm ? "auto" : "none",
                  }}
                  className="fixed bottom-6 sm:bottom-8 md:bottom-12 left-0 right-0 z-50 px-4 sm:px-6 flex justify-center"
                >
                  <button
                    onClick={() => store.setStep(3)}
                    className="h-12 sm:h-14 px-8 sm:px-10 bg-blue-600 text-white rounded-full flex items-center gap-3 hover:bg-blue-700 hover:gap-5 transition-all duration-300 active:scale-95 group shadow-lg shadow-blue-600/25 w-full sm:w-auto justify-center"
                  >
                    <span className="font-black uppercase tracking-[0.25em] text-[14px] sm:text-[16px]">Confirm</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform duration-300" />
                  </button>
                </motion.div>
              </div>
            </motion.div>
          )}

          {/* ═══════════════ STEP 3 — Confirmation ═══════════════ */}
          {store.step === 3 && selectedCategory && (
            <motion.div
              key="step3"
              custom={store.direction}
              variants={pageVariants}
              initial="enter"
              animate="center"
              exit="exit"
              className="flex-1 flex items-center justify-center bg-white px-4 sm:px-6 md:px-12 py-8 sm:py-10 md:py-6"
            >
              <div className="max-w-3xl w-full text-left">
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.5, delay: 0.1 }}
                  className="flex items-center gap-3 sm:gap-4 mb-2 sm:mb-3"
                >
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: 48 }}
                    transition={{ duration: 0.4, delay: 0.2 }}
                    className="h-[2px] bg-zinc-950 overflow-hidden"
                  />
                  <span className="text-[9px] sm:text-[10px] font-black uppercase tracking-[0.3em] sm:tracking-[0.4em] text-zinc-950" style={{ fontWeight: 900 }}>
                    Setup Complete
                  </span>
                </motion.div>

                <motion.h2
                  initial={{ opacity: 0, y: 25 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.7, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  className="font-black text-zinc-900 tracking-[-0.06em] leading-[0.82] uppercase mb-4 sm:mb-6 mt-0 text-[36px] sm:text-[48px] md:text-[56px] lg:text-[64px]"
                  style={{ fontWeight: 900 }}
                >
                  You&apos;re <span className="text-zinc-300">All Set.</span>
                </motion.h2>

                <motion.p
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.35 }}
                  className="text-zinc-400 text-sm sm:text-base md:text-lg font-light mb-8 sm:mb-10 md:mb-12 max-w-xl leading-relaxed"
                >
                  Your workspace for{" "}
                  <span className="text-zinc-900 font-black" style={{ fontWeight: 900 }}>
                    {selectedCategory.shortName}
                  </span>{" "}
                  has been configured with{" "}
                  <span className="text-zinc-900 font-black" style={{ fontWeight: 900 }}>
                    {store.selectedSubCategories.length}
                  </span>{" "}
                  active module{store.selectedSubCategories.length > 1 ? "s" : ""}. Everything is ready to go.
                </motion.p>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.45 }}
                  className="mb-8 sm:mb-10 md:mb-12"
                >
                  <div className="grid grid-cols-2 gap-4 sm:gap-6 py-3 sm:py-4 border-b border-zinc-200 -mt-4 sm:-mt-8">
                    <div className="flex flex-col gap-1">
                      <span className="text-[8px] sm:text-[9px] font-black uppercase tracking-[0.3em] text-zinc-400">Category</span>
                      <span className="text-[20px] sm:text-[24px] md:text-[28px] font-black text-zinc-900 tracking-tight leading-none uppercase" style={{ fontWeight: 900 }}>
                        {selectedCategory.shortName}
                      </span>
                    </div>
                    <div className="flex flex-col gap-1 sm:border-l sm:border-zinc-100 sm:ml-8 sm:pl-6">
                      <span className="text-[8px] sm:text-[9px] font-black uppercase tracking-[0.3em] text-zinc-400">Status</span>
                      <div className="flex items-center gap-2 sm:gap-3">
                        <div className="relative flex items-center justify-center w-2 h-2">
                          <div className="absolute inset-0 rounded-full bg-emerald-500/40 animate-ping" />
                          <div className="w-2 h-2 rounded-full bg-emerald-500" />
                        </div>
                        <span className="text-[14px] sm:text-[16px] md:text-[18px] font-black uppercase tracking-tight text-emerald-600" style={{ fontWeight: 900 }}>Active</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2 sm:gap-3 py-4 sm:py-6 border-b border-zinc-200">
                    <span className="text-[8px] sm:text-[9px] font-black uppercase tracking-[0.3em] text-zinc-400">
                      Modules — {selectedNames.length}
                    </span>
                    <div className="flex flex-wrap gap-1.5 sm:gap-2">
                      {selectedNames.map((name, i) => (
                        <motion.span
                          key={name}
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ duration: 0.3, delay: 0.6 + i * 0.06 }}
                          className="px-2 sm:px-3 py-1 sm:py-1.5 border border-zinc-200 font-black text-zinc-800 uppercase tracking-[0.05em] text-[11px] sm:text-[12px] md:text-[14px]"
                          style={{ fontWeight: 900 }}
                        >
                          {name}
                        </motion.span>
                      ))}
                      {/* Show the "other" custom value if applicable */}
                      {selectedSubIsOther && store.otherSubDepartmentValue.trim() && (
                        <motion.span
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ duration: 0.3, delay: 0.6 + selectedNames.length * 0.06 }}
                          className="px-2 sm:px-3 py-1 sm:py-1.5 border border-blue-200 bg-blue-50 font-black text-blue-700 uppercase tracking-[0.05em] text-[11px] sm:text-[12px] md:text-[14px]"
                          style={{ fontWeight: 900 }}
                        >
                          {store.otherSubDepartmentValue}
                        </motion.span>
                      )}
                    </div>
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.7 }}
                  className="flex flex-col sm:flex-row items-center sm:justify-between gap-4 sm:gap-6"
                >
                  <button
                    onClick={() => store.goBack()}
                    className="group flex items-center gap-2 min-h-[44px] order-2 sm:order-1"
                  >
                    <span className="font-black uppercase tracking-[0.3em] text-zinc-300 group-hover:text-zinc-900 transition-colors duration-300 text-[12px] sm:text-[14px]" style={{ fontWeight: 900 }}>
                      ← Modify
                    </span>
                  </button>

                  <button
                    onClick={() => saveOnboardingMutation.mutate()}
                    disabled={saveOnboardingMutation.isPending}
                    className="group flex items-center justify-center gap-3 sm:gap-5 w-full sm:w-auto bg-zinc-900 sm:bg-transparent rounded-xl sm:rounded-none py-4 sm:py-0 min-h-[56px] sm:min-h-0 order-1 sm:order-2 disabled:opacity-50 disabled:cursor-not-allowed hover:sm:gap-8 transition-all duration-500"
                  >
                    {saveOnboardingMutation.isPending ? (
                      <div className="flex items-center gap-3">
                        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white sm:border-zinc-900" />
                        <span className="text-xl sm:text-2xl font-black text-white sm:text-zinc-400 uppercase">Saving...</span>
                      </div>
                    ) : (
                      <span
                        className="text-2xl sm:text-4xl md:text-5xl font-black text-white sm:text-zinc-900 tracking-tight uppercase leading-none group-hover:text-zinc-200 sm:group-hover:text-zinc-600 transition-colors duration-300"
                        style={{ fontWeight: 900 }}
                      >
                        Enter →
                      </span>
                    )}
                  </button>
                </motion.div>

                <div className="mt-10 sm:mt-12 md:mt-16 pt-4 sm:pt-5 border-t border-zinc-200">
                  <div className="flex items-baseline justify-center gap-2 sm:gap-3 md:gap-5 mb-3 sm:mb-4 flex-wrap">
                    {[
                      { word: "Lights", color: "#d4d4d8", delay: 0.15 },
                      { word: "Camera", color: "#71717a", delay: 0.4 },
                      { word: "Action!", color: "#18181b", delay: 0.65 },
                    ].map(({ word, color, delay }) => (
                      <motion.span
                        key={word}
                        initial={{ opacity: 0, x: -60, filter: "blur(8px)" }}
                        animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                        transition={{ duration: 0.8, delay, ease: [0.16, 1, 0.3, 1] }}
                        className="text-[24px] sm:text-[32px] md:text-[40px] lg:text-[48px] font-black uppercase tracking-[-0.03em] leading-none italic cursor-default"
                        style={{ fontWeight: 900, color }}
                      >
                        {word}
                      </motion.span>
                    ))}
                  </div>
                  <div className="flex items-center justify-center gap-2 sm:gap-3 -mt-1">
                    <motion.div initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.5, delay: 1.0 }} className="h-[1px] w-6 sm:w-8 bg-zinc-300 origin-left" />
                    <div className="flex items-center gap-2 sm:gap-3">
                      <span className="text-[7px] sm:text-[8px] font-black uppercase tracking-[0.4em] sm:tracking-[0.5em] text-zinc-500" style={{ fontWeight: 900 }}>CineArtery</span>
                      <span className="text-zinc-300">·</span>
                      <span className="text-[7px] sm:text-[8px] uppercase tracking-[0.2em] sm:tracking-[0.3em] text-zinc-400" style={{ fontWeight: 500 }}>V1.0 — 2026</span>
                    </div>
                    <motion.div initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.5, delay: 1.0 }} className="h-[1px] w-6 sm:w-8 bg-zinc-300 origin-right" />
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
