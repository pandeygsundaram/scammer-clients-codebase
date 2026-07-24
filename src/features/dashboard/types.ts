/**
 * Response types for the role dashboard endpoints.
 * Mirrors docs/dashboard-api.md - keep the two in sync.
 */

export type DashboardPeriod = "weekly" | "monthly";

export interface SeriesPoint {
  label: string;
  bucket: string;
  value: number;
}

export interface RevenueSeries {
  period: DashboardPeriod;
  points: SeriesPoint[];
}

export interface InventoryRow {
  key: string;
  label: string;
  booked: number;
  total: number;
  unit?: string;
}

export interface AgendaItem {
  id: string;
  date: string;
  title: string;
  subtitle?: string | null;
  time?: string | null;
}

export type InvoiceStatus = "paid" | "pending" | "partial" | "overdue";

export interface DashboardInvoice {
  id: string;
  number: string;
  client: string;
  due_date: string | null;
  amount: number;
  status: InvoiceStatus;
  sent_at?: string | null;
}

/* ------------------------------------------------------------------ */
/* Producer                                                            */
/* ------------------------------------------------------------------ */

export type ProjectStatus = "planning" | "in_progress" | "finished";

export interface ProducerProject {
  id: string;
  title: string;
  poster_url: string | null;
  status: ProjectStatus;
  progress_percent: number;
  scenes_total: number;
  scenes_shot: number;
  cast_count: number;
  unit: string | null;
}

export interface BudgetSegment {
  key: string;
  label: string;
  amount: number;
  percent: number;
}

export type ScheduleEventType =
  | "audition"
  | "recce"
  | "fitting"
  | "shoot"
  | "other";

export interface ScheduleEvent {
  id: string;
  time: string;
  title: string;
  location: string | null;
  type: ScheduleEventType;
}

export type BookingCategory =
  | "equipment"
  | "talent"
  | "logistics"
  | "studio"
  | "vehicle";

export type BookingStatus = "pending" | "confirmed" | "closed" | "in_use";

export interface ProducerBooking {
  id: string;
  item: string;
  subtitle: string | null;
  category: BookingCategory;
  date_label: string;
  start_date: string | null;
  end_date: string | null;
  status: BookingStatus;
  amount: number;
}

export interface ActivityItem {
  id: string;
  actor_name: string;
  actor_avatar: string | null;
  action: string;
  text: string;
  entity: { type: string; id: string; label: string } | null;
  created_at: string;
}

export interface ProducerDashboard {
  greeting: { name: string; subtitle: string };
  kpis: {
    active_projects: { value: number; delta: number; studios_count: number };
    budget_allocated: {
      allocated: number;
      spent: number;
      spent_percent: number;
    };
    shooting_days: { value: number; scope: string };
    audition_applications: {
      value: number;
      selected: number;
      conversion_percent: number;
    };
    total_bookings: { value: number; total_spend: number };
    outstanding: { amount: number; unpaid_invoices: number };
  };
  recent_projects: ProducerProject[];
  budget_breakdown: { total_spent: number; segments: BudgetSegment[] };
  today_schedule: { date: string; events: ScheduleEvent[] };
  audition_pipeline: {
    active_calls: number;
    applications: number;
    selected: number;
    shortlisted: number;
    screen_test: number;
  };
  bookings: ProducerBooking[];
  recent_activity: ActivityItem[];
}

/* ------------------------------------------------------------------ */
/* Rental                                                              */
/* ------------------------------------------------------------------ */

export type RentalOrderStatus =
  | "pending"
  | "confirmed"
  | "in_use"
  | "returned"
  | "cancelled";

export interface RentalOrder {
  id: string;
  reference: string;
  production: string;
  category: string;
  item: string;
  start_date: string | null;
  end_date: string | null;
  status: RentalOrderStatus;
  amount: number;
}

export interface RentalDashboard {
  greeting: {
    name: string;
    pending_approval_count: number;
    subtitle: string;
  };
  kpis: {
    total_revenue: { amount: number; delta_percent: number };
    active_bookings: { value: number };
    pending_approval: { value: number };
    utilization_rate: { percent: number };
  };
  revenue_series: RevenueSeries;
  recent_orders: RentalOrder[];
  inventory_overview: InventoryRow[];
  upcoming_agenda: AgendaItem[];
  invoices: {
    total_generated_mtd: number;
    outstanding: number;
    overdue: number;
    recent: DashboardInvoice[];
  };
  disputes: {
    open_count: number;
    items: {
      id: string;
      title: string;
      reported_by: string;
      created_at: string;
    }[];
  };
}

/* ------------------------------------------------------------------ */
/* Marketing                                                           */
/* ------------------------------------------------------------------ */

export type MarketingMedium =
  | "hoarding"
  | "tv"
  | "newspaper"
  | "magazine"
  | "radio"
  | "digital_social"
  | "transit"
  | "seo"
  | "paid_ads";

export type MarketingOrderStatus =
  | "draft"
  | "pending"
  | "live"
  | "completed"
  | "cancelled";

export interface MarketingOrder {
  id: string;
  reference: string;
  client: string;
  medium: MarketingMedium;
  placement: string | null;
  run_start: string | null;
  run_end: string | null;
  status: MarketingOrderStatus;
  amount: number;
}

export interface MarketingCampaign {
  id: string;
  name: string;
  status: "draft" | "live" | "paused" | "completed";
  mediums: MarketingMedium[];
  spent: number;
  budget: number;
  spent_percent: number;
  ends_in_days: number;
  at_risk: boolean;
}

/* ------------------------------------------------------------------ */
/* Cast & Crew                                                         */
/* ------------------------------------------------------------------ */

export type CastCrewKpi = {
  value: number;
  delta: number;
  delta_scope: string;
};

export type ApplicationStatus =
  | "pending"
  | "shortlisted"
  | "interview"
  | "callback"
  | "selected"
  | "rejected"
  | "withdrawn"
  | "expired";

export type AuditionMode =
  | "self_tape"
  | "virtual"
  | "in_person"
  | "hybrid"
  | "interview_only"
  | "portfolio_only";

export interface WorkspaceProject {
  id: string;
  project_name: string;
  production_house: string | null;
  poster_url: string | null;
  role_title: string | null;
  status: "in_progress" | "confirmed" | "wrapped";
}

export interface CastApplication {
  id: string;
  title: string;
  movie_name: string | null;
  production_house: string | null;
  type: string | null;
  status: ApplicationStatus;
  applied_date: string | null;
  deadline: string | null;
  pay: number;
  location: string | null;
  mode: AuditionMode | null;
  banner_url: string | null;
}

export interface RecommendedAudition {
  id: string;
  title: string;
  movie_name: string | null;
  production_house: string | null;
  type: string | null;
  location: string | null;
  pay: number;
  deadline: string | null;
  mode: AuditionMode | null;
  banner_url: string | null;
}

export type CastScheduleType =
  | "audition"
  | "rehearsal"
  | "fitting"
  | "shoot"
  | "narration"
  | "other";

export interface CastScheduleEvent {
  id: string;
  time: string;
  title: string;
  project: string | null;
  location: string | null;
  type: CastScheduleType;
}

export interface ProfileStrengthItem {
  name: string;
  done: boolean;
  percentage: number;
}

export interface CastCrewDashboard {
  greeting: { name: string; subtitle: string };
  kpis: {
    active_projects: CastCrewKpi;
    auditions: CastCrewKpi;
    schedules: CastCrewKpi;
    messages: CastCrewKpi;
  };
  production_workspace: WorkspaceProject[];
  recent_applications: CastApplication[];
  recommended: RecommendedAudition[];
  today_schedule: { date: string; events: CastScheduleEvent[] };
  profile_strength: {
    percent: number;
    label: string;
    subtitle: string;
    items: ProfileStrengthItem[];
  };
  performance: {
    profile_views: { value: number; delta_percent: number };
    total_earnings: { amount: number; fy_label: string };
    connections: { value: number };
  };
  billing: {
    outstanding: number;
    overdue: number;
  };
}

export interface MarketingDashboard {
  greeting: {
    name: string;
    subtitle: string;
    campaigns_going_live: number;
  };
  kpis: {
    total_revenue: { amount: number; delta_percent: number };
    active_campaigns: { value: number; delta: number; delta_scope: string };
    pending_approval: { value: number };
    media_slots_available: { percent: number };
  };
  revenue_series: RevenueSeries;
  orders: MarketingOrder[];
  inventory_by_medium: InventoryRow[];
  upcoming_releases: {
    id: string;
    date: string;
    title: string;
    medium: MarketingMedium;
    detail: string | null;
  }[];
  invoices: {
    total_sent: number;
    outstanding: number;
    overdue: number;
    recent: DashboardInvoice[];
  };
  campaigns: MarketingCampaign[];
}
