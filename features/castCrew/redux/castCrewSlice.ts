import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface CastCrewState {
    activeTab: "all-jobs" | "interested" | "applications" | "saved-jobs";
}

const initialState: CastCrewState = {
    activeTab: "all-jobs",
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
    },
});

export const { setActiveTab } = castCrewSlice.actions;
export default castCrewSlice.reducer;