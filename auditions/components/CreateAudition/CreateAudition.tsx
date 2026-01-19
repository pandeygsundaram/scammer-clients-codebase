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
  ChevronDown,
  ChevronUp,
  Drama,
  Share2,
} from "lucide-react";
import castIcon from "figma:asset/898e51f78ff2410c30946e0569dcf10cf9899f1f.png";
import {
  getSavedProjectData,
  type ProjectData,
} from "../ProjectSetup/ProjectSetup";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "../ui/accordion";

// Comprehensive Crew Departments with Sub-Categories
const CREW_DEPARTMENTS_HIERARCHY: Record<string, string[]> = {
  "Direction Department": [
    "Director",
    "Co-Director",
    "Associate Director",
    "Assistant Director",
    "Creative Director",
  ],
  "Camera Department": [
    "Director of Photography (DoP)",
    "Assistant Camera Man",
    "Light Officer/Gaffer",
    "Camera Attendants/Operator Person/Key Grip",
    "Focus Puller",
    "Making Videographer",
    "Still Photographer",
  ],
  "Writer Department": [
    "Story Writer",
    "Screen Play Writer",
    "Dialogue Writer",
    "Song Lyric Writer",
  ],
  "Stunt or Fighter Department": [
    "Fighter/Stunt Master",
    "Assistant Stunt Master",
    "Stunt Boy/Dupe Person",
  ],
  "Choreographer Department": [
    "Master Choreographer Song",
    "Assistant Choreographer Song",
    "Background Dancer Song",
  ],
  "MakeUp, Hair Stylist & Costume Department": [
    "Chief MakeUp Artist",
    "Assistant MakeUp Artist",
    "Hair Stylist",
    "Assistant Hair Stylist",
    "Costume Designer",
    "Assistant Costume Designer",
    "Helper Costume",
  ],
  "Production Department": [
    "Location Manager",
    "Set Department Person",
    "Food Catering",
    "Cooker",
    "Food Production Unit Person",
    "Personal Assistant",
    "Line Producer",
  ],
  "Art Department": ["Art Director", "Assistant Art Director", "Art Helper"],
  "Editor Department": [
    "Online Editor",
    "Movie/Offline Editor",
    "Assistant Editor",
  ],
  "Music and Singer Department": [
    "Music Director",
    "Theme Music Composer",
    "Sound Composer Music",
    "Background Music Composer Director",
    "Live Instrument Player",
    "Singer/Chorus Singer",
  ],
  "Sound Department": [
    "Voice Over/Dubbing Operator (ADR)",
    "Sound (SFX) Effects",
    "Sound Designer",
    "Mixing and Mastering (DTS 7.1/5.1/Surround Sound/Atmos Dolby Designer)",
    "Nagara Song Player",
  ],
  "Poster Department": ["Poster Designer", "Poster Photographer"],
  "Colorist (DI) Department": ["Colorist (DI)", "Conformist (DI)"],
  "Graphic Department": ["VFX - ROTO Artist", "CGI", "FX (Digital Effect)"],
  "Documentation Department": [
    "Lawyer",
    "Gov Documents Manager",
    "CA - Account Maintainer",
  ],
};

const CREW_DEPARTMENTS = Object.keys(CREW_DEPARTMENTS_HIERARCHY);

// Role Data Interface
interface RoleData {
  id: string;
  roleFor: "Cast" | "Crew";

  // BASIC INFORMATION
  characterName?: string;
  roleType?: string;
  gender?: string;
  ageRangeMin?: number;
  ageRangeMax?: number;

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
  selfTapeSpecs?: {
    videoFormat?: string;
    maxLength?: string;
    slateRequired?: boolean;
    backgroundType?: string;
    uploadPlatform?: string;
  };
  auditionSides?: string;
  scriptFile?: string;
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
  compensationType?: string;
  rateAmount?: string;
  ratePer?: string;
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
  perDiem?: string;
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
  const [projectData, setProjectData] = useState<ProjectData | null>(null);
  const [roles, setRoles] = useState<RoleData[]>([]);
  const [currentRole, setCurrentRole] = useState<RoleData | null>(null);
  const [activeTab, setActiveTab] = useState("basic");
  const [isHeaderExpanded, setIsHeaderExpanded] = useState(false);

  const emptyRole: RoleData = {
    id: "",
    roleFor: "Cast",
    characterName: "",
    roleType: "Supporting",
    gender: "Any",
    ageRangeMin: 25,
    ageRangeMax: 35,
    characterDescription: "",
    characterType: "Realistic",
    experienceLevel: "All Levels",
    auditionFormat: "In-Person",
    unionAffiliation: "Non-Union",
    compensationType: "Paid",
    rateNegotiable: true,
    wardrobeProvided: true,
    makeupHairProvided: true,
    whatToBring: [],
    submissionMethod: [],
    usageRights: [],
    territory: [],
    creditType: [],
    covidCompliance: [],
    actingSkills: [],
    physicalSkills: [],
    musicalSkills: [],
    softwareTools: [],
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

    // Missing initializations to prevent uncontrolled inputs
    rateAmount: "",
    ratePer: "",
    paymentSchedule: "",
    paymentNotes: "",
    perDiemAmount: "",
    perDiem: "",
    overtimeRate: "",
    holidayRate: "",
    advancePayment: "",
    internshipDuration: "",
    learningObjectives: "",
    supervision: "",
    employmentClassification: "",

    heightMin: "",
    heightMax: "",
    weightRequirement: "",
    hairType: "",
    facialHair: "",
    distinctiveFeatures: "",
    otherTalents: "",
    trainingRequired: "",
    representationStatus: "",
    wardrobePeriod: "",
    mustProvideOwnWardrobe: "",
    appearanceNotes: "",
    portfolioShowreelRequired: false,
    imdbRequired: false,
    willingToChangeAppearance: false,
    department: "",
    position: "",
    numberOfOpenings: 1,
    yearsExperience: "",
    technicalRequirements: "",
    equipmentAccess: "",
    dialogueType: "",
    relationshipToProtagonist: "",
    characterArc: "",

    // Initialize all boolean checkbox fields to prevent uncontrolled component warnings
    unionWaiver: false,
    intimacyCoordinator: false,
    specialEffects: false,
    portfolioRequired: false,
    deferredPayment: false,
    profitParticipation: false,
    fittingFee: false,
    rehearsalPay: false,
    nightShootPremium: false,
    travelExpenses: false,
    insuranceProvided: false,
    parkingProvided: false,
    certificateProvided: false,
    collegeCredit: false,
    ndaRequired: false,
    backgroundCheckRequired: false,
    ageVerification: false,
    socialMediaUsage: false,
    behindTheScenesParticipation: false,
    tdsApplicable: false,
    gstBillRequired: false,
  };

  const [formData, setFormData] = useState<RoleData>(emptyRole);

  useEffect(() => {
    const savedProject = getSavedProjectData();
    setProjectData(savedProject);
  }, []);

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

  const handlePublishAll = () => {
    console.log("Publishing roles:", roles);
    alert(`Successfully published ${roles.length} audition(s)!`);
    setRoles([]);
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

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden transition-all duration-300 hover:shadow-md">
        {!isHeaderExpanded ? (
          // Compact View
          <div
            className="flex items-center gap-5 p-4 cursor-pointer group"
            onClick={() => setIsHeaderExpanded(true)}
          >
            <div className="w-12 h-12 bg-slate-100 rounded-lg overflow-hidden flex-shrink-0 border border-slate-200 relative">
              {projectData.posterImage ? (
                <img
                  src={projectData.posterImage}
                  alt={projectData.filmTitle}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <Film className="w-5 h-5 text-slate-300" />
                </div>
              )}
            </div>

            <div className="flex-1 min-w-0 flex items-center gap-6">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  {projectData.filmTitle}
                </h2>
                <div className="flex items-center gap-2 text-xs text-slate-500 mt-0.5">
                  <span className="font-medium">
                    {projectData.productionHouse || "Independent"}
                  </span>
                  <span className="text-slate-300">|</span>
                  <span>{projectData.projectType}</span>
                </div>
              </div>

              <div className="hidden md:flex items-center gap-8 ml-auto mr-8">
                <div className="flex flex-col items-end">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Status
                  </span>
                  <span className="text-xs font-bold text-slate-700">
                    {projectData.filmStatus}
                  </span>
                </div>
                <div className="h-8 w-px bg-slate-100"></div>
                <div className="flex flex-col items-end">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Roles
                  </span>
                  <span className="text-xs font-bold text-[#4880FF]">
                    {roles.length} Open
                  </span>
                </div>
              </div>
            </div>

            <div className="pl-4 border-l border-slate-100 flex items-center text-slate-400 group-hover:text-[#4880FF] transition-colors">
              <ChevronDown className="w-5 h-5" />
            </div>
          </div>
        ) : (
          // Expanded View - Reference Design
          <div className="relative p-6">
            <Button
              variant="ghost"
              size="sm"
              className="absolute top-4 right-4 z-10 h-8 w-8 p-0 rounded-full bg-slate-50 hover:bg-slate-100 text-slate-400 hover:text-slate-600"
              onClick={() => setIsHeaderExpanded(false)}
            >
              <ChevronUp className="w-4 h-4" />
            </Button>

            <div className="flex flex-col md:flex-row gap-8">
              {/* Poster - Left Side */}
              <div className="w-full md:w-56 flex-shrink-0">
                <div className="aspect-[4/5] w-full rounded-xl overflow-hidden shadow-sm border border-slate-100 bg-slate-50 relative">
                  {projectData.posterImage ? (
                    <img
                      src={projectData.posterImage}
                      alt={projectData.filmTitle}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center">
                      <Film className="w-10 h-10 text-slate-300 mb-2" />
                      <span className="text-xs text-slate-400">
                        No Poster Uploaded
                      </span>
                    </div>
                  )}
                </div>
                <div className="mt-4 text-center">
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">
                    OFFICIAL POSTER
                  </div>
                  <Button className="w-full bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 hover:text-slate-900 font-bold shadow-sm text-xs h-9 uppercase tracking-wide">
                    Edit Project
                  </Button>
                </div>
              </div>

              {/* Details - Right Side */}
              <div className="flex-1 min-w-0 pt-1">
                {/* Header */}
                <div className="mb-6">
                  <h1 className="text-3xl font-black text-slate-900 tracking-tight mb-2">
                    {projectData.filmTitle}
                  </h1>
                  <div className="flex flex-wrap gap-2">
                    <div className="inline-flex items-center px-3 py-1 rounded-md bg-[#F5F6FA] text-[#4880FF] text-xs font-bold uppercase tracking-wide hover:bg-blue-50 transition-colors cursor-default">
                      <Film className="w-3.5 h-3.5 mr-2 opacity-70" />
                      {projectData.projectType}
                    </div>
                    <div className="inline-flex items-center px-3 py-1 rounded-md bg-[#F5F6FA] text-[#4880FF] text-xs font-bold uppercase tracking-wide hover:bg-blue-50 transition-colors cursor-default">
                      <Clapperboard className="w-3.5 h-3.5 mr-2 opacity-70" />
                      {projectData.filmStatus}
                    </div>
                    {projectData.industry?.map((item, idx) => (
                      <div
                        key={idx}
                        className="inline-flex items-center px-3 py-1 rounded-md bg-[#F5F6FA] text-[#4880FF] text-xs font-bold uppercase tracking-wide hover:bg-blue-50 transition-colors cursor-default"
                      >
                        <Star className="w-3.5 h-3.5 mr-2 opacity-70" />
                        {item}
                      </div>
                    ))}
                    {projectData.language?.map((item, idx) => (
                      <div
                        key={idx}
                        className="inline-flex items-center px-3 py-1 rounded-md bg-[#F5F6FA] text-[#4880FF] text-xs font-bold uppercase tracking-wide hover:bg-blue-50 transition-colors cursor-default"
                      >
                        {item}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Divider */}
                <div className="h-px bg-slate-100 w-full mb-6"></div>

                {/* Description + Tags */}
                <div className="mb-8">
                  <p className="text-sm text-slate-600 leading-relaxed mb-4 max-w-3xl">
                    {projectData.projectDescription ||
                      "No description provided."}
                  </p>

                  {/* Key People - The "GST/TAN" Row */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-x-8 gap-y-4 py-4 bg-slate-50/50 rounded-lg border border-slate-100/50 px-4">
                    <div>
                      <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">
                        Production
                      </div>
                      <div className="text-sm font-bold text-slate-900 truncate">
                        {projectData.productionHouse || "-"}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">
                        Director
                      </div>
                      <div className="text-sm font-bold text-slate-900 truncate">
                        {projectData.directorName || "-"}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">
                        Producer
                      </div>
                      <div className="text-sm font-bold text-slate-900 truncate">
                        {projectData.producerName || "-"}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">
                        Status
                      </div>
                      <div className="text-sm font-bold text-[#4880FF] truncate">
                        {projectData.filmStatus}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Bottom Stats Row - The "2,400+ Inventory" Row */}
                <div className="border-t border-slate-100 pt-6 flex items-center gap-10">
                  <div>
                    <div className="text-3xl font-black text-slate-900 leading-none mb-1">
                      {roles.length}
                    </div>
                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                      Active Roles
                    </div>
                  </div>
                  <div className="w-px h-10 bg-slate-200"></div>
                  <div>
                    <div className="text-3xl font-black text-slate-900 leading-none mb-1">
                      {projectData.genre?.length || 0}+
                    </div>
                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                      Genres Defined
                    </div>
                  </div>
                  <div className="w-px h-10 bg-slate-200"></div>
                  <div>
                    <div className="text-3xl font-black text-slate-900 leading-none mb-1">
                      {projectData.industry?.[0] || "Film"}
                    </div>
                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                      Industry Market
                    </div>
                  </div>

                  <div className="ml-auto flex gap-3">
                    <div className="w-10 h-10 rounded-full border border-slate-200 flex items-center justify-center text-slate-400 hover:text-[#4880FF] hover:border-[#4880FF] cursor-pointer transition-colors bg-white">
                      <Share2 className="w-4 h-4" />
                    </div>
                    <Button className="rounded-full px-6 bg-[#4880FF] hover:bg-blue-600 text-white font-bold text-xs uppercase tracking-wide">
                      Publish Audition
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Main Form */}
        <div className="flex-1 lg:max-w-[calc(100%-241px-1.5rem)]">
          <Card className="shadow-sm border-slate-200">
            <CardHeader className="relative z-10 border-b border-slate-100 bg-white py-3 shadow-[0_4px_20px_-4px_rgba(72,128,255,0.1)]">
              <div className="flex items-center justify-between">
                <div className="flex flex-col gap-0.5">
                  <CardTitle className="text-lg font-bold text-slate-900 tracking-tight text-[20px]">
                    {currentRole ? "Edit Role" : "Create New Audition Role"}
                  </CardTitle>
                  <CardDescription className="text-xs font-medium text-slate-500 text-[14px]">
                    Fill in the details to create a comprehensive casting call
                  </CardDescription>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleSaveDraft}
                    className="h-8 text-xs font-medium border-slate-200 text-slate-600 hover:border-[#4880FF] hover:text-[#4880FF] hover:bg-blue-50 transition-all duration-200"
                  >
                    <Save className="w-3.5 h-3.5 mr-1.5" />
                    Save Draft
                  </Button>
                </div>
              </div>
            </CardHeader>

            <CardContent className="px-6 pb-6 pt-0">
              {/* Role Type Selector - Redesigned Compact Version */}
              <div className="mb-6 mt-3">
                <Label className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-3 block pl-1">
                  I'm looking for
                </Label>
                <div className="grid grid-cols-2 gap-4">
                  <button
                    onClick={() => updateField("roleFor", "Cast")}
                    className={`flex items-center gap-4 p-5 text-left rounded-xl border-2 transition-all duration-200 ${
                      formData.roleFor === "Cast"
                        ? "border-[#4880FF] bg-white shadow-md shadow-blue-500/10"
                        : "border-slate-300 bg-slate-50 hover:border-slate-400 hover:bg-slate-100"
                    }`}
                  >
                    <div
                      className={`w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0 transition-colors ${
                        formData.roleFor === "Cast"
                          ? "bg-[#4880FF] text-white"
                          : "bg-white border border-slate-300 text-slate-700"
                      }`}
                    >
                      <Users className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="font-bold text-base text-slate-900">
                        Cast / Actor
                      </div>
                      <div className="text-xs text-slate-600 mt-0.5">
                        For on-screen talent
                      </div>
                    </div>
                  </button>

                  <button
                    onClick={() => updateField("roleFor", "Crew")}
                    className={`flex items-center gap-4 p-5 text-left rounded-xl border-2 transition-all duration-200 ${
                      formData.roleFor === "Crew"
                        ? "border-[#4880FF] bg-white shadow-md shadow-blue-500/10"
                        : "border-slate-300 bg-slate-50 hover:border-slate-400 hover:bg-slate-100"
                    }`}
                  >
                    <div
                      className={`w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0 transition-colors ${
                        formData.roleFor === "Crew"
                          ? "bg-[#4880FF] text-white"
                          : "bg-white border border-slate-300 text-slate-700"
                      }`}
                    >
                      <Clapperboard className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="font-bold text-base text-slate-900">
                        Crew / Technician
                      </div>
                      <div className="text-xs text-slate-600 mt-0.5">
                        For production team
                      </div>
                    </div>
                  </button>
                </div>
              </div>

              <Separator className="my-6 bg-slate-300 shadow-sm h-[3px]" />

              {/* Tabbed Interface */}
              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="flex w-full border-b border-slate-200 bg-transparent p-0 mb-8">
                  <TabsTrigger
                    value="basic"
                    className="flex-1 inline-flex items-center justify-center border-b-2 border-transparent bg-transparent px-4 py-3 text-sm font-semibold text-slate-600 transition-all hover:text-slate-900 data-[state=active]:border-[#4880FF] data-[state=active]:text-[#4880FF] data-[state=active]:bg-transparent data-[state=active]:shadow-none rounded-none focus-visible:ring-0 focus-visible:ring-offset-0 focus:outline-none ring-0 border-t-0 border-x-0"
                  >
                    <Info className="w-4 h-4 mr-2" />
                    Basic Info
                  </TabsTrigger>

                  {formData.roleFor === "Cast" && (
                    <TabsTrigger
                      value="details"
                      className="flex-1 inline-flex items-center justify-center border-b-2 border-transparent bg-transparent px-4 py-3 text-sm font-semibold text-slate-600 transition-all hover:text-slate-900 data-[state=active]:border-[#4880FF] data-[state=active]:text-[#4880FF] data-[state=active]:bg-transparent data-[state=active]:shadow-none rounded-none focus-visible:ring-0 focus-visible:ring-offset-0 focus:outline-none ring-0 border-t-0 border-x-0"
                    >
                      <FileText className="w-4 h-4 mr-2" />
                      Details
                    </TabsTrigger>
                  )}

                  <TabsTrigger
                    value="audition"
                    className="flex-1 inline-flex items-center justify-center border-b-2 border-transparent bg-transparent px-4 py-3 text-sm font-semibold text-slate-600 transition-all hover:text-slate-900 data-[state=active]:border-[#4880FF] data-[state=active]:text-[#4880FF] data-[state=active]:bg-transparent data-[state=active]:shadow-none rounded-none focus-visible:ring-0 focus-visible:ring-offset-0 focus:outline-none ring-0 border-t-0 border-x-0"
                  >
                    <Video className="w-4 h-4 mr-2" />
                    Audition
                  </TabsTrigger>

                  <TabsTrigger
                    value="compensation"
                    className="flex-1 inline-flex items-center justify-center border-b-2 border-transparent bg-transparent px-4 py-3 text-sm font-semibold text-slate-600 transition-all hover:text-slate-900 data-[state=active]:border-[#4880FF] data-[state=active]:text-[#4880FF] data-[state=active]:bg-transparent data-[state=active]:shadow-none rounded-none focus-visible:ring-0 focus-visible:ring-offset-0 focus:outline-none ring-0 border-t-0 border-x-0"
                  >
                    <DollarSign className="w-4 h-4 mr-2" />
                    Compensation
                  </TabsTrigger>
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

                  {/* AUDITION & PRODUCTION TAB */}
                  <TabsContent value="audition" className="space-y-6 mt-0">
                    <div className="p-4 bg-slate-50 border-l-4 border-l-slate-600 rounded">
                      <div className="flex gap-2">
                        <Video className="w-5 h-5 text-slate-600 flex-shrink-0 mt-0.5" />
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

                    <Accordion
                      type="multiple"
                      defaultValue={["audition-section", "production-section"]}
                      className="space-y-4"
                    >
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

                  {/* COMPENSATION TAB */}
                  <TabsContent value="compensation" className="space-y-6 mt-0">
                    <CompensationDetails
                      formData={formData}
                      updateField={updateField}
                      toggleArrayField={toggleArrayField}
                      roleFor={formData.roleFor}
                    />
                  </TabsContent>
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
                      className="flex-1 bg-[#4880FF] hover:bg-[#3a66cc]"
                    >
                      <CheckCircle2 className="w-4 h-4 mr-2" />
                      Update Role
                    </Button>
                  </>
                ) : (
                  <Button
                    onClick={handleAddRole}
                    className="w-full bg-[#4880FF] hover:bg-[#3a66cc]"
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
        <div className="w-full lg:w-[241px] flex-shrink-0">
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

// Component: Cast Basic Info
function CastBasicInfo({ formData, updateField, toggleArrayField }: any) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-1">
        <div
          onClick={() => updateField("roleType", "Lead")}
          className={`cursor-pointer flex flex-col justify-center p-3 rounded-xl border transition-all duration-200 ${
            formData.roleType === "Lead"
              ? "border-[#4880FF] bg-blue-50/30 ring-1 ring-[#4880FF]"
              : "border-slate-200 bg-white hover:border-[#4880FF] hover:bg-slate-50"
          }`}
        >
          <div
            className={`font-semibold text-sm mb-0.5 truncate ${formData.roleType === "Lead" ? "text-[#4880FF]" : "text-slate-900"}`}
          >
            Actors & Performers
          </div>
          <div className="text-xs text-slate-500 truncate">
            Film, TV & Theatre Talent
          </div>
        </div>

        <div
          onClick={() => updateField("roleType", "Model")}
          className={`cursor-pointer flex flex-col justify-center p-3 rounded-xl border transition-all duration-200 ${
            formData.roleType === "Model"
              ? "border-[#4880FF] bg-blue-50/30 ring-1 ring-[#4880FF]"
              : "border-slate-200 bg-white hover:border-[#4880FF] hover:bg-slate-50"
          }`}
        >
          <div
            className={`font-semibold text-sm mb-0.5 truncate ${formData.roleType === "Model" ? "text-[#4880FF]" : "text-slate-900"}`}
          >
            Models
          </div>
          <div className="text-xs text-slate-500 truncate">
            Commercial & Fashion
          </div>
        </div>

        <div
          onClick={() => updateField("roleType", "Background")}
          className={`cursor-pointer flex flex-col justify-center p-3 rounded-xl border transition-all duration-200 ${
            formData.roleType === "Background"
              ? "border-[#4880FF] bg-blue-50/30 ring-1 ring-[#4880FF]"
              : "border-slate-200 bg-white hover:border-[#4880FF] hover:bg-slate-50"
          }`}
        >
          <div
            className={`font-semibold text-sm mb-0.5 truncate ${formData.roleType === "Background" ? "text-[#4880FF]" : "text-slate-900"}`}
          >
            Junior Artists
          </div>
          <div className="text-xs text-slate-500 truncate">
            Extras, Crowd & Background
          </div>
        </div>
      </div>

      <div className="p-4 bg-blue-50 border-l-4 border-l-blue-600 rounded">
        <div className="flex gap-2">
          <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-sm">Character Breakdown</p>
            <p className="text-xs text-muted-foreground mt-1">
              Provide detailed information about the character to attract the
              right talent
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="roleType" className="font-semibold">
            Role Category <span className="text-red-500">*</span>
          </Label>
          <Select
            value={formData.roleType}
            onValueChange={(v) => updateField("roleType", v)}
          >
            <SelectTrigger id="roleType" className="mt-2">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Lead">Lead / Protagonist</SelectItem>
              <SelectItem value="Supporting Lead">Supporting Lead</SelectItem>
              <SelectItem value="Supporting">Supporting Role</SelectItem>
              <SelectItem value="Recurring">Recurring Character</SelectItem>
              <SelectItem value="Guest Star">Guest Star</SelectItem>
              <SelectItem value="Character Role">Character Role</SelectItem>
              <SelectItem value="Day Player">Day Player</SelectItem>
              <SelectItem value="Featured Extra">Featured Extra</SelectItem>
              <SelectItem value="Background">
                Background / Atmosphere
              </SelectItem>
              <SelectItem value="Model">Model</SelectItem>
              <SelectItem value="Child Artist">Child Artist</SelectItem>
              <SelectItem value="Body Double">
                Body Double / Stand-In
              </SelectItem>
              <SelectItem value="Voice Over">Voice Over Only</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label htmlFor="characterName" className="font-semibold">
            Role (Character) Name <span className="text-red-500">*</span>
          </Label>
          <Input
            id="characterName"
            placeholder="e.g., Sarah Mitchell, Lead Detective, Village Elder"
            value={formData.characterName}
            onChange={(e) => updateField("characterName", e.target.value)}
            className="mt-2"
          />
        </div>

        <div>
          <Label htmlFor="gender" className="font-semibold">
            Gender <span className="text-red-500">*</span>
          </Label>
          <Select
            value={formData.gender}
            onValueChange={(v) => updateField("gender", v)}
          >
            <SelectTrigger id="gender" className="mt-2">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Male">Male</SelectItem>
              <SelectItem value="Female">Female</SelectItem>
              <SelectItem value="Non-Binary">Non-Binary</SelectItem>
              <SelectItem value="Gender Fluid">Gender Fluid</SelectItem>
              <SelectItem value="Transgender Male">Transgender Male</SelectItem>
              <SelectItem value="Transgender Female">
                Transgender Female
              </SelectItem>
              <SelectItem value="Any">Any / Open to All</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label className="font-semibold">
            Age Range (Playing Age) <span className="text-red-500">*</span>
          </Label>
          <div className="grid grid-cols-2 gap-2 mt-2">
            <Input
              type="number"
              placeholder="Min"
              value={formData.ageRangeMin}
              onChange={(e) =>
                updateField("ageRangeMin", parseInt(e.target.value))
              }
            />
            <Input
              type="number"
              placeholder="Max"
              value={formData.ageRangeMax}
              onChange={(e) =>
                updateField("ageRangeMax", parseInt(e.target.value))
              }
            />
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            The age the actor appears on screen
          </p>
        </div>

        <div className="col-span-2">
          <Label htmlFor="characterDescription" className="font-semibold">
            Role (Character) Description <span className="text-red-500">*</span>
          </Label>
          <Textarea
            id="characterDescription"
            placeholder="Detailed character breakdown: Who are they? What's their story? What's their role in the plot? Include personality traits, background, motivations..."
            rows={5}
            value={formData.characterDescription}
            onChange={(e) =>
              updateField("characterDescription", e.target.value)
            }
            className="mt-2"
          />
          <p className="text-xs text-muted-foreground mt-1">
            Be specific and detailed to attract the right talent
          </p>
        </div>
      </div>

      <Separator className="my-6" />

      {/* New Section: In-depth Role(Character) Info */}
      <Accordion type="single" collapsible className="w-full mt-6">
        <AccordionItem
          value="indepth"
          className="border rounded-lg px-0 shadow-sm border-b-4 border-b-teal-500 overflow-hidden bg-white"
        >
          <AccordionTrigger className="hover:no-underline px-4 py-3 bg-slate-50/50">
            <div className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-teal-600" />
              <div className="text-left">
                <span className="text-base font-semibold text-slate-800">
                  In-depth Role (Character) Info
                </span>
                <p className="text-xs text-muted-foreground font-normal">
                  Optional details about character arc, relationships, and type
                </p>
              </div>
            </div>
          </AccordionTrigger>
          <AccordionContent className="p-4 pt-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <Label htmlFor="characterArc" className="font-semibold">
                  Character Arc / Journey
                </Label>
                <Textarea
                  id="characterArc"
                  placeholder="How does this character change throughout the story? What transformation do they undergo?"
                  rows={3}
                  value={formData.characterArc}
                  onChange={(e) => updateField("characterArc", e.target.value)}
                  className="mt-2"
                />
              </div>

              <div>
                <Label htmlFor="sceneCount" className="font-semibold">
                  Scenes / Episodes
                </Label>
                <Input
                  id="sceneCount"
                  placeholder="e.g., 5 scenes, All episodes, 2-3 days"
                  value={formData.sceneCount}
                  onChange={(e) => updateField("sceneCount", e.target.value)}
                  className="mt-2"
                />
              </div>

              <div>
                <Label
                  htmlFor="relationshipToProtagonist"
                  className="font-semibold"
                >
                  Relationship to Main Character
                </Label>
                <Input
                  id="relationshipToProtagonist"
                  placeholder="e.g., Best friend, Mentor, Rival, Love interest, Sibling"
                  value={formData.relationshipToProtagonist}
                  onChange={(e) =>
                    updateField("relationshipToProtagonist", e.target.value)
                  }
                  className="mt-2"
                />
              </div>

              <div>
                <Label htmlFor="characterType" className="font-semibold">
                  Character Type
                </Label>
                <Select
                  value={formData.characterType}
                  onValueChange={(v) => updateField("characterType", v)}
                >
                  <SelectTrigger id="characterType" className="mt-2">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Realistic">
                      Realistic / Naturalistic
                    </SelectItem>
                    <SelectItem value="Comedic">Comedic</SelectItem>
                    <SelectItem value="Dramatic">Dramatic / Intense</SelectItem>
                    <SelectItem value="Action">Action / Physical</SelectItem>
                    <SelectItem value="Romantic">Romantic</SelectItem>
                    <SelectItem value="Villain">
                      Villain / Antagonist
                    </SelectItem>
                    <SelectItem value="Quirky">Quirky / Eccentric</SelectItem>
                    <SelectItem value="Historical">
                      Historical / Period
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="dialogueType" className="font-semibold">
                  Dialogue Amount
                </Label>
                <Select
                  value={formData.dialogueType}
                  onValueChange={(v) => updateField("dialogueType", v)}
                >
                  <SelectTrigger id="dialogueType" className="mt-2">
                    <SelectValue placeholder="Select dialogue type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Heavy">Heavy Dialogue</SelectItem>
                    <SelectItem value="Moderate">Moderate Dialogue</SelectItem>
                    <SelectItem value="Light">Light Dialogue</SelectItem>
                    <SelectItem value="Minimal">Minimal / Few Lines</SelectItem>
                    <SelectItem value="Non-Speaking">
                      Non-Speaking Role
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
}

// Component: Crew Basic Info
function CrewBasicInfo({ formData, updateField, toggleArrayField }: any) {
  return (
    <div className="space-y-6">
      {/* Quick Role Selection Shortcuts */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div
          onClick={() => updateField("roleType", "Lead")}
          className={`cursor-pointer border rounded-lg p-3 transition-all hover:shadow-md ${formData.roleType === "Lead" || formData.roleType === "Supporting" ? "bg-[#4880FF]/10 border-blue-200 ring-1 ring-blue-300" : "bg-white border-slate-200 hover:border-blue-300 hover:bg-[#4880FF]/5"}`}
        >
          <div className="flex items-center gap-2 mb-1">
            <div className="p-1.5 bg-[#4880FF]/10 rounded-md text-[#4880FF]">
              <Clapperboard className="w-4 h-4" />
            </div>
            <h3 className="font-semibold text-sm text-slate-800">
              Actors & Performers
            </h3>
          </div>
          <p className="text-xs text-muted-foreground leading-snug pl-1">
            Cast on-screen Talent for films, TV & Theatre.
          </p>
        </div>

        <div
          onClick={() => updateField("roleType", "Model")}
          className={`cursor-pointer border rounded-lg p-3 transition-all hover:shadow-md ${formData.roleType === "Model" ? "bg-pink-50 border-pink-200 ring-1 ring-pink-300" : "bg-white border-slate-200 hover:border-pink-300 hover:bg-pink-50/30"}`}
        >
          <div className="flex items-center gap-2 mb-1">
            <div className="p-1.5 bg-pink-100 rounded-md text-pink-600">
              <Camera className="w-4 h-4" />
            </div>
            <h3 className="font-semibold text-sm text-slate-800">Models</h3>
          </div>
          <p className="text-xs text-muted-foreground leading-snug pl-1">
            Lifestyle, Commercial & fashion Models.
          </p>
        </div>

        <div
          onClick={() => updateField("roleType", "Background")}
          className={`cursor-pointer border rounded-lg p-3 transition-all hover:shadow-md ${formData.roleType === "Background" ? "bg-orange-50 border-orange-200 ring-1 ring-orange-300" : "bg-white border-slate-200 hover:border-orange-300 hover:bg-orange-50/30"}`}
        >
          <div className="flex items-center gap-2 mb-1">
            <div className="p-1.5 bg-orange-100 rounded-md text-orange-600">
              <Users className="w-4 h-4" />
            </div>
            <h3 className="font-semibold text-sm text-slate-800">
              Junior Artists
            </h3>
          </div>
          <p className="text-xs text-muted-foreground leading-snug pl-1">
            Background actors, Extras, crowd, Scenes - Bulk Posting.
          </p>
        </div>
      </div>

      <div className="p-4 bg-blue-50 border-l-4 border-l-blue-600 rounded">
        <div className="flex gap-2">
          <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-sm">Crew Position Details</p>
            <p className="text-xs text-muted-foreground mt-1">
              Specify the role, responsibilities, and requirements for this
              position
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="department" className="font-semibold">
            Department <span className="text-red-500">*</span>
          </Label>
          <Select
            value={formData.department}
            onValueChange={(v) => {
              updateField("department", v);
              updateField("position", ""); // Reset position when department changes
            }}
          >
            <SelectTrigger id="department" className="mt-2">
              <SelectValue placeholder="Select department" />
            </SelectTrigger>
            <SelectContent>
              {CREW_DEPARTMENTS.map((dept) => (
                <SelectItem key={dept} value={dept}>
                  {dept}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label htmlFor="position" className="font-semibold">
            Position / Job Title <span className="text-red-500">*</span>
          </Label>
          <Select
            value={formData.position}
            onValueChange={(v) => updateField("position", v)}
            disabled={!formData.department}
          >
            <SelectTrigger id="position" className="mt-2">
              <SelectValue
                placeholder={
                  formData.department
                    ? "Select position"
                    : "Select department first"
                }
              />
            </SelectTrigger>
            <SelectContent>
              {formData.department &&
                CREW_DEPARTMENTS_HIERARCHY[formData.department]?.map(
                  (position) => (
                    <SelectItem key={position} value={position}>
                      {position}
                    </SelectItem>
                  ),
                )}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="yearsExperience" className="font-semibold">
            Experience Level Required <span className="text-red-500">*</span>
          </Label>
          <Select
            value={formData.yearsExperience}
            onValueChange={(v) => updateField("yearsExperience", v)}
          >
            <SelectTrigger id="yearsExperience" className="mt-2">
              <SelectValue placeholder="Select experience" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Entry Level">Entry Level / Fresher</SelectItem>
              <SelectItem value="0-1 years">0-1 Years</SelectItem>
              <SelectItem value="1-3 years">1-3 Years</SelectItem>
              <SelectItem value="3-5 years">3-5 Years</SelectItem>
              <SelectItem value="5-10 years">5-10 Years</SelectItem>
              <SelectItem value="10+ years">10+ Years (Senior)</SelectItem>
              <SelectItem value="Expert">Expert / Master Level</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label htmlFor="numberOfOpenings" className="font-semibold">
            Number of Openings <span className="text-red-500">*</span>
          </Label>
          <Input
            id="numberOfOpenings"
            type="number"
            min="1"
            max="100"
            placeholder="e.g., 1, 5, 8"
            value={formData.numberOfOpenings || 1}
            onChange={(e) =>
              updateField("numberOfOpenings", parseInt(e.target.value) || 1)
            }
            className="mt-2"
          />
          <p className="text-xs text-muted-foreground mt-1">
            How many people needed for this position
          </p>
        </div>
      </div>

      <Separator />

      <div>
        <div className="flex items-center justify-between mb-2">
          <Label htmlFor="technicalRequirements" className="font-semibold">
            Job Description & Responsibilities{" "}
            <span className="text-red-500">*</span>
          </Label>
          <span
            className={`text-xs font-medium ${
              (formData.technicalRequirements?.length || 0) > 800
                ? "text-red-600"
                : (formData.technicalRequirements?.length || 0) < 300
                  ? "text-orange-600"
                  : "text-green-600"
            }`}
          >
            {formData.technicalRequirements?.length || 0} / 800 characters
          </span>
        </div>
        <p className="text-xs text-muted-foreground mb-2">
          Under 300 characters attracts better applications
        </p>
        <Textarea
          id="technicalRequirements"
          placeholder="Detailed description of the role, day-to-day responsibilities, what they'll be working on, deliverables..."
          rows={5}
          maxLength={800}
          value={formData.technicalRequirements}
          onChange={(e) => updateField("technicalRequirements", e.target.value)}
          className="mt-2"
        />
      </div>

      <div>
        <Label className="font-semibold mb-3 block">
          Software / Tools Required (Optional)
        </Label>

        {/* SELECTED TOOLS DISPLAY - INTERACTIVE */}
        {formData.softwareTools && formData.softwareTools.length > 0 && (
          <div className="mb-3 p-3 bg-blue-50 border border-blue-200 rounded">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-semibold text-blue-700">
                Selected Tools ({formData.softwareTools.length})
              </p>
              <Button
                variant="ghost"
                size="sm"
                className="h-6 text-xs text-red-600 hover:text-red-700 hover:bg-red-50"
                onClick={() => updateField("softwareTools", [])}
              >
                Clear All
              </Button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {formData.softwareTools.map((tool) => (
                <Badge
                  key={tool}
                  variant="secondary"
                  className="text-xs pl-2 pr-1 py-1 cursor-pointer hover:bg-slate-300 transition-colors"
                >
                  {tool}
                  <button
                    onClick={() => toggleArrayField("softwareTools", tool)}
                    className="ml-1.5 hover:text-red-600"
                    aria-label={`Remove ${tool}`}
                  >
                    ×
                  </button>
                </Badge>
              ))}
            </div>
          </div>
        )}

        <Tabs defaultValue="video" className="border rounded-lg p-3">
          <TabsList className="grid grid-cols-7 w-full mb-4">
            <TabsTrigger value="video" className="text-xs">
              Video
            </TabsTrigger>
            <TabsTrigger value="vfx" className="text-xs">
              VFX
            </TabsTrigger>
            <TabsTrigger value="color" className="text-xs">
              Color
            </TabsTrigger>
            <TabsTrigger value="audio" className="text-xs">
              Audio
            </TabsTrigger>
            <TabsTrigger value="design" className="text-xs">
              Design
            </TabsTrigger>
            <TabsTrigger value="production" className="text-xs">
              Production
            </TabsTrigger>
            <TabsTrigger value="camera" className="text-xs">
              Camera
            </TabsTrigger>
          </TabsList>

          {/* VIDEO EDITING TAB */}
          <TabsContent value="video" className="mt-0">
            <p className="text-xs font-semibold text-blue-600 mb-3">
              Video Editing Software
            </p>
            <div className="grid grid-cols-2 gap-2">
              {[
                "Adobe Premiere Pro",
                "DaVinci Resolve",
                "Final Cut Pro",
                "Avid Media Composer",
                "Sony Vegas Pro",
                "HitFilm Pro",
                "Lightworks",
              ].map((tool) => (
                <div
                  key={tool}
                  className="flex items-center space-x-2 p-2 border rounded hover:bg-slate-50"
                >
                  <Checkbox
                    id={`tool-${tool}`}
                    checked={formData.softwareTools?.includes(tool)}
                    onCheckedChange={() =>
                      toggleArrayField("softwareTools", tool)
                    }
                  />
                  <label
                    htmlFor={`tool-${tool}`}
                    className="text-sm cursor-pointer flex-1"
                  >
                    {tool}
                  </label>
                </div>
              ))}
            </div>
          </TabsContent>

          {/* VFX TAB */}
          <TabsContent value="vfx" className="mt-0">
            <p className="text-xs font-semibold text-[#4880FF] mb-3">
              VFX & Motion Graphics Software
            </p>
            <div className="grid grid-cols-2 gap-2">
              {[
                "After Effects",
                "Nuke",
                "Fusion",
                "Houdini",
                "Cinema 4D",
                "Blender",
                "Maya",
                "3ds Max",
                "ZBrush",
                "Substance Painter",
                "Mocha Pro",
                "PFTrack",
              ].map((tool) => (
                <div
                  key={tool}
                  className="flex items-center space-x-2 p-2 border rounded hover:bg-slate-50"
                >
                  <Checkbox
                    id={`tool-${tool}`}
                    checked={formData.softwareTools?.includes(tool)}
                    onCheckedChange={() =>
                      toggleArrayField("softwareTools", tool)
                    }
                  />
                  <label
                    htmlFor={`tool-${tool}`}
                    className="text-sm cursor-pointer flex-1"
                  >
                    {tool}
                  </label>
                </div>
              ))}
            </div>
          </TabsContent>

          {/* COLOR GRADING TAB */}
          <TabsContent value="color" className="mt-0">
            <p className="text-xs font-semibold text-green-600 mb-3">
              Color Grading Software
            </p>
            <div className="grid grid-cols-2 gap-2">
              {[
                "DaVinci Resolve",
                "Baselight",
                "Colorfront",
                "Adobe SpeedGrade",
                "FilmLight",
              ].map((tool) => (
                <div
                  key={tool}
                  className="flex items-center space-x-2 p-2 border rounded hover:bg-slate-50"
                >
                  <Checkbox
                    id={`tool-${tool}`}
                    checked={formData.softwareTools?.includes(tool)}
                    onCheckedChange={() =>
                      toggleArrayField("softwareTools", tool)
                    }
                  />
                  <label
                    htmlFor={`tool-${tool}`}
                    className="text-sm cursor-pointer flex-1"
                  >
                    {tool}
                  </label>
                </div>
              ))}
            </div>
          </TabsContent>

          {/* AUDIO TAB */}
          <TabsContent value="audio" className="mt-0">
            <p className="text-xs font-semibold text-orange-600 mb-3">
              Audio / Sound Software
            </p>
            <div className="grid grid-cols-2 gap-2">
              {[
                "Pro Tools",
                "Logic Pro",
                "Ableton Live",
                "FL Studio",
                "Cubase",
                "Nuendo",
                "Reaper",
                "Adobe Audition",
                "Audacity",
                "Studio One",
              ].map((tool) => (
                <div
                  key={tool}
                  className="flex items-center space-x-2 p-2 border rounded hover:bg-slate-50"
                >
                  <Checkbox
                    id={`tool-${tool}`}
                    checked={formData.softwareTools?.includes(tool)}
                    onCheckedChange={() =>
                      toggleArrayField("softwareTools", tool)
                    }
                  />
                  <label
                    htmlFor={`tool-${tool}`}
                    className="text-sm cursor-pointer flex-1"
                  >
                    {tool}
                  </label>
                </div>
              ))}
            </div>
          </TabsContent>

          {/* DESIGN TAB */}
          <TabsContent value="design" className="mt-0">
            <p className="text-xs font-semibold text-pink-600 mb-3">
              Graphic Design Software
            </p>
            <div className="grid grid-cols-2 gap-2">
              {[
                "Photoshop",
                "Illustrator",
                "InDesign",
                "CorelDRAW",
                "Affinity Designer",
                "Figma",
                "Sketch",
                "Canva Pro",
              ].map((tool) => (
                <div
                  key={tool}
                  className="flex items-center space-x-2 p-2 border rounded hover:bg-slate-50"
                >
                  <Checkbox
                    id={`tool-${tool}`}
                    checked={formData.softwareTools?.includes(tool)}
                    onCheckedChange={() =>
                      toggleArrayField("softwareTools", tool)
                    }
                  />
                  <label
                    htmlFor={`tool-${tool}`}
                    className="text-sm cursor-pointer flex-1"
                  >
                    {tool}
                  </label>
                </div>
              ))}
            </div>
          </TabsContent>

          {/* PRODUCTION TAB */}
          <TabsContent value="production" className="mt-0">
            <p className="text-xs font-semibold text-slate-600 mb-3">
              Production & Management Software
            </p>
            <div className="grid grid-cols-2 gap-2">
              {[
                "Movie Magic Scheduling",
                "Movie Magic Budgeting",
                "StudioBinder",
                "Celtx",
                "Shot Lister",
                "Shotgun",
                "Frame.io",
                "Monday.com",
              ].map((tool) => (
                <div
                  key={tool}
                  className="flex items-center space-x-2 p-2 border rounded hover:bg-slate-50"
                >
                  <Checkbox
                    id={`tool-${tool}`}
                    checked={formData.softwareTools?.includes(tool)}
                    onCheckedChange={() =>
                      toggleArrayField("softwareTools", tool)
                    }
                  />
                  <label
                    htmlFor={`tool-${tool}`}
                    className="text-sm cursor-pointer flex-1"
                  >
                    {tool}
                  </label>
                </div>
              ))}
            </div>
          </TabsContent>

          {/* CAMERA TAB */}
          <TabsContent value="camera" className="mt-0">
            <p className="text-xs font-semibold text-red-600 mb-3">
              Camera & Technical Software
            </p>
            <div className="grid grid-cols-2 gap-2">
              {[
                "Capture One",
                "Lightroom",
                "Camera Raw",
                "ARRI Camera Control",
                "RED Control",
                "Pomfort Livegrade",
              ].map((tool) => (
                <div
                  key={tool}
                  className="flex items-center space-x-2 p-2 border rounded hover:bg-slate-50"
                >
                  <Checkbox
                    id={`tool-${tool}`}
                    checked={formData.softwareTools?.includes(tool)}
                    onCheckedChange={() =>
                      toggleArrayField("softwareTools", tool)
                    }
                  />
                  <label
                    htmlFor={`tool-${tool}`}
                    className="text-sm cursor-pointer flex-1"
                  >
                    {tool}
                  </label>
                </div>
              ))}
            </div>
          </TabsContent>

          {/* CUSTOM SOFTWARE INPUT - INSIDE TABS */}
          <div className="mt-4 pt-4 border-t">
            <Label htmlFor="customSoftware" className="text-sm font-medium">
              Other Software (comma separated)
            </Label>
            <Input
              id="customSoftware"
              placeholder="e.g., Unreal Engine, Unity, AutoCAD, SketchUp..."
              className="mt-2"
              onBlur={(e) => {
                if (e.target.value.trim()) {
                  const customTools = e.target.value
                    .split(",")
                    .map((t) => t.trim())
                    .filter((t) => t);
                  customTools.forEach((tool) => {
                    if (!formData.softwareTools?.includes(tool)) {
                      toggleArrayField("softwareTools", tool);
                    }
                  });
                  e.target.value = "";
                }
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  if (e.currentTarget.value.trim()) {
                    const customTools = e.currentTarget.value
                      .split(",")
                      .map((t) => t.trim())
                      .filter((t) => t);
                    customTools.forEach((tool) => {
                      if (!formData.softwareTools?.includes(tool)) {
                        toggleArrayField("softwareTools", tool);
                      }
                    });
                    e.currentTarget.value = "";
                  }
                }
              }}
            />
            <p className="text-xs text-muted-foreground mt-1">
              Press Enter or Tab to add
            </p>
          </div>
        </Tabs>
      </div>

      <div>
        <Label htmlFor="equipmentAccess" className="font-semibold">
          Equipment / Gear Requirements
        </Label>
        <Textarea
          id="equipmentAccess"
          placeholder="Must have own camera, lighting kit, laptop, etc. OR equipment will be provided"
          rows={3}
          value={formData.equipmentAccess}
          onChange={(e) => updateField("equipmentAccess", e.target.value)}
          className="mt-2"
        />
      </div>
    </div>
  );
}

// Component: Cast Details
function CastDetails({ formData, updateField, toggleArrayField }: any) {
  // Helper to count selected items for badges
  const getCount = (arr: any[]) => arr?.length || 0;

  // State to control accordion expansion
  const [accordionValue, setAccordionValue] = useState<string[]>([
    "physical",
    "skills",
  ]);

  // Function to toggle expand/collapse all
  const toggleExpandAll = () => {
    if (accordionValue.length === 5) {
      // If all are expanded, collapse all
      setAccordionValue([]);
    } else {
      // Expand all sections
      setAccordionValue([
        "physical",
        "skills",
        "experience",
        "union",
        "sceneContent",
      ]);
    }
  };

  return (
    <div className="space-y-6">
      <div className="p-4 bg-slate-50 border-l-4 border-l-slate-600 rounded">
        <div className="flex gap-2 items-start justify-between">
          <div className="flex gap-2">
            <FileText className="w-5 h-5 text-slate-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-sm">
                Detailed Role Specifications
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Complete these sections to specify physical attributes, skills,
                experience, union requirements, and scene content details
              </p>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={toggleExpandAll}
            className="ml-4 flex-shrink-0"
          >
            {accordionValue.length === 5 ? (
              <>
                <ChevronUp className="w-4 h-4 mr-2" />
                Collapse All
              </>
            ) : (
              <>
                <ChevronDown className="w-4 h-4 mr-2" />
                Expand All
              </>
            )}
          </Button>
        </div>
      </div>

      <Accordion
        type="multiple"
        value={accordionValue}
        onValueChange={setAccordionValue}
        className="space-y-4"
      >
        {/* Section 1: Physical Attributes */}
        <AccordionItem
          value="physical"
          className="border rounded-lg px-0 shadow-sm border-b-[6px] border-b-[#0891B2] overflow-hidden bg-white"
        >
          <AccordionTrigger className="hover:no-underline px-4 py-3 bg-slate-50/50 border-b border-slate-200 shadow-sm">
            <div className="flex flex-1 items-center justify-between mr-4">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-[#0891B2]" />
                <span className="text-base font-semibold text-slate-800 text-[20px]">
                  Physical Attributes
                </span>
              </div>
              <div className="flex gap-2 hidden sm:flex">
                {getCount(formData.ethnicity) > 0 && (
                  <Badge
                    variant="secondary"
                    className="bg-cyan-50 text-[#0891B2] hover:bg-cyan-100 border-cyan-200"
                  >
                    {getCount(formData.ethnicity)} Ethnicities
                  </Badge>
                )}
                {getCount(formData.build) > 0 && (
                  <Badge
                    variant="secondary"
                    className="bg-cyan-50 text-[#0891B2] hover:bg-cyan-100 border-cyan-200"
                  >
                    {getCount(formData.build)} Builds
                  </Badge>
                )}
                {(formData.heightMin || formData.heightMax) && (
                  <Badge
                    variant="outline"
                    className="text-slate-600 border-slate-300"
                  >
                    Height Set
                  </Badge>
                )}
              </div>
            </div>
          </AccordionTrigger>
          <AccordionContent className="p-4 pt-6">
            {/* Informational Note */}
            <div className="flex gap-3 p-4 bg-cyan-50/50 border-l-4 border-l-[#0891B2] rounded mb-6">
              <Info className="w-5 h-5 text-[#0891B2] flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-sm text-slate-900">
                  Physical Appearance
                </p>
                <p className="text-xs text-slate-600 mt-0.5">
                  Define specific physical traits including height, build,
                  ethnicity, and hair details
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <Label className="text-sm">Height Range</Label>
                <div className="grid grid-cols-2 gap-2 mt-2">
                  <Input
                    placeholder="Min (ft)"
                    value={formData.heightMin}
                    onChange={(e) => updateField("heightMin", e.target.value)}
                  />
                  <Input
                    placeholder="Max (ft)"
                    value={formData.heightMax}
                    onChange={(e) => updateField("heightMax", e.target.value)}
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="weightRequirement" className="text-sm">
                  Weight / Build Requirement
                </Label>
                <Input
                  id="weightRequirement"
                  placeholder="e.g., Athletic build, Any, 60-70kg"
                  value={formData.weightRequirement}
                  onChange={(e) =>
                    updateField("weightRequirement", e.target.value)
                  }
                  className="mt-2"
                />
              </div>
            </div>

            <div className="mb-4">
              <Label className="text-sm mb-2 block">Body Type / Build</Label>
              <div className="grid grid-cols-4 gap-2">
                {[
                  "Slim",
                  "Athletic",
                  "Average",
                  "Muscular",
                  "Stocky",
                  "Heavy Set",
                  "Plus Size",
                  "Any",
                ].map((type) => (
                  <div
                    key={type}
                    className="flex items-center space-x-2 p-2 border rounded hover:bg-slate-50"
                  >
                    <Checkbox
                      id={`build-${type}`}
                      checked={formData.build?.includes(type)}
                      onCheckedChange={() => toggleArrayField("build", type)}
                    />
                    <label
                      htmlFor={`build-${type}`}
                      className="text-sm cursor-pointer"
                    >
                      {type}
                    </label>
                  </div>
                ))}
              </div>
            </div>

            <div className="mb-4">
              <Label className="text-sm mb-2 block">
                Skin Tone / Complexion
              </Label>
              <div className="grid grid-cols-5 gap-2">
                {[
                  "Very Fair",
                  "Fair",
                  "Medium",
                  "Olive",
                  "Tan",
                  "Brown",
                  "Dark Brown",
                  "Deep",
                  "Any",
                ].map((tone) => (
                  <div
                    key={tone}
                    className="flex items-center space-x-2 p-2 border rounded hover:bg-slate-50"
                  >
                    <Checkbox
                      id={`tone-${tone}`}
                      checked={formData.skinTone?.includes(tone)}
                      onCheckedChange={() => toggleArrayField("skinTone", tone)}
                    />
                    <label
                      htmlFor={`tone-${tone}`}
                      className="text-sm cursor-pointer"
                    >
                      {tone}
                    </label>
                  </div>
                ))}
              </div>
            </div>

            <div className="mb-4">
              <Label className="text-sm mb-2 block">Ethnicity / Look</Label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  "North Indian",
                  "South Indian",
                  "East Indian",
                  "West Indian",
                  "North East Indian",
                  "Kashmiri / Pahadi",
                  "Middle Eastern",
                  "Foreigner / Caucasian",
                  "East Asian",
                  "African",
                  "Tribal/Indigenous",
                  "Mixed Heritage",
                  "Any",
                ].map((eth) => (
                  <div
                    key={eth}
                    className="flex items-center space-x-2 p-2 border rounded hover:bg-slate-50"
                  >
                    <Checkbox
                      id={`eth-${eth}`}
                      checked={formData.ethnicity?.includes(eth)}
                      onCheckedChange={() => toggleArrayField("ethnicity", eth)}
                    />
                    <label
                      htmlFor={`eth-${eth}`}
                      className="text-sm cursor-pointer"
                    >
                      {eth}
                    </label>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label htmlFor="hairType" className="text-sm">
                  Hair Type
                </Label>
                <Select
                  value={formData.hairType}
                  onValueChange={(v) => updateField("hairType", v)}
                >
                  <SelectTrigger id="hairType" className="mt-2">
                    <SelectValue placeholder="Select" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Any">Any</SelectItem>
                    <SelectItem value="Straight">Straight</SelectItem>
                    <SelectItem value="Wavy">Wavy</SelectItem>
                    <SelectItem value="Curly">Curly</SelectItem>
                    <SelectItem value="Coily">Coily</SelectItem>
                    <SelectItem value="Bald">Bald</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="facialHair" className="text-sm">
                  Facial Hair
                </Label>
                <Select
                  value={formData.facialHair}
                  onValueChange={(v) => updateField("facialHair", v)}
                >
                  <SelectTrigger id="facialHair" className="mt-2">
                    <SelectValue placeholder="Select" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Any">Any / No Preference</SelectItem>
                    <SelectItem value="Clean Shaven">
                      Must Be Clean Shaven
                    </SelectItem>
                    <SelectItem value="Beard Required">
                      Beard Required
                    </SelectItem>
                    <SelectItem value="Mustache">Mustache</SelectItem>
                    <SelectItem value="Willing to Grow">
                      Willing to Grow
                    </SelectItem>
                    <SelectItem value="Willing to Shave">
                      Willing to Shave
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="distinctiveFeatures" className="text-sm">
                  Distinctive Features
                </Label>
                <Input
                  id="distinctiveFeatures"
                  placeholder="Scars, tattoos, etc."
                  value={formData.distinctiveFeatures}
                  onChange={(e) =>
                    updateField("distinctiveFeatures", e.target.value)
                  }
                  className="mt-2"
                />
              </div>
            </div>
          </AccordionContent>
        </AccordionItem>

        {/* Section 2: Skills & Abilities */}
        <AccordionItem
          value="skills"
          className="border rounded-lg px-0 shadow-sm border-b-[6px] border-b-[#9333EA] overflow-hidden bg-white"
        >
          <AccordionTrigger className="hover:no-underline px-4 py-3 bg-slate-50/50">
            <div className="flex flex-1 items-center justify-between mr-4">
              <div className="flex items-center gap-2">
                <Zap className="w-5 h-5 text-[#9333EA]" />
                <span className="text-base font-semibold text-slate-800 text-[20px]">
                  Skills & Abilities
                </span>
              </div>
              <div className="flex gap-2 hidden sm:flex">
                {getCount(formData.languageFluency) > 0 && (
                  <Badge
                    variant="secondary"
                    className="bg-purple-50 text-[#9333EA] hover:bg-purple-100 border-purple-200"
                  >
                    {getCount(formData.languageFluency)} Languages
                  </Badge>
                )}
                {getCount(formData.actingSkills) +
                  getCount(formData.physicalSkills) >
                  0 && (
                  <Badge
                    variant="secondary"
                    className="bg-purple-50 text-[#9333EA] hover:bg-purple-100 border-purple-200"
                  >
                    {getCount(formData.actingSkills) +
                      getCount(formData.physicalSkills)}{" "}
                    Skills
                  </Badge>
                )}
              </div>
            </div>
          </AccordionTrigger>
          <AccordionContent className="p-4 pt-6">
            {/* Informational Note */}
            <div className="flex gap-3 p-4 bg-purple-50/50 border-l-4 border-l-[#9333EA] rounded mb-6">
              <Info className="w-5 h-5 text-[#9333EA] flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-sm text-slate-900">
                  Performance Skills
                </p>
                <p className="text-xs text-slate-600 mt-0.5">
                  List required languages, acting techniques, athletic
                  abilities, and musical talents
                </p>
              </div>
            </div>

            <div className="mb-4">
              <Label className="text-sm mb-2 block">
                Language Fluency Required
              </Label>
              <div className="grid grid-cols-4 gap-2">
                {[
                  "English",
                  "Hindi",
                  "Tamil",
                  "Telugu",
                  "Malayalam",
                  "Kannada",
                  "Bengali",
                  "Marathi",
                  "Gujarati",
                  "Punjabi",
                  "Urdu",
                  "Other",
                ].map((lang) => (
                  <div
                    key={lang}
                    className="flex items-center space-x-2 p-2 border rounded hover:bg-slate-50"
                  >
                    <Checkbox
                      id={`lang-${lang}`}
                      checked={formData.languageFluency?.includes(lang)}
                      onCheckedChange={() =>
                        toggleArrayField("languageFluency", lang)
                      }
                    />
                    <label
                      htmlFor={`lang-${lang}`}
                      className="text-sm cursor-pointer"
                    >
                      {lang}
                    </label>
                  </div>
                ))}
              </div>
            </div>

            <div className="mb-4">
              <Label className="text-sm mb-2 block">
                Acting Skills / Techniques
              </Label>
              <div className="grid grid-cols-3 gap-2 mb-3">
                {[
                  "Method Acting",
                  "Classical Theatre",
                  "Improvisation",
                  "Comedy Timing",
                  "Emotional Range",
                  "Voice Modulation",
                  "Accent Work",
                  "Physical Theatre",
                ].map((skill) => (
                  <div
                    key={skill}
                    className="flex items-center space-x-2 p-2 border rounded hover:bg-slate-50"
                  >
                    <Checkbox
                      id={`acting-${skill}`}
                      checked={formData.actingSkills?.includes(skill)}
                      onCheckedChange={() =>
                        toggleArrayField("actingSkills", skill)
                      }
                    />
                    <label
                      htmlFor={`acting-${skill}`}
                      className="text-sm cursor-pointer text-xs"
                    >
                      {skill}
                    </label>
                  </div>
                ))}
              </div>

              {/* Dynamic Skills Section */}
              <div className="bg-slate-50 p-2 rounded-md border border-slate-100 mt-2">
                <div className="flex flex-wrap gap-2 items-center">
                  {(formData.actingSkills || [])
                    .filter(
                      (skill: string) =>
                        ![
                          "Method Acting",
                          "Classical Theatre",
                          "Improvisation",
                          "Comedy Timing",
                          "Emotional Range",
                          "Voice Modulation",
                          "Accent Work",
                          "Physical Theatre",
                        ].includes(skill),
                    )
                    .map((skill: string) => (
                      <Badge
                        key={skill}
                        variant="secondary"
                        className="pl-2 pr-1 h-8 flex items-center gap-1 bg-white border shadow-sm hover:bg-slate-50"
                      >
                        <span>{skill}</span>
                        <button
                          type="button"
                          onClick={() =>
                            toggleArrayField("actingSkills", skill)
                          }
                          className="text-muted-foreground hover:text-red-600 rounded-full p-0.5 transition-colors hover:bg-slate-100"
                          title="Remove skill"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span className="sr-only">Remove {skill}</span>
                        </button>
                      </Badge>
                    ))}

                  <div className="relative flex items-center h-8">
                    <Plus className="absolute left-2 w-3.5 h-3.5 text-muted-foreground pointer-events-none" />
                    <Input
                      placeholder="Add other..."
                      className="pl-7 h-8 w-32 text-xs bg-white border-dashed focus:border-solid transition-all focus:w-48"
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          const val = e.currentTarget.value.trim();
                          if (val && !formData.actingSkills?.includes(val)) {
                            toggleArrayField("actingSkills", val);
                            e.currentTarget.value = "";
                          } else if (
                            val &&
                            formData.actingSkills?.includes(val)
                          ) {
                            e.currentTarget.value = "";
                          }
                        }
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="mb-4">
              <Label className="text-sm mb-2 block">Physical Skills</Label>
              <div className="grid grid-cols-4 gap-2">
                {[
                  "Dancing",
                  "Martial Arts",
                  "Swimming",
                  "Horse Riding",
                  "Bike Riding",
                  "Driving",
                  "Gymnastics",
                  "Stunts",
                  "Sports",
                  "Yoga",
                  "Parkour",
                  "Rock Climbing",
                ].map((skill) => (
                  <div
                    key={skill}
                    className="flex items-center space-x-2 p-2 border rounded hover:bg-slate-50"
                  >
                    <Checkbox
                      id={`physical-${skill}`}
                      checked={formData.physicalSkills?.includes(skill)}
                      onCheckedChange={() =>
                        toggleArrayField("physicalSkills", skill)
                      }
                    />
                    <label
                      htmlFor={`physical-${skill}`}
                      className="text-sm cursor-pointer text-xs"
                    >
                      {skill}
                    </label>
                  </div>
                ))}
              </div>
            </div>

            <div className="mb-4">
              <Label className="text-sm mb-2 block">
                Musical / Performance Skills
              </Label>
              <div className="grid grid-cols-4 gap-2">
                {[
                  "Singing",
                  "Classical Music",
                  "Western Music",
                  "Guitar",
                  "Piano",
                  "Drums",
                  "Other Instrument",
                ].map((skill) => (
                  <div
                    key={skill}
                    className="flex items-center space-x-2 p-2 border rounded hover:bg-slate-50"
                  >
                    <Checkbox
                      id={`music-${skill}`}
                      checked={formData.musicalSkills?.includes(skill)}
                      onCheckedChange={() =>
                        toggleArrayField("musicalSkills", skill)
                      }
                    />
                    <label
                      htmlFor={`music-${skill}`}
                      className="text-sm cursor-pointer text-xs"
                    >
                      {skill}
                    </label>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <Label htmlFor="otherTalents" className="text-sm">
                Other Special Talents / Abilities
              </Label>
              <Textarea
                id="otherTalents"
                placeholder="Any unique skills or talents that would be valuable for this role..."
                rows={2}
                value={formData.otherTalents}
                onChange={(e) => updateField("otherTalents", e.target.value)}
                className="mt-2"
              />
            </div>
          </AccordionContent>
        </AccordionItem>

        {/* Section 3: Experience & Training */}
        <AccordionItem
          value="experience"
          className="border rounded-lg px-0 shadow-sm border-b-[6px] border-b-[#059669] overflow-hidden bg-white"
        >
          <AccordionTrigger className="hover:no-underline px-4 py-3 bg-slate-50/50">
            <div className="flex flex-1 items-center justify-between mr-4">
              <div className="flex items-center gap-2">
                <Briefcase className="w-5 h-5 text-[#059669]" />
                <span className="text-base font-semibold text-slate-800 text-[20px]">
                  Experience & Training
                </span>
              </div>
              <div className="flex gap-2 hidden sm:flex">
                {formData.experienceLevel &&
                  formData.experienceLevel !== "All Levels" && (
                    <Badge
                      variant="secondary"
                      className="bg-emerald-50 text-[#059669] hover:bg-emerald-100 border-emerald-200"
                    >
                      {formData.experienceLevel}
                    </Badge>
                  )}
                {getCount(formData.previousWorkType) > 0 && (
                  <Badge
                    variant="secondary"
                    className="bg-emerald-50 text-[#059669] hover:bg-emerald-100 border-emerald-200"
                  >
                    {getCount(formData.previousWorkType)} Work Types
                  </Badge>
                )}
              </div>
            </div>
          </AccordionTrigger>
          <AccordionContent className="p-4 pt-6">
            {/* Informational Note */}
            <div className="flex gap-3 p-4 bg-emerald-50/50 border-l-4 border-l-[#059669] rounded mb-6">
              <Info className="w-5 h-5 text-[#059669] flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-sm text-slate-900">
                  Professional Experience
                </p>
                <p className="text-xs text-slate-600 mt-0.5">
                  Specify the required experience level, training background,
                  and past work history
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="experienceLevel" className="text-sm">
                  Experience Level
                </Label>
                <Select
                  value={formData.experienceLevel}
                  onValueChange={(v) => updateField("experienceLevel", v)}
                >
                  <SelectTrigger id="experienceLevel" className="mt-2">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Fresher">
                      Fresher / First Time
                    </SelectItem>
                    <SelectItem value="Some Experience">
                      Some Experience
                    </SelectItem>
                    <SelectItem value="Experienced">Experienced</SelectItem>
                    <SelectItem value="Professional">
                      Professional Only
                    </SelectItem>
                    <SelectItem value="All Levels">
                      All Levels Welcome
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="trainingRequired" className="text-sm">
                  Training / Education
                </Label>
                <Input
                  id="trainingRequired"
                  placeholder="e.g., FTII, NSD, Drama school, or not required"
                  value={formData.trainingRequired}
                  onChange={(e) =>
                    updateField("trainingRequired", e.target.value)
                  }
                  className="mt-2"
                />
              </div>
            </div>

            <div className="mt-4">
              <Label className="text-sm mb-2 block">Previous Work Type</Label>
              <div className="grid grid-cols-4 gap-2">
                {[
                  "Film",
                  "TV Series",
                  "Web Series",
                  "Theatre",
                  "Commercials",
                  "Music Videos",
                  "Short Films",
                  "Student Films",
                ].map((type) => (
                  <div
                    key={type}
                    className="flex items-center space-x-2 p-2 border rounded hover:bg-slate-50"
                  >
                    <Checkbox
                      id={`prev-${type}`}
                      checked={formData.previousWorkType?.includes(type)}
                      onCheckedChange={() =>
                        toggleArrayField("previousWorkType", type)
                      }
                    />
                    <label
                      htmlFor={`prev-${type}`}
                      className="text-sm cursor-pointer text-xs"
                    >
                      {type}
                    </label>
                  </div>
                ))}
              </div>
            </div>
          </AccordionContent>
        </AccordionItem>

        {/* Section 4: Union & Representation */}
        <AccordionItem
          value="union"
          className="border rounded-lg px-0 shadow-sm border-b-[6px] border-b-[#D97706] overflow-hidden bg-white"
        >
          <AccordionTrigger className="hover:no-underline px-4 py-3 bg-slate-50/50">
            <div className="flex flex-1 items-center justify-between mr-4">
              <div className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-[#D97706]" />
                <span className="text-base font-semibold text-slate-800 text-[20px]">
                  Union & Representation
                </span>
              </div>
              <div className="flex gap-2 hidden sm:flex">
                {formData.unionAffiliation &&
                  formData.unionAffiliation !== "Non-Union" && (
                    <Badge
                      variant="secondary"
                      className="bg-amber-50 text-[#D97706] hover:bg-amber-100 border-amber-200"
                    >
                      {formData.unionAffiliation}
                    </Badge>
                  )}
              </div>
            </div>
          </AccordionTrigger>
          <AccordionContent className="p-4 pt-6">
            {/* Informational Note */}
            <div className="flex gap-3 p-4 bg-amber-50/50 border-l-4 border-l-[#D97706] rounded mb-6">
              <Info className="w-5 h-5 text-[#D97706] flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-sm text-slate-900">
                  Union Requirements
                </p>
                <p className="text-xs text-slate-600 mt-0.5">
                  Set union affiliation requirements, jurisdiction details, and
                  representation preferences
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="unionAffiliation" className="font-semibold">
                  Union Affiliation
                </Label>
                <Input
                  id="unionAffiliation"
                  placeholder="e.g., SAG-AFTRA, CINTAA, IFTDA, FWICE, Non-Union, etc."
                  value={formData.unionAffiliation}
                  onChange={(e) =>
                    updateField("unionAffiliation", e.target.value)
                  }
                  className="mt-2"
                />
              </div>

              <div>
                <Label htmlFor="unionJurisdiction" className="text-sm">
                  Union Jurisdiction
                </Label>
                <Input
                  id="unionJurisdiction"
                  placeholder="e.g., Mumbai, National"
                  value={formData.unionJurisdiction}
                  onChange={(e) =>
                    updateField("unionJurisdiction", e.target.value)
                  }
                  className="mt-2"
                />
              </div>
            </div>

            <div className="mt-4">
              <div className="flex items-center space-x-2 p-3 border rounded">
                <Checkbox
                  id="unionWaiver"
                  checked={formData.unionWaiver}
                  onCheckedChange={(checked) =>
                    updateField("unionWaiver", checked)
                  }
                />
                <label
                  htmlFor="unionWaiver"
                  className="text-sm cursor-pointer font-medium"
                >
                  Open to Non-Union Members
                </label>
              </div>
            </div>
          </AccordionContent>
        </AccordionItem>

        {/* Section 5: Scene Content & Requirements */}
        <AccordionItem
          value="sceneContent"
          className="border rounded-lg px-0 shadow-sm border-b-[6px] border-b-[#E11D48] overflow-hidden bg-white"
        >
          <AccordionTrigger className="hover:no-underline px-4 py-3 bg-slate-50/50">
            <div className="flex flex-1 items-center justify-between mr-4">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-[#E11D48]" />
                <span className="text-base font-semibold text-slate-800 text-[20px]">
                  Scene Content & Requirements
                </span>
              </div>
            </div>
          </AccordionTrigger>
          <AccordionContent className="p-4 pt-6">
            {/* Informational Note */}
            <div className="flex gap-3 p-4 bg-rose-50/50 border-l-4 border-l-[#E11D48] rounded mb-6">
              <Info className="w-5 h-5 text-[#E11D48] flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-sm text-slate-900">
                  Scene Disclosures
                </p>
                <p className="text-xs text-slate-600 mt-0.5">
                  Flag sensitive content such as intimacy, nudity, stunts, or
                  other special requirements
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <Label htmlFor="intimacyLevel" className="text-sm">
                  Intimacy Level
                </Label>
                <Select
                  value={formData.intimacyLevel}
                  onValueChange={(v) => updateField("intimacyLevel", v)}
                >
                  <SelectTrigger id="intimacyLevel" className="mt-2">
                    <SelectValue placeholder="Select level" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="None">None</SelectItem>
                    <SelectItem value="Kissing">
                      Kissing / Romantic Scenes
                    </SelectItem>
                    <SelectItem value="Simulated">
                      Simulated Intimacy
                    </SelectItem>
                    <SelectItem value="Suggestive">
                      Suggestive (No Actual Intimacy)
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="nudityLevel" className="text-sm">
                  Nudity Level
                </Label>
                <Select
                  value={formData.nudityLevel}
                  onValueChange={(v) => updateField("nudityLevel", v)}
                >
                  <SelectTrigger id="nudityLevel" className="mt-2">
                    <SelectValue placeholder="Select level" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="None">None</SelectItem>
                    <SelectItem value="Partial">
                      Partial (with modesty garments)
                    </SelectItem>
                    <SelectItem value="Implied">
                      Implied (artistic, no actual nudity)
                    </SelectItem>
                    <SelectItem value="Full">
                      Full (with intimacy coordinator)
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="flex items-center space-x-2 p-3 border rounded">
                <Checkbox
                  id="intimacyCoordinator"
                  checked={formData.intimacyCoordinator}
                  onCheckedChange={(checked) =>
                    updateField("intimacyCoordinator", checked)
                  }
                />
                <label
                  htmlFor="intimacyCoordinator"
                  className="text-sm cursor-pointer font-medium"
                >
                  Intimacy Coordinator on Set
                </label>
              </div>

              <div className="flex items-center space-x-2 p-3 border rounded">
                <Checkbox
                  id="specialEffects"
                  checked={formData.specialEffects}
                  onCheckedChange={(checked) =>
                    updateField("specialEffects", checked)
                  }
                />
                <label
                  htmlFor="specialEffects"
                  className="text-sm cursor-pointer font-medium"
                >
                  Special Effects / VFX
                </label>
              </div>
            </div>

            <div className="mt-4">
              <Label htmlFor="sensitiveContent" className="text-sm">
                Sensitive Content Warning
              </Label>
              <Textarea
                id="sensitiveContent"
                placeholder="Any triggering content, mature themes, or sensitive topics that talent should be aware of..."
                rows={2}
                value={formData.sensitiveContent}
                onChange={(e) =>
                  updateField("sensitiveContent", e.target.value)
                }
                className="mt-2"
              />
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
}

// Component: Crew Details
function CrewDetails({ formData, updateField, toggleArrayField }: any) {
  return (
    <div className="space-y-6">
      <div className="p-4 bg-[#F5F6FA] border-l-4 border-l-[#4880FF] rounded">
        <div className="flex gap-2">
          <Award className="w-5 h-5 text-[#4880FF] flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-sm">
              Technical Qualifications & Portfolio
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Certifications, equipment, and work samples required
            </p>
          </div>
        </div>
      </div>

      <div>
        <Label className="text-sm mb-2 block">
          Certifications / Licenses Required
        </Label>
        <div className="grid grid-cols-3 gap-2">
          {[
            "Safety Certification",
            "Drone License",
            "Driving License",
            "First Aid",
            "OSHA",
            "Industry Specific",
            "None Required",
          ].map((cert) => (
            <div
              key={cert}
              className="flex items-center space-x-2 p-2 border rounded hover:bg-slate-50"
            >
              <Checkbox
                id={`cert-${cert}`}
                checked={formData.certifications?.includes(cert)}
                onCheckedChange={() => toggleArrayField("certifications", cert)}
              />
              <label
                htmlFor={`cert-${cert}`}
                className="text-sm cursor-pointer text-xs"
              >
                {cert}
              </label>
            </div>
          ))}
        </div>
      </div>

      <div>
        <div className="flex items-center space-x-2 p-3 border rounded">
          <Checkbox
            id="portfolioRequired"
            checked={formData.portfolioRequired}
            onCheckedChange={(checked) =>
              updateField("portfolioRequired", checked)
            }
          />
          <label
            htmlFor="portfolioRequired"
            className="text-sm cursor-pointer font-medium"
          >
            Portfolio / Work Samples Required
          </label>
        </div>
      </div>

      <div>
        <Label htmlFor="references" className="text-sm">
          Number of Professional References Required
        </Label>
        <Input
          id="references"
          type="number"
          placeholder="e.g., 2"
          value={formData.references}
          onChange={(e) => updateField("references", parseInt(e.target.value))}
          className="mt-2"
        />
      </div>
    </div>
  );
}

// Component: Audition Details
function AuditionDetails({
  formData,
  updateField,
  toggleArrayField,
  roleFor,
}: any) {
  const isCast = roleFor === "Cast";

  return (
    <AccordionItem
      value="audition-section"
      className="border rounded-lg px-0 shadow-sm border-b-4 border-b-green-500 overflow-hidden bg-white"
    >
      <AccordionTrigger className="hover:no-underline px-4 py-3 bg-slate-50/50 border-b border-slate-200 shadow-sm">
        <div className="flex flex-1 items-center justify-between mr-4">
          <div className="flex items-center gap-2">
            <Video className="w-5 h-5 text-green-600" />
            <span className="text-base font-semibold text-slate-800 text-[20px]">
              {isCast ? "Audition Details" : "Interview Details"}
            </span>
          </div>
        </div>
      </AccordionTrigger>
      <AccordionContent className="p-4 pt-6">
        <div className="space-y-6">
          {/* Informational Note */}
          <div className="flex gap-3 p-4 bg-green-50/50 border-l-4 border-l-green-600 rounded mb-6">
            <Info className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-sm text-slate-900">
                Audition Process & Requirements
              </p>
              <p className="text-xs text-slate-600 mt-0.5">
                Specify how talent should audition (in-person, self-tape,
                hybrid), dates, locations, and submission guidelines
              </p>
            </div>
          </div>

          <div>
            <Label htmlFor="auditionFormat" className="font-semibold">
              Audition Format <span className="text-red-500">*</span>
            </Label>
            <Select
              value={formData.auditionFormat}
              onValueChange={(v) => updateField("auditionFormat", v)}
            >
              <SelectTrigger id="auditionFormat" className="mt-2">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="In-Person">In-Person Audition</SelectItem>
                <SelectItem value="Self-Tape">Self-Tape Submission</SelectItem>
                <SelectItem value="Hybrid">
                  Hybrid (both in person & Self Tape)
                </SelectItem>
                <SelectItem value="Virtual">
                  Virtual/online (zoom etc)
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <Label htmlFor="auditionStartDate" className="text-sm">
                Audition Start Date
              </Label>
              <div className="relative mt-2">
                <Input
                  id="auditionStartDate"
                  type="date"
                  value={formData.auditionStartDate}
                  onChange={(e) =>
                    updateField("auditionStartDate", e.target.value)
                  }
                  className="pl-9"
                />
                <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
              </div>
            </div>
            <div>
              <Label htmlFor="auditionEndDate" className="text-sm">
                Audition End Date
              </Label>
              <div className="relative mt-2">
                <Input
                  id="auditionEndDate"
                  type="date"
                  value={formData.auditionEndDate}
                  onChange={(e) =>
                    updateField("auditionEndDate", e.target.value)
                  }
                  className="pl-9"
                />
                <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
              </div>
            </div>
            <div>
              <Label htmlFor="callbackDate" className="text-sm">
                Callback Date
              </Label>
              <div className="relative mt-2">
                <Input
                  id="callbackDate"
                  type="date"
                  value={formData.callbackDate}
                  onChange={(e) => updateField("callbackDate", e.target.value)}
                  className="pl-9"
                />
                <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
              </div>
            </div>
          </div>

          {["In-Person", "Hybrid"].includes(formData.auditionFormat) && (
            <div className="p-4 border rounded-lg bg-slate-50">
              <h4 className="font-semibold mb-3">Audition Location & Time</h4>

              <div className="mb-4">
                <Label htmlFor="auditionAddress" className="text-sm">
                  Address
                </Label>
                <Input
                  id="auditionAddress"
                  placeholder="Enter full address"
                  value={formData.auditionAddress || ""}
                  onChange={(e) =>
                    updateField("auditionAddress", e.target.value)
                  }
                  className="mt-2"
                />
              </div>

              <div className="grid grid-cols-3 gap-4 mb-4">
                <div>
                  <Label htmlFor="auditionCity" className="text-sm">
                    City
                  </Label>
                  <Input
                    id="auditionCity"
                    placeholder="e.g., Mumbai"
                    value={formData.auditionCity || ""}
                    onChange={(e) =>
                      updateField("auditionCity", e.target.value)
                    }
                    className="mt-2"
                  />
                </div>
                <div>
                  <Label htmlFor="auditionPincode" className="text-sm">
                    Pin Code
                  </Label>
                  <Input
                    id="auditionPincode"
                    placeholder="e.g., 400001"
                    value={formData.auditionPincode || ""}
                    onChange={(e) =>
                      updateField("auditionPincode", e.target.value)
                    }
                    className="mt-2"
                  />
                </div>
                <div>
                  <Label htmlFor="auditionState" className="text-sm">
                    State
                  </Label>
                  <Input
                    id="auditionState"
                    placeholder="e.g., Maharashtra"
                    value={formData.auditionState || ""}
                    onChange={(e) =>
                      updateField("auditionState", e.target.value)
                    }
                    className="mt-2"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="submissionDeadline" className="text-sm">
                    Application Deadline
                  </Label>
                  <div className="relative mt-2">
                    <Input
                      id="submissionDeadline"
                      type="date"
                      value={formData.submissionDeadline || ""}
                      onChange={(e) =>
                        updateField("submissionDeadline", e.target.value)
                      }
                      className="pl-9"
                    />
                    <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
                  </div>
                </div>

                <div>
                  <Label htmlFor="auditionTime" className="text-sm">
                    Audition Time
                  </Label>
                  <div className="relative mt-2">
                    <Input
                      id="auditionTime"
                      type="time"
                      value={(formData as any).auditionTime || ""}
                      onChange={(e) =>
                        updateField("auditionTime" as any, e.target.value)
                      }
                      className="pl-9"
                    />
                    <Clock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
                  </div>
                </div>
              </div>
            </div>
          )}

          {["Self-Tape", "Hybrid"].includes(formData.auditionFormat) && (
            <div className="p-4 border rounded-lg bg-slate-50">
              <h4 className="font-semibold mb-3">Self-Tape Specifications</h4>

              <div className="grid grid-cols-2 gap-4 mb-3">
                <div>
                  <Label htmlFor="selfTapeDeadline" className="text-sm">
                    Self-Tape Deadline
                  </Label>
                  <div className="relative mt-2">
                    <Input
                      id="selfTapeDeadline"
                      type="date"
                      value={formData.selfTapeDeadline || ""}
                      onChange={(e) =>
                        updateField("selfTapeDeadline", e.target.value)
                      }
                      className="pl-9"
                    />
                    <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
                  </div>
                </div>
                <div>
                  <Label className="text-sm font-semibold text-slate-900">
                    Video Format
                  </Label>
                  <div
                    onClick={() => {
                      const current = formData.selfTapeSpecs?.videoFormat || "";
                      const hasFormat =
                        current.includes("MP4") || current.includes("MOV");
                      updateField("selfTapeSpecs", {
                        ...formData.selfTapeSpecs,
                        videoFormat: hasFormat ? "" : "MP4, MOV",
                      });
                    }}
                    className={`
                    mt-1 flex items-start gap-2 p-2 rounded-lg border cursor-pointer transition-all duration-200
                    ${
                      formData.selfTapeSpecs?.videoFormat?.includes("MP4") ||
                      formData.selfTapeSpecs?.videoFormat?.includes("MOV")
                        ? "bg-white border-blue-500 ring-1 ring-blue-500 shadow-sm"
                        : "bg-white border-slate-200 hover:border-slate-300"
                    }
                  `}
                  >
                    <div
                      className={`
                    mt-0.5 w-4 h-4 rounded flex items-center justify-center transition-colors border flex-shrink-0
                    ${
                      formData.selfTapeSpecs?.videoFormat?.includes("MP4") ||
                      formData.selfTapeSpecs?.videoFormat?.includes("MOV")
                        ? "bg-slate-900 border-slate-900 text-white"
                        : "border-slate-300 bg-white"
                    }
                  `}
                    >
                      {(formData.selfTapeSpecs?.videoFormat?.includes("MP4") ||
                        formData.selfTapeSpecs?.videoFormat?.includes(
                          "MOV",
                        )) && (
                        <svg
                          width="10"
                          height="10"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="4"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <polyline points="20 6 9 17 4 12"></polyline>
                        </svg>
                      )}
                    </div>
                    <div className="space-y-0.5">
                      <div className="text-xs font-semibold text-slate-900">
                        Audition Video
                      </div>
                      <div className="text-[10px] text-slate-500 leading-tight">
                        Talent must upload a video based on script
                      </div>
                      <div className="text-[9px] text-slate-400 font-medium pt-0.5">
                        Format MP4 or MOV
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="maxLength" className="text-sm">
                    Max Video Length
                  </Label>
                  <Input
                    id="maxLength"
                    placeholder="e.g., 3 minutes"
                    value={formData.selfTapeSpecs?.maxLength || ""}
                    onChange={(e) =>
                      updateField("selfTapeSpecs", {
                        ...formData.selfTapeSpecs,
                        maxLength: e.target.value,
                      })
                    }
                    className="mt-2"
                  />
                </div>
                <div>
                  <Label htmlFor="backgroundType" className="text-sm">
                    Background Type
                  </Label>
                  <Input
                    id="backgroundType"
                    placeholder="e.g., Plain wall, neutral"
                    value={formData.selfTapeSpecs?.backgroundType || ""}
                    onChange={(e) =>
                      updateField("selfTapeSpecs", {
                        ...formData.selfTapeSpecs,
                        backgroundType: e.target.value,
                      })
                    }
                    className="mt-2"
                  />
                </div>
                <div>
                  <Label htmlFor="uploadPlatform" className="text-sm">
                    Upload Platform
                  </Label>
                  <Input
                    id="uploadPlatform"
                    placeholder="e.g., Google Drive, WeTransfer"
                    value={formData.selfTapeSpecs?.uploadPlatform || ""}
                    onChange={(e) =>
                      updateField("selfTapeSpecs", {
                        ...formData.selfTapeSpecs,
                        uploadPlatform: e.target.value,
                      })
                    }
                    className="mt-2"
                  />
                </div>
              </div>

              <div className="mt-3">
                <div className="flex items-center space-x-2 p-2 border rounded bg-white">
                  <Checkbox
                    id="slateRequired"
                    checked={formData.selfTapeSpecs?.slateRequired || false}
                    onCheckedChange={(checked) =>
                      updateField("selfTapeSpecs", {
                        ...formData.selfTapeSpecs,
                        slateRequired: checked,
                      })
                    }
                  />
                  <label
                    htmlFor="slateRequired"
                    className="text-sm cursor-pointer font-medium"
                  >
                    Slate Required (Name, role, location at start of video)
                  </label>
                </div>
              </div>
            </div>
          )}

          {isCast && (
            <>
              <Separator />
              <div>
                <Label htmlFor="auditionSides" className="font-semibold">
                  Sides / Script Excerpt (if available)
                </Label>

                <div className="mt-2 space-y-4">
                  {/* File Upload Option */}
                  <div className="border-2 border-dashed border-slate-300 rounded-lg p-4 text-center hover:bg-slate-50 transition-colors cursor-pointer relative bg-slate-50/50">
                    <input
                      type="file"
                      id="scriptUpload"
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                      accept=".pdf,.doc,.docx,.txt"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) updateField("scriptFile", file.name);
                      }}
                    />
                    <div className="flex flex-col items-center justify-center space-y-1 pointer-events-none">
                      <div className="p-2 bg-blue-100 rounded-full">
                        <FileText className="w-5 h-5 text-blue-600" />
                      </div>
                      <div className="text-sm font-medium text-slate-900">
                        {formData.scriptFile ? (
                          <span className="text-green-600 flex items-center gap-1">
                            <CheckCircle2 className="w-4 h-4" />{" "}
                            {formData.scriptFile}
                          </span>
                        ) : (
                          "Click to upload script"
                        )}
                      </div>
                      <div className="text-xs text-slate-500">
                        PDF, Word (DOC/DOCX), or Text files
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <Label htmlFor="preparationMaterial" className="font-semibold">
                  What to Prepare
                </Label>
                <Textarea
                  id="preparationMaterial"
                  placeholder="e.g., Prepare a 2-minute monologue, Learn the provided scene, Bring questions about the character..."
                  rows={3}
                  value={formData.preparationMaterial}
                  onChange={(e) =>
                    updateField("preparationMaterial", e.target.value)
                  }
                  className="mt-2"
                />
              </div>
            </>
          )}
        </div>
      </AccordionContent>
    </AccordionItem>
  );
}

// Component: Production Details
function ProductionDetails({
  formData,
  updateField,
  toggleArrayField,
  roleFor,
}: any) {
  const isCast = roleFor === "Cast";

  return (
    <AccordionItem
      value="production-section"
      className="border rounded-lg px-0 shadow-sm border-b-4 border-b-orange-500 overflow-hidden bg-white"
    >
      <AccordionTrigger className="hover:no-underline px-4 py-3 bg-slate-50/50 border-b border-slate-200 shadow-sm">
        <div className="flex flex-1 items-center justify-between mr-4">
          <div className="flex items-center gap-2">
            <Clapperboard className="w-5 h-5 text-orange-600" />
            <span className="text-base font-semibold text-slate-800 text-[20px]">
              Production Details
            </span>
          </div>
        </div>
      </AccordionTrigger>
      <AccordionContent className="p-4 pt-6">
        <div className="space-y-6">
          {/* Informational Note */}
          <div className="flex gap-3 p-4 bg-orange-50/50 border-l-4 border-l-orange-600 rounded mb-6">
            <Info className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-sm text-slate-900">
                Production Schedule & Details
              </p>
              <p className="text-xs text-slate-600 mt-0.5">
                Provide shooting dates, location, schedule, and
                production-specific requirements for this role
              </p>
            </div>
          </div>

          <div>
            <h4 className="font-semibold mb-3">Shooting Schedule & Dates</h4>

            <div className="grid grid-cols-3 gap-4 mb-4">
              <div>
                <Label htmlFor="shootingStartDate" className="text-sm">
                  Start Date
                </Label>
                <Input
                  id="shootingStartDate"
                  type="date"
                  value={formData.shootingStartDate || ""}
                  onChange={(e) =>
                    updateField("shootingStartDate", e.target.value)
                  }
                  className="mt-2"
                />
              </div>
              <div>
                <Label htmlFor="shootingEndDate" className="text-sm">
                  End Date
                </Label>
                <Input
                  id="shootingEndDate"
                  type="date"
                  value={formData.shootingEndDate || ""}
                  onChange={(e) =>
                    updateField("shootingEndDate", e.target.value)
                  }
                  className="mt-2"
                />
              </div>
              <div>
                <Label htmlFor="totalShootDays" className="text-sm">
                  Total Shoot Days
                </Label>
                <Input
                  id="totalShootDays"
                  type="number"
                  placeholder="e.g., 30"
                  value={formData.totalShootDays || ""}
                  onChange={(e) =>
                    updateField("totalShootDays", parseInt(e.target.value))
                  }
                  className="mt-2"
                />
              </div>
            </div>

            {isCast ? (
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="workDaysPerWeek" className="text-sm">
                    Work Days Per Week
                  </Label>
                  <Input
                    id="workDaysPerWeek"
                    placeholder="e.g., 5-6 days"
                    value={formData.workDaysPerWeek || ""}
                    onChange={(e) =>
                      updateField("workDaysPerWeek", e.target.value)
                    }
                    className="mt-2"
                  />
                </div>
                <div>
                  <Label htmlFor="estimatedWrapDate" className="text-sm">
                    Estimated Wrap Date
                  </Label>
                  <Input
                    id="estimatedWrapDate"
                    type="date"
                    value={formData.estimatedWrapDate || ""}
                    onChange={(e) =>
                      updateField("estimatedWrapDate", e.target.value)
                    }
                    className="mt-2"
                  />
                </div>
              </div>
            ) : null}
          </div>

          <Separator />

          {isCast && (
            <>
              <div>
                <h4 className="font-semibold mb-3">
                  Shooting timing/Call Sheet
                </h4>
                <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="castDirectReport"
                      checked={formData.castDirectReport || false}
                      onCheckedChange={(c) =>
                        updateField("castDirectReport", c)
                      }
                    />
                    <Label
                      htmlFor="castDirectReport"
                      className="text-sm font-medium text-slate-700 cursor-pointer"
                    >
                      Cast reports directly to shooting location
                    </Label>
                  </div>

                  {formData.castDirectReport && (
                    <div className="mt-3 grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="callSheetTime" className="text-sm">
                          Call Sheet Time
                        </Label>
                        <div className="relative mt-1">
                          <Clock className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                          <Input
                            id="callSheetTime"
                            type="time"
                            value={formData.callSheetTime || ""}
                            onChange={(e) =>
                              updateField("callSheetTime", e.target.value)
                            }
                            className="pl-9 bg-white"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <Separator />
            </>
          )}

          <div>
            <h4 className="font-semibold mb-3">Shooting Location</h4>

            <div className="space-y-4 mb-4">
              <div>
                <Label htmlFor="shootingAddress" className="text-sm">
                  Address
                </Label>
                <Input
                  id="shootingAddress"
                  placeholder="Enter full address"
                  value={formData.shootingAddress || ""}
                  onChange={(e) =>
                    updateField("shootingAddress", e.target.value)
                  }
                  className="mt-2"
                />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="shootingCity" className="text-sm">
                    City
                  </Label>
                  <Input
                    id="shootingCity"
                    placeholder="e.g., Mumbai"
                    value={formData.shootingCity || ""}
                    onChange={(e) =>
                      updateField("shootingCity", e.target.value)
                    }
                    className="mt-2"
                  />
                </div>
                <div>
                  <Label htmlFor="shootingPinCode" className="text-sm">
                    Pin Code
                  </Label>
                  <Input
                    id="shootingPinCode"
                    placeholder="e.g., 400001"
                    value={formData.shootingPinCode || ""}
                    onChange={(e) =>
                      updateField("shootingPinCode", e.target.value)
                    }
                    className="mt-2"
                  />
                </div>
                <div>
                  <Label htmlFor="shootingState" className="text-sm">
                    State
                  </Label>
                  <Input
                    id="shootingState"
                    placeholder="e.g., Maharashtra"
                    value={formData.shootingState || ""}
                    onChange={(e) =>
                      updateField("shootingState", e.target.value)
                    }
                    className="mt-2"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="shootingMapLink" className="text-sm">
                  Upload Google Map Location Link
                </Label>
                <Input
                  id="shootingMapLink"
                  placeholder="Paste Google Maps link here"
                  value={formData.shootingMapLink || ""}
                  onChange={(e) =>
                    updateField("shootingMapLink", e.target.value)
                  }
                  className="mt-2"
                />
              </div>
            </div>
          </div>

          {isCast && <></>}
        </div>
      </AccordionContent>
    </AccordionItem>
  );
}

// Component: Compensation Details
function CompensationDetails({
  formData,
  updateField,
  toggleArrayField,
  roleFor,
}: any) {
  const isCast = roleFor === "Cast";
  const isCrew = roleFor === "Crew";

  return (
    <div className="space-y-6">
      <div className="p-4 bg-emerald-50 border-l-4 border-l-emerald-600 rounded">
        <div className="flex gap-2">
          <DollarSign className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-sm">Compensation & Benefits</p>
            <p className="text-xs text-muted-foreground mt-1">
              Payment terms, advance, and benefits (Indian film industry
              standard)
            </p>
          </div>
        </div>
      </div>

      <div className="p-4 border border-slate-200 bg-slate-50/50 rounded-lg">
        <div className="mb-3">
          <Label className="font-semibold text-sm">
            Compensation Model <span className="text-red-500">*</span>
          </Label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <button
            onClick={() => updateField("compensationType", "Paid")}
            className={`p-3 rounded-lg border text-left transition-all ${
              formData.compensationType === "Paid"
                ? "border-emerald-600 bg-emerald-50 ring-1 ring-emerald-600 shadow-sm"
                : "border-slate-200 bg-white hover:border-emerald-300"
            }`}
          >
            <div className="flex items-center gap-2 mb-1">
              <DollarSign
                className={`w-4 h-4 ${formData.compensationType === "Paid" ? "text-emerald-600" : "text-slate-400"}`}
              />
              <span
                className={`font-semibold text-sm ${formData.compensationType === "Paid" ? "text-emerald-700" : "text-slate-700"}`}
              >
                Paid
              </span>
            </div>
            <p className="text-[11px] text-muted-foreground leading-tight">
              Monetary payment with advance & tax options
            </p>
          </button>

          <button
            onClick={() => updateField("compensationType", "Copy/Credit/Meals")}
            className={`p-3 rounded-lg border text-left transition-all ${
              formData.compensationType === "Copy/Credit/Meals"
                ? "border-blue-600 bg-blue-50 ring-1 ring-blue-600 shadow-sm"
                : "border-slate-200 bg-white hover:border-blue-300"
            }`}
          >
            <div className="flex items-center gap-2 mb-1">
              <Award
                className={`w-4 h-4 ${formData.compensationType === "Copy/Credit/Meals" ? "text-blue-600" : "text-slate-400"}`}
              />
              <span
                className={`font-semibold text-sm ${formData.compensationType === "Copy/Credit/Meals" ? "text-blue-700" : "text-slate-700"}`}
              >
                Non-Monetary
              </span>
            </div>
            <p className="text-[11px] text-muted-foreground leading-tight">
              Credits, meals, or travel coverage only
            </p>
          </button>

          <button
            onClick={() => updateField("compensationType", "Internship/Unpaid")}
            className={`p-3 rounded-lg border text-left transition-all ${
              formData.compensationType === "Internship/Unpaid"
                ? "border-rose-600 bg-rose-50 ring-1 ring-rose-600 shadow-sm"
                : "border-slate-200 bg-white hover:border-rose-300"
            }`}
          >
            <div className="flex items-center gap-2 mb-1">
              <Heart
                className={`w-4 h-4 ${formData.compensationType === "Internship/Unpaid" ? "text-rose-600" : "text-slate-400"}`}
              />
              <span
                className={`font-semibold text-sm ${formData.compensationType === "Internship/Unpaid" ? "text-rose-700" : "text-slate-700"}`}
              >
                Internship
              </span>
            </div>
            <p className="text-[11px] text-muted-foreground leading-tight">
              Learning opportunity for students or newcomers
            </p>
          </button>
        </div>
      </div>

      <Accordion
        type="multiple"
        defaultValue={["payment-structure", "benefits"]}
        className="space-y-4"
      >
        {formData.compensationType === "Paid" && (
          <AccordionItem
            value="payment-structure"
            className="border border-slate-200 rounded-lg bg-white shadow-sm"
          >
            <AccordionTrigger className="px-5 py-4 hover:no-underline">
              <div className="flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-emerald-600" />
                <span className="font-semibold text-slate-800 text-[20px]">
                  Payment Structure
                </span>
              </div>
            </AccordionTrigger>
            <AccordionContent className="px-5 pb-5">
              <div className="space-y-5 pt-2">
                <div className="bg-emerald-50 border-l-4 border-emerald-500 p-4 mb-4 rounded-r-md">
                  <div className="flex items-start">
                    <Info className="w-5 h-5 text-emerald-600 mt-0.5 mr-3 flex-shrink-0" />
                    <div>
                      <h4 className="font-semibold text-emerald-900 text-sm">
                        Payment Structure
                      </h4>
                      <p className="text-emerald-700 text-sm mt-1 leading-relaxed">
                        Clarify payment terms such as rates, advances, and
                        schedules to ensure transparency with the talent.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
                  <div>
                    <Label
                      htmlFor="ratePer"
                      className="font-semibold text-sm mb-1.5 block"
                    >
                      Payment Basis
                    </Label>
                    <Select
                      value={formData.ratePer}
                      onValueChange={(v) => updateField("ratePer", v)}
                    >
                      <SelectTrigger id="ratePer" className="bg-slate-50">
                        <SelectValue placeholder="Select" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Per Call Sheet">
                          Per Call Sheet
                        </SelectItem>
                        <SelectItem value="Per Day">Per Day</SelectItem>
                        <SelectItem value="Monthly">Monthly</SelectItem>
                        <SelectItem value="Complete Movie">
                          Complete Movie / Project
                        </SelectItem>
                        <SelectItem value="One Time Payment">
                          One Time Payment
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label
                      htmlFor="rateAmount"
                      className="font-semibold text-sm mb-1.5 block"
                    >
                      Total Amount
                    </Label>
                    <Input
                      id="rateAmount"
                      placeholder="e.g., ₹5,000 or ₹1,50,000"
                      value={formData.rateAmount}
                      onChange={(e) =>
                        updateField("rateAmount", e.target.value)
                      }
                      className="bg-slate-50"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
                  <div>
                    <Label className="font-semibold text-sm mb-1.5 block">
                      Advance Payment?
                    </Label>
                    <Select
                      value={formData.advancePayment || "No"}
                      onValueChange={(v) => updateField("advancePayment", v)}
                    >
                      <SelectTrigger className="bg-slate-50">
                        <SelectValue placeholder="Select" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="No">No Advance</SelectItem>
                        <SelectItem value="10%">10% Advance</SelectItem>
                        <SelectItem value="25%">25% Advance</SelectItem>
                        <SelectItem value="50%">50% Advance</SelectItem>
                        <SelectItem value="Full">
                          Full Payment Upfront
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label
                      htmlFor="paymentSchedule"
                      className="font-semibold text-sm mb-1.5 block"
                    >
                      Balance Payment
                    </Label>
                    <Select
                      value={formData.paymentSchedule}
                      onValueChange={(v) => updateField("paymentSchedule", v)}
                    >
                      <SelectTrigger
                        id="paymentSchedule"
                        className="bg-slate-50"
                      >
                        <SelectValue placeholder="When will balance be paid?" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Same Day">
                          Same Day (Cash/Transfer)
                        </SelectItem>
                        <SelectItem value="Weekly">Weekly</SelectItem>
                        <SelectItem value="Upon Completion">
                          After Shoot Completion
                        </SelectItem>
                        <SelectItem value="15 Days">Within 15 Days</SelectItem>
                        <SelectItem value="30 Days">Within 30 Days</SelectItem>
                        <SelectItem value="45 Days">Within 45 Days</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
                  <div>
                    <Label
                      htmlFor="overtimeRate"
                      className="font-semibold text-sm mb-1.5 block"
                    >
                      Overtime Rate
                    </Label>
                    <Select
                      value={formData.overtimeRate}
                      onValueChange={(v) => updateField("overtimeRate", v)}
                    >
                      <SelectTrigger id="overtimeRate" className="bg-slate-50">
                        <SelectValue placeholder="Select overtime" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Not Applicable">
                          Not Applicable
                        </SelectItem>
                        <SelectItem value="Standard Hourly">
                          Standard Hourly Rate
                        </SelectItem>
                        <SelectItem value="1.5x">1.5x Hourly Rate</SelectItem>
                        <SelectItem value="Double">
                          Double Hourly Rate
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label
                      htmlFor="holidayRate"
                      className="font-semibold text-sm mb-1.5 block"
                    >
                      Holiday/Weekend Rate
                    </Label>
                    <Select
                      value={formData.holidayRate}
                      onValueChange={(v) => updateField("holidayRate", v)}
                    >
                      <SelectTrigger id="holidayRate" className="bg-slate-50">
                        <SelectValue placeholder="Select rate" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Standard">Standard Rate</SelectItem>
                        <SelectItem value="1.5x">1.5x Rate</SelectItem>
                        <SelectItem value="Double">Double Rate</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg mb-5">
                  <Label className="font-semibold text-sm mb-3 block">
                    Additional Compensation
                  </Label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-center space-x-2 p-2 bg-white rounded border border-slate-200">
                      <Checkbox
                        id="fittingFee"
                        checked={formData.fittingFee}
                        onCheckedChange={(checked) =>
                          updateField("fittingFee", checked)
                        }
                      />
                      <label
                        htmlFor="fittingFee"
                        className="text-sm cursor-pointer font-medium text-slate-700"
                      >
                        Fitting Fee (for costume fittings)
                      </label>
                    </div>

                    <div className="flex items-center space-x-2 p-2 bg-white rounded border border-slate-200">
                      <Checkbox
                        id="rehearsalPay"
                        checked={formData.rehearsalPay}
                        onCheckedChange={(checked) =>
                          updateField("rehearsalPay", checked)
                        }
                      />
                      <label
                        htmlFor="rehearsalPay"
                        className="text-sm cursor-pointer font-medium text-slate-700"
                      >
                        Rehearsal Pay (separate from shoot days)
                      </label>
                    </div>

                    <div className="flex items-center space-x-2 p-2 bg-white rounded border border-slate-200">
                      <Checkbox
                        id="nightShootPremium"
                        checked={formData.nightShootPremium}
                        onCheckedChange={(checked) =>
                          updateField("nightShootPremium", checked)
                        }
                      />
                      <label
                        htmlFor="nightShootPremium"
                        className="text-sm cursor-pointer font-medium text-slate-700"
                      >
                        Night Shoot Premium
                      </label>
                    </div>

                    <div className="flex items-center space-x-2 p-2 bg-white rounded border border-slate-200">
                      <Checkbox
                        id="travelExpenses"
                        checked={formData.travelExpenses}
                        onCheckedChange={(checked) =>
                          updateField("travelExpenses", checked)
                        }
                      />
                      <label
                        htmlFor="travelExpenses"
                        className="text-sm cursor-pointer font-medium text-slate-700"
                      >
                        Travel Expenses Covered
                      </label>
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg mb-5">
                  <div className="flex flex-wrap gap-6">
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="rateNegotiable"
                        checked={formData.rateNegotiable}
                        onCheckedChange={(checked) =>
                          updateField("rateNegotiable", checked)
                        }
                      />
                      <label
                        htmlFor="rateNegotiable"
                        className="text-sm cursor-pointer font-medium text-slate-700"
                      >
                        Rate Negotiable
                      </label>
                    </div>

                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="tdsApplicable"
                        checked={formData.tdsApplicable}
                        onCheckedChange={(checked) =>
                          updateField("tdsApplicable", checked)
                        }
                      />
                      <label
                        htmlFor="tdsApplicable"
                        className="text-sm cursor-pointer font-medium text-slate-700"
                      >
                        TDS Applicable (10%)
                      </label>
                    </div>

                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="gstBillRequired"
                        checked={formData.gstBillRequired}
                        onCheckedChange={(checked) =>
                          updateField("gstBillRequired", checked)
                        }
                      />
                      <label
                        htmlFor="gstBillRequired"
                        className="text-sm cursor-pointer font-medium text-slate-700"
                      >
                        GST Bill Required
                      </label>
                    </div>
                  </div>
                </div>

                <div className="mb-5">
                  <Label
                    htmlFor="paymentNotes"
                    className="font-semibold text-sm mb-1.5 block"
                  >
                    Payment Terms Description/Notes (Optional)
                  </Label>
                  <Textarea
                    id="paymentNotes"
                    placeholder="Add any additional payment details, terms, or special conditions here..."
                    value={formData.paymentNotes || ""}
                    onChange={(e) =>
                      updateField("paymentNotes", e.target.value)
                    }
                    className="min-h-[80px] bg-slate-50"
                  />
                  <p className="text-xs text-muted-foreground mt-1.5">
                    E.g., payment milestones, bank transfer details, special
                    payment conditions, etc.
                  </p>
                </div>

                <div>
                  <Label
                    htmlFor="perDiem"
                    className="font-semibold text-sm mb-1.5 block"
                  >
                    Convenience (Daily Travelling Allowance)
                  </Label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Select
                      value={formData.perDiem || "Not Provided"}
                      onValueChange={(v) => updateField("perDiem", v)}
                    >
                      <SelectTrigger id="perDiem" className="bg-slate-50">
                        <SelectValue placeholder="Select" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Not Provided">
                          Not Provided
                        </SelectItem>
                        <SelectItem value="Provided">Provided</SelectItem>
                        <SelectItem value="Reimbursed">Reimbursed</SelectItem>
                      </SelectContent>
                    </Select>

                    {formData.perDiem === "Provided" && (
                      <Input
                        placeholder="Amount (e.g., ₹500/day)"
                        value={formData.perDiemAmount || ""}
                        onChange={(e) =>
                          updateField("perDiemAmount", e.target.value)
                        }
                        className="bg-slate-50"
                      />
                    )}
                  </div>
                </div>
              </div>
            </AccordionContent>
          </AccordionItem>
        )}

        {/* Deferred / Profit Share Section */}
        {formData.compensationType === "Deferred" && (
          <AccordionItem
            value="deferred-payment"
            className="border border-slate-200 rounded-lg bg-white shadow-sm"
          >
            <AccordionTrigger className="px-5 py-4 hover:no-underline">
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-amber-600" />
                <span className="font-semibold text-slate-800">
                  Deferred Payment Terms
                </span>
              </div>
            </AccordionTrigger>
            <AccordionContent className="px-5 pb-5">
              <div className="space-y-4 pt-2">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center space-x-2 p-3 bg-white border border-amber-100 rounded">
                    <Checkbox
                      id="deferredPayment"
                      checked={formData.deferredPayment}
                      onCheckedChange={(checked) =>
                        updateField("deferredPayment", checked)
                      }
                    />
                    <label
                      htmlFor="deferredPayment"
                      className="text-sm cursor-pointer font-medium"
                    >
                      Deferred Payment (paid after revenue)
                    </label>
                  </div>
                  <div className="flex items-center space-x-2 p-3 bg-white border border-amber-100 rounded">
                    <Checkbox
                      id="profitParticipation"
                      checked={formData.profitParticipation}
                      onCheckedChange={(checked) =>
                        updateField("profitParticipation", checked)
                      }
                    />
                    <label
                      htmlFor="profitParticipation"
                      className="text-sm cursor-pointer font-medium"
                    >
                      Profit Participation / Revenue Share
                    </label>
                  </div>
                </div>
                <div className="mt-4">
                  <Label
                    htmlFor="paymentNotes"
                    className="font-semibold text-sm mb-1.5 block"
                  >
                    Terms & Conditions
                  </Label>
                  <Textarea
                    id="paymentNotes"
                    placeholder="Describe the deferred payment terms..."
                    value={formData.paymentNotes || ""}
                    onChange={(e) =>
                      updateField("paymentNotes", e.target.value)
                    }
                    className="bg-white"
                  />
                </div>
              </div>
            </AccordionContent>
          </AccordionItem>
        )}

        {/* Internship Section */}
        {formData.compensationType === "Internship/Unpaid" && (
          <AccordionItem
            value="internship-section"
            className="border border-slate-200 rounded-lg bg-white shadow-sm"
          >
            <AccordionTrigger className="px-5 py-4 hover:no-underline">
              <div className="flex items-center gap-2">
                <Heart className="w-5 h-5 text-rose-500" />
                <span className="font-semibold text-slate-800">
                  Internship / Learning Opportunity Details
                </span>
              </div>
            </AccordionTrigger>
            <AccordionContent className="px-5 pb-5">
              <div className="space-y-5 pt-2">
                <div className="bg-emerald-50 border-l-4 border-emerald-500 p-4 mb-4 rounded-r-md">
                  <div className="flex items-start">
                    <Info className="w-5 h-5 text-emerald-600 mt-0.5 mr-3 flex-shrink-0" />
                    <div>
                      <h4 className="font-semibold text-emerald-900 text-sm">
                        Internship Program Details
                      </h4>
                      <p className="text-emerald-700 text-sm mt-1 leading-relaxed">
                        Define the learning scope, duration, and type of
                        internship to set clear expectations for candidates.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Internship Category Selection */}
                <div className="mb-6">
                  <Label className="text-sm font-semibold text-slate-700 mb-2 block">
                    Internship Category
                  </Label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <button
                      onClick={() =>
                        updateField("employmentClassification", "Institutional")
                      }
                      className={`p-4 rounded-xl border-2 transition-all text-left ${
                        formData.employmentClassification === "Institutional" ||
                        !formData.employmentClassification
                          ? "border-blue-600 bg-blue-50/50 ring-1 ring-blue-600"
                          : "border-slate-200 bg-white hover:border-slate-300"
                      }`}
                    >
                      <div
                        className={`font-semibold text-base ${formData.employmentClassification === "Institutional" || !formData.employmentClassification ? "text-blue-700" : "text-slate-700"}`}
                      >
                        Institutional
                      </div>
                      <div className="text-xs text-muted-foreground mt-1">
                        College / Institute
                      </div>
                    </button>

                    <button
                      onClick={() =>
                        updateField("employmentClassification", "Fresher")
                      }
                      className={`p-4 rounded-xl border-2 transition-all text-left ${
                        formData.employmentClassification === "Fresher"
                          ? "border-blue-600 bg-blue-50/50 ring-1 ring-blue-600"
                          : "border-slate-200 bg-white hover:border-slate-300"
                      }`}
                    >
                      <div
                        className={`font-semibold text-base ${formData.employmentClassification === "Fresher" ? "text-blue-700" : "text-slate-700"}`}
                      >
                        New Comer / Fresher
                      </div>
                      <div className="text-xs text-muted-foreground mt-1">
                        Convenience Only
                      </div>
                    </button>
                  </div>
                </div>

                <div className="space-y-5">
                  {/* Duration - Always Visible */}
                  <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                    <Label
                      htmlFor="internshipDuration"
                      className="text-sm font-semibold text-slate-700"
                    >
                      Internship Duration
                    </Label>
                    <Input
                      id="internshipDuration"
                      placeholder="e.g., 3 months, 6 weeks"
                      value={formData.internshipDuration}
                      onChange={(e) =>
                        updateField("internshipDuration", e.target.value)
                      }
                      className="mt-2 border-slate-200 bg-white"
                    />
                  </div>

                  {/* Institutional Content */}
                  {(formData.employmentClassification === "Institutional" ||
                    !formData.employmentClassification) && (
                    <>
                      <div>
                        <Label
                          htmlFor="learningObjectives"
                          className="text-sm font-semibold text-slate-700"
                        >
                          Learning Objectives
                        </Label>
                        <Textarea
                          id="learningObjectives"
                          placeholder="What will the intern learn and experience..."
                          rows={3}
                          value={formData.learningObjectives}
                          onChange={(e) =>
                            updateField("learningObjectives", e.target.value)
                          }
                          className="mt-2 bg-slate-50 border-slate-200"
                        />
                      </div>

                      <div>
                        <Label
                          htmlFor="supervision"
                          className="text-sm font-semibold text-slate-700"
                        >
                          Supervision / Mentorship
                        </Label>
                        <Input
                          id="supervision"
                          placeholder="Who will mentor and supervise the intern"
                          value={formData.supervision}
                          onChange={(e) =>
                            updateField("supervision", e.target.value)
                          }
                          className="mt-2 bg-slate-50 border-slate-200"
                        />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                        <div className="flex items-center space-x-3 p-4 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors">
                          <Checkbox
                            id="certificateProvided"
                            checked={formData.certificateProvided}
                            onCheckedChange={(checked) =>
                              updateField("certificateProvided", checked)
                            }
                            className="data-[state=checked]:bg-blue-600"
                          />
                          <label
                            htmlFor="certificateProvided"
                            className="text-sm font-medium text-slate-700 cursor-pointer select-none"
                          >
                            Certificate Provided
                          </label>
                        </div>

                        <div className="flex items-center space-x-3 p-4 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors">
                          <Checkbox
                            id="collegeCredit"
                            checked={formData.collegeCredit}
                            onCheckedChange={(checked) =>
                              updateField("collegeCredit", checked)
                            }
                            className="data-[state=checked]:bg-blue-600"
                          />
                          <label
                            htmlFor="collegeCredit"
                            className="text-sm font-medium text-slate-700 cursor-pointer select-none"
                          >
                            College Credit Available
                          </label>
                        </div>
                      </div>
                    </>
                  )}

                  {/* Fresher Content */}
                  {formData.employmentClassification === "Fresher" && (
                    <div className="bg-amber-50 border border-amber-200 rounded-xl p-5">
                      <div className="mb-4">
                        <Label
                          htmlFor="perDiemAmount"
                          className="text-amber-900 font-semibold flex items-center gap-2 mb-2"
                        >
                          <DollarSign className="w-4 h-4" />
                          Daily Travelling Allowance (Convenience)
                        </Label>
                        <Input
                          id="perDiemAmount"
                          placeholder="e.g. ₹200/day"
                          value={formData.perDiemAmount}
                          onChange={(e) =>
                            updateField("perDiemAmount", e.target.value)
                          }
                          className="border-amber-200 focus-visible:ring-amber-500 bg-white"
                        />
                      </div>

                      <div className="flex gap-3 text-sm text-amber-900 bg-amber-100/60 p-4 rounded-lg border border-amber-100">
                        <Info className="w-5 h-5 flex-shrink-0 mt-0.5 text-amber-700" />
                        <p className="leading-relaxed">
                          For New Comer / Fresher internships, the producer
                          provides{" "}
                          <span className="font-bold text-amber-950">
                            only convenience (travel allowance)
                          </span>
                          . No other compensation or academic credit is
                          typically involved.
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </AccordionContent>
          </AccordionItem>
        )}

        <AccordionItem
          value="benefits"
          className="border border-slate-200 rounded-lg bg-white shadow-sm"
        >
          <AccordionTrigger className="px-5 py-4 hover:no-underline">
            <div className="flex items-center gap-2">
              <Award className="w-5 h-5 text-blue-600" />
              <span className="font-semibold text-slate-800 text-[20px]">
                Essential Benefits (Standard in Indian Film Industry)
              </span>
            </div>
          </AccordionTrigger>
          <AccordionContent className="px-5 pb-5">
            <div className="space-y-5 pt-2">
              <div className="bg-emerald-50 border-l-4 border-emerald-500 p-4 mb-4 rounded-r-md">
                <div className="flex items-start">
                  <Info className="w-5 h-5 text-emerald-600 mt-0.5 mr-3 flex-shrink-0" />
                  <div>
                    <h4 className="font-semibold text-emerald-900 text-sm">
                      Benefits & Inclusions
                    </h4>
                    <p className="text-emerald-700 text-sm mt-1 leading-relaxed">
                      Highlight key benefits like food, travel, and
                      accommodation to attract the right talent.
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-5">
                <div>
                  <Label
                    htmlFor="meals"
                    className="font-semibold text-sm mb-1.5 block"
                  >
                    Food on Set
                  </Label>
                  <Select
                    value={formData.meals || "Provided"}
                    onValueChange={(v) => updateField("meals", v)}
                  >
                    <SelectTrigger id="meals" className="bg-slate-50">
                      <SelectValue placeholder="Select" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Provided">
                        Provided (Standard)
                      </SelectItem>
                      <SelectItem value="Meal Allowance">
                        Meal Allowance
                      </SelectItem>
                      <SelectItem value="Not Provided">Not Provided</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label
                    htmlFor="transportation"
                    className="font-semibold text-sm mb-1.5 block"
                  >
                    Transport
                  </Label>
                  <Select
                    value={formData.transportation || "Provided"}
                    onValueChange={(v) => updateField("transportation", v)}
                  >
                    <SelectTrigger id="transportation" className="bg-slate-50">
                      <SelectValue placeholder="Select" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Provided">Pick-up/Drop</SelectItem>
                      <SelectItem value="Reimbursed">Reimbursed</SelectItem>
                      <SelectItem value="Not Provided">
                        Own Arrangement
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label
                    htmlFor="accommodation"
                    className="font-semibold text-sm mb-1.5 block"
                  >
                    Accommodation
                  </Label>
                  <Select
                    value={formData.accommodation || "Not Provided"}
                    onValueChange={(v) => updateField("accommodation", v)}
                  >
                    <SelectTrigger id="accommodation" className="bg-slate-50">
                      <SelectValue placeholder="Select" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Not Provided">Not Provided</SelectItem>
                      <SelectItem value="Provided">Provided</SelectItem>
                      <SelectItem value="Hotel Arranged">
                        Hotel Arranged
                      </SelectItem>
                      <SelectItem value="Reimbursed">Reimbursed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center space-x-2 p-3 border rounded bg-slate-50">
                  <Checkbox
                    id="travelExpenses"
                    checked={formData.travelExpenses}
                    onCheckedChange={(checked) =>
                      updateField("travelExpenses", checked)
                    }
                  />
                  <label
                    htmlFor="travelExpenses"
                    className="text-sm cursor-pointer font-medium"
                  >
                    Outstation Travel Covered
                  </label>
                </div>

                <div className="flex items-center space-x-2 p-3 border rounded bg-slate-50">
                  <Checkbox
                    id="insuranceProvided"
                    checked={formData.insuranceProvided}
                    onCheckedChange={(checked) =>
                      updateField("insuranceProvided", checked)
                    }
                  />
                  <label
                    htmlFor="insuranceProvided"
                    className="text-sm cursor-pointer font-medium"
                  >
                    Insurance Provided
                  </label>
                </div>
              </div>
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
}

// Component: Legal Details
function LegalDetails({ formData, updateField, toggleArrayField }: any) {
  return (
    <div className="space-y-6">
      <div className="p-4 bg-red-50 border-l-4 border-l-red-600 rounded">
        <div className="flex gap-2">
          <Shield className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-sm">
              Legal & Compliance Requirements
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Contracts and legal requirements
            </p>
          </div>
        </div>
      </div>

      <div>
        <h4 className="font-semibold mb-3">Contract & Employment</h4>

        <div className="grid grid-cols-2 gap-4 mb-4">
          <div>
            <Label htmlFor="contractType" className="font-semibold">
              Contract Type
            </Label>
            <Select
              value={formData.contractType}
              onValueChange={(v) => updateField("contractType", v)}
            >
              <SelectTrigger id="contractType" className="mt-2">
                <SelectValue placeholder="Select contract type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Project Based">Project Based</SelectItem>
                <SelectItem value="Fixed Term">Fixed Term Contract</SelectItem>
                <SelectItem value="Freelance">
                  Freelance / Independent Contractor
                </SelectItem>
                <SelectItem value="Employment">Employment Contract</SelectItem>
                <SelectItem value="Day Player">Day Player Agreement</SelectItem>
                <SelectItem value="Series Regular">Series Regular</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="employmentClassification" className="text-sm">
              Employment Classification
            </Label>
            <Select
              value={formData.employmentClassification}
              onValueChange={(v) => updateField("employmentClassification", v)}
            >
              <SelectTrigger id="employmentClassification" className="mt-2">
                <SelectValue placeholder="Select" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="W-2 Employee">W-2 Employee</SelectItem>
                <SelectItem value="1099 Contractor">
                  1099 Independent Contractor
                </SelectItem>
                <SelectItem value="Loan-Out">Loan-Out</SelectItem>
                <SelectItem value="Other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="flex items-center space-x-2 p-3 border rounded">
            <Checkbox
              id="ndaRequired"
              checked={formData.ndaRequired}
              onCheckedChange={(checked) => updateField("ndaRequired", checked)}
            />
            <label
              htmlFor="ndaRequired"
              className="text-sm cursor-pointer font-medium"
            >
              NDA (Confidentiality Agreement) Required
            </label>
          </div>

          <div className="flex items-center space-x-2 p-3 border rounded">
            <Checkbox
              id="backgroundCheckRequired"
              checked={formData.backgroundCheckRequired}
              onCheckedChange={(checked) =>
                updateField("backgroundCheckRequired", checked)
              }
            />
            <label
              htmlFor="backgroundCheckRequired"
              className="text-sm cursor-pointer font-medium"
            >
              Background Check Required
            </label>
          </div>

          <div className="flex items-center space-x-2 p-3 border rounded">
            <Checkbox
              id="ageVerification"
              checked={formData.ageVerification}
              onCheckedChange={(checked) =>
                updateField("ageVerification", checked)
              }
            />
            <label
              htmlFor="ageVerification"
              className="text-sm cursor-pointer font-medium"
            >
              Age Verification / ID Required
            </label>
          </div>

          <div className="flex items-center space-x-2 p-3 border rounded">
            <Checkbox
              id="socialMediaUsage"
              checked={formData.socialMediaUsage}
              onCheckedChange={(checked) =>
                updateField("socialMediaUsage", checked)
              }
            />
            <label
              htmlFor="socialMediaUsage"
              className="text-sm cursor-pointer font-medium"
            >
              Social Media Usage Rights
            </label>
          </div>
        </div>
      </div>

      <Separator />

      <div>
        <h4 className="font-semibold mb-3">Usage Rights & Territory</h4>

        <div>
          <Label className="text-sm mb-2 block">Usage Rights</Label>
          <div className="grid grid-cols-4 gap-2 mb-4">
            {[
              "Theatrical",
              "Streaming",
              "TV Broadcast",
              "DVD/Blu-ray",
              "Online/Web",
              "All Media",
              "Festival Only",
              "Educational",
            ].map((usage) => (
              <div
                key={usage}
                className="flex items-center space-x-2 p-2 border rounded hover:bg-slate-50"
              >
                <Checkbox
                  id={`usage-${usage}`}
                  checked={formData.usageRights?.includes(usage)}
                  onCheckedChange={() => toggleArrayField("usageRights", usage)}
                />
                <label
                  htmlFor={`usage-${usage}`}
                  className="text-sm cursor-pointer text-xs"
                >
                  {usage}
                </label>
              </div>
            ))}
          </div>
        </div>

        <div>
          <Label className="text-sm mb-2 block">
            Territory / Distribution Rights
          </Label>
          <div className="grid grid-cols-5 gap-2 mb-4">
            {[
              "India",
              "Worldwide",
              "North America",
              "Europe",
              "Asia",
              "Middle East",
              "Theatrical Only",
              "Festival Circuit",
            ].map((territory) => (
              <div
                key={territory}
                className="flex items-center space-x-2 p-2 border rounded hover:bg-slate-50"
              >
                <Checkbox
                  id={`territory-${territory}`}
                  checked={formData.territory?.includes(territory)}
                  onCheckedChange={() =>
                    toggleArrayField("territory", territory)
                  }
                />
                <label
                  htmlFor={`territory-${territory}`}
                  className="text-sm cursor-pointer text-xs"
                >
                  {territory}
                </label>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="exclusivityPeriod" className="text-sm">
              Exclusivity Period
            </Label>
            <Input
              id="exclusivityPeriod"
              placeholder="e.g., 6 months, 1 year, None"
              value={formData.exclusivityPeriod}
              onChange={(e) => updateField("exclusivityPeriod", e.target.value)}
              className="mt-2"
            />
          </div>

          <div>
            <Label htmlFor="conflictWaiver" className="text-sm">
              Conflict Waiver
            </Label>
            <Select
              value={formData.conflictWaiver}
              onValueChange={(v) => updateField("conflictWaiver", v)}
            >
              <SelectTrigger id="conflictWaiver" className="mt-2">
                <SelectValue placeholder="Select" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Required">
                  Required (No competing projects)
                </SelectItem>
                <SelectItem value="Negotiable">Negotiable</SelectItem>
                <SelectItem value="Not Required">Not Required</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 mt-4">
          <div className="flex items-center space-x-2 p-3 border rounded">
            <Checkbox
              id="behindTheScenesParticipation"
              checked={formData.behindTheScenesParticipation}
              onCheckedChange={(checked) =>
                updateField("behindTheScenesParticipation", checked)
              }
            />
            <label
              htmlFor="behindTheScenesParticipation"
              className="text-sm cursor-pointer font-medium"
            >
              Behind-the-Scenes Participation
            </label>
          </div>
        </div>

        <div className="mt-4">
          <Label htmlFor="promotionalObligations" className="text-sm">
            Promotional Obligations
          </Label>
          <Textarea
            id="promotionalObligations"
            placeholder="Interviews, press events, social media promotion, etc."
            rows={2}
            value={formData.promotionalObligations}
            onChange={(e) =>
              updateField("promotionalObligations", e.target.value)
            }
            className="mt-2"
          />
        </div>
      </div>

      <Separator />

      <div>
        <h4 className="font-semibold mb-3">Work Eligibility & Compliance</h4>

        <div>
          <Label htmlFor="workEligibility" className="font-semibold">
            Work Eligibility Requirements
          </Label>
          <Select
            value={formData.workEligibility}
            onValueChange={(v) => updateField("workEligibility", v)}
          >
            <SelectTrigger id="workEligibility" className="mt-2">
              <SelectValue placeholder="Select requirement" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Indian Citizens Only">
                Indian Citizens Only
              </SelectItem>
              <SelectItem value="Work Permit Required">
                International - Work Permit Required
              </SelectItem>
              <SelectItem value="OCI/PIO Accepted">
                OCI / PIO Accepted
              </SelectItem>
              <SelectItem value="All Eligible">All Eligible to Work</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="mt-4">
          <Label className="text-sm mb-2 block">COVID-19 Compliance</Label>
          <div className="grid grid-cols-2 gap-2">
            {[
              "Vaccination Required",
              "Negative Test Required",
              "Mask Mandate",
              "Social Distancing",
              "Temperature Checks",
              "Contact Tracing",
            ].map((covid) => (
              <div
                key={covid}
                className="flex items-center space-x-2 p-2 border rounded hover:bg-slate-50"
              >
                <Checkbox
                  id={`covid-${covid}`}
                  checked={formData.covidCompliance?.includes(covid)}
                  onCheckedChange={() =>
                    toggleArrayField("covidCompliance", covid)
                  }
                />
                <label
                  htmlFor={`covid-${covid}`}
                  className="text-sm cursor-pointer text-xs"
                >
                  {covid}
                </label>
              </div>
            ))}
          </div>
        </div>
      </div>

      <Separator />

      <div>
        <h4 className="font-semibold mb-3">Additional Information</h4>

        <div>
          <Label htmlFor="diversityStatement" className="text-sm">
            Diversity & Inclusion Statement
          </Label>
          <Textarea
            id="diversityStatement"
            placeholder="Our commitment to diversity, equal opportunity, inclusive casting..."
            rows={2}
            value={formData.diversityStatement}
            onChange={(e) => updateField("diversityStatement", e.target.value)}
            className="mt-2"
          />
        </div>

        <div>
          <Label htmlFor="productionNotes" className="text-sm">
            Production Notes
          </Label>
          <Textarea
            id="productionNotes"
            placeholder="Any additional information about the production, team, or working conditions..."
            rows={2}
            value={formData.productionNotes}
            onChange={(e) => updateField("productionNotes", e.target.value)}
            className="mt-2"
          />
        </div>

        <div>
          <Label htmlFor="keyCrewMembers" className="text-sm">
            Key Crew Members
          </Label>
          <Input
            id="keyCrewMembers"
            placeholder="Director: Name, Producer: Name, etc."
            value={formData.keyCrewMembers}
            onChange={(e) => updateField("keyCrewMembers", e.target.value)}
            className="mt-2"
          />
        </div>

        <div>
          <Label htmlFor="similarProjects" className="text-sm">
            Similar Projects / References
          </Label>
          <Input
            id="similarProjects"
            placeholder="Previous works by the production company or similar films"
            value={formData.similarProjects}
            onChange={(e) => updateField("similarProjects", e.target.value)}
            className="mt-2"
          />
        </div>
      </div>
    </div>
  );
}

// Component: Roles Sidebar
function RolesSidebar({
  roles,
  onEdit,
  onDelete,
  onDuplicate,
  onPublish,
}: any) {
  return (
    <Card className="shadow-sm sticky top-6">
      <CardHeader className="border-b bg-slate-50">
        <CardTitle className="flex items-center justify-between text-lg">
          <span className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-amber-500" />
            Roles Queue
          </span>
          {roles.length > 0 && (
            <Badge className="bg-blue-600">{roles.length}</Badge>
          )}
        </CardTitle>
        <CardDescription>Review before publishing</CardDescription>
      </CardHeader>

      <CardContent className="p-4">
        {roles.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-slate-100 flex items-center justify-center">
              <Users className="w-8 h-8 text-slate-400" />
            </div>
            <p className="font-medium text-slate-600">No roles added yet</p>
            <p className="text-sm text-muted-foreground mt-1">
              Complete the form to add roles
            </p>
          </div>
        ) : (
          <>
            <ScrollArea className="h-[500px]">
              <div className="space-y-3">
                {roles.map((role: RoleData, index: number) => (
                  <Card
                    key={role.id}
                    className="border-2 hover:border-blue-400 transition-colors"
                  >
                    <div className="p-3">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <Badge
                              variant={
                                role.roleFor === "Cast"
                                  ? "default"
                                  : "secondary"
                              }
                              className={
                                role.roleFor === "Cast"
                                  ? "bg-blue-600"
                                  : "bg-slate-600"
                              }
                            >
                              {role.roleFor}
                            </Badge>
                            <span className="text-xs font-mono text-muted-foreground">
                              #{index + 1}
                            </span>
                          </div>
                          <h4 className="font-bold">
                            {role.roleFor === "Cast"
                              ? role.characterName
                              : role.position}
                          </h4>
                          {role.roleFor === "Cast" && (
                            <p className="text-xs text-muted-foreground mt-0.5">
                              {role.roleType} • {role.gender} •{" "}
                              {role.ageRangeMin}-{role.ageRangeMax} yrs
                            </p>
                          )}
                          {role.roleFor === "Crew" && (
                            <p className="text-xs text-muted-foreground mt-0.5">
                              {role.department} • {role.yearsExperience}
                              {role.numberOfOpenings &&
                                role.numberOfOpenings > 1 && (
                                  <span className="ml-1 text-orange-600 font-semibold">
                                    • {role.numberOfOpenings} Openings
                                  </span>
                                )}
                            </p>
                          )}
                        </div>
                      </div>

                      {role.rateAmount && (
                        <div className="flex items-center gap-2 mb-2 p-2 bg-green-50 rounded text-xs">
                          <DollarSign className="w-3 h-3 text-green-600" />
                          <span className="font-semibold text-green-700">
                            {role.rateAmount}
                          </span>
                          {role.rateNegotiable && (
                            <Badge variant="outline" className="text-xs h-5">
                              Negotiable
                            </Badge>
                          )}
                        </div>
                      )}

                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => onEdit(role)}
                          className="flex-1 h-8 text-xs"
                        >
                          <Edit className="w-3 h-3 mr-1" />
                          Edit
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => onDuplicate(role)}
                          className="h-8"
                        >
                          <Copy className="w-3 h-3" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => onDelete(role.id)}
                          className="h-8 text-destructive hover:text-destructive"
                        >
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </ScrollArea>

            <Separator className="my-4" />

            <Button
              onClick={onPublish}
              className="w-full h-12 bg-green-600 hover:bg-green-700 shadow-md"
              disabled={roles.length === 0}
            >
              <Send className="w-5 h-5 mr-2" />
              Publish All {roles.length} {roles.length === 1 ? "Role" : "Roles"}
            </Button>
          </>
        )}
      </CardContent>
    </Card>
  );
}
