import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import {
  AuditionRole,
  AuditionStatistics,
  AuditionStatus,
  AuditionFilterOptions,
  SortOptions,
  PaginationOptions,
  PaginatedResponse,
  CreateAuditionFormData,
} from "../lib/utils/types";
import {
  AuditionActionHandler,
  StatisticsActionHandler,
} from "../lib/actions/index";

export interface AuditionState {
  // Data
  auditions: AuditionRole[];
  auditionTab: null;
  selectedAudition: AuditionRole | null;
  statistics: AuditionStatistics | null;
  selectedMovie: any;
  selectedAuditionId: string;

  // Filters & Sorting
  filters: AuditionFilterOptions;
  sort: SortOptions;
  pagination: PaginationOptions;

  // UI State
  loading: boolean;
  error: string | null;
  auditionMode: { id: string, status: boolean };
  selectedIds: string[];
  isCreating: boolean;
  isUpdating: boolean;
  isDeleting: boolean;
}

const initialState: AuditionState = {
  auditions: [],
  selectedAudition: null,
  selectedMovie: null,
  auditionTab: null,
  auditionMode: { id: "", status: false },
  selectedAuditionId: "",
  statistics: null,
  filters: {},
  sort: { sortBy: "createdAt", order: "desc" },
  pagination: { page: 1, limit: 20 },
  loading: false,
  error: null,
  selectedIds: [],
  isCreating: false,
  isUpdating: false,
  isDeleting: false,
};

export const fetchAuditions = createAsyncThunk(
  "audition/fetchAuditions",
  async (
    params: {
      filters?: AuditionFilterOptions;
      sort?: SortOptions;
      pagination?: PaginationOptions;
    },
    { rejectWithValue },
  ) => {
    try {
      const result: any = await AuditionActionHandler.fetchAudition("params.sort");

      if (!result.success) {
        throw new Error(result.error);
      }

      return result.data;
    } catch (error: any) {
      return rejectWithValue(error.message || "Failed to fetch auditions");
    }
  },
);

export const fetchAuditionById = createAsyncThunk(
  "audition/fetchById",
  async (id: string, { rejectWithValue }) => {
    try {
      const result = await AuditionActionHandler.fetchAudition(id);

      if (!result.success) {
        throw new Error(result.error);
      }

      return result.data;
    } catch (error: any) {
      return rejectWithValue(error.message || "Failed to fetch audition");
    }
  },
);

export const fetchStatistics = createAsyncThunk(
  "audition/fetchStatistics",
  async (_, { rejectWithValue }) => {
    try {
      const result = await StatisticsActionHandler.fetchAuditionStatistics();

      if (!result.success) {
        throw new Error(result.error);
      }

      return result.data;
    } catch (error: any) {
      return rejectWithValue(error.message || "Failed to fetch statistics");
    }
  },
);

export const createAudition = createAsyncThunk(
  "audition/create",
  async (data: CreateAuditionFormData, { rejectWithValue }) => {
    try {
      const result = await AuditionActionHandler.createAudition(data);

      if (!result.success) {
        throw new Error(result.error);
      }

      return result.data;
    } catch (error: any) {
      return rejectWithValue(error.message || "Failed to create audition");
    }
  },
);

export const updateAudition = createAsyncThunk(
  "audition/update",
  async (
    params: { id: string; data: Partial<CreateAuditionFormData> },
    { rejectWithValue },
  ) => {
    try {
      const result = await AuditionActionHandler.updateAudition(
        params.id,
        params.data,
      );

      if (!result.success) {
        throw new Error(result.error);
      }

      return result.data;
    } catch (error: any) {
      return rejectWithValue(error.message || "Failed to update audition");
    }
  },
);

export const deleteAudition = createAsyncThunk(
  "audition/delete",
  async (id: string, { rejectWithValue }) => {
    try {
      const result = await AuditionActionHandler.deleteAudition(id);

      if (!result.success) {
        throw new Error(result.error);
      }

      return id;
    } catch (error: any) {
      return rejectWithValue(error.message || "Failed to delete audition");
    }
  },
);

export const updateAuditionStatus = createAsyncThunk(
  "audition/updateStatus",
  async (
    params: { id: string; status: AuditionStatus },
    { rejectWithValue },
  ) => {
    try {
      const result = await AuditionActionHandler.updateAuditionStatus(
        params.id,
        params.status,
      );

      if (!result.success) {
        throw new Error(result.error);
      }

      return result.data;
    } catch (error: any) {
      return rejectWithValue(error.message || "Failed to update status");
    }
  },
);

export const duplicateAudition = createAsyncThunk(
  "audition/duplicate",
  async (id: string, { rejectWithValue }) => {
    try {
      const result = await AuditionActionHandler.duplicateAudition(id);

      if (!result.success) {
        throw new Error(result.error);
      }

      return result.data;
    } catch (error: any) {
      return rejectWithValue(error.message || "Failed to duplicate audition");
    }
  },
);

const auditionSlice = createSlice({
  name: "audition",
  initialState,
  reducers: {
    // Filter Management
    setFilters: (
      state,
      action: PayloadAction<Partial<AuditionFilterOptions>>,
    ) => {
      state.filters = { ...state.filters, ...action.payload };
      state.pagination.page = 1; // Reset to first page on filter change
    },
    clearFilters: (state) => {
      state.filters = {};
      state.pagination.page = 1;
    },

    // Sort Management
    setSort: (state, action: PayloadAction<SortOptions>) => {
      state.sort = action.payload;
      state.pagination.page = 1; // Reset to first page on sort change
    },

    // Pagination Management
    setPagination: (
      state,
      action: PayloadAction<Partial<PaginationOptions>>,
    ) => {
      state.pagination = { ...state.pagination, ...action.payload };
    },

    // Movie
    selectMovie: (state, action) => {
      state.selectedMovie = action.payload;
    },

    setAuditionMode: (state, action) => {
      state.auditionMode = action.payload;
    },

    clearSelectedMovie: (state) => {
      state.selectedMovie = null;
    },

    // Error Management
    clearError: (state) => {
      state.error = null;
    },

    setSelectedAuditionId: (state, action) => {
      state.selectedAuditionId = action.payload;
    },

    setAuditionTab: (state, action) => {
      state.auditionTab = action.payload;
    },

    // Selection Management
    selectAudition: (state, action: PayloadAction<string>) => {
      const audition = state.auditions.find((a) => a.id === action.payload);
      state.selectedAudition = audition || null;
    },
    clearSelectedAudition: (state) => {
      state.selectedAudition = null;
    },
    toggleSelectAudition: (state, action: PayloadAction<string>) => {
      const index = state.selectedIds.indexOf(action.payload);
      if (index > -1) {
        state.selectedIds.splice(index, 1);
      } else {
        state.selectedIds.push(action.payload);
      }
    },
    selectMultipleAuditions: (state, action: PayloadAction<string[]>) => {
      state.selectedIds = action.payload;
    },
    clearSelection: (state) => {
      state.selectedIds = [];
    },

    // Error Management
    // clearError: (state) => {
    //   state.error = null;
    // },
  },
  extraReducers: (builder) => {
    // ====== FETCH AUDITIONS ======
    builder
      // .addCase(fetchAuditions.pending, (state) => {
      //   state.loading = true;
      //   state.error = null;
      // })
      // .addCase(fetchAuditions.fulfilled, (state, action) => {
      //   state.loading = false;
      //   state.auditions = action.payload.results;
      //   state.pagination = {
      //     page: action.payload.currentPage,
      //     limit: action.payload.pageSize,
      //   };
      // })
      // .addCase(fetchAuditions.rejected, (state, action) => {
      //   state.loading = false;
      //   state.error = action.payload as string;
      // })
      .addCase(fetchAuditionById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAuditionById.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedAudition = action.payload;
      })
      .addCase(fetchAuditionById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(fetchStatistics.pending, (state) => {
        // Don't block UI for stats
      })
      .addCase(fetchStatistics.fulfilled, (state, action) => {
        state.statistics = action.payload;
      })
      .addCase(fetchStatistics.rejected, (state, action) => {
        state.error = action.payload as string;
      })
      .addCase(createAudition.pending, (state) => {
        state.isCreating = true;
        state.error = null;
      })
      .addCase(createAudition.fulfilled, (state, action) => {
        state.isCreating = false;
        state.auditions.unshift(action.payload);
      })
      .addCase(createAudition.rejected, (state, action) => {
        state.isCreating = false;
        state.error = action.payload as string;
      })
      .addCase(updateAudition.pending, (state) => {
        state.isUpdating = true;
        state.error = null;
      })
      .addCase(updateAudition.fulfilled, (state, action) => {
        state.isUpdating = false;
        const index = state.auditions.findIndex(
          (a) => a.id === action.payload.id,
        );
        if (index > -1) {
          state.auditions[index] = action.payload;
        }
        if (state.selectedAudition?.id === action.payload.id) {
          state.selectedAudition = action.payload;
        }
      })
      .addCase(updateAudition.rejected, (state, action) => {
        state.isUpdating = false;
        state.error = action.payload as string;
      })
      .addCase(updateAuditionStatus.pending, (state) => {
        state.error = null;
      })
      .addCase(updateAuditionStatus.fulfilled, (state, action) => {
        const index = state.auditions.findIndex(
          (a) => a.id === action.payload.id,
        );
        if (index > -1) {
          state.auditions[index] = action.payload;
        }
        if (state.selectedAudition?.id === action.payload.id) {
          state.selectedAudition = action.payload;
        }
      })
      .addCase(updateAuditionStatus.rejected, (state, action) => {
        state.error = action.payload as string;
      })
      .addCase(deleteAudition.pending, (state) => {
        state.isDeleting = true;
        state.error = null;
      })
      .addCase(deleteAudition.fulfilled, (state, action) => {
        state.isDeleting = false;
        state.auditions = state.auditions.filter(
          (a) => a.id !== action.payload,
        );
        state.selectedIds = state.selectedIds.filter(
          (id) => id !== action.payload,
        );
        if (state.selectedAudition?.id === action.payload) {
          state.selectedAudition = null;
        }
      })
      .addCase(deleteAudition.rejected, (state, action) => {
        state.isDeleting = false;
        state.error = action.payload as string;
      })
      .addCase(duplicateAudition.pending, (state) => {
        state.isCreating = true;
        state.error = null;
      })
      .addCase(duplicateAudition.fulfilled, (state, action) => {
        state.isCreating = false;
        state.auditions.unshift(action.payload);
      })
      .addCase(duplicateAudition.rejected, (state, action) => {
        state.isCreating = false;
        state.error = action.payload as string;
      });
  },
});

export const {
  setFilters,
  clearFilters,
  setSort,
  setPagination,
  selectAudition,
  selectMovie,
  setSelectedAuditionId,
  clearSelectedMovie,
  clearSelectedAudition,
  toggleSelectAudition,
  setAuditionTab,
  selectMultipleAuditions,
  clearSelection,
  setAuditionMode,
  clearError,
} = auditionSlice.actions;

export default auditionSlice.reducer;
