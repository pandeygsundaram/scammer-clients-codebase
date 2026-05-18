"use client";

import AdFormatList from "@/components/workspace/ad-formats/magazines/AdFormatList";
import AdFormatForm from "@/components/workspace/ad-formats/magazines/AdFormatForm";

import { MagazinePricingRules } from "@/components/workspace/pricing-rules/MagazinePricingRules";

import { PublicationWorkspace } from "@/components/workspace/common/PublicationWorkspace";

import type { WorkspacePageConfig } from "@/components/workspace/common/workspaceTypes";
import { useMagazineWorkspaceUiStore } from "@/store/useMagazineWorkspaceUiStore";



const magazineWorkspaceConfig: WorkspacePageConfig = {
  mediaType: "magazine",

  setupDescription:
    "To begin managing your magazine inventory and ads, please configure your publication details first. It only takes a moment to get started.",

  AdFormatForm,
  AdFormatList,
  PricingRules: MagazinePricingRules,

  store: useMagazineWorkspaceUiStore,
};

export default function MagazineWorkspacePage() {
  return <PublicationWorkspace config={magazineWorkspaceConfig} />;
}