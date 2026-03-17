import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { accountTypeAPI, AccountType } from "@/lib/api/accountType";
import { accountServicesAPI } from "@/lib/api/accountServices";
import { departmentAPI, Department } from "@/lib/api/department";
import { userProfileAPI } from "@/lib/api/userProfile";
import { getAuthToken } from "@/lib/api/config";

interface OnboardingState {
  step: number;
  direction: number;
  accountTypes: AccountType[];
  services: any[];
  departments: Department[];
  selectedAccountType: AccountType | null;
  selectedDepartmentId: string | null;
  selectedSubCategories: string[];
  isDeptOpen: boolean;
  isSectorOpen: boolean;
  isLoadingTypes: boolean;
  isLoadingServices: boolean;
  isLoadingDepts: boolean;
  isSaving: boolean;
  error: string | null;
}

const initialState: OnboardingState = {
  step: 1,
  direction: 1,
  accountTypes: [],
  services: [],
  departments: [],
  selectedAccountType: null,
  selectedDepartmentId: null,
  selectedSubCategories: [],
  isDeptOpen: false,
  isSectorOpen: false,
  isLoadingTypes: false,
  isLoadingServices: false,
  isLoadingDepts: false,
  isSaving: false,
  error: null,
};

// ─── Async Thunks ─────────────────────────────────────────────────────────────

export const fetchAccountTypes = createAsyncThunk(
  "onboarding/fetchAccountTypes",
  async (_, { rejectWithValue }) => {
    try {
      const res = await accountTypeAPI.getAccountTypes();
      if (res.status_code === 200 && res.data) {
        return res.data
          .filter((t) => t.is_active)
          .sort((a, b) => a.group - b.group);
      }
      throw new Error(res.message || "Failed to load account types");
    } catch (e: any) {
      return rejectWithValue(e.message);
    }
  },
);

export const fetchServices = createAsyncThunk(
  "onboarding/fetchServices",
  async (accountTypeId: string, { rejectWithValue }) => {
    try {
      const res = await accountServicesAPI.getAccountServices(accountTypeId);
      if (res.status_code === 200 && res.data) {
        return res.data.filter((s) => s.is_active);
      }
      throw new Error(res.message || "Failed to load services");
    } catch (e: any) {
      return rejectWithValue(e.message);
    }
  },
);

export const fetchDepartments = createAsyncThunk(
  "onboarding/fetchDepartments",
  async (_, { rejectWithValue }) => {
    try {
      // Use getAuthToken() from config — fetches from NextAuth session
      // This is the canonical token source, no localStorage coupling
      const token = await getAuthToken();
      if (!token) throw new Error("Not authenticated");
      return await departmentAPI.getActiveDepartments(token);
    } catch (e: any) {
      return rejectWithValue(e.message);
    }
  },
);

export const saveOnboarding = createAsyncThunk(
  "onboarding/saveOnboarding",
  async (
    payload: {
      token: string;
      selectedAccountType: AccountType;
      isCastCrew: boolean;
      selectedSubCategories: string[];
    },
    { rejectWithValue },
  ) => {
    try {
      const { token, selectedAccountType, isCastCrew, selectedSubCategories } =
        payload;

      if (isCastCrew) {
        const [departmentId, subDepartmentId] =
          selectedSubCategories[0]?.split("::") ?? [];
        if (!departmentId || !subDepartmentId) {
          throw new Error("Please select both department and role");
        }
        await userProfileAPI.updateCastCrewProfile(
          token,
          selectedAccountType.id,
          departmentId,
          subDepartmentId,
        );
      } else {
        await userProfileAPI.updateAccountServices(
          token,
          [selectedAccountType.id],
          selectedSubCategories,
        );
      }

      const updatedProfile = await userProfileAPI.getProfile(token);
      return updatedProfile.data;
    } catch (e: any) {
      return rejectWithValue(e.message);
    }
  },
);

// ─── Slice ────────────────────────────────────────────────────────────────────

const onboardingSlice = createSlice({
  name: "onboarding",
  initialState,
  reducers: {
    // Resets all onboarding state on new login so stale state from a
    // previous user's session never bleeds into a new session
    resetOnboarding() {
      return { ...initialState };
    },

    selectAccountType(state, action: PayloadAction<AccountType>) {
      state.selectedAccountType = action.payload;
      state.selectedDepartmentId = null;
      state.selectedSubCategories = [];
      state.services = [];
      state.departments = [];
      state.direction = 1;
      state.step = 2;
    },
    setSelectedDepartmentId(state, action: PayloadAction<string>) {
      state.selectedDepartmentId = action.payload;
      state.selectedSubCategories = [];
    },
    toggleSubCategory(
      state,
      action: PayloadAction<{ id: string; isMultiSelect: boolean }>,
    ) {
      const { id, isMultiSelect } = action.payload;
      if (isMultiSelect) {
        if (state.selectedSubCategories.includes(id)) {
          state.selectedSubCategories = state.selectedSubCategories.filter(
            (s) => s !== id,
          );
        } else {
          state.selectedSubCategories.push(id);
        }
      } else {
        state.selectedSubCategories = [id];
      }
    },
    setIsDeptOpen(state, action: PayloadAction<boolean>) {
      state.isDeptOpen = action.payload;
      if (action.payload) state.isSectorOpen = false;
    },
    setIsSectorOpen(state, action: PayloadAction<boolean>) {
      state.isSectorOpen = action.payload;
      if (action.payload) state.isDeptOpen = false;
    },
    handleFinish(state) {
      if (state.selectedSubCategories.length > 0) {
        state.direction = 1;
        state.step = 3;
      }
    },
    goBack(state) {
      if (state.step === 2) {
        state.direction = -1;
        state.step = 1;
        state.selectedAccountType = null;
        state.selectedDepartmentId = null;
        state.selectedSubCategories = [];
        state.services = [];
        state.departments = [];
      } else if (state.step === 3) {
        state.direction = -1;
        state.step = 2;
      }
    },
    clearError(state) {
      state.error = null;
    },
    setError(state, action: PayloadAction<string>) {
      state.error = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAccountTypes.pending, (state) => {
        state.isLoadingTypes = true;
        state.error = null;
      })
      .addCase(fetchAccountTypes.fulfilled, (state, action) => {
        state.isLoadingTypes = false;
        state.accountTypes = action.payload;
      })
      .addCase(fetchAccountTypes.rejected, (state, action) => {
        state.isLoadingTypes = false;
        state.error = action.payload as string;
      });

    builder
      .addCase(fetchServices.pending, (state) => {
        state.isLoadingServices = true;
        state.error = null;
      })
      .addCase(fetchServices.fulfilled, (state, action) => {
        state.isLoadingServices = false;
        state.services = action.payload;
      })
      .addCase(fetchServices.rejected, (state, action) => {
        state.isLoadingServices = false;
        state.error = action.payload as string;
      });

    builder
      .addCase(fetchDepartments.pending, (state) => {
        state.isLoadingDepts = true;
        state.error = null;
      })
      .addCase(fetchDepartments.fulfilled, (state, action) => {
        state.isLoadingDepts = false;
        state.departments = action.payload;
      })
      .addCase(fetchDepartments.rejected, (state, action) => {
        state.isLoadingDepts = false;
        state.error = action.payload as string;
      });

    builder
      .addCase(saveOnboarding.pending, (state) => {
        state.isSaving = true;
        state.error = null;
      })
      .addCase(saveOnboarding.fulfilled, (state) => {
        state.isSaving = false;
      })
      .addCase(saveOnboarding.rejected, (state, action) => {
        state.isSaving = false;
        state.error = action.payload as string;
      });
  },
});

export const {
  resetOnboarding,
  selectAccountType,
  setSelectedDepartmentId,
  toggleSubCategory,
  setIsDeptOpen,
  setIsSectorOpen,
  handleFinish,
  goBack,
  clearError,
  setError,
} = onboardingSlice.actions;

export default onboardingSlice.reducer;