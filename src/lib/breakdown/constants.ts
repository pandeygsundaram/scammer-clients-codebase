export const CUSTOM_ID_CATEGORIES = ['Cast Members', 'Crew Member', 'Rental'] as const;
export type CustomIdCategory = typeof CUSTOM_ID_CATEGORIES[number];

/**
 * Categories the backend stores two levels deep: a parent row (Department for
 * crew, Agency for rental) with its members/items nested underneath. Compared
 * lowercase because the backend matches on the category name.
 */
export const GROUPED_CATEGORIES = ['crew', 'crew member', 'rental'];

/**
 * Copy for the parent/child rows of a grouped category. `parentIdPrefix` and
 * `childIdPrefix` mirror the codes Element.save() generates server-side, so the
 * "next id" shown in the add modals matches what actually gets stored.
 */
export type GroupConfig = {
  parent: string;
  child: string;
  toolbarChild: string;
  parentIdLabel: string;
  childIdLabel: string;
  parentIdPrefix: string;
  childIdPrefix: string;
  childNameLabel: string;
  childNamePlaceholder: string;
  addParentTitle: string;
  addParentField: string;
  addParentSubmit: string;
  addChildTitle: string;
  addChildSubmit: string;
  /** Rental agencies can be typed in; departments come from the master list. */
  parentFreeText: boolean;
  /** Equipment carries a quantity; a crew role does not. */
  childQuantity: boolean;
  /**
   * Whether children carry a free-text sub-category badge. Crew never did.
   * Rental used to (the equipment type) but that is now the parent grouping,
   * so the badge/column and its input are dropped.
   */
  childSubCategory: boolean;
  /** Noun for the per-group member counter, e.g. "3 Members" / "3 Items". */
  childCountSingular: string;
  childCountPlural: string;
};

const CREW_GROUP: GroupConfig = {
  parent: 'Department',
  child: 'Crew Member',
  toolbarChild: 'Crew',
  parentIdLabel: 'Department ID',
  childIdLabel: 'Crew ID',
  parentIdPrefix: 'DPT',
  childIdPrefix: 'CR',
  childNameLabel: 'Role Name',
  childNamePlaceholder: 'e.g., Asst. Director, DoP, Asst. Camera',
  addParentTitle: 'Add Department',
  addParentField: 'Department',
  addParentSubmit: 'Save Department',
  addChildTitle: 'Add Crew Member',
  addChildSubmit: 'Save Element',
  parentFreeText: false,
  childQuantity: false,
  childSubCategory: false,
  childCountSingular: 'Member',
  childCountPlural: 'Members',
};

// Rental is grouped by EQUIPMENT CATEGORY (Camera, Lighting, ...). The category
// is the parent row; each piece of equipment nests under it and its supplying
// agency is a per-item attribute set via the "Link" flow (the `linked` field),
// shown in the "Linked To" column.
const RENTAL_GROUP: GroupConfig = {
  parent: 'Equipment Category',
  child: 'Equipment',
  toolbarChild: 'Equipment',
  parentIdLabel: 'Category ID',
  childIdLabel: 'Equipment ID',
  parentIdPrefix: 'AGY',
  childIdPrefix: 'ITM',
  childNameLabel: 'Equipment Name',
  childNamePlaceholder: 'e.g., Arri Alexa 35, Zeiss Prime Set',
  addParentTitle: 'Add Equipment Category',
  addParentField: 'Equipment Category',
  addParentSubmit: 'Save Category',
  addChildTitle: 'Add Equipment',
  addChildSubmit: 'Save Element',
  // Equipment categories are seeded from the BE rental module but can also be
  // typed, so the picker allows creating a new category (free text).
  parentFreeText: true,
  childQuantity: true,
  childSubCategory: false,
  childCountSingular: 'Item',
  childCountPlural: 'Items',
};

export const GROUP_LABELS: Record<string, GroupConfig> = {
  'crew': CREW_GROUP,
  'crew member': CREW_GROUP,
  'rental': RENTAL_GROUP,
};
