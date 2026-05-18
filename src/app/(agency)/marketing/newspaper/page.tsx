
"use client";

import AdFormatList from "@/components/workspace/ad-formats/AdFormatList";
import AdFormatForm from "@/components/workspace/ad-formats/AdFormatForm";
import PricingRulesSection from "@/components/workspace/pricing-rules/PricingRulesSection";
import { PublicationWorkspace } from "@/components/workspace/common/PublicationWorkspace";
import type { WorkspacePageConfig } from "@/components/workspace/common/workspaceTypes";
import { useNewspaperWorkspaceUiStore } from "@/store/useNewspaperWorkspaceUiStore";

const newspaperWorkspaceConfig: WorkspacePageConfig = {
  mediaType: "newsagency",
  setupDescription:
    "To begin managing your inventory and ads, please configure your publication details first. It only takes a moment to get started.",
  AdFormatForm,
  AdFormatList,
  PricingRules: PricingRulesSection,
  store: useNewspaperWorkspaceUiStore
};

export default function NewspaperWorkspacePage() {
  return (
    <PublicationWorkspace
      config={newspaperWorkspaceConfig}
      syncSessionToken
    />
  );
}