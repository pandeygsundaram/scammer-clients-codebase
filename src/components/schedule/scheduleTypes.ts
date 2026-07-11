export type PhaseKey =
  | "Development"
  | "Pre-Production"
  | "Production"
  | "Post-Production"
  | "Censor & Upload"
  | "Marketing"
  | "Release";

// API response types for timeline detail
export interface ApiCategory {
  id: string;
  name: string;
  order_index?: number;
}

export interface ApiPhase {
  id: string;
  name: string;
  order_index?: number;
  categories: ApiCategory[];
  has_stripboard?: boolean;
}

export interface ApiTimeline {
  id: string;
  name: string;
  is_scripted: boolean;
  movie: string;
  phases?: ApiPhase[];
}

export type EventStatus = "In Progress" | "On Hold" | "Needs Review" | "Completed";

export type ViewMode = "Day" | "Week" | "Month" | "Year";

export interface ScheduleTask {
  id: string;
  text: string;
  done: boolean;
}

export interface ScheduleEvent {
  id: string;
  name: string;
  phase: PhaseKey;
  phaseId?: string;    // API UUID — used for create/update calls
  category: string;
  categoryId?: string; // API UUID — used for create/update calls
  status: EventStatus;
  startDate: string; // YYYY-MM-DD
  endDate: string;   // YYYY-MM-DD
  tasks: ScheduleTask[];
  assignedMembers: string[];
  assignedMemberLabels?: string[];
  assignedMemberRoles?: string[];
  assignedMemberAvatars?: string[];
  assignedMemberAssignmentIds?: Record<string, string>;
  notes: string;
  attachments?: Array<{ name: string; fileType: string; url?: string }>;
}

export interface ScheduleTimeline {
  id: string;
  name: string;
  type: "scripted" | "blank";
  color: string;
  phases?: ApiPhase[]; // populated when timeline detail is fetched
}
