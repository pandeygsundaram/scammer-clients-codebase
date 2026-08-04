export type AttachmentFile = {
  id?: string;
  url: string;
};

export type DepartmentOption = {
  id: string;
  name: string;
};

export type DeptCard = {
  id?: string;
  name: string;
  description: string;
  files: AttachmentFile[];
};

export type DepartmentDraftSlot = {
  id: string;
};

export type CallSheetOption = {
  id: string;
  name: string;
  from_time?: string;
  to_time?: string;
  label?: string;
};

export type CrewGroupMember = {
  id: string;
  name: string;
  role: string;
  userId?: string;
  imageUrl?: string;
};

export type CrewElementGroup = {
  dept: string;
  label: string;
  members: CrewGroupMember[];
};