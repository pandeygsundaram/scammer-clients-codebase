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
import {
  Film,
  Upload,
  Save,
  Check,
  ChevronDown,
  ChevronUp,
  HelpCircle,
} from "lucide-react";

// Project Type Configurations - Dynamic based on selection
const PROJECT_TYPE_CONFIG: Record<
  string,
  {
    genreLabel: string;
    genres: string[];
    statusLabel: string;
    statusOptions: string[];
    descriptionPlaceholder: string;
    descriptionHint: string;
  }
> = {
  "Feature Film": {
    genreLabel: "Film Genres",
    genres: [
      "Action",
      "Adventure",
      "Animation",
      "Anthology",
      "Art Cinema",
      "Biographical (Biopic)",
      "Children Cinema",
      "Comedy",
      "Crime",
      "Dark",
      "Dark Comedy",
      "Detective",
      "Devotional",
      "Disaster",
      "Documentary",
      "Documentary Drama",
      "Drama",
      "Espionage",
      "Experimental",
      "Family Drama",
      "Fantasy",
      "Gangster",
      "Heist",
      "Historical",
      "Horror",
      "Horror Comedy",
      "Musical",
      "Mystery",
      "Mythological",
      "Noir",
      "Patriotic",
      "Period Drama",
      "Political",
      "Psychological Thriller",
      "Realistic Cinema",
      "Rom-Com",
      "Romance",
      "Romantic Action",
      "Romantic Comedy",
      "Rural",
      "Science Fiction (Sci-Fi)",
      "Social Drama",
      "Social Issue",
      "Spiritual",
      "Sports",
      "Supernatural",
      "Survival",
      "Suspense",
      "Thriller",
      "Underworld",
      "War",
    ],
    statusLabel: "Film Status",
    statusOptions: [
      "Planning",
      "Script Development",
      "Pre-Production",
      "Production",
      "Post-Production",
      "Distribution",
      "Released",
    ],
    descriptionPlaceholder:
      "Provide a compelling synopsis of your film, including the main plot, themes, and unique selling points...",
    descriptionHint:
      "Describe the story, characters, themes, and what makes this film unique",
  },
  Documentary: {
    genreLabel: "Documentary Category",
    genres: [
      "Biographical Documentary",
      "Historical Documentary",
      "Nature & Wildlife",
      "Science & Technology",
      "Social Issue Documentary",
      "Political Documentary",
      "Environmental Documentary",
      "Cultural Documentary",
      "Sports Documentary",
      "Music Documentary",
      "True Crime",
      "Educational Documentary",
      "Investigative Journalism",
      "Travel & Exploration",
      "Food & Culinary",
      "Art & Artists",
      "War & Conflict",
      "Medical & Health",
      "Business & Economics",
      "Celebrity Profile",
      "Observational Documentary",
      "Participatory Documentary",
      "Expository Documentary",
      "Poetic Documentary",
      "Reflexive Documentary",
      "Performative Documentary",
    ],
    statusLabel: "Documentary Status",
    statusOptions: [
      "Research Phase",
      "Subject Identification",
      "Pre-Production",
      "Filming in Progress",
      "Post-Production",
      "Festival Circuit",
      "Distribution",
      "Broadcasting",
    ],
    descriptionPlaceholder:
      "Describe the documentary subject, key themes, narrative approach, and the story you aim to tell...",
    descriptionHint:
      "What story are you documenting? Who are the subjects? What message or truth are you revealing?",
  },
  "Commercial Ad": {
    genreLabel: "Advertisement Type",
    genres: [
      "Brand Launch Campaign",
      "Product Advertisement",
      "Service Advertisement",
      "Testimonial Ad",
      "Comparison Ad",
      "Emotional Appeal",
      "Humorous Ad",
      "Celebrity Endorsement",
      "Influencer Collaboration",
      "Problem-Solution Ad",
      "Lifestyle Advertisement",
      "Luxury Brand Ad",
      "FMCG Advertisement",
      "Automotive Commercial",
      "Technology Product Ad",
      "Fashion & Beauty Ad",
      "Food & Beverage Ad",
      "Pharmaceutical Ad",
      "Real Estate Ad",
      "Banking & Finance Ad",
      "E-commerce Ad",
      "App & Software Ad",
      "Tourism & Travel Ad",
      "Public Service Announcement (PSA)",
      "Corporate Image Ad",
      "Seasonal Campaign",
      "Limited Edition Campaign",
    ],
    statusLabel: "Campaign Status",
    statusOptions: [
      "Campaign Planning",
      "Concept Development",
      "Pre-Production",
      "Shooting",
      "Post-Production",
      "Client Review",
      "Final Approval",
      "Media Release",
      "Active Campaign",
    ],
    descriptionPlaceholder:
      "Describe the brand, product/service, target audience, campaign objective, key message, and creative concept...",
    descriptionHint:
      "What are you advertising? Who is the target audience? What is the campaign objective and creative direction?",
  },
  "Brand Content": {
    genreLabel: "Content Category",
    genres: [
      "Brand Story Video",
      "Brand Documentary",
      "Behind-the-Scenes Content",
      "Founder Story",
      "Company Culture Video",
      "Product Showcase",
      "Tutorial & How-To Video",
      "Customer Success Story",
      "Social Media Content",
      "Instagram Reels",
      "YouTube Content",
      "LinkedIn Professional Content",
      "Explainer Video",
      "Animated Brand Content",
      "User-Generated Content Campaign",
      "Influencer Partnership Content",
      "Event Coverage",
      "Product Launch Video",
      "Brand Manifesto Film",
      "Sustainability & CSR Content",
      "Employee Advocacy Content",
      "Thought Leadership Video",
      "Educational Series",
      "Entertainment Series",
      "Podcast Video",
      "Webinar Content",
      "Live Stream Content",
    ],
    statusLabel: "Content Status",
    statusOptions: [
      "Content Strategy",
      "Planning",
      "Pre-Production",
      "Production",
      "Post-Production",
      "Review & Approval",
      "Scheduled for Release",
      "Live/Published",
      "Campaign Active",
    ],
    descriptionPlaceholder:
      "Describe the brand content strategy, key messages, target platforms, content pillars, and storytelling approach...",
    descriptionHint:
      "What story does your brand want to tell? What platforms will host this content? What value does it provide?",
  },
  "Photography & Stills": {
    genreLabel: "Photography Style",
    genres: [
      "Fashion Photography",
      "Portrait Photography",
      "Product Photography",
      "Commercial Photography",
      "Editorial Photography",
      "Lifestyle Photography",
      "Advertising Photography",
      "Food Photography",
      "Architectural Photography",
      "Interior Photography",
      "Real Estate Photography",
      "Event Photography",
      "Corporate Photography",
      "Headshots & Professional Portraits",
      "Beauty Photography",
      "Jewelry Photography",
      "E-commerce Photography",
      "Catalogue Shoot",
      "Lookbook Photography",
      "Street Fashion",
      "Fine Art Photography",
      "Conceptual Photography",
      "Still Life Photography",
      "Automotive Photography",
      "Travel Photography",
      "Celebrity Photography",
      "Red Carpet Photography",
    ],
    statusLabel: "Shoot Status",
    statusOptions: [
      "Planning",
      "Location Scouting",
      "Talent Booking",
      "Pre-Production",
      "Shoot Scheduled",
      "Shoot in Progress",
      "Post-Processing",
      "Client Review",
      "Final Delivery",
      "Published",
    ],
    descriptionPlaceholder:
      "Describe the photography project, visual style, mood, location requirements, and creative direction...",
    descriptionHint:
      "What is the photography style and aesthetic? What is being photographed? What is the creative vision?",
  },
  "Corporate Video": {
    genreLabel: "Corporate Video Type",
    genres: [
      "Company Profile Video",
      "Corporate Documentary",
      "Annual Report Video",
      "Internal Communication Video",
      "Training & Development Video",
      "Onboarding Video",
      "Safety & Compliance Video",
      "Product Demo Video",
      "Service Explainer",
      "Client Testimonial",
      "Case Study Video",
      "Event Coverage Video",
      "Conference Highlights",
      "Investor Relations Video",
      "Earnings Call Presentation",
      "Corporate Social Responsibility (CSR) Video",
      "Sustainability Report Video",
      "Recruitment Video",
      "Employer Branding",
      "Leadership Message",
      "Town Hall Video",
      "Virtual Event Video",
      "Corporate Animation",
      "Motion Graphics Presentation",
      "Educational Content",
      "Technical Documentation Video",
      "Sales Enablement Video",
    ],
    statusLabel: "Project Status",
    statusOptions: [
      "Requirement Gathering",
      "Proposal Stage",
      "Pre-Production",
      "Filming",
      "Post-Production",
      "Internal Review",
      "Stakeholder Approval",
      "Final Delivery",
      "Distributed",
    ],
    descriptionPlaceholder:
      "Describe the corporate video objective, target audience (internal/external), key messages, and distribution channels...",
    descriptionHint:
      "What is the business objective? Who will view this? What action or understanding should result?",
  },
  "TV Scripted Show": {
    genreLabel: "TV Show Genre",
    genres: [
      "Drama Series",
      "Comedy Series",
      "Sitcom",
      "Crime Drama",
      "Legal Drama",
      "Medical Drama",
      "Political Drama",
      "Period Drama",
      "Family Drama",
      "Teen Drama",
      "Soap Opera",
      "Mystery Series",
      "Thriller Series",
      "Horror Series",
      "Science Fiction Series",
      "Fantasy Series",
      "Supernatural Series",
      "Action Series",
      "Adventure Series",
      "Romance Series",
      "Romantic Comedy Series",
      "Dark Comedy",
      "Satire",
      "Anthology Series",
      "Limited Series",
      "Miniseries",
      "Detective Series",
      "Police Procedural",
      "Spy Thriller",
    ],
    statusLabel: "Show Status",
    statusOptions: [
      "Development",
      "Pilot Script",
      "Pre-Production",
      "Pilot Filming",
      "Series Production",
      "Post-Production",
      "Network Review",
      "Scheduled for Broadcast",
      "On Air",
      "Season Complete",
    ],
    descriptionPlaceholder:
      "Describe the TV show concept, main characters, story arc, tone, target audience, and episode structure...",
    descriptionHint:
      "What is the show about? Who are the main characters? What makes this series compelling and binge-worthy?",
  },
  "TV Reality Show": {
    genreLabel: "Reality Show Format",
    genres: [
      "Competition Reality Show",
      "Talent Hunt Show",
      "Singing Competition",
      "Dancing Competition",
      "Cooking Show",
      "Game Show",
      "Quiz Show",
      "Dating Show",
      "Matchmaking Show",
      "Makeover Show",
      "Home Renovation Show",
      "Lifestyle Show",
      "Travel Reality Show",
      "Adventure Reality Show",
      "Survival Show",
      "Social Experiment",
      "Observation Documentary Series",
      "Celebrity Reality Show",
      "Sports Reality Show",
      "Business Reality Show",
      "Entrepreneurship Show",
      "Fashion & Style Show",
      "Talk Show",
      "Late Night Show",
      "Morning Show",
      "Awards & Events Show",
      "Variety Show",
    ],
    statusLabel: "Production Status",
    statusOptions: [
      "Format Development",
      "Casting Call",
      "Pre-Production",
      "Shooting",
      "Contestant Selection",
      "Episode Production",
      "Post-Production",
      "Network Approval",
      "Scheduled Broadcast",
      "On Air",
      "Season Finale",
    ],
    descriptionPlaceholder:
      "Describe the reality show format, competition structure, contestant criteria, judging/hosting, and unique elements...",
    descriptionHint:
      "What is the format? What are contestants competing for? What makes this reality show different and entertaining?",
  },
  "Web Series": {
    genreLabel: "Web Series Genre",
    genres: [
      "Drama Web Series",
      "Comedy Web Series",
      "Rom-Com Web Series",
      "Thriller Web Series",
      "Mystery Web Series",
      "Horror Web Series",
      "Crime Web Series",
      "Action Web Series",
      "Fantasy Web Series",
      "Science Fiction Web Series",
      "Teen Drama Web Series",
      "Coming-of-Age Series",
      "Slice of Life",
      "Mockumentary",
      "Dark Comedy Web Series",
      "Satire Web Series",
      "Musical Web Series",
      "Anthology Web Series",
      "Short Form Series",
      "Vertical Video Series",
      "Interactive Web Series",
      "Educational Web Series",
      "Documentary Web Series",
      "Biographical Web Series",
      "Historical Web Series",
      "Political Web Series",
      "LGBTQ+ Web Series",
      "Youth-Oriented Series",
      "Campus Drama",
    ],
    statusLabel: "Series Status",
    statusOptions: [
      "Concept Development",
      "Script Writing",
      "Pre-Production",
      "Filming",
      "Post-Production",
      "Platform Review",
      "Scheduled for Release",
      "Season 1 Live",
      "Streaming",
      "Season Complete",
    ],
    descriptionPlaceholder:
      "Describe the web series concept, target platform (YouTube, OTT, etc.), episode count, runtime, and unique digital-first approach...",
    descriptionHint:
      "What is the web series about? Which platform will it premiere on? What makes it perfect for digital audiences?",
  },
};

const LANGUAGES = [
  "Kannada",
  "Hindi",
  "Telugu",
  "Tamil",
  "Malayalam",
  "Punjabi",
  "Bengali",
  "Marathi",
  "Gujarati",
  "Odia",
  "Assamese",
  "Bhojpuri",
  "Tulu",
  "Konkani",
  "Sindhi",
  "Others",
];

const INDUSTRIES = [
  "Kannada (Sandalwood)",
  "Hindi (Bollywood)",
  "Telugu (Tollywood)",
  "Tamil (Kollywood)",
  "Malayalam (Mollywood)",
  "Punjabi (Pollywood)",
  "Bengali (Tollywood - Bengali Cinema)",
  "Marathi (Marathi Cinema)",
  "Gujarati (Dhollywood)",
  "Odia (Ollywood)",
  "Assamese (Jollywood)",
  "Bhojpuri (Bhojiwood Cinema)",
  "Tulu (Tulu Cinema)",
  "Konkani (Konkani Cinema)",
  "Sindhi (Sindhi Cinema)",
  "PAN India",
  "Others",
];

// Helper function to get saved project data
export function getSavedProjectData(): ProjectData | null {
  const savedProject = localStorage.getItem("projectData");
  if (savedProject) {
    return JSON.parse(savedProject);
  }
  return null;
}

export interface ProjectData {
  filmTitle: string;
  posterImage: string;
  projectType: string;
  genre: string[];
  projectDescription: string;
  industry: string[];
  language: string[];
  filmStatus: string;
  productionHouse: string;
  directorName: string;
  producerName: string;
  contactPerson: string;
  contactEmail: string;
  contactPhone: string;
}

interface ProjectSetupProps {
  onProjectSaved?: () => void;
}

export function ProjectSetup({ onProjectSaved }: ProjectSetupProps) {
  const [projectData, setProjectData] = useState<ProjectData>({
    filmTitle: "",
    posterImage: "",
    projectType: "Feature Film",
    genre: [],
    projectDescription: "",
    industry: [],
    language: [],
    filmStatus: "Planning",
    productionHouse: "",
    directorName: "",
    producerName: "",
    contactPerson: "",
    contactEmail: "",
    contactPhone: "",
  });

  const [characterCount, setCharacterCount] = useState(0);
  const [isSaved, setIsSaved] = useState(false);

  // Accordion state - track which sections are expanded
  const [expandedSections, setExpandedSections] = useState<string[]>([
    "filmTitle",
  ]);

  // Get current project type configuration
  const currentConfig =
    PROJECT_TYPE_CONFIG[projectData.projectType] ||
    PROJECT_TYPE_CONFIG["Feature Film"];

  useEffect(() => {
    // Load saved project data
    const savedProject = localStorage.getItem("projectData");
    if (savedProject) {
      const parsed = JSON.parse(savedProject);
      setProjectData(parsed);
      setCharacterCount(parsed.projectDescription?.length || 0);
      setIsSaved(true);
    }
  }, []);

  const updateField = (field: keyof ProjectData, value: any) => {
    setProjectData((prev) => {
      const updated = { ...prev, [field]: value };

      // Reset genre and status when project type changes
      if (field === "projectType") {
        const newConfig =
          PROJECT_TYPE_CONFIG[value] || PROJECT_TYPE_CONFIG["Feature Film"];
        updated.genre = [];
        updated.filmStatus = newConfig.statusOptions[0];
      }

      return updated;
    });
    setIsSaved(false);

    if (field === "projectDescription") {
      setCharacterCount(value.length);
    }
  };

  const toggleArrayItem = (field: keyof ProjectData, value: string) => {
    setProjectData((prev) => {
      const current = (prev[field] as string[]) || [];
      const exists = current.includes(value);
      return {
        ...prev,
        [field]: exists
          ? current.filter((item: string) => item !== value)
          : [...current, value],
      };
    });
    setIsSaved(false);
  };

  const toggleSection = (sectionId: string) => {
    setExpandedSections((prev) =>
      prev.includes(sectionId)
        ? prev.filter((id) => id !== sectionId)
        : [...prev, sectionId],
    );
  };

  const isSectionExpanded = (sectionId: string) =>
    expandedSections.includes(sectionId);

  // Check if section is complete
  const isSectionComplete = (sectionId: string): boolean => {
    switch (sectionId) {
      case "filmTitle":
        return !!projectData.filmTitle;
      case "projectType":
        return !!projectData.projectType;
      case "genre":
        return projectData.genre && projectData.genre.length > 0;
      case "description":
        return !!projectData.projectDescription;
      case "industry":
        return projectData.industry && projectData.industry.length > 0;
      case "language":
        return projectData.language && projectData.language.length > 0;
      case "filmStatus":
        return !!projectData.filmStatus;
      case "production":
        return !!projectData.productionHouse;
      default:
        return false;
    }
  };

  const handleSaveProject = () => {
    localStorage.setItem("projectData", JSON.stringify(projectData));
    setIsSaved(true);
    if (onProjectSaved) {
      onProjectSaved(projectData);
    }
  };

  return (
    <div className="max-w-6xl mx-auto">
      {/* Professional Header with Progress */}
      <div className="mb-10">
        <div className="flex items-start justify-between bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div>
            <h2 className="flex items-center gap-4 text-slate-900 text-[26px] font-bold tracking-tight leading-tight">
              <div className="flex items-center justify-center w-12 h-12 bg-gradient-to-br from-[#4880FF] to-[#3a66cc] rounded-2xl shadow-lg shadow-[#4880FF]/25 ring-1 ring-white/50">
                <Film className="w-6 h-6 text-white" />
              </div>
              Project Setup
            </h2>
            <p className="text-[15px] text-slate-500 mt-1 ml-[64px] leading-normal font-medium">
              Complete project information for streamlined audition creation
            </p>
          </div>
          {/* Progress Indicator */}
          <div className="text-right bg-slate-50 px-5 py-3 rounded-xl border border-slate-100">
            <div className="text-[24px] font-bold text-[#4880FF] leading-none">
              {
                Object.keys(projectData).filter((key) => {
                  const value = projectData[key as keyof ProjectData];
                  return Array.isArray(value) ? value.length > 0 : !!value;
                }).length
              }{" "}
              <span className="text-[14px] font-medium text-slate-400 relative -top-1">
                / 11
              </span>
            </div>
            <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mt-1">
              fields completed
            </div>
          </div>
        </div>
      </div>

      {/* Professional Accordion Sections */}
      <div className="space-y-2.5">
        {/* Section 1: Film/Project Name */}
        <div
          className={`group border rounded-xl bg-white overflow-hidden transition-all duration-200 ${
            isSectionExpanded("filmTitle")
              ? "shadow-lg shadow-blue-100/50 border-blue-300"
              : "border-slate-200 hover:border-slate-300 hover:shadow-md"
          }`}
        >
          <button
            onClick={() => toggleSection("filmTitle")}
            className="w-full flex items-center gap-4 p-5 hover:bg-slate-50/70 transition-colors text-left"
          >
            {/* Section Title & Preview */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2.5">
                <span className="text-[16px] font-semibold text-slate-900 leading-snug">
                  {projectData.projectType === "Feature Film"
                    ? "Film/Project name"
                    : projectData.projectType === "Commercial Ad"
                      ? "Campaign/Project name"
                      : projectData.projectType === "Brand Content"
                        ? "Content Project name"
                        : projectData.projectType === "Photography & Stills"
                          ? "Shoot Project name"
                          : "Project name"}
                </span>
                {isSectionComplete("filmTitle") &&
                  !isSectionExpanded("filmTitle") && (
                    <Badge
                      variant="outline"
                      className="bg-emerald-50 text-emerald-700 border-emerald-300 text-[10px] font-medium px-1.5 py-0"
                    >
                      Complete
                    </Badge>
                  )}
                {isSectionExpanded("filmTitle") && (
                  <Badge
                    variant="outline"
                    className="bg-blue-50 text-blue-700 border-blue-300 text-[10px] font-medium px-1.5 py-0"
                  >
                    Active
                  </Badge>
                )}
                {!isSectionComplete("filmTitle") &&
                  !isSectionExpanded("filmTitle") && (
                    <Badge
                      variant="outline"
                      className="bg-red-50 text-red-700 border-red-300 text-[10px] font-medium px-1.5 py-0"
                    >
                      Incomplete
                    </Badge>
                  )}
              </div>
              {projectData.filmTitle && !isSectionExpanded("filmTitle") && (
                <div className="text-[14px] text-slate-600 mt-1 font-normal truncate leading-normal">
                  {projectData.filmTitle}
                </div>
              )}
            </div>

            {/* Expand Icon */}
            <div
              className={`transition-transform duration-200 ${isSectionExpanded("filmTitle") ? "rotate-180" : ""}`}
            >
              <ChevronDown className="w-5 h-5 text-slate-400" />
            </div>
          </button>

          {isSectionExpanded("filmTitle") && (
            <div className="px-5 pb-5 border-t border-slate-100 bg-slate-50/30">
              <div className="pt-5 grid grid-cols-3 gap-4">
                <div className="col-span-2">
                  <Label
                    htmlFor="filmTitle"
                    className="text-[14px] font-medium text-slate-700 mb-2 block leading-normal"
                  >
                    {projectData.projectType === "Feature Film"
                      ? "Film/Project Name"
                      : projectData.projectType === "Commercial Ad"
                        ? "Campaign/Advertisement Name"
                        : projectData.projectType === "Brand Content"
                          ? "Content Project Name"
                          : projectData.projectType === "Photography & Stills"
                            ? "Shoot Project Name"
                            : projectData.projectType === "Documentary"
                              ? "Documentary Title"
                              : "Project Name"}{" "}
                    <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="filmTitle"
                    placeholder={
                      projectData.projectType === "Feature Film"
                        ? "Enter full movie/project name"
                        : projectData.projectType === "Commercial Ad"
                          ? "Enter campaign or ad name"
                          : projectData.projectType === "Documentary"
                            ? "Enter documentary title"
                            : "Enter project name"
                    }
                    value={projectData.filmTitle}
                    onChange={(e) => updateField("filmTitle", e.target.value)}
                    className="h-11 text-[14px] border-slate-300 focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                  />
                  <p className="text-[11px] text-slate-500 mt-1.5 leading-tight">
                    {projectData.filmTitle.length} / 256 characters
                  </p>
                </div>
                <div>
                  <Label
                    htmlFor="posterImage"
                    className="text-[14px] font-medium text-slate-700 mb-2 block leading-normal"
                  >
                    {projectData.projectType === "Photography & Stills"
                      ? "Mood Board/Reference"
                      : "Poster/Image"}
                  </Label>
                  <div className="flex gap-2">
                    <Input
                      id="posterImage"
                      placeholder="Upload"
                      value={projectData.posterImage}
                      onChange={(e) =>
                        updateField("posterImage", e.target.value)
                      }
                      className="flex-1 h-11 text-[14px] border-slate-300"
                    />
                    <Button
                      variant="outline"
                      size="icon"
                      className="shrink-0 h-11 w-11 border-slate-300 hover:bg-blue-50 hover:border-blue-300"
                    >
                      <Upload className="w-4 h-4 text-slate-600" />
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Project Type Section */}
        <div
          className={`group border rounded-xl bg-white overflow-hidden transition-all duration-200 ${
            isSectionExpanded("projectType")
              ? "shadow-lg shadow-blue-100/50 border-blue-300"
              : "border-slate-200 hover:border-slate-300 hover:shadow-md"
          }`}
        >
          <button
            onClick={() => toggleSection("projectType")}
            className="w-full flex items-center gap-4 p-4 hover:bg-slate-50/70 transition-colors text-left"
          >
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2.5">
                <span className="text-[16px] font-semibold text-slate-900 leading-snug">
                  Project type
                </span>
                {isSectionComplete("projectType") &&
                  !isSectionExpanded("projectType") && (
                    <Badge
                      variant="outline"
                      className="bg-emerald-50 text-emerald-700 border-emerald-300 text-[11px] font-medium px-2 py-0.5"
                    >
                      Complete
                    </Badge>
                  )}
                {isSectionExpanded("projectType") && (
                  <Badge
                    variant="outline"
                    className="bg-blue-50 text-blue-700 border-blue-300 text-[11px] font-medium px-2 py-0.5"
                  >
                    Active
                  </Badge>
                )}
                {!isSectionComplete("projectType") &&
                  !isSectionExpanded("projectType") && (
                    <Badge
                      variant="outline"
                      className="bg-red-50 text-red-700 border-red-300 text-[11px] font-medium px-2 py-0.5"
                    >
                      Incomplete
                    </Badge>
                  )}
              </div>
              {projectData.projectType && !isSectionExpanded("projectType") && (
                <div className="text-[14px] text-slate-600 mt-1.5 font-medium truncate leading-relaxed">
                  {projectData.projectType}
                </div>
              )}
            </div>
            <div
              className={`transition-transform duration-200 ${isSectionExpanded("projectType") ? "rotate-180" : ""}`}
            >
              <ChevronDown className="w-6 h-6 text-slate-400" />
            </div>
          </button>

          {isSectionExpanded("projectType") && (
            <div className="px-6 pb-6 border-t-2 border-slate-100 bg-gradient-to-b from-slate-50/40 to-transparent">
              <div className="pt-6">
                <Label
                  htmlFor="projectType"
                  className="text-[14px] font-semibold text-slate-800 mb-2.5 block leading-relaxed"
                >
                  Select your project type
                </Label>
                <Select
                  value={projectData.projectType}
                  onValueChange={(value) => updateField("projectType", value)}
                >
                  <SelectTrigger id="projectType" className="h-12 text-[15px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Feature Film">Feature Film</SelectItem>
                    <SelectItem value="Documentary">Documentary</SelectItem>
                    <SelectItem value="Commercial Ad">Commercial Ad</SelectItem>
                    <SelectItem value="Brand Content">Brand Content</SelectItem>
                    <SelectItem value="Photography & Stills">
                      Photography & Stills
                    </SelectItem>
                    <SelectItem value="Corporate Video">
                      Corporate Video
                    </SelectItem>
                    <SelectItem value="TV Scripted Show">
                      TV Scripted Show
                    </SelectItem>
                    <SelectItem value="TV Reality Show">
                      TV Reality Show
                    </SelectItem>
                    <SelectItem value="Web Series">Web Series</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-[12px] text-slate-500 mt-2 leading-relaxed">
                  Selecting a different type will update relevant fields and
                  options
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Genre/Category Section - DYNAMIC */}
        <div
          className={`group border-2 rounded-2xl bg-white overflow-hidden transition-all duration-200 ${
            isSectionExpanded("genre")
              ? "shadow-xl shadow-blue-100/60 border-blue-300 ring-2 ring-blue-100"
              : "border-slate-200 hover:border-slate-300 hover:shadow-lg"
          }`}
        >
          <button
            onClick={() => toggleSection("genre")}
            className="w-full flex items-center gap-5 p-6 hover:bg-slate-50/70 transition-colors text-left"
          >
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-3">
                <span className="text-[17px] font-semibold text-slate-900 leading-tight">
                  {currentConfig.genreLabel}
                </span>
                {isSectionComplete("genre") && !isSectionExpanded("genre") && (
                  <Badge
                    variant="outline"
                    className="bg-emerald-50 text-emerald-700 border-emerald-300 text-[11px] font-medium px-2 py-0.5"
                  >
                    Complete
                  </Badge>
                )}
                {isSectionExpanded("genre") && (
                  <Badge
                    variant="outline"
                    className="bg-blue-50 text-blue-700 border-blue-300 text-[11px] font-medium px-2 py-0.5"
                  >
                    Active
                  </Badge>
                )}
                {!isSectionComplete("genre") && !isSectionExpanded("genre") && (
                  <Badge
                    variant="outline"
                    className="bg-red-50 text-red-700 border-red-300 text-[11px] font-medium px-2 py-0.5"
                  >
                    Incomplete
                  </Badge>
                )}
              </div>
              {projectData.genre &&
                projectData.genre.length > 0 &&
                !isSectionExpanded("genre") && (
                  <div className="text-[14px] text-slate-600 mt-1.5 font-medium truncate leading-relaxed">
                    {projectData.genre.slice(0, 3).join(", ")}
                    {projectData.genre.length > 3 ? "..." : ""}
                  </div>
                )}
            </div>
            <div
              className={`transition-transform duration-200 ${isSectionExpanded("genre") ? "rotate-180" : ""}`}
            >
              <ChevronDown className="w-6 h-6 text-slate-400" />
            </div>
          </button>

          {isSectionExpanded("genre") && (
            <div className="px-6 pb-6 border-t-2 border-slate-100 bg-gradient-to-b from-slate-50/40 to-transparent">
              <div className="pt-6">
                <Label className="text-[14px] font-semibold text-slate-800 mb-2.5 block leading-relaxed flex items-center gap-1.5">
                  Select multiple{" "}
                  {projectData.projectType === "Feature Film"
                    ? "genres"
                    : projectData.projectType === "Commercial Ad"
                      ? "ad types"
                      : projectData.projectType === "Documentary"
                        ? "categories"
                        : projectData.projectType === "Photography & Stills"
                          ? "styles"
                          : "categories"}
                  <HelpCircle className="w-3.5 h-3.5 text-slate-400" />
                </Label>

                {/* Selected Genres */}
                {projectData.genre && projectData.genre.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-3 p-3 bg-blue-50 rounded-md border border-blue-200">
                    {projectData.genre.map((genre) => (
                      <Badge
                        key={genre}
                        className="bg-blue-600 hover:bg-blue-700 cursor-pointer text-[12px] px-2.5 py-1"
                        onClick={() => toggleArrayItem("genre", genre)}
                      >
                        {genre} ×
                      </Badge>
                    ))}
                  </div>
                )}

                {/* Genre Grid - DYNAMIC */}
                <div className="mt-3 border rounded-md p-3 bg-white max-h-[280px] overflow-y-auto">
                  <div className="grid grid-cols-4 gap-2">
                    {currentConfig.genres.map((genre) => (
                      <label
                        key={genre}
                        className={`flex items-center gap-2 p-2 rounded cursor-pointer transition-all text-[13px] ${
                          projectData.genre?.includes(genre)
                            ? "bg-blue-50 border border-blue-300"
                            : "hover:bg-slate-50 border border-transparent"
                        }`}
                      >
                        <Checkbox
                          checked={projectData.genre?.includes(genre)}
                          onCheckedChange={() =>
                            toggleArrayItem("genre", genre)
                          }
                        />
                        <span>{genre}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Project Description Section - DYNAMIC */}
        <div
          className={`group border-2 rounded-2xl bg-white overflow-hidden transition-all duration-200 ${
            isSectionExpanded("description")
              ? "shadow-xl shadow-blue-100/60 border-blue-300 ring-2 ring-blue-100"
              : "border-slate-200 hover:border-slate-300 hover:shadow-lg"
          }`}
        >
          <button
            onClick={() => toggleSection("description")}
            className="w-full flex items-center gap-5 p-6 hover:bg-slate-50/70 transition-colors text-left"
          >
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-3">
                <span className="text-[17px] font-semibold text-slate-900 leading-tight">
                  Project description
                </span>
                {isSectionComplete("description") &&
                  !isSectionExpanded("description") && (
                    <Badge
                      variant="outline"
                      className="bg-emerald-50 text-emerald-700 border-emerald-300 text-[11px] font-medium px-2 py-0.5"
                    >
                      Complete
                    </Badge>
                  )}
                {isSectionExpanded("description") && (
                  <Badge
                    variant="outline"
                    className="bg-blue-50 text-blue-700 border-blue-300 text-[11px] font-medium px-2 py-0.5"
                  >
                    Active
                  </Badge>
                )}
                {!isSectionComplete("description") &&
                  !isSectionExpanded("description") && (
                    <Badge
                      variant="outline"
                      className="bg-red-50 text-red-700 border-red-300 text-[11px] font-medium px-2 py-0.5"
                    >
                      Incomplete
                    </Badge>
                  )}
              </div>
              {projectData.projectDescription &&
                !isSectionExpanded("description") && (
                  <div className="text-[14px] text-slate-600 mt-1.5 leading-relaxed line-clamp-2">
                    {projectData.projectDescription}
                  </div>
                )}
            </div>
            <div
              className={`transition-transform duration-200 ${isSectionExpanded("description") ? "rotate-180" : ""}`}
            >
              <ChevronDown className="w-6 h-6 text-slate-400" />
            </div>
          </button>

          {isSectionExpanded("description") && (
            <div className="px-6 pb-6 border-t-2 border-slate-100 bg-gradient-to-b from-slate-50/40 to-transparent">
              <div className="pt-6">
                <Label
                  htmlFor="description"
                  className="text-[14px] font-semibold text-slate-800 mb-2.5 block leading-relaxed"
                >
                  {projectData.projectType === "Feature Film"
                    ? "Film synopsis and overview"
                    : projectData.projectType === "Documentary"
                      ? "Documentary overview and subject matter"
                      : projectData.projectType === "Commercial Ad"
                        ? "Campaign brief and objectives"
                        : projectData.projectType === "Brand Content"
                          ? "Content strategy and key messages"
                          : "Project description and overview"}
                </Label>
                <Textarea
                  id="description"
                  placeholder={currentConfig.descriptionPlaceholder}
                  value={projectData.projectDescription}
                  onChange={(e) =>
                    updateField("projectDescription", e.target.value)
                  }
                  className="min-h-[180px] text-[14px] leading-relaxed resize-none"
                />
                <div className="flex items-center justify-between mt-2">
                  <p className="text-[11px] text-slate-500 leading-tight">
                    {currentConfig.descriptionHint}
                  </p>
                  <p className="text-[11px] text-slate-500 leading-tight">
                    {characterCount} / 2000 characters
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Film Industry Section */}
        <div
          className={`group border-2 rounded-2xl bg-white overflow-hidden transition-all duration-200 ${
            isSectionExpanded("industry")
              ? "shadow-xl shadow-blue-100/60 border-blue-300 ring-2 ring-blue-100"
              : "border-slate-200 hover:border-slate-300 hover:shadow-lg"
          }`}
        >
          <button
            onClick={() => toggleSection("industry")}
            className="w-full flex items-center gap-5 p-6 hover:bg-slate-50/70 transition-colors text-left"
          >
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-3">
                <span className="text-[17px] font-semibold text-slate-900 leading-tight">
                  Film Industry
                </span>
                {isSectionComplete("industry") &&
                  !isSectionExpanded("industry") && (
                    <Badge
                      variant="outline"
                      className="bg-emerald-50 text-emerald-700 border-emerald-300 text-[11px] font-medium px-2 py-0.5"
                    >
                      Complete
                    </Badge>
                  )}
                {isSectionExpanded("industry") && (
                  <Badge
                    variant="outline"
                    className="bg-blue-50 text-blue-700 border-blue-300 text-[11px] font-medium px-2 py-0.5"
                  >
                    Active
                  </Badge>
                )}
                {!isSectionComplete("industry") &&
                  !isSectionExpanded("industry") && (
                    <Badge
                      variant="outline"
                      className="bg-red-50 text-red-700 border-red-300 text-[11px] font-medium px-2 py-0.5"
                    >
                      Incomplete
                    </Badge>
                  )}
              </div>
              {projectData.industry &&
                projectData.industry.length > 0 &&
                !isSectionExpanded("industry") && (
                  <div className="text-[14px] text-slate-600 mt-1.5 font-medium truncate leading-relaxed">
                    {projectData.industry.join(", ")}
                  </div>
                )}
            </div>
            <div
              className={`transition-transform duration-200 ${isSectionExpanded("industry") ? "rotate-180" : ""}`}
            >
              <ChevronDown className="w-6 h-6 text-slate-400" />
            </div>
          </button>

          {isSectionExpanded("industry") && (
            <div className="px-6 pb-6 border-t-2 border-slate-100 bg-gradient-to-b from-slate-50/40 to-transparent">
              <div className="pt-6 space-y-6">
                {/* Industry */}
                <div>
                  <Label className="text-[14px] font-semibold text-slate-800 mb-2.5 block leading-relaxed">
                    Film Industry
                  </Label>
                  {projectData.industry && projectData.industry.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-3 p-3 bg-blue-50 rounded-md border border-blue-200">
                      {projectData.industry.map((ind) => (
                        <Badge
                          key={ind}
                          className="bg-blue-600 hover:bg-blue-700 cursor-pointer text-[12px] px-2.5 py-1"
                          onClick={() => toggleArrayItem("industry", ind)}
                        >
                          {ind} ×
                        </Badge>
                      ))}
                    </div>
                  )}
                  <div className="border rounded-md p-3 bg-white max-h-[200px] overflow-y-auto">
                    <div className="grid grid-cols-3 gap-2">
                      {INDUSTRIES.map((industry) => (
                        <label
                          key={industry}
                          className={`flex items-center gap-2 p-2 rounded cursor-pointer transition-all text-[13px] ${
                            projectData.industry?.includes(industry)
                              ? "bg-blue-50 border border-blue-300"
                              : "hover:bg-slate-50 border border-transparent"
                          }`}
                        >
                          <Checkbox
                            checked={projectData.industry?.includes(industry)}
                            onCheckedChange={() =>
                              toggleArrayItem("industry", industry)
                            }
                          />
                          <span>{industry}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Languages Section - SEPARATE SECTION */}
        <div
          className={`group border-2 rounded-2xl bg-white overflow-hidden transition-all duration-200 ${
            isSectionExpanded("language")
              ? "shadow-xl shadow-blue-100/60 border-blue-300 ring-2 ring-blue-100"
              : "border-slate-200 hover:border-slate-300 hover:shadow-lg"
          }`}
        >
          <button
            onClick={() => toggleSection("language")}
            className="w-full flex items-center gap-5 p-6 hover:bg-slate-50/70 transition-colors text-left"
          >
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-3">
                <span className="text-[17px] font-semibold text-slate-900 leading-tight">
                  Languages
                </span>
                {isSectionComplete("language") &&
                  !isSectionExpanded("language") && (
                    <Badge
                      variant="outline"
                      className="bg-emerald-50 text-emerald-700 border-emerald-300 text-[11px] font-medium px-2 py-0.5"
                    >
                      Complete
                    </Badge>
                  )}
                {isSectionExpanded("language") && (
                  <Badge
                    variant="outline"
                    className="bg-blue-50 text-blue-700 border-blue-300 text-[11px] font-medium px-2 py-0.5"
                  >
                    Active
                  </Badge>
                )}
                {!isSectionComplete("language") &&
                  !isSectionExpanded("language") && (
                    <Badge
                      variant="outline"
                      className="bg-red-50 text-red-700 border-red-300 text-[11px] font-medium px-2 py-0.5"
                    >
                      Incomplete
                    </Badge>
                  )}
              </div>
              {projectData.language &&
                projectData.language.length > 0 &&
                !isSectionExpanded("language") && (
                  <div className="text-[14px] text-slate-600 mt-1.5 font-medium truncate leading-relaxed">
                    {projectData.language.join(", ")}
                  </div>
                )}
            </div>
            <div
              className={`transition-transform duration-200 ${isSectionExpanded("language") ? "rotate-180" : ""}`}
            >
              <ChevronDown className="w-6 h-6 text-slate-400" />
            </div>
          </button>

          {isSectionExpanded("language") && (
            <div className="px-6 pb-6 border-t-2 border-slate-100 bg-gradient-to-b from-slate-50/40 to-transparent">
              <div className="pt-6 space-y-6">
                {/* Language */}
                <div>
                  <Label className="text-[14px] font-semibold text-slate-800 mb-2.5 block leading-relaxed">
                    Languages
                  </Label>
                  {projectData.language && projectData.language.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-3 p-3 bg-blue-50 rounded-md border border-blue-200">
                      {projectData.language.map((lang) => (
                        <Badge
                          key={lang}
                          className="bg-blue-600 hover:bg-blue-700 cursor-pointer text-[12px] px-2.5 py-1"
                          onClick={() => toggleArrayItem("language", lang)}
                        >
                          {lang} ×
                        </Badge>
                      ))}
                    </div>
                  )}
                  <div className="border rounded-md p-3 bg-white">
                    <div className="grid grid-cols-4 gap-2">
                      {LANGUAGES.map((language) => (
                        <label
                          key={language}
                          className={`flex items-center gap-2 p-2 rounded cursor-pointer transition-all text-[13px] ${
                            projectData.language?.includes(language)
                              ? "bg-blue-50 border border-blue-300"
                              : "hover:bg-slate-50 border border-transparent"
                          }`}
                        >
                          <Checkbox
                            checked={projectData.language?.includes(language)}
                            onCheckedChange={() =>
                              toggleArrayItem("language", language)
                            }
                          />
                          <span>{language}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Film/Project Status Section - DYNAMIC */}
        <div
          className={`group border rounded-xl bg-white overflow-hidden transition-all duration-200 ${
            isSectionExpanded("filmStatus")
              ? "shadow-lg shadow-blue-100/50 border-blue-300"
              : "border-slate-200 hover:border-slate-300 hover:shadow-md"
          }`}
        >
          <button
            onClick={() => toggleSection("filmStatus")}
            className="w-full flex items-center gap-4 p-4 hover:bg-slate-50/70 transition-colors text-left"
          >
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2.5">
                <span className="text-[15px] font-semibold text-slate-900 leading-snug">
                  {currentConfig.statusLabel}
                </span>
                {isSectionComplete("filmStatus") &&
                  !isSectionExpanded("filmStatus") && (
                    <Badge
                      variant="outline"
                      className="bg-emerald-50 text-emerald-700 border-emerald-300 text-[11px] font-medium px-2 py-0.5"
                    >
                      Complete
                    </Badge>
                  )}
                {isSectionExpanded("filmStatus") && (
                  <Badge
                    variant="outline"
                    className="bg-blue-50 text-blue-700 border-blue-300 text-[11px] font-medium px-2 py-0.5"
                  >
                    Active
                  </Badge>
                )}
                {!isSectionComplete("filmStatus") &&
                  !isSectionExpanded("filmStatus") && (
                    <Badge
                      variant="outline"
                      className="bg-red-50 text-red-700 border-red-300 text-[11px] font-medium px-2 py-0.5"
                    >
                      Incomplete
                    </Badge>
                  )}
              </div>
              {projectData.filmStatus && !isSectionExpanded("filmStatus") && (
                <div className="text-[14px] text-slate-600 mt-1.5 font-medium truncate leading-relaxed">
                  {projectData.filmStatus}
                </div>
              )}
            </div>
            <div
              className={`transition-transform duration-200 ${isSectionExpanded("filmStatus") ? "rotate-180" : ""}`}
            >
              <ChevronDown className="w-6 h-6 text-slate-400" />
            </div>
          </button>

          {isSectionExpanded("filmStatus") && (
            <div className="px-6 pb-6 border-t-2 border-slate-100 bg-gradient-to-b from-slate-50/40 to-transparent">
              <div className="pt-6">
                <Label
                  htmlFor="filmStatus"
                  className="text-[14px] font-semibold text-slate-800 mb-2.5 block leading-relaxed"
                >
                  Current{" "}
                  {projectData.projectType === "Feature Film"
                    ? "film"
                    : projectData.projectType === "Commercial Ad"
                      ? "campaign"
                      : projectData.projectType === "Documentary"
                        ? "documentary"
                        : "project"}{" "}
                  status
                </Label>
                <Select
                  value={projectData.filmStatus}
                  onValueChange={(value) => updateField("filmStatus", value)}
                >
                  <SelectTrigger id="filmStatus" className="h-12 text-[15px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {currentConfig.statusOptions.map((status) => (
                      <SelectItem key={status} value={status}>
                        {status}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}
        </div>

        {/* Production Details Section */}
        <div
          className={`group border rounded-xl bg-white overflow-hidden transition-all duration-200 ${
            isSectionExpanded("production")
              ? "shadow-lg shadow-blue-100/50 border-blue-300"
              : "border-slate-200 hover:border-slate-300 hover:shadow-md"
          }`}
        >
          <button
            onClick={() => toggleSection("production")}
            className="w-full flex items-center gap-4 p-4 hover:bg-slate-50/70 transition-colors text-left"
          >
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2.5">
                <span className="text-[15px] font-semibold text-slate-900 leading-snug">
                  Production & contact details
                </span>
                {isSectionComplete("production") &&
                  !isSectionExpanded("production") && (
                    <Badge
                      variant="outline"
                      className="bg-emerald-50 text-emerald-700 border-emerald-300 text-[11px] font-medium px-2 py-0.5"
                    >
                      Complete
                    </Badge>
                  )}
                {isSectionExpanded("production") && (
                  <Badge
                    variant="outline"
                    className="bg-blue-50 text-blue-700 border-blue-300 text-[11px] font-medium px-2 py-0.5"
                  >
                    Active
                  </Badge>
                )}
                {!isSectionComplete("production") &&
                  !isSectionExpanded("production") && (
                    <Badge
                      variant="outline"
                      className="bg-red-50 text-red-700 border-red-300 text-[11px] font-medium px-2 py-0.5"
                    >
                      Incomplete
                    </Badge>
                  )}
              </div>
              {projectData.productionHouse &&
                !isSectionExpanded("production") && (
                  <div className="text-[14px] text-slate-600 mt-1.5 font-medium truncate leading-relaxed">
                    {projectData.productionHouse}
                  </div>
                )}
            </div>
            <div
              className={`transition-transform duration-200 ${isSectionExpanded("production") ? "rotate-180" : ""}`}
            >
              <ChevronDown className="w-6 h-6 text-slate-400" />
            </div>
          </button>

          {isSectionExpanded("production") && (
            <div className="px-6 pb-6 border-t-2 border-slate-100 bg-gradient-to-b from-slate-50/40 to-transparent">
              <div className="pt-6 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label
                      htmlFor="productionHouse"
                      className="text-[13px] font-medium text-slate-700 mb-1.5 block"
                    >
                      {projectData.projectType === "Commercial Ad" ||
                      projectData.projectType === "Brand Content"
                        ? "Agency/Production House"
                        : "Production House"}
                    </Label>
                    <Input
                      id="productionHouse"
                      placeholder="Enter production house name"
                      value={projectData.productionHouse}
                      onChange={(e) =>
                        updateField("productionHouse", e.target.value)
                      }
                      className="h-10 text-[14px]"
                    />
                  </div>
                  <div>
                    <Label
                      htmlFor="directorName"
                      className="text-[13px] font-medium text-slate-700 mb-1.5 block"
                    >
                      {projectData.projectType === "Commercial Ad"
                        ? "Creative Director"
                        : projectData.projectType === "Photography & Stills"
                          ? "Lead Photographer"
                          : "Director Name"}
                    </Label>
                    <Input
                      id="directorName"
                      placeholder="Enter director name"
                      value={projectData.directorName}
                      onChange={(e) =>
                        updateField("directorName", e.target.value)
                      }
                      className="h-10 text-[14px]"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label
                      htmlFor="producerName"
                      className="text-[13px] font-medium text-slate-700 mb-1.5 block"
                    >
                      {projectData.projectType === "Commercial Ad" ||
                      projectData.projectType === "Brand Content"
                        ? "Account Manager/Producer"
                        : "Producer Name"}
                    </Label>
                    <Input
                      id="producerName"
                      placeholder="Enter producer name"
                      value={projectData.producerName}
                      onChange={(e) =>
                        updateField("producerName", e.target.value)
                      }
                      className="h-10 text-[14px]"
                    />
                  </div>
                  <div>
                    <Label
                      htmlFor="contactPerson"
                      className="text-[13px] font-medium text-slate-700 mb-1.5 block"
                    >
                      Contact Person
                    </Label>
                    <Input
                      id="contactPerson"
                      placeholder="Enter contact person name"
                      value={projectData.contactPerson}
                      onChange={(e) =>
                        updateField("contactPerson", e.target.value)
                      }
                      className="h-10 text-[14px]"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label
                      htmlFor="contactEmail"
                      className="text-[13px] font-medium text-slate-700 mb-1.5 block"
                    >
                      Contact Email
                    </Label>
                    <Input
                      id="contactEmail"
                      type="email"
                      placeholder="email@example.com"
                      value={projectData.contactEmail}
                      onChange={(e) =>
                        updateField("contactEmail", e.target.value)
                      }
                      className="h-10 text-[14px]"
                    />
                  </div>
                  <div>
                    <Label
                      htmlFor="contactPhone"
                      className="text-[13px] font-medium text-slate-700 mb-1.5 block"
                    >
                      Contact Phone
                    </Label>
                    <Input
                      id="contactPhone"
                      type="tel"
                      placeholder="+1-555-0123"
                      value={projectData.contactPhone}
                      onChange={(e) =>
                        updateField("contactPhone", e.target.value)
                      }
                      className="h-10 text-[14px]"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Save Button */}
      <div className="mt-10 flex items-center justify-between p-6 bg-white border-2 border-slate-200 rounded-2xl shadow-sm">
        <div>
          <h3 className="text-[16px] font-semibold text-slate-900 leading-snug">
            Ready to save your project?
          </h3>
          <p className="text-[13px] text-slate-600 mt-1 leading-relaxed">
            Your project information will be saved and used for creating
            auditions
          </p>
        </div>
        <Button
          onClick={handleSaveProject}
          className="h-12 px-8 text-[15px] font-medium bg-gradient-to-r from-[#4880FF] to-[#4880FF] hover:from-[#3a66cc] hover:to-[#3a66cc] shadow-lg shadow-[#4880FF]/25"
        >
          {isSaved ? (
            <>
              <Check className="w-5 h-5 mr-2" />
              Saved Successfully
            </>
          ) : (
            <>
              <Save className="w-5 h-5 mr-2" />
              Save Project
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
