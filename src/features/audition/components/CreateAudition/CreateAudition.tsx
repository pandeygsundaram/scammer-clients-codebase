"use client";

import { useState, useEffect, useRef } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Users,
  Briefcase,
  FileText,
  Video,
  Calendar,
  MapPin,
  DollarSign,
  Shield,
  Info,
  Plus,
  Trash2,
  Edit,
  Copy,
  Send,
  Save,
  Film,
  AlertCircle,
  CheckCircle2,
  Clock,
  Camera,
  Clapperboard,
  Star,
  Award,
  Heart,
  Zap,
  Drama,
} from "lucide-react";
import { useAuditionStore } from "@/store/useAuditionStore";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api/client";
import AuditionDetails from "./AuditionDetails";
import CastDetails from "./CastDetails";
import ProductionDetails from "./ProductionDetails";
import CompensationDetails from "./CompensationDetails";
import LegalDetails from "./LegalDetails";
import RolesSidebar from "./RolesSidebar";
import CrewDetails from "./CrewDetails";
import CastBasicInfo from "./CastBasicInfo";
import CrewBasicInfo from "./CrewBasicInfo";
import { RoleType } from "../../lib";
import { prepareAuditionFormData } from "@/features/audition/lib/utils/audition";
import AuditionCreationHeader from "./AuditionCreationHeader";
import { normalizeAuditionResponse } from "@/hooks/audition";
import toast from "react-hot-toast";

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
};

// ======================== END ENUM CONSTANTS ========================

// Role Data Interface
export interface RoleData {
  id: string;
  roleFor: "Cast" | "Crew";
  paymentBasis: any;

  // BASIC INFORMATION
  characterName?: string;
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
  auditionMapLink: any;
  shootingMapLink: any;
  callSheetStartTime: any;
  callSheetEndTime: any;
  shootingPinCode: any;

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
  dialectAccent?: string[];
  actingSkills?: string[];
  physicalSkills?: string[];
  musicalSkills?: string[];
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
  previousWorkType?: string[];
  portfolioShowreelRequired?: boolean;
  imdbRequired?: boolean;
  representationStatus?: string;

  // CREW POSITION DETAILS
  position?: string;
  department?: string;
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
  productionBudget?: string;
  shootingFormat?: string;
  shootingLocation?: string;
  shootingCity?: string;
  shootingCountry?: string;
  travelRequired?: string[];
  shootingStartDate?: string;
  shootingEndDate?: string;
  totalShootDays?: number;
  workDaysPerWeek?: string;
  estimatedWrapDate?: string;
  shootingAddress?: string;
  shootingState?: string;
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
  const [paymentTypes, setPaymentTypes] = useState<any[]>([]);

  const [activeTab, setActiveTab] = useState("basic");
  const store = useAuditionStore();
  const selectedMovie = initialMovie || store.selectedMovie;
  const auditionMode = initialAuditionMode || store.auditionMode;
  const [selectedParentId, setSelectedParentId] = useState<string>("");

  useEffect(() => {
    setProjectData(selectedMovie);
    console.log("Selected Movie in CreateAudition:", selectedMovie);
  }, [selectedMovie]);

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

    characterName: "",
    roleType: "cast_actor",
    role_category: null,

    gstBillRequired: "",
    tdsApplicable: "",

    gender: "",
    ageRangeMin: 0,
    ageRangeMax: 0,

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
    dialectAccent: [],
    actingSkills: [],
    physicalSkills: [],
    musicalSkills: [],
    otherTalents: "",

    juniorArtistGroups: [],

    experienceLevel: "",
    trainingRequired: "",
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
    shootingPinCode: "",
    shootingMapLink: "",
    callSheetStartTime: "",
    callSheetEndTime: "",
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

  const { data: auditionData } = useQuery({
    queryKey: ["audition-edit", auditionMode.id],
    queryFn: async () => {
      const res: any = await api.get(`/audition-projects/audition/${auditionMode.id}`);
      return normalizeAuditionResponse(res.data || res);
    },
    enabled: !!auditionMode.status && !!auditionMode.id,
  });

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
      }));
      lastPrefilledAuditionId.current = auditionMode.id;
    }
  }, [auditionData, auditionMode.id]);

  // console.log("FORM DATA", formData);

  const JUNIOR_ARTIST_ROLE_CATEGORY_ID = "72bd52ae-5853-4337-ab5f-c65632a38106";

  const isJuniorArtist =
    formData.roleFor === "Cast" &&
    formData.role_category === JUNIOR_ARTIST_ROLE_CATEGORY_ID;

  useEffect(() => {
    if (formData.role_category === JUNIOR_ARTIST_ROLE_CATEGORY_ID) {
      setFormData((prev) => ({
        ...prev,
        gender: "",
        ageRangeMin: 0,
        ageRangeMax: 0,
        heightMin: "",
        heightMax: "",
        actingSkills: [],
        physicalSkills: [],
        intimacyLevel: "",
        nudityLevel: "",
      }));
    }
  }, [formData.role_category]);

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

  const handleAddRole = () => {
    const newRole = { ...formData, id: Date.now().toString() };
    setRoles((prev) => [...prev, newRole]);
    setFormData(emptyRole);
    setActiveTab("basic");
  };

  const handleEditRole = (role: RoleData) => {
    setCurrentRole(role);
    setFormData(role);
  };

  const handleUpdateRole = () => {
    if (!currentRole) return;
    setRoles((prev) =>
      prev.map((r) =>
        r.id === currentRole.id ? { ...formData, id: currentRole.id } : r,
      ),
    );
    setCurrentRole(null);
    setFormData(emptyRole);
    setActiveTab("basic");
  };

  const handleDeleteRole = (id: string) => {
    setRoles((prev) => prev.filter((r) => r.id !== id));
  };

  const handleDuplicateRole = (role: RoleData) => {
    const duplicated = {
      ...role,
      id: Date.now().toString(),
      characterName: role.characterName ? `${role.characterName} (Copy)` : "",
      position: role.position ? `${role.position} (Copy)` : "",
    };
    setRoles((prev) => [...prev, duplicated]);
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

      // Publish each role
      for (let i = 0; i < roles.length; i++) {
        const role = roles[i];
        const formData = prepareAuditionFormData(role, projectId);

        try {
          const response: any = await api.uploadFile(
            "/audition-projects/audition/",
            formData,
          );

          console.log("res", response);
        } catch (error: any) {
          const erd = error.response?.data || error.data;
          console.log("res-error  ", erd);
          console.error(`Failed to publish role ${i + 1}:`, error);
          throw { i, erd, message: error.message };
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

  const handleSaveDraft = () => {
    const draft = { ...formData, id: Date.now().toString() };
    localStorage.setItem("audition_draft", JSON.stringify(draft));
    alert("Draft saved successfully!");
  };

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
    <div className="min-h-screen bg-[#F8FAFC] pb-24 relative">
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
              <div className="flex items-center  w-full justify-between">
                <div>
                  <CardTitle className="text-xl">
                    {currentRole ? "Edit Role" : "Create New Audition Role"}
                  </CardTitle>
                  <CardDescription className="mt-1">
                    Fill in the details to create a comprehensive casting call
                  </CardDescription>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={handleSaveDraft}>
                    <Save className="w-4 h-4 mr-2" />
                    Save Draft
                  </Button>
                </div>
              </div>
            </CardHeader>

            <CardContent className="p-6">
              {/* Role Type Selector */}
              <div className="mb-6 p-4 bg-blue-50 border border-blue-100 rounded-lg">
                <Label className="text-sm font-semibold mb-3 block">
                  {"I'm looking for:"}
                </Label>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => {
                      updateField("roleFor", "Cast");
                      updateField("roleType", "cast_actor");
                    }}
                    className={`p-4 rounded-lg border-2 flex items-center justify-center transition-all ${
                      formData.roleFor === "Cast"
                        ? "border-blue-600 bg-blue-50 shadow-sm"
                        : "border-gray-200 bg-white hover:border-blue-200"
                    }`}
                  >
                    {/* INNER WRAPPER (centered group) */}
                    <div className="flex items-center gap-3 text-left">
                      <Drama
                        className={`w-9 h-9 ${
                          formData.roleFor === "Cast"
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
                    onClick={() => {
                      updateField("roleFor", "Crew");
                      updateField("roleType", "crew_technician");
                    }}
                    className={`p-4 rounded-lg border-2 flex items-center justify-center transition-all ${
                      formData.roleFor === "Crew"
                        ? "border-blue-600 bg-blue-50 shadow-sm"
                        : "border-gray-200 bg-white hover:border-blue-200"
                    }`}
                  >
                    {/* INNER WRAPPER (centered group) */}
                    <div className="flex items-center gap-3 text-left">
                      <Clapperboard
                        className={`w-8 h-8 ${
                          formData.roleFor === "Crew"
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
              <Separator className="my-6" />
              {/* Tabbed Interface */}
              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="flex w-full border-b rounded-none border-slate-200 bg-transparent p-0 mb-8">
                  <TabsTrigger
                    value="basic"
                    className="flex-1 inline-flex items-center justify-center border-b-2 border-transparent bg-transparent px-4 py-3 text-sm font-semibold text-slate-600 transition-all hover:text-slate-900 data-[state=active]:border-[#4880FF] data-[state=active]:text-[#4880FF] data-[state=active]:bg-transparent data-[state=active]:shadow-none rounded-none focus-visible:ring-0 focus-visible:ring-offset-0 focus:outline-none ring-0 border-t-0 border-x-0"
                  >
                    <Users className="w-4 h-4 mr-2" />
                    Basic info
                  </TabsTrigger>

                  {!isJuniorArtist && (
                    <TabsTrigger
                      value="details"
                      className="flex-1 inline-flex items-center justify-center border-b-2 border-transparent bg-transparent px-4 py-3 text-sm font-semibold text-slate-600 transition-all hover:text-slate-900 data-[state=active]:border-[#4880FF] data-[state=active]:text-[#4880FF] data-[state=active]:bg-transparent data-[state=active]:shadow-none rounded-none focus-visible:ring-0 focus-visible:ring-offset-0 focus:outline-none ring-0 border-t-0 border-x-0"
                    >
                      <FileText className="w-4 h-4 mr-2" />
                      {formData.roleFor === "Cast" ? "Character Details" : " Details"}
                    </TabsTrigger>
                  )}

                  <TabsTrigger
                    value="audition"
                    className="flex-1 inline-flex items-center justify-center border-b-2 border-transparent bg-transparent px-4 py-3 text-sm font-semibold text-slate-600 transition-all hover:text-slate-900 data-[state=active]:border-[#4880FF] data-[state=active]:text-[#4880FF] data-[state=active]:bg-transparent data-[state=active]:shadow-none rounded-none focus-visible:ring-0 focus-visible:ring-offset-0 focus:outline-none ring-0 border-t-0 border-x-0"
                  >
                    <Video className="w-4 h-4 mr-2" />
                    Audition & Production
                  </TabsTrigger>

                  <TabsTrigger
                    value="compensation"
                    className="flex-1 inline-flex items-center justify-center border-b-2 border-transparent bg-transparent px-4 py-3 text-sm font-semibold text-slate-600 transition-all hover:text-slate-900 data-[state=active]:border-[#4880FF] data-[state=active]:text-[#4880FF] data-[state=active]:bg-transparent data-[state=active]:shadow-none rounded-none focus-visible:ring-0 focus-visible:ring-offset-0 focus:outline-none ring-0 border-t-0 border-x-0"
                  >
                    <DollarSign className="w-4 h-4 mr-2" />
                    Compensation
                  </TabsTrigger>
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
          />
        </div>
      </div>
    </div>

      {/* FIXED BOTTOM FOOTER */}
      <div className="fixed bottom-0 left-0 right-0 z-[60] bg-white border-t border-zinc-200 px-6 py-4 shadow-[0_-4px_12px_rgba(0,0,0,0.05)]">
        <div className="max-w-[1400px] mx-auto flex gap-4">
          <Button
            variant="outline"
            onClick={handleSaveDraft}
            className="flex-1 h-12 text-sm font-bold border-zinc-200 text-zinc-600 hover:bg-zinc-50 rounded-xl transition-all"
          >
            <Save className="w-4 h-4 mr-2" />
            Save Draft
          </Button>

          <Button
            variant="outline"
            className="flex-1 h-12 text-sm font-bold border-zinc-200 text-zinc-600 hover:bg-zinc-50 rounded-xl transition-all"
          >
            <Camera className="w-4 h-4 mr-2" />
            Preview
          </Button>

          <Button
            variant="outline"
            onClick={() => {
              if (currentRole) {
                setCurrentRole(null);
                setFormData(emptyRole);
              }
            }}
            className="flex-1 h-12 text-sm font-bold border-zinc-200 text-zinc-600 hover:bg-zinc-50 rounded-xl transition-all"
          >
            Cancel
          </Button>

          <Button
            onClick={currentRole ? handleUpdateRole : handleAddRole}
            className="flex-1 h-12 text-sm font-bold bg-[#4880FF] hover:bg-[#3b6ae0] text-white rounded-xl shadow-md transition-all"
          >
            {currentRole ? (
              <><CheckCircle2 className="w-4 h-4 mr-2" /> Update Role</>
            ) : (
              <><Plus className="w-4 h-4 mr-2" /> Save & Continue</>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}

