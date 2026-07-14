import {
  DynSection,
  ServicePricing,
  StudioType,
} from "../types/addStudio";

export type StudioTypeDraft = {
  subType: string[];
  selectedIntegrations: string[];
  services: Record<string, ServicePricing>;
  equipmentSections: DynSection[];
  expandedService: string | null;
  editingSectionHeader: string | null;
  editingFieldMap: Record<string, boolean>;
  newFieldSectionId: string | null;
};

export type StudioTypeDraftMap = Partial<Record<StudioType, StudioTypeDraft>>;

function deepClone<T>(value: T): T {
  return structuredClone(value);
}

export function createStudioTypeDraft(input: StudioTypeDraft): StudioTypeDraft {
  return {
    subType: [...input.subType],
    selectedIntegrations: [...input.selectedIntegrations],
    services: deepClone(input.services),
    equipmentSections: deepClone(input.equipmentSections),
    expandedService: input.expandedService,
    editingSectionHeader: input.editingSectionHeader,
    editingFieldMap: { ...input.editingFieldMap },
    newFieldSectionId: input.newFieldSectionId,
  };
}

export function cloneStudioTypeDraft(
  draft: StudioTypeDraft,
): StudioTypeDraft {
  return createStudioTypeDraft(draft);
}

export function studioTypeEquipmentKey(
  studioType: StudioType,
  subType: string[],
): string {
  return `${studioType}::${[...subType].sort().join(",")}`;
}

export function clearStudioTypeDrafts(
  drafts: StudioTypeDraftMap,
): StudioTypeDraftMap {
  for (const key of Object.keys(drafts) as StudioType[]) {
    delete drafts[key];
  }
  return drafts;
}
