import { create } from "zustand";
import { AccountType } from "@/lib/api/accountType";
import { Department } from "@/lib/api/department";
import { AccountService } from "@/lib/api/accountServices";

interface OnboardingState {
  step: number;
  direction: number;
  accountTypes: AccountType[];
  services: AccountService[];
  departments: Department[];
  selectedAccountType: AccountType | null;
  selectedDepartmentId: string | null;
  selectedSubCategories: string[];
  otherSubDepartmentValue: string;
  isDeptOpen: boolean;
  isSectorOpen: boolean;
  isLoadingTypes: boolean;
  isLoadingServices: boolean;
  isLoadingDepts: boolean;
  isSaving: boolean;
  error: string | null;

  // Actions
  resetOnboarding: () => void;
  setStep: (step: number) => void;
  setDirection: (direction: number) => void;
  setAccountTypes: (types: AccountType[]) => void;
  setServices: (services: AccountService[]) => void;
  setDepartments: (departments: Department[]) => void;
  selectAccountType: (at: AccountType) => void;
  setSelectedDepartmentId: (id: string | null) => void;
  toggleSubCategory: (id: string, isMultiSelect: boolean) => void;
  setOtherSubDepartmentValue: (val: string) => void;
  setIsDeptOpen: (open: boolean) => void;
  setIsSectorOpen: (open: boolean) => void;
  setError: (error: string | null) => void;
  clearError: () => void;
  goBack: () => void;
}

const initialState = {
  step: 1,
  direction: 1,
  accountTypes: [],
  services: [],
  departments: [],
  selectedAccountType: null,
  selectedDepartmentId: null,
  selectedSubCategories: [],
  otherSubDepartmentValue: "",
  isDeptOpen: false,
  isSectorOpen: false,
  isLoadingTypes: false,
  isLoadingServices: false,
  isLoadingDepts: false,
  isSaving: false,
  error: null,
};

export const useOnboardingStore = create<OnboardingState>((set, get) => ({
  ...initialState,

  resetOnboarding: () => set(initialState),

  setStep: (step) => set({ step }),
  setDirection: (direction) => set({ direction }),
  setAccountTypes: (accountTypes) => set({ accountTypes }),
  setServices: (services) => set({ services }),
  setDepartments: (departments) => set({ departments }),

  selectAccountType: (at) => set({
    selectedAccountType: at,
    selectedDepartmentId: null,
    selectedSubCategories: [],
    otherSubDepartmentValue: "",
    services: [],
    departments: [],
    direction: 1,
    step: 2,
  }),

  setSelectedDepartmentId: (id) => set({
    selectedDepartmentId: id,
    selectedSubCategories: [],
    otherSubDepartmentValue: "",
  }),

  toggleSubCategory: (id, isMultiSelect) => {
    const { selectedSubCategories } = get();
    if (isMultiSelect) {
      const next = selectedSubCategories.includes(id)
        ? selectedSubCategories.filter((s) => s !== id)
        : [...selectedSubCategories, id];
      set({ selectedSubCategories: next });
    } else {
      const isSelected = selectedSubCategories.length === 1 && selectedSubCategories[0] === id;
      set({ selectedSubCategories: isSelected ? [] : [id], otherSubDepartmentValue: "" });
    }
  },

  setOtherSubDepartmentValue: (otherSubDepartmentValue) => set({ otherSubDepartmentValue }),

  setIsDeptOpen: (isDeptOpen) => set({
    isDeptOpen,
    isSectorOpen: isDeptOpen ? false : get().isSectorOpen,
  }),

  setIsSectorOpen: (isSectorOpen) => set({
    isSectorOpen,
    isDeptOpen: isSectorOpen ? false : get().isDeptOpen,
  }),

  setError: (error) => set({ error }),
  clearError: () => set({ error: null }),

  goBack: () => {
    const { step } = get();
    if (step === 2) {
      set({
        direction: -1,
        step: 1,
        selectedAccountType: null,
        selectedDepartmentId: null,
        selectedSubCategories: [],
        otherSubDepartmentValue: "",
        services: [],
        departments: [],
      });
    } else if (step === 3) {
      set({ direction: -1, step: 2 });
    }
  },
}));
