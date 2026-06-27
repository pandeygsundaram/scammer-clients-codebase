"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from "@/components/ui/tooltip";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Users,
  FileText,
  Video,
  DollarSign,
  Plus,
  Save,
  AlertCircle,
  CheckCircle2,
  Clapperboard,
  Drama,
} from "lucide-react";
import { useAuditionStore } from "@/store/useAuditionStore";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api, apiClient } from "@/lib/api/client";
import AuditionDetails from "./AuditionDetails";
import CastDetails from "./CastDetails";
import ProductionDetails from "./ProductionDetails";
import CompensationDetails from "./CompensationDetails";
import LegalDetails from "./LegalDetails";
import RolesSidebar from "./RolesSidebar";
import CrewDetails from "./CrewDetails";
import CastBasicInfo from "./CastBasicInfo";
import CrewBasicInfo from "./CrewBasicInfo";
import { prepareAuditionFormData, formatApiErrors } from "@/features/audition/lib/utils/audition";
import AuditionCreationHeader from "./AuditionCreationHeader";
import { normalizeAuditionResponse, useRoleTab } from "@/hooks/audition";
import toast from "react-hot-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { Accordion } from "@/components/ui/accordion";
import BackdropLoader from "@/components/ui/BackdropLoader";

// ======================== ENUM CONSTANTS ========================
// These keys will be sent to the backend

export const TYPE_CHOICES = {
  cast_actor: "Cast / Actor",
  crew_technician: "Crew / Technician",
};

export const CHARACTER_TYPE_CHOICES = {
  realistic: "Realistic / Natural",
  comedic: "Comedic",
  dramatic: "Dramatic / Intense",
  action: "Action / Physical",
  romantic: "Romantic",
  villain: "Villain / Antagonist",
  quirky: "Quirky / Eccentric",
  historical: "Historical / Period",
};

export const DIALOGUE_AMOUNT_CHOICES = {
  heavy: "Heavy Dialogue",
  moderate: "Moderate Dialogue",
  light: "Light Dialogue",
  minimal: "Minimal / Few Lines",
  non_speaking: "Non-Speaking Role",
};

export const AUDITION_FORMAT_CHOICES = {
  in_person: "In-Person Audition",
  virtual: "Virtual / Online (Zoom, etc.)",
  self_tape: "Self Tape Submission",
  hybrid: "Hybrid (In-Person + Self-Tape)",
  interview_only: "Interview Only",
  portfolio_only: "Portfolio Review Only",
};

// ======================== END ENUM CONSTANTS ========================

// Role Data Interface
export interface RoleData {
  id: string;
  roleFor: "Cast" | "Crew";
  paymentBasis: any;
  status?: string;

  // BASIC INFORMATION
  characterName?: string;
  jobTitle?: string;
  roleType?: "cast_actor" | "crew_technician";
  gender?: string;
  ageRangeMin?: number;
  role_category: any;
  ageRangeMax?: number;
  tdsApplicable?: string;
  gstBillRequired?: string;
  // CHARACTER BREAKDOWN (Cast)
  characterDescription?: string;
  characterType?: string;
  sceneCount?: string;
  dialogueType?: string;
  characterArc?: string;
  subdepartment?: string;
  relationshipToProtagonist?: string;

  // PHYSICAL REQUIREMENTS (Cast)
  heightMin?: string;
  heightMax?: string;
  weightRequirement?: string;
  build?: string[];
  skinTone?: string[];
  ethnicity?: string[];
  hairType?: string;
  hairColor?: string[];
  eyeColor?: string[];
  facialHair?: string;
  distinctiveFeatures?: string;
  auditionMapLink?: string;

  // Software & gear
  softwareGearRequirements?: string;
  customKeySkills?: string[];
  workDaysPerWeek?: string;

  // Payment extra custom fields
  paymentScheduleOther?: string;
  fullPaymentSchedule?: string;
  fullPaymentScheduleOther?: string;
  overtimeRateOther?: string;
  holidayRateOther?: string;

  pickUp?: {
    pickup_address?: string;
    pick_up_city?: string;
    pick_up_pincode?: string;
    pick_up_state?: string;
    pick_up_google_map_location?: string;
    pick_up_time?: string;

    drop_off_address?: string;
    drop_off_city?: string;
    drop_off_pincode?: string;
    drop_off_state?: string;
    drop_off_google_map_location?: string;
    drop_off_time?: string;
  };

  // APPEARANCE & WARDROBE
  wardrobeProvided?: boolean;
  wardrobePeriod?: string;
  mustProvideOwnWardrobe?: string;
  makeupHairProvided?: boolean;
  willingToChangeAppearance?: boolean;
  appearanceNotes?: string;

  // SKILLS & ABILITIES (Cast)
  languageFluency?: string[];
  customLanguages?: string[];
  dialectAccent?: string[];
  actingSkills?: string[];
  customActingSkills?: string[];
  physicalSkills?: string[];
  customPhysicalSkills?: string[];
  musicalSkills?: string[];
  customMusicalSkills?: string[];
  otherTalents?: string;

  // JUNIOR ARTISTS (Background / Extras)
  juniorArtistGroups?: {
    id: string;
    numberOfPeople: number;
    gender: string;
    ageMin: number;
    ageMax: number;
    build?: string[];
    skinTone?: string[];
    ethnicity?: string[];
    clothSets?: string[];
  }[];

  // EXPERIENCE & TRAINING (Cast)
  experienceLevel?: string;
  trainingRequired?: string;
  trainingEducation?: string;
  previousWorkType?: string[];
  portfolioShowreelRequired?: boolean;
  imdbRequired?: boolean;
  representationStatus?: string;

  // CREW POSITION DETAILS
  position?: string;
  department?: string;
  departmentName?: string;
  positionName?: string;
  other_department: string;
  other_subdepartment: string;
  numberOfOpenings?: number;
  reportingTo?: string;
  teamSize?: string;
  technicalRequirements?: string;
  softwareTools?: string[];
  otherSoftwares?: string[];
  equipmentAccess?: string;
  equipmentTools?: string[];
  otherEquipments?: string[];
  certifications?: string[];
  keySkills?: string[];
  yearsExperience?: string;
  portfolioRequired?: boolean;
  references?: number;

  // AUDITION PROCESS
  auditionFormat?: string;
  auditionLocation?: string;
  auditionDates?: string;
  auditionStartDate?: string;
  auditionEndDate?: string;
  callbackDate?: string;

  audition_start_time?: string;
  audition_end_time?: string;
  has_audition_timing?: boolean;

  auditionState?: string;
  auditionPinCode?: string;
  auditionCity?: string;
  paymentStructure: string;
  selfTapeDeadline?: string;
  advancePayment?: string;
  customBenefits?: [];
  selfTapeSpecs?: {
    videoFormat?: boolean;
    maxLength?: string;
    slateRequired?: boolean;
    backgroundType?: string;
    uploadPlatform?: string;
  };
  // TOGGLES
  custom_additional_compensations?: {
    name: string;
    description?: string;
    is_active: boolean;
  }[];

  auditionSlides?: any;
  preparationMaterial?: string;
  whatToWear?: string;
  whatToBring?: string[];
  parkingInfo?: string;
  accessibilityInfo?: string;

  // SUBMISSION DETAILS
  submissionMethod?: string[];
  submissionEmail?: string;
  submissionPortal?: string;
  submissionDeadline?: string;
  agentSubmissionOnly?: boolean;
  directSubmissionsAccepted?: boolean;

  // PRODUCTION DETAILS
  productionType?: string;
  whatToPrepare?: string;

  // PRODUCTION DETAILS
  shootingCity?: string;
  shootingCountry?: string;
  shootingState?: string;
  shootingPinCode?: string;
  shootingLocation?: string;
  shootingMapLink?: string;
  travelRequired?: string[];
  shootingStartDate?: string;
  shootingEndDate?: string;
  totalShootDays?: string | number; // Mapped to work_day_per_week
  estimatedWrapDay?: string;
  hasReportToLocation?: boolean;
  callSheetStartTime?: string;
  callSheetEndTime?: string;

  // PROJECT TYPE / SCOPE
  projectType?: string;
  isUnion?: boolean;
  sensitiveTheme?: string;
  estimatedWrapDate?: string;
  shootingAddress?: string;
  reportsDirectlyToLocation?: boolean;

  // Customs
  advance_payment_custom?: string;
  payment_schedule_custom?: string;
  holiday_rate_custom?: string;
  over_time_rate_custom?: string;
  payment_made_in_custom?: string;

  // SCENES & CONTENT
  intimacyLevel?: string;
  intimacyCoordinator?: boolean;
  nudityLevel?: string;
  violenceLevel?: string;
  stuntWork?: boolean;
  stuntCoordinator?: boolean;
  specialEffects?: boolean;
  workingWithAnimals?: boolean;
  workingWithChildren?: boolean;
  sensitiveContent?: string;

  // USAGE & RIGHTS
  usageRights?: string[];
  territory?: string[];
  exclusivityPeriod?: string;
  conflictWaiver?: string;
  socialMediaUsage?: boolean;
  behindTheScenesParticipation?: boolean;
  promotionalObligations?: string;

  // UNION & LEGAL
  unionAffiliation?: string;
  unionJurisdiction?: string;
  unionWaiver?: boolean;
  contractType?: string;
  employmentClassification?: string;
  ndaRequired?: boolean;
  backgroundCheckRequired?: boolean;
  ageVerification?: boolean;
  workEligibility?: string;
  covidCompliance?: string[];
  insuranceProvided?: boolean;

  // COMPENSATION PACKAGE
  compensationType?: any;
  rateAmount?: string;
  ratePer?: unknown;
  rateNegotiable?: boolean;
  buyoutAmount?: string;
  deferredPayment?: boolean;
  profitParticipation?: boolean;
  residuals?: string;
  paymentSchedule?: string;
  paymentNotes?: string; // Description/notes for payment terms
  balancePayment?: string;

  // BENEFITS & PERKS
  accommodation?: string;
  accommodationDetails?: string;
  meals?: string;
  mealDetails?: string;
  transportation?: string;
  transportationDetails?: string;
  travelExpenses?: boolean;
  perDiem?: any;
  perDiemAmount?: string;
  perdDiemCities?: string;
  parkingProvided?: boolean;

  // ADDITIONAL COMPENSATION
  fittingFee?: boolean;
  rehearsalPay?: boolean;
  overtimeRate?: string;
  holidayRate?: string;
  nightShootPremium?: boolean;
  equipmentRental?: string;
  kitFee?: string;
  payment_made_in?: string;

  // CAREER BENEFITS
  creditType?: string[];
  creditPosition?: string;
  copyOfWork?: boolean;
  festivalSubmission?: boolean;
  mentorshipOpportunities?: boolean;
  networkingEvents?: boolean;
  continuingEducation?: boolean;

  // INTERNSHIP/LEARNING (if applicable)
  internship_category: string;
  isInternship?: boolean;
  internshipDuration?: string;
  learningObjectives?: string;
  supervision?: string;
  certificateProvided?: boolean;
  collegeCredit?: boolean;

  // ADDITIONAL INFO
  specialInstructions?: string;
  applicationQuestions?: string[];
  diversityStatement?: string;
  productionNotes?: string;
  keyCrewMembers?: string;
  similarProjects?: string;
}

interface CreateAuditionProps {
  initialMovie?: any;
  initialAuditionMode?: any;
}

export default function CreateAuditionExpert({ initialMovie, initialAuditionMode }: CreateAuditionProps) {
  const [projectData, setProjectData] = useState<any>(null);
  const [roles, setRoles] = useState<RoleData[]>([]);
  const [currentRole, setCurrentRole] = useState<RoleData | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [openSections, setOpenSections] = useState<string[]>(["audition-section"]);
  const [paymentTypes, setPaymentTypes] = useState<any[]>([]);
  const [isDetailLoading, setIsDetailLoading] = useState(false);
  const [isDraftSaved, setIsDraftSaved] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState("Loading details, please wait...");

  const getFancyLoadingMessage = (action: "save" | "update" | "load" | "duplicate", tab: string) => {
    if (action === "load") return "Gathering role details...";
    if (action === "duplicate") return "Replicating character profile...";

    const tabMessages: Record<string, string> = {
      basic: "Filling Basic Info & Profile Details...",
      details: formData.roleFor === "Cast" ? "Setting up Character Details..." : "Setting up Crew Details...",
      audition: "Scheduling Auditions & Logistics...",
      compensation: "Structuring Compensation & Benefits...",
    };
    return tabMessages[tab] || "Saving progress, please wait...";
  };

  const searchParams = useSearchParams();
  const { setRoleTab } = useRoleTab();
  const activeTab = searchParams.get("details") || "basic";
  const setActiveTab = setRoleTab;
  const router = useRouter();
  const store = useAuditionStore();
  const selectedMovie = initialMovie || store.selectedMovie;
  const auditionMode = initialAuditionMode || store.auditionMode;
  const [selectedParentId, setSelectedParentId] = useState<string>("");
  const queryClient = useQueryClient();
  const [isChecking, setIsChecking] = useState(true);

  const setRoleEditParam = (roleId: string | null) => {
    const params = new URLSearchParams(searchParams.toString());
    if (roleId) {
      params.set("role_id", roleId);
    } else {
      params.delete("role_id");
    }
    const query = params.toString();
    router.push(query ? `?${query}` : window.location.pathname);
  };

  useEffect(() => {
    const timer = setTimeout(() => setIsChecking(false), 800);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    setProjectData(selectedMovie);
  }, [selectedMovie]);

  useEffect(() => {
    const roleIdFromUrl = searchParams.get("role_id");
    if (roleIdFromUrl && roleIdFromUrl.includes("-") && (!currentRole || currentRole.id !== roleIdFromUrl)) {
      handleEditRole({ id: roleIdFromUrl } as RoleData);
    }
  }, [searchParams]);



  // const emptyRole: RoleData = {
  //   id: "",
  //   roleFor: "Cast",
  //   characterName: "",
  //   roleType: "cast_actor",
  //   role_category: null,
  //   paymentBasis: null,
  //   gstBillRequired: "",
  //   gender: "",
  //   ageRangeMin: 0,
  //   ageRangeMax: 0,
  //   auditionSlides: null,
  //   insuranceProvided: false,
  //   characterDescription: "",
  //   characterType: "",
  //   dialogueType: "",
  //   learningObjectives: "",
  //   overtimeRate: "",
  //   holidayRate: "",
  //   payment_made_in: "",

  //   department: "",
  //   position: "",
  //   other_department: "",
  //   other_subdepartment: "",

  //   // Customs
  //   advance_payment_custom: "",
  //   payment_schedule_custom: "",
  //   holiday_rate_custom: "",
  //   over_time_rate_custom: "",
  //   payment_made_in_custom: "",

  //   supervision: "",
  //   workDaysPerWeek: "",
  //   collegeCredit: false,
  //   internship_category: "institutional",
  //   internshipDuration: "",

  //   // AUDITION
  //   auditionFormat: "",
  //   auditionCity: "",
  //   auditionState: "",
  //   auditionLocation: "",
  //   auditionPinCode: "",
  //   has_audition_timing: false,
  //   audition_start_time: "",
  //   audition_end_time: "",
  //   auditionStartDate: "",
  //   auditionEndDate: "",
  //   callbackDate: "",

  //   ratePer: {},
  //   rateAmount: "",
  //   custom_additional_compensations: [],
  //   experienceLevel: "",
  //   shootingCountry: "",
  //   relationshipToProtagonist: "",
  //   paymentSchedule: "",
  //   shootingCity: "",
  //   sensitiveContent: "",
  //   unionAffiliation: "",
  //   compensationType: null,
  //   rateNegotiable: true,
  //   certificateProvided: true,
  //   wardrobeProvided: true,
  //   specialEffects: false,
  //   makeupHairProvided: true,
  //   whatToBring: [],
  //   tdsApplicable: "",
  //   paymentStructure: "split_payment",
  //   advancePayment: "",
  //   juniorArtistGroups: [],
  //   intimacyCoordinator: false,
  //   customBenefits: [],
  //   submissionMethod: [],
  //   usageRights: [],
  //   territory: [],
  //   creditType: [],
  //   covidCompliance: [],
  //   actingSkills: [],
  //   physicalSkills: [],
  //   musicalSkills: [],
  //   perDiem: "",
  //   otherSoftwares: [],
  //   certifications: [],
  //   previousWorkType: [],
  //   build: [],
  //   skinTone: [],
  //   ethnicity: [],
  //   shootingLocation: "",
  //   hairColor: [],
  //   eyeColor: [],
  //   languageFluency: [],
  //   dialectAccent: [],
  //   travelRequired: [],
  //   selfTapeSpecs: {
  //     videoFormat: false,
  //     maxLength: "",
  //     slateRequired: false,
  //     backgroundType: "",
  //     uploadPlatform: "",
  //   },
  //   pickUp: {
  //     pickup_address: "",
  //     pick_up_city: "",
  //     pick_up_pincode: "",
  //     pick_up_state: "",
  //     pick_up_google_map_location: "",
  //     pick_up_time: "",

  //     drop_off_address: "",
  //     drop_off_city: "",
  //     drop_off_pincode: "",
  //     drop_off_state: "",
  //     drop_off_google_map_location: "",
  //     drop_off_time: "",
  //   },
  // };

  const emptyRole: RoleData = {
    id: "",
    roleFor: "Cast",
    paymentBasis: null,
    compensationType: "Paid",

    characterName: "",
    roleType: "cast_actor",
    role_category: null,

    gstBillRequired: "",
    tdsApplicable: "",

    gender: "",
    ageRangeMin: 25,
    ageRangeMax: 35,

    characterDescription: "",
    characterType: "",
    sceneCount: "",
    dialogueType: "",
    characterArc: "",
    relationshipToProtagonist: "",

    heightMin: "",
    heightMax: "",
    weightRequirement: "",
    build: [],
    skinTone: [],
    ethnicity: [],
    hairType: "",
    hairColor: [],
    eyeColor: [],
    facialHair: "",
    distinctiveFeatures: "",

    auditionMapLink: "",
    shootingMapLink: "",
    callSheetStartTime: "",
    callSheetEndTime: "",
    shootingPinCode: "",

    pickUp: {
      pickup_address: "",
      pick_up_city: "",
      pick_up_pincode: "",
      pick_up_state: "",
      pick_up_google_map_location: "",
      pick_up_time: "",
      drop_off_address: "",
      drop_off_city: "",
      drop_off_pincode: "",
      drop_off_state: "",
      drop_off_google_map_location: "",
      drop_off_time: "",
    },

    wardrobeProvided: true,
    wardrobePeriod: "",
    mustProvideOwnWardrobe: "",
    makeupHairProvided: true,
    willingToChangeAppearance: false,
    appearanceNotes: "",

    languageFluency: [],
    customLanguages: [],
    dialectAccent: [],
    actingSkills: [],
    customActingSkills: [],
    physicalSkills: [],
    customPhysicalSkills: [],
    musicalSkills: [],
    customMusicalSkills: [],
    otherTalents: "",

    juniorArtistGroups: [],

    experienceLevel: "",
    trainingRequired: "",
    trainingEducation: "",
    previousWorkType: [],
    portfolioShowreelRequired: false,
    imdbRequired: false,
    representationStatus: "",

    position: "",
    department: "",
    other_department: "",
    other_subdepartment: "",
    numberOfOpenings: 1,
    reportingTo: "",
    teamSize: "",
    technicalRequirements: "",
    softwareTools: [],
    otherSoftwares: [],
    equipmentTools: [],
    otherEquipments: [],
    equipmentAccess: "",
    keySkills: [],
    certifications: [],
    yearsExperience: "",
    portfolioRequired: false,
    references: 0,

    auditionFormat: "",
    auditionLocation: "",
    auditionDates: "",
    auditionStartDate: "",
    auditionEndDate: "",
    callbackDate: "",
    audition_start_time: "",
    audition_end_time: "",
    has_audition_timing: false,

    auditionState: "",
    auditionPincode: "",
    auditionCity: "",

    paymentStructure: "split_payment",
    advancePayment: "",

    selfTapeDeadline: "",

    customBenefits: [],

    selfTapeSpecs: {
      videoFormat: false,
      maxLength: "",
      slateRequired: false,
      backgroundType: "",
      uploadPlatform: "",
    },

    custom_additional_compensations: [],

    auditionSlides: null,

    preparationMaterial: "",
    whatToWear: "",
    whatToBring: [],
    parkingInfo: "",
    accessibilityInfo: "",

    submissionMethod: [],
    submissionEmail: "",
    submissionPortal: "",
    submissionDeadline: "",
    agentSubmissionOnly: false,
    directSubmissionsAccepted: true,

    productionType: "",
    productionBudget: "",
    shootingFormat: "",
    shootingLocation: "",
    shootingCity: "",
    shootingCountry: "",
    travelRequired: [],
    shootingStartDate: "",
    shootingEndDate: "",
    totalShootDays: 0,
    workDaysPerWeek: "",
    estimatedWrapDate: "",
    shootingAddress: "",
    shootingState: "",
    reportsDirectlyToLocation: false,

    advance_payment_custom: "",
    payment_schedule_custom: "",
    holiday_rate_custom: "",
    over_time_rate_custom: "",
    payment_made_in_custom: "",

    intimacyLevel: "",
    intimacyCoordinator: false,
    nudityLevel: "",
    violenceLevel: "",
    stuntWork: false,
    stuntCoordinator: false,
    specialEffects: false,
    workingWithAnimals: false,
    workingWithChildren: false,
    sensitiveContent: "",

    usageRights: [],
    territory: [],
    exclusivityPeriod: "",
    conflictWaiver: "",
    socialMediaUsage: false,
    behindTheScenesParticipation: false,
    promotionalObligations: "",

    unionAffiliation: "",
    unionJurisdiction: "",
    unionWaiver: false,
    contractType: "",
    employmentClassification: "",
    ndaRequired: false,
    backgroundCheckRequired: false,
    ageVerification: false,
    workEligibility: "",
    covidCompliance: [],
    insuranceProvided: false,

    compensationType: null,
    rateAmount: "",
    ratePer: null,
    rateNegotiable: true,
    buyoutAmount: "",
    deferredPayment: false,
    profitParticipation: false,
    residuals: "",
    paymentSchedule: "",
    paymentNotes: "",

    accommodation: "",
    accommodationDetails: "",
    meals: "",
    mealDetails: "",
    transportation: "",
    transportationDetails: "",
    travelExpenses: false,
    perDiem: null,
    perDiemAmount: "",
    perdDiemCities: "",
    parkingProvided: false,

    fittingFee: false,
    rehearsalPay: false,
    overtimeRate: "",
    holidayRate: "",
    nightShootPremium: false,
    equipmentRental: "",
    kitFee: "",
    payment_made_in: "",

    creditType: [],
    creditPosition: "",
    copyOfWork: false,
    festivalSubmission: false,
    mentorshipOpportunities: false,
    networkingEvents: false,
    continuingEducation: false,

    internship_category: "institutional",
    isInternship: false,
    internshipDuration: "",
    learningObjectives: "",
    supervision: "",
    certificateProvided: true,
    collegeCredit: false,

    specialInstructions: "",
    applicationQuestions: [],
    diversityStatement: "",
    productionNotes: "",
    keyCrewMembers: "",
    similarProjects: "",
  };

  const [formData, setFormData] = useState<RoleData>(emptyRole);

  useEffect(() => {
    if (!isChecking && !isDetailLoading && activeTab !== "basic" && !validateBasicInfo(true)) {
      setActiveTab("basic");
    }
  }, [activeTab, isChecking, isDetailLoading]);

  const resetFormAndUrl = () => {
    setCurrentRole(null);
    setFormData(emptyRole);
    setSaveError(null);
    setOpenSections(["audition-section"]);
    const params = new URLSearchParams(searchParams.toString());
    params.delete("role_id");
    params.delete("details");
    const query = params.toString();
    router.push(query ? `?${query}` : window.location.pathname);
  };
  const [rolesPage, setRolesPage] = useState(1);

  const { data: auditionData } = useQuery({
    queryKey: ["audition-edit", auditionMode.id],
    queryFn: async () => {
      const res: any = await api.get(`/audition-projects/audition/${auditionMode.id}`);
      return normalizeAuditionResponse(res.data || res);
    },
    enabled: !!auditionMode.status && !!auditionMode.id,
  });

  // FETCH DRAFT ROLES ON MOUNT
  const { data: draftsPayload, isLoading: isLoadingDrafts } = useQuery({
    queryKey: ["audition-drafts", selectedMovie?.id],
    queryFn: async () => {
      const res: any = await api.get("/audition-projects/audition/", {
        params: {
          project_setup: selectedMovie?.id,
          status: "draft",
          paginate: "False",
        },
      });
      return res.data || res;
    },
    enabled: !!selectedMovie?.id,
  });

  const draftedRoles = useMemo(() => {
    const results = Array.isArray(draftsPayload)
      ? draftsPayload
      : (draftsPayload?.results || draftsPayload?.data || []);
    return results.map((r: any) => normalizeAuditionResponse(r));
  }, [draftsPayload]);

  const draftsPagination = useMemo(() => {
    if (!draftsPayload) return null;
    const count = draftsPayload.count || draftsPayload.results?.length || 0;
    const totalCount = draftsPayload.total_count || count;
    const nextPage = draftsPayload.page?.next || draftsPayload.next || null;
    const prevPage = draftsPayload.page?.previous || draftsPayload.previous || null;
    const pageSize = nextPage !== null ? Math.max(count, 1) : count || 1;
    const totalPages = nextPage !== null ? Math.max(rolesPage, Math.ceil(totalCount / pageSize)) : rolesPage;

    return {
      page: rolesPage,
      totalPages,
      hasNext: !!nextPage,
      hasPrev: !!prevPage,
      totalCount,
    };
  }, [draftsPayload, rolesPage]);

  const { data: characterTypes = [] } = useQuery({
    queryKey: ["role-category", "cast"],
    queryFn: async () => {
      const res: any = await apiClient.get("/audition-projects/role-category/?paginate=False&role_type=cast");
      return res.data?.results || res.results || res || [];
    },
    staleTime: 15 * 60 * 1000,
  });

  const { data: experienceList = [] } = useQuery({
    queryKey: ["audition-experience-list"],
    queryFn: async () => {
      const { data } = await apiClient.get<any[]>("/audition-projects/list-experience/");
      return data || [];
    },
    staleTime: 15 * 60 * 1000,
  });

  useEffect(() => {
    if (formData.roleFor === "Cast" && !formData.experienceLevel && experienceList.length > 0) {
      const expCategory = experienceList.find((item: any) => item.category === "Experience Level");
      const firstExp = expCategory?.experience?.[0];
      if (firstExp?.id) {
        setFormData((prev) => ({ ...prev, experienceLevel: firstExp.id }));
      }
    }
  }, [experienceList, formData.roleFor, formData.experienceLevel]);

  useEffect(() => {
    if (selectedMovie?.id) {
      setRoles(draftedRoles);
    }
  }, [draftedRoles, selectedMovie?.id]);

  const lastPrefilledAuditionId = useRef<string | null>(null);

  useEffect(() => {
    if (
      auditionData &&
      auditionMode.id &&
      lastPrefilledAuditionId.current !== auditionMode.id
    ) {
      setFormData((prev) => ({
        ...prev,
        ...auditionData,
        compensationType: auditionData.compensationType || "Paid",
      }));
      setCurrentRole(auditionData);
      lastPrefilledAuditionId.current = auditionMode.id;
    }
  }, [auditionData, auditionMode.id]);

  // console.log("FORM DATA", formData);

  // JUNIOR ARTIST SPECIAL FLOW — commented out, all cast roles use same tabs
  // const JUNIOR_ARTIST_ROLE_CATEGORY_ID = "72bd52ae-5853-4337-ab5f-c65632a38106";
  // const isJuniorArtist = formData.roleFor === "Cast" && formData.role_category === JUNIOR_ARTIST_ROLE_CATEGORY_ID;
  const isJuniorArtist = false; // disabled — treat all cast roles uniformly

  // JUNIOR ARTIST field reset — commented out
  // useEffect(() => {
  //   if (formData.role_category === JUNIOR_ARTIST_ROLE_CATEGORY_ID) {
  //     setFormData((prev) => ({
  //       ...prev,
  //       gender: "",
  //       ageRangeMin: 0,
  //       ageRangeMax: 0,
  //       heightMin: "",
  //       heightMax: "",
  //       actingSkills: [],
  //       physicalSkills: [],
  //       intimacyLevel: "",
  //       nudityLevel: "",
  //     }));
  //   }
  // }, [formData.role_category]);

  const updateField = (field: keyof RoleData, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const toggleArrayField = (field: keyof RoleData, value: string) => {
    setFormData((prev) => {
      const currentArray = (prev[field] as string[]) || [];
      const newArray = currentArray.includes(value)
        ? currentArray.filter((item) => item !== value)
        : [...currentArray, value];
      return { ...prev, [field]: newArray };
    });
  };

  const isValidUrl = (url: string) => {
    if (!url) return true;
    try {
      new URL(url.trim());
      return true;
    } catch {
      return false;
    }
  };

  const validateBasicInfo = (silent: boolean = false) => {
    if (formData.roleFor === "Cast") {
      if (!formData.role_category) {
        if (!silent) toast.error("Role Category is required");
        return false;
      }
      if (!formData.characterName) {
        if (!silent) toast.error("Role (Character) Name is required");
        return false;
      }
      if (!formData.gender) {
        if (!silent) toast.error("Gender is required");
        return false;
      }
      if (!formData.ageRangeMin || !formData.ageRangeMax) {
        if (!silent) toast.error("Age Range is required");
        return false;
      }
      if (!formData.characterDescription) {
        if (!silent) toast.error("Role Description is required");
        return false;
      }
    } else {
      if (!formData.department) {
        if (!silent) toast.error("Department is required");
        return false;
      }
      if (!formData.position) {
        if (!silent) toast.error("Position is required");
        return false;
      }
    }
    return true;
  };

  const validateRole = (silent: boolean = false) => {
    if (!validateBasicInfo(silent)) return false;

    // Link validations
    if (formData.auditionMapLink && !isValidUrl(formData.auditionMapLink)) {
      if (!silent) toast.error("Please enter a valid URL for Audition Google Map Location");
      return false;
    }
    if (formData.shootingMapLink && !isValidUrl(formData.shootingMapLink)) {
      if (!silent) toast.error("Please enter a valid URL for Shooting Google Map Location");
      return false;
    }
    if (formData.pickUp?.pick_up_google_map_location && !isValidUrl(formData.pickUp.pick_up_google_map_location)) {
      if (!silent) toast.error("Please enter a valid URL for Pick-up Google Map Location");
      return false;
    }
    if (formData.pickUp?.drop_off_google_map_location && !isValidUrl(formData.pickUp.drop_off_google_map_location)) {
      if (!silent) toast.error("Please enter a valid URL for Drop-off Google Map Location");
      return false;
    }

    return true;
  };

  const getNextTab = (currentTab: string, roleFor: "Cast" | "Crew"): string | null => {
    if (currentTab === "basic") return "details";
    if (currentTab === "details") return "audition";
    if (currentTab === "audition") return "compensation";
    return null;
  };

  const handleSaveAndContinue = async () => {
    const nextTab = getNextTab(activeTab, formData.roleFor);
    if (nextTab) {
      const isEditing = !!currentRole || (formData.id && formData.id.includes("-"));
      const result = isEditing
        ? await handleUpdateRole(false)
        : await handleAddRole(false);

      if (result) {
        // Combined URL push: set both role_id and details tab in one go to avoid stale searchParams race
        const params = new URLSearchParams(searchParams.toString());
        const roleId = typeof result === 'object' ? result.id : (currentRole?.id || formData.id);
        if (roleId) params.set("role_id", roleId);
        if (nextTab === "basic") {
          params.delete("details");
        } else {
          params.set("details", nextTab);
        }
        const query = params.toString();
        router.push(query ? `?${query}` : window.location.pathname);
      }
    } else {
      const isEditing = !!currentRole || (formData.id && formData.id.includes("-"));
      if (isEditing) {
        await handleUpdateRole(false);
      } else {
        await handleAddRole(false);
      }
    }
  };

  const handleAddRole = async (shouldResetForm: boolean = true): Promise<RoleData | false> => {
    if (!validateRole()) return false;

    const projectId = selectedMovie?.id;
    if (projectId) {
      setLoadingMessage(getFancyLoadingMessage("save", activeTab));
      setIsDetailLoading(true);
      setSaveError(null);
      const role = { ...formData, status: "draft" };
      const formDataPayload = prepareAuditionFormData(role, projectId);
      try {
        const res: any = await api.uploadFile("/audition-projects/audition/", formDataPayload);
        const savedRole = normalizeAuditionResponse(res.data || res);
        await queryClient.refetchQueries({ queryKey: ["audition-drafts"] });
        toast.success("Saved!");
        setSaveError(null);

        if (!shouldResetForm) {
          setCurrentRole(savedRole);
          setFormData((prev) => ({
            ...prev,
            ...savedRole,
          }));
          // Don't push URL here — let handleSaveAndContinue do a single combined push
          return savedRole;
        }
      } catch (err: any) {
        console.error(err);
        const drf = err?.response?.data || err?.data;
        const errorMessage = formatApiErrors(drf) || err?.message || "Failed to save draft";
        toast.error(errorMessage, { duration: 6000 });
        setSaveError(errorMessage);
        return false;
      } finally {
        setIsDetailLoading(false);
      }
    } else {
      const newRole = { ...formData, id: Date.now().toString() };
      setRoles((prev) => [...prev, newRole]);
    }

    if (shouldResetForm) {
      resetFormAndUrl();
    }
    return formData as RoleData;
  };

  const handleEditRole = async (role: RoleData) => {
    setCurrentRole(role);
    setRoleEditParam(role.id);
    if (role.id && role.id.includes("-")) {
      setLoadingMessage(getFancyLoadingMessage("load", activeTab));
      setIsDetailLoading(true);
      try {
        const res: any = await api.get(`/audition-projects/audition/${role.id}/`);
        const fullRole = normalizeAuditionResponse(res.data || res);
        setFormData({
          ...fullRole,
          compensationType: fullRole.compensationType || "Paid",
        });
      } catch (err) {
        console.error("Failed to fetch full role details", err);
        toast.error("Failed to load details, using local data");
        setFormData({
          ...role,
          compensationType: role.compensationType || "Paid",
        });
      } finally {
        setIsDetailLoading(false);
      }
    } else {
      setFormData({
        ...role,
        compensationType: role.compensationType || "Paid",
      });
    }
  };

  const handleUpdateRole = async (shouldResetForm: boolean = true): Promise<RoleData | false> => {
    if (!currentRole) return false;
    if (!validateRole()) return false;

    const projectId = selectedMovie?.id;
    if (projectId && currentRole.id && currentRole.id.includes("-")) {
      // It has a UUID from backend — use PATCH
      setLoadingMessage(getFancyLoadingMessage("update", activeTab));
      setIsDetailLoading(true);
      setSaveError(null);
      const role = { ...formData, status: "draft" };
      const formDataPayload = prepareAuditionFormData(role, projectId);
      try {
        const res: any = await api.uploadPatch(`/audition-projects/audition/${currentRole.id}/`, formDataPayload);
        const updatedRole = normalizeAuditionResponse(res.data || res);
        await queryClient.refetchQueries({ queryKey: ["audition-drafts"] });
        toast.success("Updated draft!");
        setSaveError(null);

        if (!shouldResetForm) {
          setCurrentRole(updatedRole);
          setFormData((prev) => ({
            ...prev,
            ...updatedRole,
          }));
          return updatedRole;
        }
      } catch (err: any) {
        console.error(err);
        const drf = err?.response?.data || err?.data;
        const errorMessage = formatApiErrors(drf) || err?.message || "Failed to update draft";
        toast.error(errorMessage, { duration: 6000 });
        setSaveError(errorMessage);
        // Fallback to local
        setRoles((prev) =>
          prev.map((r) =>
            r.id === currentRole.id ? { ...formData, id: currentRole.id } : r,
          ),
        );
        return false;
      } finally {
        setIsDetailLoading(false);
      }
    } else {
      setRoles((prev) =>
        prev.map((r) =>
          r.id === currentRole.id ? { ...formData, id: currentRole.id } : r,
        ),
      );
    }

    if (shouldResetForm) {
      resetFormAndUrl();
    }
    return true;
  };

  const handleDeleteRole = async (id: string) => {
    if (id && id.includes("-")) {
      try {
        await api.delete(`/audition-projects/audition/${id}/`);
      } catch (err) {
        console.error("Failed to delete from server", err);
        toast.error("Failed to delete role from server");
        return;
      }
    }
    setRoles((prev) => prev.filter((r) => r.id !== id));
    if (currentRole?.id === id) {
      resetFormAndUrl();
    }
  };

  const handleDuplicateRole = async (role: RoleData) => {
    const projectId = selectedMovie?.id;
    if (!projectId) {
      toast.error("Cannot duplicate: Project ID missing");
      return;
    }

    setLoadingMessage(getFancyLoadingMessage("duplicate", activeTab));
    setIsDetailLoading(true);

    const duplicatedRole: RoleData = {
      ...role,
      id: "", // Clear the ID so backend creates a new one
      characterName: role.characterName ? `${role.characterName} (Copy)` : "",
      position: role.position ? `${role.position} (Copy)` : "",
      status: "draft",
    };

    const formDataPayload = prepareAuditionFormData(duplicatedRole, projectId);

    try {
      await api.uploadFile("/audition-projects/audition/", formDataPayload);
      await queryClient.refetchQueries({ queryKey: ["audition-drafts"] });
      toast.success("Role duplicated successfully!");
    } catch (err) {
      console.error("Failed to duplicate role", err);
      toast.error("Failed to duplicate role");
    } finally {
      setIsDetailLoading(false);
    }
  };

  console.log("Current formData: ", formData);

  const handlePublishAll = async () => {
    if (roles.length === 0) {
      toast.error("No roles to publish!");
      return;
    }

    try {
      // Show loading state
      const publishButton = document.querySelector(
        '[class*="bg-green-600"]',
      ) as HTMLButtonElement;
      if (publishButton) {
        publishButton.disabled = true;
        publishButton.textContent = "Publishing...";
      }

      const projectId = selectedMovie?.id;
      if (!projectId) {
        toast.error("Project ID not found!");
        return;
      }

      const draftRoleIds: string[] = [];

      // Publish each role
      for (let i = 0; i < roles.length; i++) {
        const role = roles[i];
        const isNewRole = !role.id || !role.id.includes("-");

        if (isNewRole) {
          role.status = "active";
          const formDataPayload = prepareAuditionFormData(role, projectId);

          try {
            const response: any = await api.uploadFile(
              "/audition-projects/audition/",
              formDataPayload,
            );

            console.log("res", response);
          } catch (error: any) {
            const erd = error.response?.data || error.data;
            console.log("res-error  ", erd);
            console.error(`Failed to publish role ${i + 1}:`, error);
            throw { i, erd, message: error.message };
          }
        } else {
          draftRoleIds.push(role.id);
        }
      }

      // Bulk update existing drafts to active
      if (draftRoleIds.length > 0) {
        try {
          await apiClient.post("/audition-projects/audition/bulk-update-status/", {
            roles: draftRoleIds,
            status: "active",
          });
        } catch (error: any) {
          console.error("Failed to bulk publish drafted roles", error);
          throw { i: roles.length, message: "Failed to publish some drafted roles" };
        }
      }

      // Success
      toast.success(`Successfully published ${roles.length} audition(s)!`);
      setRoles([]);
      setFormData(emptyRole);
      setActiveTab("basic");

      // Restore button
      if (publishButton) {
        publishButton.disabled = false;
        publishButton.textContent = `Publish All ${roles.length} ${roles.length === 1 ? "Role" : "Roles"}`;
      }
    } catch (error: any) {
      console.error("Error publishing auditions:", error);

      const errorData = error.erd;
      if (errorData && typeof errorData === 'object') {
        Object.entries(errorData).forEach(([key, messages]: any) => {
          if (Array.isArray(messages)) {
            messages.forEach((message: any) => {
              toast.error(`Audition ${error.i + 1}: ${message}`, {
                duration: 6000,
                style: {
                  maxWidth: "600px",
                  whiteSpace: "normal",
                  wordBreak: "break-word",
                },
              });
            });
          } else {
            toast.error(`Audition ${error.i + 1}: ${messages}`);
          }
        });
      } else {
        toast.error(error.message || "Failed to publish auditions. Please try again.");
      }

      // Restore button
      const publishButton = document.querySelector(
        '[class*="bg-green-600"]',
      ) as HTMLButtonElement;
      if (publishButton) {
        publishButton.disabled = false;
        publishButton.textContent = "Publish All";
      }
    }
  };

  console.log("Current Form Data:", formData);

  // const handleSaveDraft = async () => {
  //   if (!validateRole()) return;
  //   const projectId = selectedMovie?.id;

  //   // Fallback if no project ID exists
  //   if (!projectId) {
  //     const draft = {
  //       roles,
  //       currentFormData: formData,
  //       timestamp: Date.now(),
  //     };
  //     localStorage.setItem("audition_draft", JSON.stringify(draft));
  //     toast.success("Draft saved locally (Project ID missing)!");
  //     setIsDraftSaved(true);
  //     return;
  //   }

  //   try {
  //     setLoadingMessage("Saving drafts to backend...");
  //     setIsDetailLoading(true);
  //     const updatedRoles = [...roles];

  //     for (let i = 0; i < updatedRoles.length; i++) {
  //       const role = updatedRoles[i];
  //       const isNewRole = !role.id || !role.id.includes("-");

  //       if (isNewRole) {
  //         role.status = "draft";
  //         const formDataPayload = prepareAuditionFormData(role, projectId);

  //         try {
  //           const response: any = await api.uploadFile(
  //             "/audition-projects/audition/",
  //             formDataPayload,
  //           );
  //           if (response?.id || response?.data?.id) {
  //             updatedRoles[i].id = response?.id || response?.data?.id;
  //           }
  //         } catch (error) {
  //           console.error(`Failed to save draft role ${i + 1}:`, error);
  //         }
  //       }
  //     }

  //     setRoles(updatedRoles);
  //     const draft = {
  //       roles: updatedRoles,
  //       currentFormData: formData,
  //       timestamp: Date.now(),
  //     };
  //     localStorage.setItem("audition_draft", JSON.stringify(draft));
  //     queryClient.invalidateQueries({ queryKey: ["audition-drafts"] });

  //     toast.success("Draft saved successfully!");
  //   } catch (error) {
  //     console.error("Error saving draft:", error);
  //     toast.error("Failed to save draft completely.");
  //   } finally {
  //     setIsDetailLoading(false);
  //   }
  // };

  if (!projectData) {
    if (isChecking) {
      return (
        <div className="max-w-[1400px] mx-auto mt-6">
          <div className="flex justify-between items-end mb-6">
            <div className="space-y-2">
              <Skeleton className="h-8 w-64" />
              <Skeleton className="h-4 w-96" />
            </div>
            <Skeleton className="h-10 w-40" />
          </div>

          <div className="grid lg:grid-cols-4 gap-6 mt-6">
            <div className="lg:col-span-3 space-y-6">
              {/* Header skeleton matching AuditionCreationHeader */}
              <div className="flex items-start gap-6 bg-white p-6 rounded-xl border border-slate-200">
                <Skeleton className="w-32 h-44 rounded-lg flex-shrink-0" />
                <div className="space-y-4 w-full">
                  <Skeleton className="h-8 w-1/3" />
                  <div className="flex gap-2">
                    <Skeleton className="h-6 w-20" />
                    <Skeleton className="h-6 w-24" />
                    <Skeleton className="h-6 w-16" />
                  </div>
                  <Skeleton className="h-16 w-full" />
                  <div className="grid grid-cols-4 gap-4 pt-4 border-t border-slate-100">
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-full" />
                  </div>
                </div>
              </div>

              {/* Main Content Area Skeleton */}
              <Card>
                <CardHeader className="border-b p-0 bg-slate-50">
                  <div className="flex px-4 pt-4 gap-4">
                    <Skeleton className="h-10 w-32 rounded-t-lg rounded-b-none" />
                    <Skeleton className="h-10 w-32 rounded-t-lg rounded-b-none" />
                    <Skeleton className="h-10 w-32 rounded-t-lg rounded-b-none" />
                  </div>
                </CardHeader>
                <CardContent className="p-6 space-y-8 min-h-[600px]">
                  {/* Mimic accordions */}
                  <div className="space-y-4">
                    <Skeleton className="h-12 w-full rounded-lg" />
                    <div className="grid grid-cols-2 gap-6 pl-4 border-l-2 ml-2 border-slate-100">
                      <Skeleton className="h-16 w-full" />
                      <Skeleton className="h-16 w-full" />
                      <Skeleton className="h-16 w-full" />
                      <Skeleton className="h-16 w-full" />
                    </div>
                  </div>

                  <div className="space-y-4">
                    <Skeleton className="h-12 w-full rounded-lg" />
                    <div className="space-y-4 pl-4 border-l-2 ml-2 border-slate-100">
                      <Skeleton className="h-24 w-full" />
                      <Skeleton className="h-24 w-full" />
                    </div>
                  </div>

                  <div className="space-y-4">
                    <Skeleton className="h-12 w-full rounded-lg" />
                    <div className="grid grid-cols-3 gap-4 pl-4 border-l-2 ml-2 border-slate-100">
                      <Skeleton className="h-12 w-full" />
                      <Skeleton className="h-12 w-full" />
                      <Skeleton className="h-12 w-full" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Sidebar Skeleton */}
            <div className="lg:col-span-1">
              <Card className="h-[800px]">
                <CardHeader className="border-b bg-slate-50">
                  <Skeleton className="h-6 w-32 mb-4" />
                  <Skeleton className="h-10 w-full" />
                </CardHeader>
                <CardContent className="p-4 space-y-4">
                  <Skeleton className="h-24 w-full rounded-xl" />
                  <Skeleton className="h-24 w-full rounded-xl" />
                  <Skeleton className="h-24 w-full rounded-xl" />
                  <Skeleton className="h-24 w-full rounded-xl" />
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="max-w-2xl mx-auto mt-12">
        <Alert className="border-l-4 border-l-amber-500">
          <AlertCircle className="h-5 w-5 text-amber-500" />
          <AlertDescription className="ml-2">
            <p className="font-semibold text-base mb-2">
              Project Setup Required
            </p>
            <p className="text-sm text-muted-foreground">
              Please complete <strong>Project Setup</strong> first to save your
              film details. Then you can create multiple audition roles.
            </p>
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <TooltipProvider>
      <div className="min-h-screen bg-[#F8FAFC] pb-8 relative">
        {/* Sticky Header Section */}
        <div className="sticky top-0 z-[50] bg-[#F8FAFC]/80 backdrop-blur-md pb-4 pt-2 px-6">
          <AuditionCreationHeader projectData={projectData} roles={roles} />
        </div>

        <div className="px-6 font-medium">

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Form */}
            <div className="lg:col-span-2 border">
              <Card className="shadow-sm">
                <CardHeader className="border-b bg-slate-50">
                  <div className="flex items-center w-full justify-between">
                    <div>
                      <CardTitle className="text-xl">
                        {currentRole ? "Edit Role" : "Create New Audition Role"}
                      </CardTitle>
                      <CardDescription className="mt-1">
                        Fill in the details to create a comprehensive casting call
                      </CardDescription>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          resetFormAndUrl();
                          toast.success("Start adding a new role.");
                        }}
                        className="h-9 text-xs bg-blue-600  font-semibold border-slate-300 text-white hover:border-emerald-600  transition-all duration-200 flex items-center gap-1.5"
                      >
                        <Plus className="w-4 h-4" />
                        Add New Role
                      </Button>
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="p-6">
                  {saveError && (
                    <div className="mb-6 p-4 bg-red-50 border border-red-300 rounded-lg flex items-start gap-3">
                      <AlertCircle className="w-5 h-5 text-red-600 mt-0.5 shrink-0" />
                      <div>
                        <h4 className="text-[14px] font-semibold text-red-900">
                          Error Saving Role
                        </h4>
                        <p className="text-[13px] text-red-700 mt-1">{saveError}</p>
                      </div>
                    </div>
                  )}
                  {/* Role Type Selector */}
                  {(() => {
                    const isEditMode = !!currentRole || (!!formData.id && formData.id.includes("-"));
                    return (
                      <div className="mb-6 p-4 bg-blue-50 border border-blue-100 rounded-lg">
                        <Label className="text-sm font-semibold mb-3 block">
                          {"I'm looking for:"}
                        </Label>

                        <div className="grid grid-cols-2 gap-3">
                          <button
                            disabled={isEditMode}
                            onClick={() => {
                              if (isEditMode) return;
                              updateField("roleFor", "Cast");
                              updateField("roleType", "cast_actor");
                            }}
                            className={`p-4 rounded-lg border-2 flex items-center justify-center transition-all ${formData.roleFor === "Cast"
                              ? "border-blue-600 bg-blue-50 shadow-sm"
                              : "border-gray-200 bg-white hover:border-blue-200"
                              } ${isEditMode ? "opacity-60 cursor-not-allowed" : ""}`}
                          >
                            {/* INNER WRAPPER (centered group) */}
                            <div className="flex items-center gap-3 text-left">
                              <Drama
                                className={`w-9 h-9 ${formData.roleFor === "Cast"
                                  ? "text-blue-600"
                                  : "text-gray-400"
                                  }`}
                              />
                              <div>
                                <div className="font-semibold">Cast / Actor</div>
                                <div className="text-xs text-muted-foreground mt-1">
                                  For on-screen talent
                                </div>
                              </div>
                            </div>
                          </button>

                          <button
                            disabled={isEditMode}
                            onClick={() => {
                              if (isEditMode) return;
                              updateField("roleFor", "Crew");
                              updateField("roleType", "crew_technician");
                            }}
                            className={`p-4 rounded-lg border-2 flex items-center justify-center transition-all ${formData.roleFor === "Crew"
                              ? "border-blue-600 bg-blue-50 shadow-sm"
                              : "border-gray-200 bg-white hover:border-blue-200"
                              } ${isEditMode ? "opacity-60 cursor-not-allowed" : ""}`}
                          >
                            {/* INNER WRAPPER (centered group) */}
                            <div className="flex items-center gap-3 text-left">
                              <Clapperboard
                                className={`w-8 h-8 ${formData.roleFor === "Crew"
                                  ? "text-blue-600"
                                  : "text-gray-400"
                                  }`}
                              />
                              <div>
                                <div className="font-semibold">Crew / Technician</div>
                                <div className="text-xs text-muted-foreground mt-1">
                                  For production team
                                </div>
                              </div>
                            </div>
                          </button>
                        </div>
                      </div>
                    );
                  })()}
                  <Separator className="my-6" />
                  {/* Tabbed Interface */}
                  <Tabs
                    value={activeTab}
                    onValueChange={(val) => {
                      if (val !== 'basic' && !validateBasicInfo(true)) {
                        toast.error("Please fill up the basic details first");
                        return;
                      }
                      setActiveTab(val);
                    }}
                  >
                    <TabsList className="flex w-full border-b rounded-none border-slate-200 bg-transparent p-0 mb-8 h-12">
                      <TabsTrigger
                        value="basic"
                        className="flex-1 inline-flex items-center justify-center border-b-2 border-transparent bg-transparent px-4 py-0 h-full text-sm font-semibold text-slate-600 transition-all hover:text-slate-900 data-[state=active]:border-[#4880FF] data-[state=active]:text-[#4880FF] data-[state=active]:bg-transparent data-[state=active]:shadow-none rounded-none focus-visible:ring-0 focus-visible:ring-offset-0 focus:outline-none ring-0 border-t-0 border-x-0"
                      >
                        <Users className="w-4 h-4 mr-2" />
                        Basic info
                      </TabsTrigger>

                      {!isJuniorArtist && (
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <div className="flex-1 flex h-full">
                              <TabsTrigger
                                value="details"
                                className={`w-full inline-flex items-center justify-center border-b-2 border-transparent bg-transparent px-4 py-0 h-full text-sm font-semibold text-slate-600 transition-all hover:text-slate-900 data-[state=active]:border-[#4880FF] data-[state=active]:text-[#4880FF] data-[state=active]:bg-transparent data-[state=active]:shadow-none rounded-none focus-visible:ring-0 focus-visible:ring-offset-0 focus:outline-none ring-0 border-t-0 border-x-0 ${!validateBasicInfo(true) ? 'opacity-50 cursor-not-allowed' : ''}`}
                                disabled={!validateBasicInfo(true)}
                              >
                                <FileText className="w-4 h-4 mr-2" />
                                {formData.roleFor === "Cast" ? "Character Details" : "Crew Details"}
                              </TabsTrigger>
                            </div>
                          </TooltipTrigger>
                          {!validateBasicInfo(true) && (
                            <TooltipContent>
                              <p>Please fill up the basic details first.</p>
                            </TooltipContent>
                          )}
                        </Tooltip>
                      )}

                      <Tooltip>
                        <TooltipTrigger asChild>
                          <div className="flex-1 flex h-full">
                            <TabsTrigger
                              value="audition"
                              className={`w-full inline-flex items-center justify-center border-b-2 border-transparent bg-transparent px-4 py-0 h-full text-sm font-semibold text-slate-600 transition-all hover:text-slate-900 data-[state=active]:border-[#4880FF] data-[state=active]:text-[#4880FF] data-[state=active]:bg-transparent data-[state=active]:shadow-none rounded-none focus-visible:ring-0 focus-visible:ring-offset-0 focus:outline-none ring-0 border-t-0 border-x-0 ${!validateBasicInfo(true) ? 'opacity-50 cursor-not-allowed' : ''}`}
                              disabled={!validateBasicInfo(true)}
                            >
                              <Video className="w-4 h-4 mr-2" />
                              Audition & Production
                            </TabsTrigger>
                          </div>
                        </TooltipTrigger>
                        {!validateBasicInfo(true) && (
                          <TooltipContent>
                            <p>Please fill up the basic details first.</p>
                          </TooltipContent>
                        )}
                      </Tooltip>

                      <Tooltip>
                        <TooltipTrigger asChild>
                          <div className="flex-1 flex h-full">
                            <TabsTrigger
                              value="compensation"
                              className={`w-full inline-flex items-center justify-center border-b-2 border-transparent bg-transparent px-4 py-0 h-full text-sm font-semibold text-slate-600 transition-all hover:text-slate-900 data-[state=active]:border-[#4880FF] data-[state=active]:text-[#4880FF] data-[state=active]:bg-transparent data-[state=active]:shadow-none rounded-none focus-visible:ring-0 focus-visible:ring-offset-0 focus:outline-none ring-0 border-t-0 border-x-0 ${!validateBasicInfo(true) ? 'opacity-50 cursor-not-allowed' : ''}`}
                              disabled={!validateBasicInfo(true)}
                            >
                              <DollarSign className="w-4 h-4 mr-2" />
                              Compensation & Benefits
                            </TabsTrigger>
                          </div>
                        </TooltipTrigger>
                        {!validateBasicInfo(true) && (
                          <TooltipContent>
                            <p>Please fill up the basic details first.</p>
                          </TooltipContent>
                        )}
                      </Tooltip>
                    </TabsList>

                    <ScrollArea className="h-9/12 pr-4 pb-3 overflow-visible">
                      {/* BASIC INFORMATION TAB */}
                      <TabsContent value="basic" className="space-y-2 mt-0">
                        {formData.roleFor === "Cast" ? (
                          <CastBasicInfo
                            formData={formData}
                            updateField={updateField}
                            selectedParentId={selectedParentId}
                            setSelectedParentId={setSelectedParentId}
                            toggleArrayField={toggleArrayField}
                          />
                        ) : (
                          <CrewBasicInfo
                            formData={formData}
                            updateField={updateField}
                            toggleArrayField={toggleArrayField}
                          />
                        )}
                      </TabsContent>

                      {/* DETAILS TAB - For Cast & Crew */}
                      {!isJuniorArtist && (
                        <TabsContent value="details" className="space-y-6 mt-0">
                          {formData.roleFor === "Cast" ? (
                            <CastDetails
                              formData={formData}
                              updateField={updateField}
                              toggleArrayField={toggleArrayField}
                            />
                          ) : (
                            <CrewDetails
                              formData={formData}
                              updateField={updateField}
                              toggleArrayField={toggleArrayField}
                            />
                          )}
                        </TabsContent>
                      )}

                      {/* AUDITION TAB (Combined with Production for Crew) */}
                      <TabsContent
                        value="audition"
                        className="space-y-4 mt-0 overflow-visible mb-2"
                      >
                        <div className="p-4 bg-slate-50 border-l-4 border-l-slate-600 rounded">
                          <div className="flex gap-2">
                            <Video className="w-5 h-5 text-slate-600 shrink-0 mt-0.5" />
                            <div>
                              <p className="font-semibold text-sm">
                                Audition & Production Logistics
                              </p>
                              <p className="text-xs text-muted-foreground mt-1">
                                Manage audition schedules, submission requirements,
                                and production dates for this role
                              </p>
                            </div>
                          </div>
                        </div>
                        <Accordion type="multiple" value={openSections} onValueChange={setOpenSections} className="w-full space-y-4">
                          <AuditionDetails
                            formData={formData}
                            updateField={updateField}
                            toggleArrayField={toggleArrayField}
                            roleFor={formData.roleFor}
                          />
                          <ProductionDetails
                            formData={formData}
                            updateField={updateField}
                            toggleArrayField={toggleArrayField}
                            roleFor={formData.roleFor}
                          />
                        </Accordion>
                      </TabsContent>

                      {/* PRODUCTION TAB (Only for Cast) */}
                      {/* {formData.roleFor === "Cast" && (
                    <TabsContent value="production" className="space-y-6 mt-0">
                      <ProductionDetails
                        formData={formData}
                        updateField={updateField}
                        toggleArrayField={toggleArrayField}
                        roleFor={formData.roleFor}
                      />
                    </TabsContent>
                  )} */}

                      {/* COMPENSATION TAB */}
                      <TabsContent
                        value="compensation"
                        className="space-y-6 mt-0 mb-2"
                      >
                        <CompensationDetails
                          setPaymentTypes={setPaymentTypes}
                          paymentTypes={paymentTypes}
                          formData={formData}
                          updateField={updateField}
                          toggleArrayField={toggleArrayField}
                          roleFor={formData.roleFor}
                        />
                      </TabsContent>

                      {/* LEGAL TAB - Only for Cast */}
                      {formData.roleFor === "Cast" && (
                        <TabsContent value="legal" className="space-y-6 mt-0">
                          <LegalDetails
                            formData={formData}
                            updateField={updateField}
                            toggleArrayField={toggleArrayField}
                          />
                        </TabsContent>
                      )}
                    </ScrollArea>
                  </Tabs>
                  {/* Action Buttons */}
                  <div className="flex gap-3 mt-6 pt-6 border-t">
                    {currentRole ? (
                      <Button onClick={handleSaveAndContinue} className="w-full bg-[#4880FF] hover:bg-[#3a66cc]">
                        {getNextTab(activeTab, formData.roleFor) ? (
                          <><Plus className="w-4 h-4 mr-2" /> Save & Continue</>
                        ) : (
                          <><CheckCircle2 className="w-4 h-4 mr-2" /> Update Role</>
                        )}
                      </Button>
                    ) : (
                      <Button onClick={handleSaveAndContinue} className="w-full bg-[#4880FF] hover:bg-[#3a66cc]">
                        {getNextTab(activeTab, formData.roleFor) ? (
                          <><Plus className="w-4 h-4 mr-2" /> Save & Continue</>
                        ) : (
                          <><Plus className="w-4 h-4 mr-2" /> Add Role to List</>
                        )}
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Roles Sidebar */}
            <div className="lg:col-span-1">
              <RolesSidebar
                roles={roles}
                isLoading={isLoadingDrafts}
                onEdit={handleEditRole}
                onDelete={handleDeleteRole}
                onDuplicate={handleDuplicateRole}
                onPublish={handlePublishAll}
                pagination={draftsPagination}
                onPageChange={setRolesPage}
                characterTypes={characterTypes}
              />
            </div>
          </div>
        </div>
        <BackdropLoader show={isDetailLoading} message={loadingMessage} />
      </div>
    </TooltipProvider>
  );
}

