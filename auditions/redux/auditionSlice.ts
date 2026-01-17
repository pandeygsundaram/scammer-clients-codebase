import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { auditionService, AuditionResponse, AuditionFilters, StatisticsResponse } from '../lib/api/audition';

export interface AuditionState {
  auditions: AuditionResponse[];
  selectedAudition: AuditionResponse | null;
  statistics: StatisticsResponse | null;
  filters: {
    status: string;
    search: string;
    sort: string;
  };
  loading: boolean;
  error: string | null;
  selectedIds: string[];
}

const initialState: AuditionState = {
  auditions: [],
  selectedAudition: null,
  statistics: null,
  filters: {
    status: 'all',
    search: '',
    sort: '-created_at',
  },
  loading: false,
  error: null,
  selectedIds: [],
};

export const fetchAuditions = createAsyncThunk(
  'audition/fetchAuditions',
  async (filters: AuditionFilters | undefined, { rejectWithValue }) => {
    try {
      console.log('🔄 Fetching auditions...');
      // Since backend not attached, return empty data
      return { results: [], count: 0 };
    } catch (error: any) {
      console.error('❌ Error fetching auditions:', error);
      return rejectWithValue(error.message || 'Failed to fetch auditions');
    }
  }
);

export const fetchAuditionById = createAsyncThunk(
  'audition/fetchById',
  async (id: string, { rejectWithValue }) => {
    try {
      console.log('🔄 Fetching audition:', id);
      return await auditionService.getAuditionById(id);
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const fetchStatistics = createAsyncThunk(
  'audition/fetchStatistics',
  async (_, { rejectWithValue }) => {
    try {
      console.log('🔄 Fetching statistics...');
      // Mock empty statistics
      return {
        total: 0,
        active: 0,
        draft: 0,
        paused: 0,
        closed: 0,
        total_applications: 0,
        avg_conversion: 0,
      };
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const createAudition = createAsyncThunk(
  'audition/create',
  async (data: any, { rejectWithValue }) => {
    try {
      console.log('🔄 Creating audition...');
      return await auditionService.createAudition(data);
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const updateAudition = createAsyncThunk(
  'audition/update',
  async ({ id, data }: { id: string; data: any }, { rejectWithValue }) => {
    try {
      console.log('🔄 Updating audition:', id);
      return await auditionService.updateAudition(id, data);
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const deleteAudition = createAsyncThunk(
  'audition/delete',
  async (id: string, { rejectWithValue }) => {
    try {
      console.log('🔄 Deleting audition:', id);
      await auditionService.deleteAudition(id);
      return id;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

const auditionSlice = createSlice({
  name: 'audition',
  initialState,
  reducers: {
    setFilters: (state, action: PayloadAction<any>) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearFilters: (state) => {
      state.filters = {
        status: 'all',
        search: '',
        sort: '-created_at',
      };
    },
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
    clearSelection: (state) => {
      state.selectedIds = [];
    },
  },
  extraReducers: (builder) => {
    // Fetch Auditions
    builder
      .addCase(fetchAuditions.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAuditions.fulfilled, (state, action) => {
        state.loading = false;
        state.auditions = action.payload.results;
      })
      .addCase(fetchAuditions.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Fetch Statistics
    builder
      .addCase(fetchStatistics.pending, (state) => {
        // Don't set loading for stats
      })
      .addCase(fetchStatistics.fulfilled, (state, action) => {
        state.statistics = action.payload;
      })
      .addCase(fetchStatistics.rejected, (state, action) => {
        state.error = action.payload as string;
      });

    // Fetch Single
    builder
      .addCase(fetchAuditionById.fulfilled, (state, action) => {
        state.selectedAudition = action.payload;
      });

    // Create
    builder
      .addCase(createAudition.fulfilled, (state, action) => {
        state.auditions.unshift(action.payload);
      });

    // Update
    builder
      .addCase(updateAudition.fulfilled, (state, action) => {
        const index = state.auditions.findIndex(
          (a) => a.id === action.payload.id
        );
        if (index > -1) {
          state.auditions[index] = action.payload;
        }
        state.selectedAudition = action.payload;
      });

    // Delete
    builder
      .addCase(deleteAudition.fulfilled, (state, action) => {
        state.auditions = state.auditions.filter(
          (a) => a.id !== action.payload
        );
        state.selectedIds = state.selectedIds.filter(
          (id) => id !== action.payload
        );
      });
  },
});

export const {
  setFilters,
  clearFilters,
  selectAudition,
  clearSelectedAudition,
  toggleSelectAudition,
  clearSelection,
} = auditionSlice.actions;

export default auditionSlice.reducer;