/**
 * Centralized type definitions for Auditions Module
 * All types consolidated in one place
 * @module auditions/lib/utils/types
 */

// ============================================================================
// LEGACY TYPE ALIASES (for backward compatibility)
// ============================================================================

export type NormalizedAudition = {
  id: string;

  roleName: string;
  projectTitle: string;

  status: "Active" | "Draft" | "Closed";
  priority: "Low" | "Medium" | "High";

  isForCrew: boolean;

  auditionDetails: {
    location: string;
    endDate: string;
  };

  compensation: {
    paymentAmount: string;
  };

  totalApplications: number;
  acceptedApplications: number;
  selectedCandidate: boolean;
};


export type RoleTypeUnion =
  | "Lead"
  | "Supporting"
  | "Background"
  | "Child Artist"
  | "Others";
export type GenderUnion = "Male" | "Female" | "Both";
export type AuditionTypeUnion = "Online" | "Offline";
export type PaymentTermsUnion =
  | "Per Call Sheet"
  | "Monthly"
  | "Complete Movie"
  | "Final Payment";
export type ApplicationStatusUnion =
  | "New"
  | "Shortlisted"
  | "Audition Scheduled"
  | "Callback"
  | "Selected"
  | "Rejected"
  | "Hold"
  | "Withdrawn";
export type DepartmentTypeUnion =
  | "Acting"
  | "Direction"
  | "Cinematography"
  | "Production"
  | "Art"
  | "Costume"
  | "Makeup"
  | "Sound"
  | "Editing"
  | "VFX";

export enum RoleType {
  LEAD = "Lead",
  SUPPORTING = "Supporting",
  BACKGROUND = "Background",
  CHILD_ARTIST = "Child Artist",
  CAMEO = "Cameo",
  CHARACTER = "Character Role",
  SPECIAL_APPEARANCE = "Special Appearance",
}

export enum GenderPreference {
  MALE = "Male",
  FEMALE = "Female",
  NON_BINARY = "Non-Binary",
  TRANSGENDER = "Transgender",
  BOTH = "Both",
  ANY = "Any",
}

export enum AuditionType {
  ONLINE = "Online",
  OFFLINE = "Offline",
  HYBRID = "Hybrid",
}

export enum ApplicationStatus {
  NEW = "New",
  SHORTLISTED = "Shortlisted",
  AUDITION_SCHEDULED = "Audition Scheduled",
  CALLBACK = "Callback",
  SELECTED = "Selected",
  REJECTED = "Rejected",
  HOLD = "Hold",
  WITHDRAWN = "Withdrawn",
}

export enum PaymentTerms {
  PER_CALL_SHEET = "Per Call Sheet",
  MONTHLY = "Monthly",
  COMPLETE_MOVIE = "Complete Movie",
  FINAL_PAYMENT = "Final Payment",
  FIXED_AMOUNT = "Fixed Amount",
}

export enum DepartmentType {
  ACTING = "Acting",
  DIRECTION = "Direction",
  CINEMATOGRAPHY = "Cinematography",
  PRODUCTION = "Production",
  ART = "Art",
  COSTUME = "Costume",
  MAKEUP = "Makeup",
  SOUND = "Sound",
  EDITING = "Editing",
  VFX = "VFX",
  STUNT = "Stunt",
  CHOREOGRAPHY = "Choreography",
  MUSIC = "Music",
  WRITING = "Writing",
}

export enum AuditionStatus {
  DRAFT = "Draft",
  PUBLISHED = "Published",
  ACTIVE = "Active",
  PAUSED = "Paused",
  CLOSED = "Closed",
  ARCHIVED = "Archived",
}

export enum PriorityLevel {
  CRITICAL = "Critical",
  HIGH = "High",
  MEDIUM = "Medium",
  LOW = "Low",
}

export enum ProjectStatus {
  PLANNING = "Planning",
  PRE_PRODUCTION = "Pre-Production",
  PRODUCTION = "Production",
  POST_PRODUCTION = "Post-Production",
  COMPLETED = "Completed",
}

export enum FilmPlatform {
  FEATURE_FILM = "Feature Film",
  WEB_SERIES = "Web Series",
  TV_SERIAL = "TV Serial",
  SHORT_FILM = "Short Film",
  DOCUMENTARY = "Documentary",
  COMMERCIAL = "Commercial",
  MUSIC_VIDEO = "Music Video",
  OTT_PLATFORM = "OTT Platform",
}

// ============================================================================
// DOMAIN: PROJECT
// ============================================================================

export interface ProjectBase {
  id: string;
  title: string;
  slug?: string;
  synopsis?: string;
  genre: string[];
  language: string[];
  platform: FilmPlatform;
  status: ProjectStatus;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectContact {
  personName: string;
  email: string;
  phone: string;
  designation?: string;
  website?: string;
}

export interface ProductionDetails {
  directorName: string;
  producerName: string;
  productionCompany: string;
  budgetRange?: string;
  shootingLocation: string;
  shootingStartDate?: string;
  shootingEndDate?: string;
  countryOfProduction: string;
}

export interface Project extends ProjectBase {
  contact: ProjectContact;
  production: ProductionDetails;
  totalRolesCount?: number;
  activeRolesCount?: number;
  totalApplicationsCount?: number;
  // `selectedMovie` can hold a project-setup-details payload (the nested
  // shape) which carries the setup-completion flag and the underlying movie
  // reference. Optional because the flat movie-list shape omits them.
  is_completed?: boolean;
  movie?: { id: string; title?: string };
}

// Legacy interface for backward compatibility - merged from components/type.ts
export interface FilmProject {
  id: string;
  title: string;
  productionHouse?: string;
  producerName?: string;
  contactEmail?: string;
  contactPhone?: string;
  description?: string;
  createdDate?: string;
}

// ============================================================================
// DOMAIN: AUDITION ROLE
// ============================================================================

export interface CharacterSpecification {
  name: string;
  playingAgeMin: number;
  playingAgeMax: number;
  actualAgeMin?: number;
  actualAgeMax?: number;
  genderPreference: GenderPreference;
  ethnicity?: string[];
  physicalAttributes?: {
    heightMin?: string;
    heightMax?: string;
    bodyType?: string[];
    complexion?: string[];
    hairType?: string[];
    hairColor?: string[];
    tattoos?: "Required" | "Acceptable" | "Not Allowed" | "No Preference";
    piercings?: boolean;
  };
}

export interface RoleCompensation {
  paymentTerms: PaymentTerms;
  paymentAmount?: string;
  benefits?: string[];
  accommodation?: boolean;
  travelAllowance?: boolean;
  mealProvided?: boolean;
  otherBenefits?: string;
}

export interface AuditionDetails {
  auditionType: AuditionType;
  startDate: string;
  endDate: string;
  location?: string;
  venue?: string;
  onlineLink?: string;
  maxCandidates?: number;
  requirements?: string;
}

export interface ShootingSchedule {
  startDate: string;
  endDate: string;
  location: string;
  totalShootingDays: number;
  scheduleNotes?: string;
}

export interface AuditionRoleBase {
  id: string;
  projectId: string;
  projectTitle: string;
  roleType: RoleType;
  isForCrew: boolean;
  department?: DepartmentType;
  roleName: string;
  roleDescription: string;
  status: AuditionStatus;
  priority: PriorityLevel;
  createdAt: string;
  updatedAt: string;
  publishedAt?: string;
}

export interface AuditionRoleExtended extends AuditionRoleBase {
  character: CharacterSpecification;
  compensation: RoleCompensation;
  auditionDetails: AuditionDetails;
  shootingSchedule: ShootingSchedule;
  totalApplications: number;
  acceptedApplications?: number;
  selectedCandidate?: string;
  experience?: string;
  specialSkills?: string[];
  languages?: string[];
  isInternship?: boolean;
}

// Legacy interface for backward compatibility
export interface AuditionRole extends AuditionRoleExtended {
  roleFor?: "Cast" | "Crew";
  department?: DepartmentType;
  sector?: string;
  specifications?: string;
  auditionLocation?: string;
  auditionDateFrom?: string;
  auditionDateTo?: string;
  shootingLocation?: string;
  shootingDateFrom?: string;
  shootingDateTo?: string;
  numberOfShootingDays?: number;
  paymentAmount?: string;
  convenience?: string;
  applicationCount?: number;
  publishedDate?: string;
}

// ============================================================================
// DOMAIN: APPLICATION
// ============================================================================

export interface ApplicationBase {
  id: string;
  roleId: string;
  applicantId: string;
  projectId: string;
  status: ApplicationStatus;
  appliedAt: string;
  updatedAt: string;
}

export interface ApplicationHistory {
  timestamp: string;
  status: ApplicationStatus;
  notes?: string;
  changedBy?: string;
}

export interface Application extends ApplicationBase {
  applicantName: string;
  applicantEmail: string;
  applicantPhone: string;
  appliedForRole: string;
  appliedForProject: string;
  attachments?: ApplicationAttachment[];
  interviews?: Interview[];
  ratings?: number;
  notes?: string;
  history?: ApplicationHistory[];
}

export interface ApplicationAttachment {
  id: string;
  fileName: string;
  fileUrl: string;
  fileType: string;
  uploadedAt: string;
}

// ============================================================================
// DOMAIN: INTERVIEW / AUDITION SESSION
// ============================================================================

export interface InterviewSlot {
  id: string;
  startTime: string;
  endTime: string;
  interviewerId?: string;
  location?: string;
  onlineLink?: string;
}

export interface Interview {
  id: string;
  applicationId: string;
  interviewRound: number;
  status: "Scheduled" | "Completed" | "Rescheduled" | "Cancelled";
  scheduledDate: string;
  completedDate?: string;
  duration?: number;
  notes?: string;
  feedbackRating?: number;
  feedback?: string;
  interviewerName?: string;
  recordingUrl?: string;
}

// ============================================================================
// DOMAIN: TEAM & COLLABORATION
// ============================================================================

export interface TeamMember {
  id: string;
  userId?: string;
  name: string;
  email: string;
  role:
  | "Creator"
  | "Manager"
  | "Reviewer"
  | "Interviewer"
  | "Viewer"
  | "Producer"
  | "Casting Director"
  | "Assistant Director"
  | "Production Manager"
  | "Admin";
  permissions: string[];
  addedAt: string;
  photo?: string;
  phone?: string;
  joinedDate?: string;
  status?: "Active" | "Inactive";
}

export interface Comment {
  id: string;
  authorId: string;
  authorName: string;
  content: string;
  createdAt: string;
  updatedAt?: string;
  likes?: number;
  replies?: Comment[];
}

// ============================================================================
// DOMAIN: TALENT PROFILE
// ============================================================================

export interface TalentProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  photo?: string;
  type: "Cast" | "Crew";

  // Personal Details
  age: number;
  gender: string;
  location: string;

  // Professional Details
  department: DepartmentType;
  experience: string;
  skills: string[];
  portfolioLink?: string;
  resume?: string;

  // Indian Film Industry Specifics
  unionMembership?: string[];
  languages?: string[];
  willingToTravel?: boolean;
  passportValid?: boolean;
  dietaryPreference?: "Veg" | "Non-Veg" | "Vegan" | "Jain";
  dailyRate?: string;

  // Cast Specific Attributes
  height?: string;
  weight?: string;
  eyeColor?: string;
  hairColor?: string;
  complexion?: string;

  // Stats
  totalApplications: number;
  selectedCount: number;
  rating: number;

  // Metadata
  joinedDate: string;
  lastActive: string;
}

// ============================================================================
// DOMAIN: STATISTICS & ANALYTICS
// ============================================================================

export interface RoleMetrics {
  roleId: string;
  roleName: string;
  totalApplications: number;
  viewCount: number;
  shortlistedCount: number;
  scheduledCount: number;
  selectedCount: number;
  conversionRate: number;
  avgTimeToFill?: number;
}

export interface ProjectMetrics {
  projectId: string;
  projectTitle: string;
  totalRoles: number;
  totalApplications: number;
  totalViews: number;
  avgApplicationsPerRole: number;
  avgTimeToFill?: number;
  fillRate: number;
}

export interface AuditionStatistics {
  totalAuditions: number;
  activeAuditions: number;
  draftAuditions: number;
  pausedAuditions: number;
  closedAuditions: number;
  totalApplications: number;
  avgApplicationsPerAudition: number;
  avgConversionRate: number;
  topPerformingRoles?: RoleMetrics[];
  recentActivity?: ProjectMetrics[];
}

// ============================================================================
// DOMAIN: FILTERS & PAGINATION
// ============================================================================

export interface PaginationOptions {
  page: number;
  limit: number;
  offset?: number;
}

export interface AuditionFilterOptions {
  status?: AuditionStatus | AuditionStatus[];
  priority?: PriorityLevel | PriorityLevel[];
  department?: DepartmentType | DepartmentType[];
  projectId?: string;
  search?: string;
  isForCrew?: boolean;
  dateRange?: {
    startDate?: string;
    endDate?: string;
  };
}

export interface ApplicationFilterOptions {
  status?: ApplicationStatus | ApplicationStatus[];
  roleId?: string;
  projectId?: string;
  search?: string;
  dateRange?: {
    startDate?: string;
    endDate?: string;
  };
  rating?: number;
}

export interface SortOptions {
  sortBy?: string;
  order?: "asc" | "desc";
}

// ============================================================================
// DOMAIN: API RESPONSES
// ============================================================================

export interface PaginatedResponse<T> {
  results: T[];
  count: number;
  next?: string;
  previous?: string;
  pageSize: number;
  totalPages: number;
  currentPage: number;
}

export interface ApiError {
  code: string;
  message: string;
  details?: Record<string, any>;
  timestamp: string;
}

export interface ApiSuccess<T> {
  success: true;
  data: T;
  message?: string;
}

// ============================================================================
// DOMAIN: FORM DATA
// ============================================================================

export interface CreateProjectFormData {
  title: string;
  synopsis?: string;
  genre: string[];
  language: string[];
  platform: FilmPlatform;
  status: ProjectStatus;
  contact: ProjectContact;
  production: ProductionDetails;
}

export interface CreateAuditionFormData {
  projectId: string;
  roleType: RoleType;
  isForCrew: boolean;
  department?: DepartmentType;
  roleName: string;
  roleDescription: string;
  character: CharacterSpecification;
  compensation: RoleCompensation;
  auditionDetails: AuditionDetails;
  shootingSchedule: ShootingSchedule;
  priority: PriorityLevel;
  experience?: string;
  specialSkills?: string[];
  languages?: string[];
}
