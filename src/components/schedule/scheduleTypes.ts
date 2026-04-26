export type PhaseKey =
  | "Development"
  | "Pre-Production"
  | "Production"
  | "Post-Production"
  | "Censor & Upload"
  | "Marketing"
  | "Release";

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
  category: string;
  status: EventStatus;
  startDate: string; // YYYY-MM-DD
  endDate: string;   // YYYY-MM-DD
  tasks: ScheduleTask[];
  assignedMembers: string[];
  notes: string;
}

export interface ScheduleTimeline {
  id: string;
  name: string;
  type: "scripted" | "blank";
  color: string;
}
