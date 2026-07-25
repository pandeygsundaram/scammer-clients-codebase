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
};

const RENTAL_GROUP: GroupConfig = {
  parent: 'Agency',
  child: 'Equipment',
  toolbarChild: 'Equipment',
  parentIdLabel: 'Rental Agency ID',
  childIdLabel: 'Equipment ID',
  parentIdPrefix: 'AGY',
  childIdPrefix: 'ITM',
  childNameLabel: 'Equipment Name',
  childNamePlaceholder: 'e.g., Arri Alexa 35, Zeiss Prime Set',
  addParentTitle: 'Add Rental Agency',
  addParentField: 'Agency Name',
  addParentSubmit: 'Save Rental Agency',
  addChildTitle: 'Add Equipment',
  addChildSubmit: 'Save Element',
  parentFreeText: true,
  childQuantity: true,
};

export const GROUP_LABELS: Record<string, GroupConfig> = {
  'crew': CREW_GROUP,
  'crew member': CREW_GROUP,
  'rental': RENTAL_GROUP,
};
