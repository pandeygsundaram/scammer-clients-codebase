import type { ReactNode } from "react";


import type {
  MainTabType,
  SubTabType,
  ListOfAdsSubTab,
} from "@/components/workspace/common/workspaceTypes";
import { useMagazineWorkspaceUiStore } from "@/store/useMagazineWorkspaceUiStore";

type WorkspaceStoreState = Partial<
  ReturnType<typeof useMagazineWorkspaceUiStore.getState>
>;

type WithMagazineWorkspaceStoreProps = {
  children: ReactNode;
  initialState?: WorkspaceStoreState;
};

const defaultWorkspaceState: WorkspaceStoreState = {
  activeMainTab: "List of Ads" as MainTabType,

  activeSubTab: "Ad Formats" as SubTabType,

  activeListOfAdsSubTab:
    "Manage Settings" as ListOfAdsSubTab,

  editingFormat: null,

  refreshKey: 0,

  showForm: false,
};

export function WithMagazineWorkspaceStore({
  children,
  initialState = {},
}: WithMagazineWorkspaceStoreProps) {
  useMagazineWorkspaceUiStore.setState({
    ...defaultWorkspaceState,
    ...initialState,
  });

  return <>{children}</>;
}8