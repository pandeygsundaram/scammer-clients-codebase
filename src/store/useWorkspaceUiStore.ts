// components/workspace/common/store/createWorkspaceUiStore.ts
import { create } from "zustand";
import type { AdFormat } from "@/lib/api/adFormats";
import type {
  MainTabType,
  SubTabType,
  ListOfAdsSubTab,
} from "@/components/workspace/common/workspaceTypes";

export type WorkspaceUiState = {
  activeMainTab: MainTabType;
  activeSubTab: SubTabType;
  activeListOfAdsSubTab: ListOfAdsSubTab;
  editingFormat: AdFormat | null;
  refreshKey: number;
  showForm: boolean;

  setActiveMainTab: (tab: MainTabType) => void;
  setActiveSubTab: (tab: SubTabType) => void;
  setActiveListOfAdsSubTab: (tab: ListOfAdsSubTab) => void;
  setEditingFormat: (format: AdFormat | null) => void;
  setRefreshKey: (value: number | ((prev: number) => number)) => void;
  setShowForm: (value: boolean) => void;
  handleSubTabChange: (tab: SubTabType) => void;
  resetWorkspaceUi: () => void;
};

const initialState = {
  activeMainTab: "List of Ads" as MainTabType,
  activeSubTab: "Ad Formats" as SubTabType,
  activeListOfAdsSubTab: "Manage Settings" as ListOfAdsSubTab,
  editingFormat: null,
  refreshKey: 0,
  showForm: false,
};

export const createWorkspaceUiStore = () =>
  create<WorkspaceUiState>((set) => ({
    ...initialState,

    setActiveMainTab: (tab) => set({ activeMainTab: tab }),
    setActiveSubTab: (tab) => set({ activeSubTab: tab }),
    setActiveListOfAdsSubTab: (tab) => set({ activeListOfAdsSubTab: tab }),
    setEditingFormat: (format) => set({ editingFormat: format }),
    setShowForm: (value) => set({ showForm: value }),

    setRefreshKey: (value) =>
      set((state) => ({
        refreshKey:
          typeof value === "function" ? value(state.refreshKey) : value,
      })),

    handleSubTabChange: (tab) =>
      set((state) => ({
        activeSubTab: tab,
        refreshKey: state.refreshKey + 1,
      })),

    resetWorkspaceUi: () => set(initialState),
  }));