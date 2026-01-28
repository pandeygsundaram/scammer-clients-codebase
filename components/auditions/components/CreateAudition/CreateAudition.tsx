"use client";

import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Textarea } from "../ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import { Checkbox } from "../ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
import { ScrollArea } from "../ui/scroll-area";
import { Separator } from "../ui/separator";
import { Alert, AlertDescription } from "../ui/alert";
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
} from "lucide-react";
// import { getSavedProjectData, type ProjectData } from "../ProjectSetup";
import { useAppSelector } from "@/shared/store/hooks";
import { api } from "@/shared/lib/api/client";
import AuditionDetails from "./AuditionDetails";
import CastDetails from "./CastDetails";
import ProductionDetails from "./ProductionDetails";
import CompensationDetails from "./CompensationDetails";
import LegalDetails from "./LegalDetails";
import RolesSidebar from "./RolesSidebar";
import CastBasicInfo from "./CastBasicInfo";
import CrewBasicInfo from "./CrewBasicInfo";
import { RoleType } from "../../lib";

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
interface RoleData {
  id: string;
  roleFor: "Cast" | "Crew";
  paymentBasis: any;

  // BASIC INFORMATION
  characterName?: string;
  roleType?: string;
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
  numberOfOpenings?: number;
  reportingTo?: string;
  teamSize?: string;
  technicalRequirements?: string;
  softwareTools?: string[];
  otherSoftwares?: string[];
  equipmentAccess?: string;
  certifications?: string[];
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
  selfTapeDeadline?: string;
  advancePayment?: string;
  selfTapeSpecs?: {
    videoFormat?: string;
    maxLength?: string;
    slateRequired?: boolean;
    backgroundType?: string;
    uploadPlatform?: string;
  };
  auditionSides?: string;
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

  // CAREER BENEFITS
  creditType?: string[];
  creditPosition?: string;
  copyOfWork?: boolean;
  festivalSubmission?: boolean;
  mentorshipOpportunities?: boolean;
  networkingEvents?: boolean;
  continuingEducation?: boolean;

  // INTERNSHIP/LEARNING (if applicable)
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

export default function CreateAuditionExpert() {
  const [projectData, setProjectData] = useState<any>(null);
  const [roles, setRoles] = useState<RoleData[]>([]);
  const [currentRole, setCurrentRole] = useState<RoleData | null>(null);
  const [paymentTypes, setPaymentTypes] = useState<any[]>([]);

  const [activeTab, setActiveTab] = useState("basic");
  const { selectedMovie } = useAppSelector((state: any) => state.audition);

  useEffect(() => {
    setProjectData(selectedMovie);
    console.log("Selected Movie in CreateAudition:", selectedMovie);
  }, []);

  const emptyRole: RoleData = {
    id: "",
    roleFor: "Cast",
    characterName: "",
    roleType: "cast_actor",
    role_category: null,
    paymentBasis: null,
    gstBillRequired: "",
    gender: "",
    ageRangeMin: 0,
    ageRangeMax: 0,
    characterDescription: "",
    characterType: "0",
    dialogueType: "0",
    overtimeRate: "",
    holidayRate: "",
    ratePer: {},
    experienceLevel: "",
    auditionFormat: "0",
    auditionLocation: "",
    paymentSchedule: "0",
    unionAffiliation: "0",
    compensationType: null,
    rateNegotiable: true,
    wardrobeProvided: true,
    makeupHairProvided: true,
    whatToBring: [],
    tdsApplicable: "",
    advancePayment: "",
    submissionMethod: [],
    usageRights: [],
    territory: [],
    creditType: [],
    covidCompliance: [],
    actingSkills: [],
    physicalSkills: [],
    musicalSkills: [],
    perDiem: "",
    otherSoftwares: [],
    certifications: [],
    previousWorkType: [],
    build: [],
    skinTone: [],
    ethnicity: [],
    hairColor: [],
    eyeColor: [],
    languageFluency: [],
    dialectAccent: [],
    travelRequired: [],
    selfTapeSpecs: {},
  };

  const [formData, setFormData] = useState<RoleData>(emptyRole);

  // useEffect(() => {
  //   const savedProject = getSavedProjectData();
  //   setProjectData(savedProject);
  // }, []);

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

  // Add this function before the component definition

  /**
   * Convert form data to FormData object for API submission
   * Handles both Cast and Crew roles with their specific field mappings
   */
  function prepareAuditionFormData(
    role: RoleData,
    projectId: string,
  ): FormData {
    const formData = new FormData();
    // const ID = selectedMovie?.movie?.id;
    // Common fields for both Cast and Crew
    formData.append("project_setup", projectId);
    formData.append("type", role.roleType || "cast_actor");

    if (role.roleFor === "Crew") {
      // ===== CREW SPECIFIC FIELDS =====
      if (role.department) formData.append("subdepartment", role.department);
      if (role.position) formData.append("title", role.position);
      if (role.yearsExperience)
        formData.append("experience_level", role.yearsExperience);
      if (role.numberOfOpenings)
        formData.append("num_of_opening", role.numberOfOpenings.toString());
      if (role.technicalRequirements)
        formData.append("description", role.technicalRequirements);

      // Software requirements (array)
      if (role.softwareTools && role.softwareTools.length > 0) {
        role.softwareTools.forEach((tool, index) => {
          console.log("Appending software tool:", tool);
          formData.append(`software_requirements[${index}]`, tool);
        });
      }

      if (role.otherSoftwares?.some((t) => typeof t === "string"))
        formData.append("other_softwares", role.otherSoftwares.join(", "));
      if (role.equipmentAccess)
        formData.append("equipments", role.equipmentAccess);

      // Audition Details
      if (role.auditionFormat)
        formData.append("audition_format", role.auditionFormat);
      if (role.auditionLocation)
        formData.append("audition_location", role.auditionLocation);
      if (role.auditionStartDate)
        formData.append("audition_start_date", role.auditionStartDate);
      if (role.auditionEndDate)
        formData.append("audition_end_date", role.auditionEndDate);
      if (role.callbackDate)
        formData.append("callback_date", role.callbackDate);

      // Production Details
      if (role.shootingCity)
        formData.append("shooting_city", role.shootingCity);
      if (role.shootingCountry)
        formData.append("shooting_country", role.shootingCountry);
      if (role.shootingLocation)
        formData.append("location_info", role.shootingLocation);

      // Travel options (array)
      if (role.travelRequired && role.travelRequired.length > 0) {
        role.travelRequired.forEach((travel, index) => {
          formData.append(`travel_option[${index}]`, travel);
        });
      }

      if (role.shootingStartDate)
        formData.append("shooting_start_date", role.shootingStartDate);
      if (role.shootingEndDate)
        formData.append("shooting_end_date", role.shootingEndDate);
      if (role.totalShootDays)
        formData.append("total_days", role.totalShootDays.toString());

      // Payment Details
      appendPaymentData(formData, role, "crew_technician");
    } else {
      // ===== CAST SPECIFIC FIELDS =====
      if (role.role_category)
        formData.append("role_category", role.role_category);
      if (role.characterName) formData.append("title", role.characterName);
      if (role.gender) formData.append("gender", role.gender.toLowerCase());
      if (role.ageRangeMin)
        formData.append("age_from", role.ageRangeMin.toString());
      if (role.ageRangeMax)
        formData.append("age_to", role.ageRangeMax.toString());
      if (role.characterDescription)
        formData.append("description", role.characterDescription);

      // Character Info
      if (role.characterArc)
        formData.append("character_info[character_arc]", role.characterArc);
      if (role.sceneCount)
        formData.append("character_info[scenes]", role.sceneCount);
      if (role.relationshipToProtagonist)
        formData.append(
          "character_info[main_char_relation]",
          role.relationshipToProtagonist,
        );
      if (role.characterType)
        formData.append("character_info[character_type]", role.characterType);
      if (role.dialogueType)
        formData.append("character_info[dialogue_amount]", role.dialogueType);

      // Physical Attributes
      if (role.heightMin)
        formData.append("physical_attributes[height_min]", role.heightMin);
      if (role.heightMax)
        formData.append("physical_attributes[height_max]", role.heightMax);
      if (role.weightRequirement)
        formData.append(
          "physical_attributes[weight_build_note]",
          role.weightRequirement,
        );

      // Body type array
      if (role.build && role.build.length > 0) {
        role.build.forEach((item, index) => {
          formData.append(`physical_attributes[body_type][${index}]`, item);
        });
      }

      // Skin tone array
      if (role.skinTone && role.skinTone.length > 0) {
        role.skinTone.forEach((item, index) => {
          formData.append(`physical_attributes[skin_tone][${index}]`, item);
        });
      }

      // Ethnicity array
      if (role.ethnicity && role.ethnicity.length > 0) {
        role.ethnicity.forEach((item: any, index) => {
          formData.append(`physical_attributes[ethnicity][${index}]`, item.id);
        });
      }

      if (role.hairType)
        formData.append("physical_attributes[hair_type]", role.hairType);
      if (role.facialHair)
        formData.append("physical_attributes[hair_facial]", role.facialHair);
      if (role.distinctiveFeatures)
        formData.append(
          "physical_attributes[distinctive_feature]",
          role.distinctiveFeatures,
        );

      // Skill Requirements
      if (role.languageFluency && role.languageFluency.length > 0) {
        role.languageFluency.forEach((lang, index) => {
          formData.append(
            `skill_requirements[language_skills][${index}]`,
            lang,
          );
        });
      }

      if (role.actingSkills && role.actingSkills.length > 0) {
        role.actingSkills.forEach((skill, index) => {
          formData.append(`skill_requirements[acting_skills][${index}]`, skill);
        });
      }

      if (role.physicalSkills && role.physicalSkills.length > 0) {
        role.physicalSkills.forEach((skill, index) => {
          formData.append(
            `skill_requirements[physical_skills][${index}]`,
            skill,
          );
        });
      }

      if (role.musicalSkills && role.musicalSkills.length > 0) {
        role.musicalSkills.forEach((skill, index) => {
          formData.append(
            `skill_requirements[musical_skills][${index}]`,
            skill,
          );
        });
      }

      if (role.otherTalents)
        formData.append("skill_requirements[other_talents]", role.otherTalents);

      // Experience Requirements
      if (role.experienceLevel)
        formData.append(
          "experience_requirements[experience_level]",
          role.experienceLevel,
        );
      if (role.trainingRequired)
        formData.append(
          "experience_requirements[training]",
          role.trainingRequired,
        );

      if (role.previousWorkType && role.previousWorkType.length > 0) {
        role.previousWorkType.forEach((type, index) => {
          formData.append(`experience_requirements[work_type][${index}]`, type);
        });
      }

      // Union & Legal
      if (role.unionAffiliation)
        formData.append("union_affiliation", role.unionAffiliation);
      if (role.unionJurisdiction)
        formData.append("union_jurisdiction", role.unionJurisdiction);
      if (role.unionWaiver) formData.append("open_to_non_union_member", "true");

      // Content Requirements
      if (role.intimacyLevel)
        formData.append(
          "content_requirements[intimacy_level]",
          role.intimacyLevel,
        );
      if (role.nudityLevel)
        formData.append("content_requirements[nudity_level]", role.nudityLevel);
      if (role.intimacyCoordinator)
        formData.append("content_requirements[intimacy_coordination]", "true");
      if (role.specialEffects)
        formData.append("content_requirements[special_effect]", "true");
      if (role.sensitiveContent)
        formData.append(
          "content_requirements[sensitive_content]",
          role.sensitiveContent,
        );

      // Audition Details
      if (role.auditionFormat)
        formData.append("audition_format", role.auditionFormat);
      if (role.auditionStartDate)
        formData.append("audition_start_date", role.auditionStartDate);
      if (role.auditionEndDate)
        formData.append("audition_end_date", role.auditionEndDate);
      if (role.callbackDate)
        formData.append("callback_date", role.callbackDate);
      if (role.auditionLocation)
        formData.append("audition_address", role.auditionLocation);

      // Additional audition fields
      if (role.shootingCity)
        formData.append("audition_city", role.shootingCity);
      if (role.preparationMaterial)
        formData.append("what_to_prepare", role.preparationMaterial);

      // Production Details
      if (role.shootingStartDate)
        formData.append("shooting_start_date", role.shootingStartDate);
      if (role.shootingEndDate)
        formData.append("shooting_end_date", role.shootingEndDate);
      if (role.totalShootDays)
        formData.append("total_days", role.totalShootDays.toString());
      if (role.shootingCity)
        formData.append("shooting_city", role.shootingCity);
      if (role.shootingCountry)
        formData.append("shooting_country", role.shootingCountry);
      if (role.shootingLocation)
        formData.append("location_info", role.shootingLocation);

      // Payment Details
      appendPaymentData(formData, role, "cast_actor");
    }

    return formData;
  }

  /**
   * Append payment data to FormData object
   */
  function appendPaymentData(
    formData: FormData,
    role: RoleData,
    roleType: "cast_actor" | "crew_technician",
  ): void {
    if (role.paymentBasis)
      formData.append("payment[payment_basis]", role.paymentBasis);
    if (role.compensationType)
      formData.append("payment[payment_type]", role.compensationType.id);
    if (role.rateAmount)
      formData.append("payment[total_amount]", role.rateAmount);
    if (role.advancePayment)
      formData.append("payment[advance_payment]", role.advancePayment);
    if (role.paymentSchedule)
      formData.append("payment[balance_payment]", role.paymentSchedule);

    if (roleType === "cast_actor") {
      if (role.overtimeRate)
        formData.append("payment[over_time_rate]", role.overtimeRate);
      if (role.holidayRate)
        formData.append("payment[holiday_rate]", role.holidayRate);
    }

    if (role.rateNegotiable)
      formData.append("payment[rate_negotiable]", "true");
    if (role.tdsApplicable) formData.append("payment[tds_applicable]", "true");
    if (role.gstBillRequired)
      formData.append("payment[gst_bill_required]", "true");
    if (role.paymentNotes)
      formData.append("payment[payment_description]", role.paymentNotes);

    if (role.perDiem) {
      formData.append("payment[travel_allowances]", role.perDiem);
      if (role.perDiemAmount)
        formData.append(
          "payment[travel_allowances_amount]",
          role.perDiemAmount,
        );
    }

    if (role.meals) formData.append("payment[food_on_set]", role.meals);
    if (role.transportation)
      formData.append("payment[transport]", role.transportation);
    if (role.accommodation)
      formData.append("payment[accommodation]", role.accommodation);
    if (role.travelExpenses)
      formData.append("payment[out_station_travel_covered]", "true");
    if (role.insuranceProvided)
      formData.append("payment[insurance_provided]", "true");

    if (roleType === "cast_actor") {
      if (role.internshipDuration)
        formData.append(
          "payment[internship_duration]",
          role.internshipDuration,
        );
      if (role.learningObjectives)
        formData.append("payment[learning_objective]", role.learningObjectives);
      if (role.supervision)
        formData.append("payment[mentorship]", role.supervision);
      if (role.certificateProvided)
        formData.append("payment[certificate_provided]", "true");
      if (role.collegeCredit)
        formData.append("payment[college_credit_available]", "true");
    }
  }

  // Update the handlePublishAll function in the main component

  const handlePublishAll = async () => {
    if (roles.length === 0) {
      alert("No roles to publish!");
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
        alert("Project ID not found!");
        return;
      }

      // Publish each role
      for (let i = 0; i < roles.length; i++) {
        const role = roles[i];
        const formData = prepareAuditionFormData(role, projectId);

        try {
          const response = await api.uploadFile(
            "/audition-projects/audition/",
            formData,
          );

          console.log(`Role ${i + 1} published successfully:`, response);
        } catch (error) {
          console.error(`Failed to publish role ${i + 1}:`, error);
          throw error;
        }
      }

      // Success
      alert(`Successfully published ${roles.length} audition(s)!`);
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
      alert(`Error publishing auditions: ${error.message}`);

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

  const handleSaveDraft = () => {
    const draft = { ...formData, id: Date.now().toString() };
    localStorage.setItem("audition_draft", JSON.stringify(draft));
    alert("Draft saved successfully!");
  };

  if (!projectData) {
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

  console.log("Rendering CreateAudition with projectData:", formData);

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="bg-gradient-to-br from-white via-slate-50/30 to-white rounded-xl shadow-md border border-slate-200/60 overflow-hidden">
        <div className="grid grid-cols-12 gap-0">
          {/* LEFT: Film Poster Section */}
          <div className="col-span-2 bg-gradient-to-br from-slate-900 to-slate-800 relative overflow-hidden min-h-[240px]">
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent z-10"></div>

            {projectData.image ? (
              <div className="h-full w-full relative">
                <img
                  src={projectData?.image}
                  alt={projectData?.movie?.title}
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent z-10"></div>
              </div>
            ) : (
              <div className="h-full w-full flex flex-col items-center justify-center p-4 relative z-20">
                <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center mb-3 shadow-xl">
                  <Film className="w-7 h-7 text-white" />
                </div>
                <div className="text-center">
                  <div className="text-white/90 font-medium text-[11px] mb-0.5">
                    Poster
                  </div>
                  <div className="text-white/50 text-[10px]">No image</div>
                </div>
              </div>
            )}

            {/* Roles Counter Badge - Overlay on Poster */}
            <div className="absolute bottom-3 left-3 right-3 z-20">
              <div className="bg-white/95 backdrop-blur-md rounded-lg p-2.5 shadow-xl border border-white/20">
                <div className="text-center">
                  <div className="text-[10px] font-semibold text-slate-500 uppercase tracking-wide mb-0.5">
                    Roles
                  </div>
                  <div className="text-xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                    {roles.length}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT: Project Details Section */}
          <div className="col-span-10 p-5">
            {/* Title & Primary Info */}
            <div>
              <div className="mb-3">
                <h1 className="text-xl font-bold text-slate-900 mb-2 leading-tight">
                  {projectData?.movie?.title}
                </h1>

                {/* Metadata Pills */}
                <div className="flex flex-wrap gap-1.5 mb-3">
                  <Badge className="bg-gradient-to-r from-blue-500 to-blue-600 text-white border-0 px-2 py-0.5 text-[10px] font-semibold">
                    <Film className="w-2.5 h-2.5 mr-1" />
                    {projectData?.project_type?.name}
                  </Badge>
                  <Badge className="bg-gradient-to-r from-purple-500 to-purple-600 text-white border-0 px-2 py-0.5 text-[10px] font-semibold">
                    <Clapperboard className="w-2.5 h-2.5 mr-1" />
                    {projectData?.status}
                  </Badge>
                  {projectData.category?.map((industry: any) => (
                    <Badge
                      key={industry.id}
                      className="bg-gradient-to-r from-emerald-500 to-emerald-600 text-white border-0 px-2 py-0.5 text-[10px] font-semibold"
                    >
                      <Star className="w-2.5 h-2.5 mr-1" />
                      {industry.name}
                    </Badge>
                  ))}
                  {projectData.language?.map((lang: any) => (
                    <Badge
                      key={lang.id}
                      className="bg-gradient-to-r from-amber-500 to-amber-600 text-white border-0 px-2 py-0.5 text-[10px] font-semibold"
                    >
                      {lang.name}
                    </Badge>
                  ))}
                </div>
              </div>

              {/* Description */}
              <p className="text-[13px] text-slate-600 leading-relaxed mb-3">
                {projectData.description?.substring(0, 180)}
                {projectData.description &&
                  projectData.description.length > 180 &&
                  "..."}
              </p>

              {/* Production Details Grid */}
              <div className="grid grid-cols-3 gap-3 mb-3">
                {projectData.productionHouse && (
                  <div className="bg-slate-50/80 rounded-lg p-2.5 border border-slate-200/60">
                    <div className="text-[10px] font-semibold text-slate-500 uppercase tracking-wide mb-0.5">
                      Production
                    </div>
                    <div className="text-[12px] font-semibold text-slate-900 truncate">
                      {projectData.productionHouse}
                    </div>
                  </div>
                )}
                {projectData.directorName && (
                  <div className="bg-slate-50/80 rounded-lg p-2.5 border border-slate-200/60">
                    <div className="text-[10px] font-semibold text-slate-500 uppercase tracking-wide mb-0.5">
                      Director
                    </div>
                    <div className="text-[12px] font-semibold text-slate-900 truncate">
                      {projectData.directorName}
                    </div>
                  </div>
                )}
                {projectData.producerName && (
                  <div className="bg-slate-50/80 rounded-lg p-2.5 border border-slate-200/60">
                    <div className="text-[10px] font-semibold text-slate-500 uppercase tracking-wide mb-0.5">
                      Producer
                    </div>
                    <div className="text-[12px] font-semibold text-slate-900 truncate">
                      {projectData.producerName}
                    </div>
                  </div>
                )}
              </div>

              {/* Genres Row */}
              {projectData.genre && projectData.genre.length > 0 && (
                <div className="pt-3 border-t border-slate-200/60">
                  <div className="text-[10px] font-semibold text-slate-500 uppercase tracking-wide mb-2">
                    Genres
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {projectData.genre
                      .slice(0, 6)
                      .map((genre: any, idx: number) => (
                        <span
                          key={idx}
                          className="px-2 py-1 bg-white border border-slate-200 rounded-md text-[11px] font-medium text-slate-700 hover:border-blue-300 hover:bg-blue-50 transition-colors"
                        >
                          {genre}
                        </span>
                      ))}
                    {projectData.genre.length > 6 && (
                      <span className="px-2 py-1 bg-slate-100 border border-slate-200 rounded-md text-[11px] font-medium text-slate-500">
                        +{projectData.genre.length - 6}
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Form */}
        <div className="lg:col-span-2 border">
          <Card className="shadow-sm">
            <CardHeader className="border-b bg-slate-50">
              <div className="flex items-center justify-between">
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
                  I'm looking for:
                </Label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => {
                      updateField("roleFor", "Cast");
                      updateField("roleType", "cast_actor");
                    }}
                    className={`p-4 rounded-lg border-2 transition-all ${
                      formData.roleFor === "Cast"
                        ? "border-blue-600 bg-blue-50 shadow-sm"
                        : "border-gray-200 bg-white hover:border-blue-200"
                    }`}
                  >
                    <Camera
                      className={`w-6 h-6 mx-auto mb-2 ${formData.roleFor === "Cast" ? "text-blue-600" : "text-gray-400"}`}
                    />
                    <div className="font-semibold">Cast / Actor</div>
                    <div className="text-xs text-muted-foreground mt-1">
                      For on-screen talent
                    </div>
                  </button>
                  <button
                    onClick={() => {
                      updateField("roleFor", "Crew");
                      updateField("roleType", "crew_technician");
                    }}
                    className={`p-4 rounded-lg border-2 transition-all ${
                      formData.roleFor === "Crew"
                        ? "border-blue-600 bg-blue-50 shadow-sm"
                        : "border-gray-200 bg-white hover:border-blue-200"
                    }`}
                  >
                    <Clapperboard
                      className={`w-6 h-6 mx-auto mb-2 ${formData.roleFor === "Crew" ? "text-blue-600" : "text-gray-400"}`}
                    />
                    <div className="font-semibold">Crew / Technician</div>
                    <div className="text-xs text-muted-foreground mt-1">
                      For production team
                    </div>
                  </button>
                </div>
              </div>
              <Separator className="my-6" />
              {/* Tabbed Interface */}
              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList
                  className={`grid w-full ${formData.roleFor === "Cast" ? "grid-cols-3 lg:grid-cols-6" : "grid-cols-2 lg:grid-cols-4"} mb-6`}
                >
                  <TabsTrigger value="basic" className="text-xs lg:text-sm">
                    <Users className="w-4 h-4 mr-1" />
                    Basic
                  </TabsTrigger>
                  {formData.roleFor === "Cast" && (
                    <TabsTrigger value="details" className="text-xs lg:text-sm">
                      <FileText className="w-4 h-4 mr-1" />
                      Details
                    </TabsTrigger>
                  )}
                  <TabsTrigger value="audition" className="text-xs lg:text-sm">
                    <Video className="w-4 h-4 mr-1" />
                    {formData.roleFor === "Cast"
                      ? "Audition"
                      : "Audition & Production"}
                  </TabsTrigger>
                  {formData.roleFor === "Cast" && (
                    <TabsTrigger
                      value="production"
                      className="text-xs lg:text-sm"
                    >
                      <Calendar className="w-4 h-4 mr-1" />
                      Production
                    </TabsTrigger>
                  )}
                  <TabsTrigger
                    value="compensation"
                    className="text-xs lg:text-sm"
                  >
                    <DollarSign className="w-4 h-4 mr-1" />
                    Pay
                  </TabsTrigger>
                  {formData.roleFor === "Cast" && (
                    <TabsTrigger value="legal" className="text-xs lg:text-sm">
                      <Shield className="w-4 h-4 mr-1" />
                      Legal
                    </TabsTrigger>
                  )}
                </TabsList>

                <ScrollArea className="h-[600px] pr-4">
                  {/* BASIC INFORMATION TAB */}
                  <TabsContent value="basic" className="space-y-6 mt-0">
                    {formData.roleFor === "Cast" ? (
                      <CastBasicInfo
                        formData={formData}
                        updateField={updateField}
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

                  {/* DETAILS TAB - Only for Cast */}
                  {formData.roleFor === "Cast" && (
                    <TabsContent value="details" className="space-y-6 mt-0">
                      <CastDetails
                        formData={formData}
                        updateField={updateField}
                        toggleArrayField={toggleArrayField}
                      />
                    </TabsContent>
                  )}

                  {/* AUDITION TAB (Combined with Production for Crew) */}
                  <TabsContent value="audition" className="space-y-6 mt-0">
                    <AuditionDetails
                      formData={formData}
                      updateField={updateField}
                      toggleArrayField={toggleArrayField}
                      roleFor={formData.roleFor}
                    />
                    {formData.roleFor === "Crew" && (
                      <>
                        <Separator className="my-6" />
                        <ProductionDetails
                          formData={formData}
                          updateField={updateField}
                          toggleArrayField={toggleArrayField}
                          roleFor={formData.roleFor}
                        />
                      </>
                    )}
                  </TabsContent>

                  {/* PRODUCTION TAB (Only for Cast) */}
                  {formData.roleFor === "Cast" && (
                    <TabsContent value="production" className="space-y-6 mt-0">
                      <ProductionDetails
                        formData={formData}
                        updateField={updateField}
                        toggleArrayField={toggleArrayField}
                        roleFor={formData.roleFor}
                      />
                    </TabsContent>
                  )}

                  {/* COMPENSATION TAB */}
                  <TabsContent value="compensation" className="space-y-6 mt-0">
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
                  <>
                    <Button
                      variant="outline"
                      onClick={() => {
                        setCurrentRole(null);
                        setFormData(emptyRole);
                      }}
                      className="flex-1"
                    >
                      Cancel Edit
                    </Button>
                    <Button
                      onClick={handleUpdateRole}
                      className="flex-1 bg-blue-600 hover:bg-blue-700"
                    >
                      <CheckCircle2 className="w-4 h-4 mr-2" />
                      Update Role
                    </Button>
                  </>
                ) : (
                  <Button
                    onClick={handleAddRole}
                    className="w-full bg-blue-600 hover:bg-blue-700"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Add Role to List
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
            onEdit={handleEditRole}
            onDelete={handleDeleteRole}
            onDuplicate={handleDuplicateRole}
            onPublish={handlePublishAll}
          />
        </div>
      </div>
    </div>
  );
}
