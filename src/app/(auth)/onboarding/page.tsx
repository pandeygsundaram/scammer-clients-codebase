"use client";

import { useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useSession, getSession } from "next-auth/react";
import { motion, AnimatePresence } from "motion/react";
import type { Variants } from "motion/react";
import { AccountType, accountTypeAPI } from "@/lib/api/accountType";
import { accountServicesAPI } from "@/lib/api/accountServices";
import { departmentAPI } from "@/lib/api/department";
import { userProfileAPI } from "@/lib/api/userProfile";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useOnboardingStore } from "@/store/useOnboardingStore";

import {
  Users,
  Clapperboard,
  Camera,
  Megaphone,
  AlertCircle,
} from "lucide-react";
import logoImage from "../../../../public/logo.png";

// Import modular components
import { OnboardingTopNav } from "@/components/onboarding/OnboardingTopNav";
import { OnboardingStep1 } from "@/components/onboarding/OnboardingStep1";
import { OnboardingStep2 } from "@/components/onboarding/OnboardingStep2";
import { OnboardingStep3 } from "@/components/onboarding/OnboardingStep3";

// ─── Types & Config ───────────────────────────────────────────────────────────

interface CategoryDisplay {
  shortName: string;
  icon: React.ElementType;
  isMultiSelect: boolean;
  isCastCrew: boolean;
}

const CATEGORY_CONFIG: Record<string, CategoryDisplay> = {
  "Cast & Crew Talents": {
    shortName: "Cast & Crew",
    icon: Users,
    isMultiSelect: false,
    isCastCrew: true,
  },
  "Film/ Ad/ Corporate Companies": {
    shortName: "Production",
    icon: Clapperboard,
    isMultiSelect: false,
    isCastCrew: false,
  },
  "Rental Vendors": {
    shortName: "Rentals",
    icon: Camera,
    isMultiSelect: true,
    isCastCrew: false,
  },
  "Marketing & Publicity Platform": {
    shortName: "Marketing",
    icon: Megaphone,
    isMultiSelect: true,
    isCastCrew: false,
  },
};

const pageVariants: Variants = {
  enter: (d: number) => ({ x: d > 0 ? 60 : -60, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (d: number) => ({ x: d < 0 ? 60 : -60, opacity: 0 }),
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

// ─── Main Page Component ──────────────────────────────────────────────────────

export default function OnboardingPage() {
  const router = useRouter();
  const { data: session, status, update: updateSession } = useSession();
  const store = useOnboardingStore();

  // 1. Data Fetching
  const { data: accountTypes = [], isLoading: isLoadingTypes } = useQuery({
    queryKey: ["account-types"],
    queryFn: async () => {
      const res = await accountTypeAPI.getAccountTypes();
      return res.data
        .filter((t) => t.is_active)
        .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    },
    enabled: status === "authenticated",
  });

  const { data: services = [], isLoading: isLoadingServices } = useQuery({
    queryKey: ["services", store.selectedAccountType?.id],
    queryFn: async () => {
      const res = await accountServicesAPI.getAccountServices(
        store.selectedAccountType!.id,
      );
      return res.data
        .filter((s) => s.is_active)
        .sort((a: any, b: any) => (a.order ?? 0) - (b.order ?? 0));
    },
    enabled:
      !!store.selectedAccountType &&
      !CATEGORY_CONFIG[store.selectedAccountType.name]?.isCastCrew,
  });

  const { data: departments = [], isLoading: isLoadingDepts } = useQuery({
    queryKey: ["departments"],
    queryFn: async () => {
      const depts = await departmentAPI.getActiveDepartments();
      return [...depts].sort(
        (a: any, b: any) => (a.order ?? 0) - (b.order ?? 0),
      );
    },
    enabled:
      status === "authenticated" &&
      CATEGORY_CONFIG[store.selectedAccountType?.name || ""]?.isCastCrew,
  });

  // 2. Mutations & Logic
  const saveOnboardingMutation = useMutation({
    mutationFn: async () => {
      const {
        selectedAccountType,
        selectedSubCategories,
        otherSubDepartmentValue,
      } = store;
      const isCastCrew = CATEGORY_CONFIG[selectedAccountType!.name]?.isCastCrew;

      if (isCastCrew) {
        const [departmentId, subDepartmentId] =
          selectedSubCategories[0]?.split("::") ?? [];
        if (!departmentId || !subDepartmentId)
          throw new Error("Please select both department and role");
        await userProfileAPI.updateCastCrewProfile(
          selectedAccountType!.id,
          departmentId,
          subDepartmentId,
          otherSubDepartmentValue || undefined,
        );
      } else {
        await userProfileAPI.updateAccountServices(
          [selectedAccountType!.id],
          selectedSubCategories,
        );
      }
      return await userProfileAPI.getProfile().catch(() => null);
    },
    onSuccess: async (updatedProfile) => {
      if (updateSession) {
        await updateSession({
          onboardingComplete: true,
          ...(updatedProfile?.data ? { userProfile: updatedProfile.data } : {}),
        });
      }
      sessionStorage.setItem("onboardingCompleted", "true");
      sessionStorage.setItem("isNewUser", "false");

      const name = store.selectedAccountType!.name.toLowerCase();
      console.log(name.includes("rental"), name, "n");

      // Redirect logic: Cast/Crew, Rentals, and Marketing go to pricing.
      // Producers (Film/Ad/Corporate) go directly to the Dashboard.
      if (name.includes("cast") || name.includes("crew")) {
        router.push("/pricing/crew");
      } else if (name.includes("rental")) {
        router.push("/pricing/rental");
      } else if (name.includes("marketing")) {
        router.push("/pricing/marketing");
      } else if (name.includes("rental")) {
        router.push("/rental");
      } else if (
        name.includes("film") ||
        name.includes("ad") ||
        name.includes("corporate") ||
        name.includes("production")
      ) {
        router.push("/");
      } else {
        router.push("/");
      }
    },
    onError: (err: any) => store.setError(err.message),
  });

  // 3. Derived State
  const categories = useMemo(
    () =>
      accountTypes.map((at) => {
        const config = CATEGORY_CONFIG[at.name];
        return {
          id: at.id,
          name: at.name,
          shortName: config?.shortName ?? at.name,
          detailed_description: at.detailed_description ?? at.description,
          description: at.description,
          isMultiSelect: config?.isMultiSelect ?? false,
          isCastCrew: config?.isCastCrew ?? false,
        };
      }),
    [accountTypes],
  );

  const selectedCategory = useMemo(
    () =>
      categories.find((c) => c.id === store.selectedAccountType?.id) ?? null,
    [categories, store.selectedAccountType],
  );

  const currentDepartment = useMemo(
    () => departments.find((d) => d.id === store.selectedDepartmentId) ?? null,
    [departments, store.selectedDepartmentId],
  );

  const sortedSubDepartments = useMemo(() => {
    return currentDepartment
      ? [...currentDepartment.sub_departments].sort(
          (a: any, b: any) => (a.order ?? 0) - (b.order ?? 0),
        )
      : [];
  }, [currentDepartment]);

  const mappedServices = useMemo(
    () =>
      services.map((s) => ({
        id: s.id,
        name: s.name,
        description: s.tags?.join(" · ") || s.description || "",
      })),
    [services],
  );

  const selectedSubIsOther = useMemo(() => {
    if (
      !selectedCategory?.isCastCrew ||
      store.selectedSubCategories.length === 0
    )
      return false;
    const [_, subId] = store.selectedSubCategories[0].includes("::")
      ? store.selectedSubCategories[0].split("::")
      : [null, store.selectedSubCategories[0]];

    if (!subId) return false;
    const sub = currentDepartment?.sub_departments.find((s) => s.id === subId);
    return (sub as any)?.is_other === true;
  }, [store.selectedSubCategories, selectedCategory, currentDepartment]);

  const canConfirm =
    store.selectedSubCategories.length > 0 &&
    (!selectedSubIsOther || store.otherSubDepartmentValue.trim().length > 0);

  const selectedNames = useMemo(() => {
    if (selectedCategory?.isCastCrew) {
      if (store.selectedSubCategories.length === 0) return [];
      return store.selectedSubCategories
        .map((sid) => {
          const subId = sid.includes("::") ? sid.split("::")[1] : sid;
          const sub = currentDepartment?.sub_departments.find(
            (s) => s.id === subId,
          );
          return sub ? sub.name : "";
        })
        .filter(Boolean);
    }
    return store.selectedSubCategories
      .map((id) => mappedServices.find((s) => s.id === id)?.name)
      .filter(Boolean) as string[];
  }, [
    store.selectedSubCategories,
    selectedCategory,
    currentDepartment,
    mappedServices,
  ]);

  const progress = (store.step / 3) * 100;

  // 4. Effects
  useEffect(() => {
    store.resetOnboarding();
    sessionStorage.removeItem("onboardingCompleted");
    sessionStorage.removeItem("isNewUser");
  }, []);

  useEffect(() => {
    if (status === "unauthenticated") router.replace("/auth/login");
  }, [status, router]);

  // SAFETY CHECK REMOVED:
  // We now handle this in the Middleware to prevent race conditions with
  // the final redirect in onSuccess.

  if (status === "loading" || isLoadingTypes) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-zinc-900" />
          <p className="text-zinc-400 text-sm tracking-widest uppercase font-medium">
            Loading...
          </p>
        </div>
      </div>
    );
  }

  if (status !== "authenticated") return null;

  return (
    <div
      className="min-h-screen relative overflow-hidden flex flex-col bg-white"
      style={{ fontFamily: "'Inter', sans-serif" }}
    >
      {/* Top Navigation */}
      {store.step < 4 && (
        <OnboardingTopNav
          step={store.step}
          totalSteps={3}
          onBack={() => store.goBack()}
          logoSrc={logoImage.src}
          progress={progress}
        />
      )}

      {/* Error Banner */}
      {store.error && (
        <div className="mx-4 sm:mx-6 mt-4 p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3 z-50 relative">
          <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
          <p className="text-sm text-red-700 flex-1">{store.error}</p>
          <button
            onClick={() => store.clearError()}
            className="text-red-400 hover:text-red-600 text-sm"
          >
            ✕
          </button>
        </div>
      )}

      <div className="flex-1 relative z-10 flex flex-col">
        <AnimatePresence mode="wait" custom={store.direction}>
          {/* STEP 1: Choose operational domain */}
          {store.step === 1 && (
            <OnboardingStep1
              categories={categories}
              selectedCategoryId={store.selectedAccountType?.id}
              onSelect={(cat) => store.selectAccountType(cat as any)}
              variants={pageVariants}
              containerStagger={containerStagger}
              itemFadeUp={itemFadeUp}
            />
          )}

          {/* STEP 2: Selection / Configuration */}
          {store.step === 2 && selectedCategory && (
            <OnboardingStep2
              category={selectedCategory}
              departments={departments}
              selectedDepartmentId={store.selectedDepartmentId}
              isDeptOpen={store.isDeptOpen}
              onToggleDept={() => store.setIsDeptOpen(!store.isDeptOpen)}
              onSelectDept={(dept) => {
                store.setSelectedDepartmentId(dept.id);
                store.setIsDeptOpen(false);
              }}
              roles={sortedSubDepartments}
              selectedRoleIds={store.selectedSubCategories}
              isRoleOpen={store.isSectorOpen}
              onToggleRole={() => store.setIsSectorOpen(!store.isSectorOpen)}
              onSelectRole={(role) => {
                store.toggleSubCategory(
                  `${store.selectedDepartmentId}::${role.id}`,
                  true,
                );
                store.setIsSectorOpen(false);
              }}
              showOtherInput={selectedSubIsOther}
              otherValue={store.otherSubDepartmentValue}
              onOtherChange={(val) => store.setOtherSubDepartmentValue(val)}
              services={mappedServices}
              selectedServiceIds={store.selectedSubCategories}
              onToggleService={(id) =>
                store.toggleSubCategory(id, selectedCategory.isMultiSelect)
              }
              isLoading={isLoadingServices || isLoadingDepts}
              canConfirm={canConfirm}
              onConfirm={() => store.setStep(3)}
              variants={pageVariants}
              containerStagger={containerStagger}
              itemFadeUp={itemFadeUp}
            />
          )}

          {/* STEP 3: Final Confirmation */}
          {store.step === 3 && selectedCategory && (
            <OnboardingStep3
              categoryName={selectedCategory.shortName}
              moduleCount={store.selectedSubCategories.length}
              moduleNames={selectedNames}
              otherValue={
                selectedSubIsOther ? store.otherSubDepartmentValue : undefined
              }
              isPending={saveOnboardingMutation.isPending}
              onBack={() => store.goBack()}
              onComplete={() => saveOnboardingMutation.mutate()}
              variants={pageVariants}
            />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
