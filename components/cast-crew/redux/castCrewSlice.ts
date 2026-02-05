import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export type ViewMode = "productions" | "roles";

interface CastCrewState {
    activeTab: "all-jobs" | "interested" | "applications" | "saved-jobs";
    viewMode: ViewMode;
    selectedJob: string | null;
}

const initialState: CastCrewState = {
    activeTab: "all-jobs",
    viewMode: "productions",
    selectedJob: null,
};

export const castCrewSlice = createSlice({
    name: "castCrew",
    initialState,
    reducers: {
        setActiveTab: (
            state,
            action: PayloadAction<
                "all-jobs" | "interested" | "applications" | "saved-jobs"
            >
        ) => {
            state.activeTab = action.payload;
        },

        setViewMode: (state, action: PayloadAction<ViewMode>) => {
            state.viewMode = action.payload;
        },

        setSelectedJob: (state, action: PayloadAction<string | null>) => {
            state.selectedJob = action.payload;
        },
    },
});

export const { setActiveTab, setViewMode, setSelectedJob } =
    castCrewSlice.actions;

export default castCrewSlice.reducer;