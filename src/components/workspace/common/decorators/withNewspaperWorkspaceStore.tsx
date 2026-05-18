import type { ReactNode } from "react";


import type {
  MainTabType,
  SubTabType,
  ListOfAdsSubTab,
} from "@/components/workspace/common/workspaceTypes";
import { useNewspaperWorkspaceUiStore } from "@/store/useNewspaperWorkspaceUiStore";

type WorkspaceStoreState = Partial<
  ReturnType<typeof useNewspaperWorkspaceUiStore.getState>
>;

type WithNewspaperWorkspaceStoreProps = {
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

export function WithNewspaperWorkspaceStore({
  children,
  initialState = {},
}: WithNewspaperWorkspaceStoreProps) {
  useNewspaperWorkspaceUiStore.setState({
    ...defaultWorkspaceState,
    ...initialState,
  });

  return <>{children}</>;
}8