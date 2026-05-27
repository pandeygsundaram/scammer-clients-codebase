import type { ElementType } from "react";
import type { AdFormat } from "@/lib/api/adFormats";
import type { UseBoundStore, StoreApi } from "zustand";
import { WorkspaceUiState } from "@/store/useWorkspaceUiStore";


export type WorkspaceStore = UseBoundStore<StoreApi<WorkspaceUiState>>;
export type MainTabType = "List of Ads" | "Profile Setting";
export type SubTabType = "Ad Formats" | "Positions" | "Pricing Rules" | "GST Slab";
export type ListOfAdsSubTab = "List of Ads" | "Manage Settings" | "Live Preview";
export type SetupStep = "publication_profile" | "complete";

export type WorkspaceMediaType = "newsagency" | "magazine";

export type AdFormatFormLikeProps = {
  editingFormat: AdFormat | null;
  onCancelEdit: () => void;
  onSuccess: () => void;
  mediaType?: WorkspaceMediaType;
};

export type AdFormatListLikeProps = {
  refreshTrigger: number;
  mediaType?: WorkspaceMediaType;
};

export type PositionsLikeProps = {
  refreshTrigger: number;
  mediaType?: WorkspaceMediaType;
};

export type PricingRulesLikeProps = {
  refreshTrigger?: number;
  agencyReady?: boolean;
  mediaType?: WorkspaceMediaType;
};

export type WorkspacePageConfig = {
  mediaType: WorkspaceMediaType;
  setupDescription: string;

  AdFormatForm: React.ComponentType<any>;
  AdFormatList: React.ComponentType<any>;
  PricingRules: React.ComponentType<any>;

  store: WorkspaceStore;
};
