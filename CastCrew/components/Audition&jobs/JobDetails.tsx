import { useState, useEffect } from "react";
import { Card } from "../ui/card";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Separator } from "../ui/seperator";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
} from "../ui/dialog";
import {
  Heart,
  Share2,
  Clock,
  Calendar,
  Users,
  Briefcase,
  CheckCircle,
  Info,
  ChevronDown,
  ChevronUp,
  Mic,
  Video,
  Camera,
  DollarSign,
  MapPin,
  Building,
  FileText,
  CreditCard,
  X,
  Bookmark,
  Utensils,
  Car,
  Home,
  ArrowRight,
  Clapperboard,
  Film,
  UserPlus,
  Baby,
} from "lucide-react";

interface Role {
  id: string;
  name: string;
  type: string;
  gender: string;
  ageRange: string;
  workFromHome?: boolean;
  description?: string;
  languages?: string[];
  accents?: string[];
  voiceStyles?: string[];
  requiredMedia?: string[];
  preScreenRequests?: string[];
  rate?: string;
  totalPay?: string;
  estimatedHours?: string;
  openings?: {
    total: number;
    male: number;
    female: number;
    child: number;
  };
}

interface Production {
  id: number;
  title: string;
  featured: boolean;
  staffPick: boolean;
  payRange: string;
  location: string;
  postedDate: string;
  expiresDate: string;
  description: string;
  fullDescription: string;
  datesLocations: string;
  tags: string[];
  roles: Role[];
  platform: string;
  saved: boolean;
  paid?: boolean;
  union?: string;
  companyName?: string;
  memberSince?: string;
  jobsPosted?: number;
  idChecked?: boolean;
  industry?: string | string[];
  director?: string;
  producer?: string;
  genre?: string | string[];
  language?: string | string[];
  status?: string;
}

interface JobDetailsPageProps {
  job: Production;
  onBack: () => void;
  selectedRoleId?: string | null;
}

export function JobDetailsPage({
  job,
  onBack,
  selectedRoleId,
}: JobDetailsPageProps) {
  const [expandedRoles, setExpandedRoles] = useState<{
    [key: string]: boolean;
  }>({});
  const [saved, setSaved] = useState(job.saved);
  const [applicationStep, setApplicationStep] = useState<
    "details" | "selection" | "success"
  >("details");
  const [bgSelection, setBgSelection] = useState<{
    male: number;
    female: number;
    child: number;
  }>({ male: 0, female: 0, child: 0 });

  // Auto-expand selected role if provided
  useEffect(() => {
    if (selectedRoleId) {
      setExpandedRoles((prev) => ({
        ...prev,
        [selectedRoleId]: true,
      }));
    }
  }, [selectedRoleId]);

  const toggleRole = (roleId: string) => {
    setExpandedRoles((prev) => {
      const newState = { ...prev, [roleId]: !prev[roleId] };
      // Reset application step when closing/opening
      if (newState[roleId]) {
        setApplicationStep("details");
        setBgSelection({ male: 0, female: 0, child: 0 });
      }
      return newState;
    });
  };

  const toggleSave = () => {
    setSaved(!saved);
  };

  const handleBgApply = () => {
    setApplicationStep("success");
  };

  return (
    <div
      className="fixed inset-0 bg-white z-50 overflow-y-auto text-zinc-900 selection:bg-emerald-100 selection:text-emerald-900"
      style={{ fontFamily: "Helvetica, Arial, sans-serif" }}
    >
      {/* Header */}
      <div className="sticky top-0 bg-white/80 backdrop-blur-md border-b border-zinc-200 z-10 transition-all duration-200">
        <div className="max-w-5xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Button
                onClick={toggleSave}
                variant="outline"
                className={`rounded-full h-9 px-4 text-xs font-semibold border-zinc-200 hover:bg-zinc-50 hover:text-zinc-900 transition-colors ${saved ? "text-rose-500 border-rose-100 bg-rose-50 hover:bg-rose-100" : "text-zinc-600"}`}
              >
                <Heart
                  className={`w-3.5 h-3.5 mr-2 ${saved ? "fill-current" : ""}`}
                />
                {saved ? "Saved" : "Save Job"}
              </Button>
              <Button
                variant="outline"
                className="rounded-full h-9 px-4 text-xs font-semibold text-zinc-600 border-zinc-200 hover:bg-zinc-50 hover:text-zinc-900 transition-colors"
              >
                <Share2 className="w-3.5 h-3.5 mr-2" />
                Share
              </Button>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-xs font-medium text-zinc-400 uppercase tracking-wider hidden sm:block">
                Expires{" "}
                <span className="text-zinc-900 ml-1 font-semibold">
                  {job.expiresDate}
                </span>
              </div>
              <Button
                onClick={onBack}
                variant="ghost"
                className="w-9 h-9 p-0 hover:bg-zinc-100 rounded-full text-zinc-500 hover:text-zinc-900 transition-colors"
              >
                <X className="w-5 h-5" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
        {/* Project Header Card */}
        <div className="bg-white rounded-[24px] border border-zinc-200 p-6 md:p-8 shadow-sm mb-12 relative overflow-hidden font-['Inter']">
          {/* Background decoration */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-zinc-50 rounded-full -translate-y-1/2 translate-x-1/2 opacity-50 pointer-events-none" />

          <div className="flex flex-col md:flex-row gap-8 relative z-10">
            {/* Poster */}
            <div className="w-full md:w-[240px] shrink-0">
              <div className="aspect-[2/3] rounded-xl overflow-hidden shadow-lg border border-zinc-200 relative group">
                <img
                  src="https://images.unsplash.com/photo-1579692944153-e6b629542cc1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtb3ZpZSUyMHBvc3RlciUyMGJvbGx5d29vZHxlbnwxfHx8fDE3Njg3MjU2OTJ8MA&ixlib=rb-4.1.0&q=80&w=1080"
                  alt="Project Poster"
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </div>

              {/* Mobile: Apply Button below poster */}
              <div className="mt-4 md:hidden">
                <Button className="w-full rounded-full bg-zinc-900 text-white font-bold h-11">
                  Apply Now
                </Button>
              </div>
            </div>

            {/* Details */}
            <div className="flex-1 min-w-0 flex flex-col h-full">
              <div className="mb-3">
                <h1 className="md:text-4xl lg:text-5xl font-bold text-zinc-900 tracking-tight leading-[1.1] mb-1.5 text-[36px]">
                  {job.title}
                </h1>

                <div className="flex items-center gap-2 text-sm text-zinc-500 font-medium mb-3 flex-wrap">
                  <div className="flex items-center gap-2">
                    <Building className="w-4 h-4 text-zinc-400" />
                    <span>{job.companyName || "Production House"}</span>
                    <span className="w-1 h-1 rounded-full bg-zinc-300 mx-1" />
                    <span className="text-zinc-400">
                      Est. {job.memberSince || "2010"}
                    </span>
                  </div>

                  <div className="hidden sm:block w-px h-3.5 bg-zinc-300 mx-1"></div>

                  <div className="flex items-center gap-2.5">
                    <a
                      href="#"
                      className="text-zinc-400 hover:text-zinc-800 transition-colors"
                      aria-label="Instagram"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <rect
                          width="20"
                          height="20"
                          x="2"
                          y="2"
                          rx="5"
                          ry="5"
                        />
                        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                        <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                      </svg>
                    </a>
                    <a
                      href="#"
                      className="text-zinc-400 hover:text-zinc-800 transition-colors"
                      aria-label="Twitter"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z" />
                      </svg>
                    </a>
                    <a
                      href="#"
                      className="text-zinc-400 hover:text-zinc-800 transition-colors"
                      aria-label="Website"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <circle cx="12" cy="12" r="10" />
                        <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" />
                        <path d="M2 12h20" />
                      </svg>
                    </a>
                  </div>
                </div>

                <div className="flex flex-wrap gap-y-2 gap-x-8 border-y border-zinc-100 py-2.5">
                  <div>
                    <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-0.5">
                      Project Type
                    </span>
                    <span className="text-sm font-bold text-zinc-900">
                      {job.type || "Feature Film"}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-0.5">
                      Director
                    </span>
                    <span className="text-sm font-bold text-zinc-900">
                      {job.director || "Christopher Nolan"}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-0.5">
                      Producer
                    </span>
                    <span className="text-sm font-bold text-zinc-900">
                      {job.producer || "Emma Thomas"}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-0.5">
                      Location
                    </span>
                    <div className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-zinc-400" />
                      <span className="text-sm font-bold text-zinc-900">
                        {job.location}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Synopsis */}
              <div className="mb-4 bg-zinc-50/50 rounded-xl p-3 border border-zinc-100">
                <h3 className="text-[12px] font-bold text-zinc-400 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5" /> Project Synopsis
                </h3>
                <p className="text-zinc-700 leading-relaxed whitespace-pre-line text-[14px]">
                  {job.fullDescription}
                </p>
              </div>

              {/* Metadata Grid */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-auto border-t border-zinc-100 pt-3">
                <div>
                  <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                    <Clapperboard className="w-3 h-3" /> Film Industry
                  </h4>
                  <p className="text-sm font-bold text-zinc-900 truncate text-[14px]">
                    {job.industry || "Sandalwood"}
                  </p>
                </div>
                <div>
                  <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                    <Mic className="w-3 h-3" /> Language
                  </h4>
                  <p className="font-bold text-zinc-900 leading-tight text-[14px]">
                    {Array.isArray(job.language)
                      ? job.language.join(", ")
                      : job.language || "Hindi"}
                  </p>
                </div>
                <div>
                  <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                    <Film className="w-3 h-3" /> Genre
                  </h4>
                  <p className="font-bold text-zinc-900 leading-tight text-[14px]">
                    {Array.isArray(job.genre)
                      ? job.genre.join(", ")
                      : job.genre || "Action, Comedy, Drama"}
                  </p>
                </div>
                <div>
                  <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                    <CheckCircle className="w-3 h-3" /> Status
                  </h4>
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-700">
                    {job.status || "Shooting"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Action Bar (Desktop) & Roles Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8 font-['Inter'] border border-zinc-200 rounded-2xl p-6 bg-white shadow-sm">
          <div>
            <h2 className="text-2xl font-bold text-zinc-800 tracking-tight flex items-center gap-3">
              <Users className="w-6 h-6 text-zinc-500" />
              Roles in this project
              <span className="ml-2 inline-flex items-center justify-center px-2.5 py-0.5 rounded-full bg-zinc-50 text-zinc-500 text-sm font-medium border border-zinc-200">
                {job.roles.length}
              </span>
            </h2>
            <p className="text-sm text-zinc-500 mt-2 font-medium">
              Select a role below to view full details and requirements.
            </p>
          </div>

          <div className="flex items-center gap-3 hidden md:flex">
            <Button
              variant="ghost"
              className="rounded-full text-zinc-500 hover:text-zinc-800 hover:bg-zinc-50 font-medium h-10 px-5 border border-transparent hover:border-zinc-200 transition-all"
            >
              <Bookmark className="w-4 h-4 mr-2" /> Save for Later
            </Button>
            <Button className="rounded-full bg-zinc-800 text-white hover:bg-zinc-700 font-bold h-10 px-8 shadow-sm hover:shadow-md transition-all">
              Apply Now
            </Button>
          </div>
        </div>

        {/* Roles List */}
        <div className="space-y-4 font-['Inter']">
          {job.roles.map((role: any) => {
            const category = role.type.toUpperCase();
            const isExpanded = expandedRoles[role.id];
            const isBackground = role.openings !== undefined;

            return (
              <div
                key={role.id}
                className={`rounded-[24px] transition-all duration-300 bg-white border group overflow-hidden ${isExpanded ? "border-zinc-800 shadow-2xl ring-1 ring-zinc-900/5" : "border-zinc-200 hover:border-zinc-300 hover:shadow-lg"}`}
              >
                <div className="flex flex-col md:flex-row relative overflow-hidden group">
                  {/* Status Strip */}
                  <div
                    className={`absolute left-0 top-0 w-full h-1.5 md:w-1.5 md:h-full transition-colors duration-300 ${isExpanded ? "bg-zinc-800" : "bg-zinc-200 group-hover:bg-zinc-300"}`}
                  />

                  {/* Main Content */}
                  <div className="flex-1 p-6 md:pl-8">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-3">
                          <h4 className="text-xl font-bold text-zinc-800 tracking-tight">
                            {role.name}
                          </h4>
                          <Badge
                            variant="secondary"
                            className="bg-blue-50 text-blue-700 border-blue-200 font-medium px-2.5 rounded-md"
                          >
                            {role.type}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-3 text-sm text-zinc-500 font-medium">
                          {isBackground ? (
                            <div className="flex gap-4">
                              <span className="flex items-center gap-1.5">
                                <Users className="w-3.5 h-3.5 text-zinc-400" />{" "}
                                {role.openings.total} Openings
                              </span>
                              <span className="w-1 h-1 rounded-full bg-zinc-300 self-center" />
                              <span className="flex items-center gap-1.5">
                                <UserPlus className="w-3.5 h-3.5 text-zinc-400" />{" "}
                                Bulk Casting
                              </span>
                            </div>
                          ) : (
                            <>
                              <span>{role.gender}</span>
                              <span className="w-1 h-1 rounded-full bg-zinc-300" />
                              <span>{role.ageRange}</span>
                            </>
                          )}

                          {role.workFromHome && (
                            <>
                              <span className="w-1 h-1 rounded-full bg-zinc-300" />
                              <span className="text-emerald-600 flex items-center gap-1">
                                <MapPin className="w-3.5 h-3.5" /> Remote
                              </span>
                            </>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-5 mt-4 md:mt-0">
                        {role.rate && (
                          <div className="text-right hidden md:block">
                            <span className="block text-lg font-bold text-zinc-800 leading-none">
                              {role.rate}
                            </span>
                            <span className="block text-[11px] font-bold text-zinc-400 uppercase tracking-wider mt-1">
                              Per Day
                            </span>
                          </div>
                        )}

                        <div className="flex items-center gap-3">
                          <Button
                            className="h-10 rounded-full bg-zinc-800 hover:bg-zinc-700 text-white font-bold px-6 shadow-sm"
                            onClick={() => {
                              toggleRole(role.id);
                              if (isBackground) setApplicationStep("selection");
                            }}
                          >
                            Apply Now
                          </Button>
                          <button
                            onClick={() => toggleRole(role.id)}
                            className="w-10 h-10 rounded-full flex items-center justify-center border bg-white border-zinc-200 text-zinc-400 hover:border-zinc-300 hover:text-zinc-600 transition-all duration-300"
                          >
                            <ArrowRight className="w-5 h-5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Expanded Details - Drawer */}
                {isExpanded && (
                  <>
                    {/* Side Drawer Overlay */}
                    <div
                      className="fixed inset-0 z-40 bg-zinc-900/20 backdrop-blur-sm animate-in fade-in duration-300"
                      onClick={() => toggleRole(role.id)}
                    />

                    {/* Drawer Content */}
                    <div className="fixed inset-y-0 right-0 z-50 w-full md:w-[600px] lg:w-[700px] bg-white shadow-2xl animate-in slide-in-from-right duration-300 flex flex-col border-l border-zinc-200 font-['Inter']">
                      {/* Drawer Header */}
                      <div className="shrink-0 h-16 px-6 border-b border-zinc-100 flex items-center justify-between bg-white/80 backdrop-blur-md sticky top-0 z-10">
                        <div className="flex items-center gap-3">
                          <h3 className="text-lg font-bold text-zinc-900 tracking-tight">
                            Role Details
                          </h3>
                          <div className="h-4 w-px bg-zinc-200" />
                          <span className="text-sm font-medium text-zinc-500">
                            {role.name}
                          </span>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => toggleRole(role.id)}
                          className="h-8 w-8 rounded-full text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100 transition-colors"
                        >
                          <X className="w-5 h-5" />
                        </Button>
                      </div>

                      <div className="flex-1 overflow-y-auto bg-zinc-50 p-6 md:p-8 space-y-8 font-['Inter']">
                        {applicationStep === "success" ? (
                          <div className="h-full flex flex-col items-center justify-center text-center p-8">
                            <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mb-6">
                              <CheckCircle className="w-8 h-8" />
                            </div>
                            <h3 className="text-2xl font-bold text-zinc-900 mb-2">
                              Application Sent!
                            </h3>
                            <p className="text-zinc-500 max-w-sm mb-8">
                              Your profile and availability have been shared
                              with the casting team. You will be notified via
                              email for next steps.
                            </p>
                            <Button
                              onClick={() => toggleRole(role.id)}
                              className="rounded-full px-8"
                            >
                              Close Details
                            </Button>
                          </div>
                        ) : (
                          <>
                            {/* Character Dossier */}
                            <section>
                              <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
                                <div className="bg-zinc-50/50 px-6 py-4 border-b border-zinc-100 flex items-center gap-3">
                                  <div className="w-8 h-8 rounded-lg bg-white border border-zinc-200 flex items-center justify-center text-zinc-900 shadow-sm">
                                    <Users className="w-4 h-4" />
                                  </div>
                                  <h4 className="font-bold text-zinc-900 text-sm tracking-tight uppercase">
                                    Character Dossier
                                  </h4>
                                </div>

                                <div className="p-6">
                                  {/* Header & Bio */}
                                  <div className="mb-8">
                                    <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-4">
                                      <div>
                                        <h2 className="text-2xl font-bold text-zinc-900">
                                          {role.name}
                                        </h2>
                                        <div className="flex items-center gap-2 mt-2">
                                          <Badge
                                            variant="secondary"
                                            className="bg-zinc-100 text-zinc-600 hover:bg-zinc-200 border-none rounded-md px-2.5 h-6"
                                          >
                                            {role.type}
                                          </Badge>
                                          <span className="text-zinc-300">
                                            |
                                          </span>
                                          <span className="text-sm font-medium text-zinc-500">
                                            Non-Union
                                          </span>
                                        </div>
                                      </div>
                                      {isBackground && role.openings && (
                                        <div className="bg-emerald-50 text-emerald-700 px-4 py-2 rounded-lg border border-emerald-100 flex flex-col items-end shrink-0">
                                          <span className="text-xs font-bold uppercase tracking-wider opacity-70">
                                            Total Openings
                                          </span>
                                          <span className="text-xl font-bold">
                                            {role.openings.total}
                                          </span>
                                        </div>
                                      )}
                                    </div>

                                    <p className="text-zinc-600 leading-relaxed text-sm max-w-3xl">
                                      {role.description}
                                    </p>
                                  </div>

                                  <Separator className="bg-zinc-100 my-6" />

                                  {/* Key Stats Grid - Unified for both */}
                                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                                    <div className="space-y-1">
                                      <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
                                        Gender
                                      </span>
                                      <p className="font-semibold text-zinc-900">
                                        {role.gender}
                                      </p>
                                    </div>
                                    <div className="space-y-1">
                                      <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
                                        Age Range
                                      </span>
                                      <p className="font-semibold text-zinc-900">
                                        {role.ageRange}
                                      </p>
                                    </div>
                                    <div className="space-y-1">
                                      <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
                                        Work Mode
                                      </span>
                                      <p className="font-semibold text-zinc-900">
                                        {role.workFromHome
                                          ? "Remote"
                                          : "On-Site"}
                                      </p>
                                    </div>
                                    <div className="space-y-1">
                                      <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
                                        Language
                                      </span>
                                      <p className="font-semibold text-zinc-900">
                                        {(role.languages || ["Hindi"]).join(
                                          ", ",
                                        )}
                                      </p>
                                    </div>
                                  </div>

                                  {/* Specific Breakdown Section */}
                                  {isBackground && role.openings ? (
                                    <div className="bg-zinc-50 rounded-xl p-6 border border-zinc-100">
                                      <h4 className="text-sm font-bold text-zinc-900 mb-4">
                                        Artist Breakdown
                                      </h4>
                                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                        <div className="bg-white p-4 rounded-lg border border-zinc-200 shadow-sm flex items-center justify-between">
                                          <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center text-blue-600">
                                              <Users className="w-4 h-4" />
                                            </div>
                                            <span className="text-sm font-medium text-zinc-700">
                                              Male
                                            </span>
                                          </div>
                                          <span className="text-xl font-bold text-zinc-900">
                                            {role.openings.male}
                                          </span>
                                        </div>
                                        <div className="bg-white p-4 rounded-lg border border-zinc-200 shadow-sm flex items-center justify-between">
                                          <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-full bg-rose-50 flex items-center justify-center text-rose-600">
                                              <Users className="w-4 h-4" />
                                            </div>
                                            <span className="text-sm font-medium text-zinc-700">
                                              Female
                                            </span>
                                          </div>
                                          <span className="text-xl font-bold text-zinc-900">
                                            {role.openings.female}
                                          </span>
                                        </div>
                                        <div className="bg-white p-4 rounded-lg border border-zinc-200 shadow-sm flex items-center justify-between">
                                          <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-full bg-amber-50 flex items-center justify-center text-amber-600">
                                              <Baby className="w-4 h-4" />
                                            </div>
                                            <span className="text-sm font-medium text-zinc-700">
                                              Child
                                            </span>
                                          </div>
                                          <span className="text-xl font-bold text-zinc-900">
                                            {role.openings.child}
                                          </span>
                                        </div>
                                      </div>
                                    </div>
                                  ) : (
                                    <div className="bg-zinc-50 rounded-xl p-5 border border-zinc-100 grid grid-cols-2 gap-8">
                                      <div>
                                        <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">
                                          Scenes & Scope
                                        </h4>
                                        <p className="text-sm font-medium text-zinc-900">
                                          15 Scenes (Episodes 1-5)
                                        </p>
                                      </div>
                                      <div>
                                        <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">
                                          Dialogue Load
                                        </h4>
                                        <p className="text-sm font-medium text-zinc-900">
                                          Heavy
                                        </p>
                                      </div>
                                    </div>
                                  )}
                                </div>
                              </div>
                            </section>
                            {/* Requirements Grid (Only if not background or simplified for BG) */}
                            <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
                              {/* Physical Stats */}
                              <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden flex flex-col">
                                <div className="bg-zinc-50/50 px-6 py-4 border-b border-zinc-100 flex items-center justify-between">
                                  <h4 className="font-bold text-zinc-900 text-sm tracking-tight uppercase flex items-center gap-2">
                                    <Users className="w-4 h-4 text-zinc-400" />{" "}
                                    Physical
                                  </h4>
                                </div>
                                <div className="p-6 flex-1">
                                  <div className="grid grid-cols-2 gap-x-4 gap-y-6">
                                    {[
                                      {
                                        label: "Height",
                                        val: isBackground
                                          ? "Any"
                                          : "5'7\" - 6'0\"",
                                      },
                                      {
                                        label: "Body Type",
                                        val: isBackground
                                          ? "Any"
                                          : "Athletic / Slim",
                                      },
                                      {
                                        label: "Ethnicity",
                                        val: "North Indian",
                                      },
                                      {
                                        label: "Skin Tone",
                                        val: isBackground
                                          ? "Any"
                                          : "Fair / Wheatish",
                                      },
                                      {
                                        label: "Hair",
                                        val: isBackground
                                          ? "Natural"
                                          : "Black, Wavy",
                                      },
                                      {
                                        label: "Eyes",
                                        val: isBackground ? "Any" : "Brown",
                                      },
                                    ].map((item, i) => (
                                      <div key={i}>
                                        <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-0.5">
                                          {item.label}
                                        </span>
                                        <span className="text-sm font-bold text-zinc-900">
                                          {item.val}
                                        </span>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              </div>

                              {/* Capabilities */}
                              <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden flex flex-col">
                                <div className="bg-zinc-50/50 px-6 py-4 border-b border-zinc-100 flex items-center justify-between">
                                  <h4 className="font-bold text-zinc-900 text-sm tracking-tight uppercase flex items-center gap-2">
                                    <CheckCircle className="w-4 h-4 text-zinc-400" />{" "}
                                    Capabilities
                                  </h4>
                                </div>
                                <div className="p-6 flex-1 space-y-6">
                                  <div>
                                    <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-3">
                                      Languages
                                    </span>
                                    <div className="flex flex-wrap gap-2">
                                      {(
                                        role.languages || ["Hindi", "English"]
                                      ).map((l) => (
                                        <span
                                          key={l}
                                          className="px-2.5 py-1 rounded-md bg-zinc-100 text-zinc-700 text-xs font-bold border border-zinc-200"
                                        >
                                          {l}
                                        </span>
                                      ))}
                                    </div>
                                  </div>
                                  {!isBackground && (
                                    <div>
                                      <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-3">
                                        Skills
                                      </span>
                                      <div className="flex flex-wrap gap-2">
                                        {[
                                          "Method Acting",
                                          "Swimming",
                                          "Horse Riding",
                                        ].map((s) => (
                                          <span
                                            key={s}
                                            className="px-2.5 py-1 rounded-md bg-white text-zinc-700 text-xs font-bold border border-zinc-200 shadow-sm"
                                          >
                                            {s}
                                          </span>
                                        ))}
                                      </div>
                                    </div>
                                  )}
                                  <div className="p-4 rounded-xl bg-amber-50 border border-amber-100">
                                    <span className="text-[10px] font-bold text-amber-800/60 uppercase tracking-wider block mb-1">
                                      Key Requirements
                                    </span>
                                    <p className="text-sm font-bold text-amber-900">
                                      {isBackground
                                        ? "Must be available for all 5 shoot days. Costume trials mandatory."
                                        : "Must perform emotional crying scenes & rain sequences."}
                                    </p>
                                  </div>
                                </div>
                              </div>
                            </section>
                            {/* Production Timeline (Same for both) */}
                            <section>
                              <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
                                <div className="bg-zinc-50/50 px-6 py-4 border-b border-zinc-100 flex items-center gap-3">
                                  <div className="w-8 h-8 rounded-lg bg-white border border-zinc-200 flex items-center justify-center text-orange-600 shadow-sm">
                                    <Calendar className="w-4 h-4" />
                                  </div>
                                  <h4 className="font-bold text-zinc-900 text-sm tracking-tight uppercase">
                                    Production Timeline
                                  </h4>
                                </div>

                                <div className="p-6">
                                  <div className="flex flex-col md:flex-row gap-8 items-center">
                                    {/* Dates */}
                                    <div className="flex-1 w-full grid grid-cols-3 gap-4 text-center">
                                      <div className="space-y-1">
                                        <span className="text-[10px] font-bold text-zinc-400 uppercase">
                                          Start
                                        </span>
                                        <div className="text-lg font-bold text-zinc-900">
                                          Nov 15
                                        </div>
                                        <div className="text-[10px] font-medium text-zinc-400">
                                          2025
                                        </div>
                                      </div>
                                      <div className="relative flex items-center justify-center">
                                        <div className="w-full h-px bg-zinc-200 absolute top-1/2 left-0" />
                                        <span className="relative z-10 bg-white px-2 text-[10px] font-bold text-zinc-400 uppercase">
                                          45 Days
                                        </span>
                                      </div>
                                      <div className="space-y-1">
                                        <span className="text-[10px] font-bold text-zinc-400 uppercase">
                                          End
                                        </span>
                                        <div className="text-lg font-bold text-zinc-900">
                                          Jan 10
                                        </div>
                                        <div className="text-[10px] font-medium text-zinc-400">
                                          2026
                                        </div>
                                      </div>
                                    </div>

                                    <div className="hidden md:block w-px h-16 bg-zinc-100" />

                                    {/* Location Info */}
                                    <div className="md:w-1/2 w-full space-y-4">
                                      <div className="flex items-start gap-3">
                                        <div className="shrink-0 mt-1">
                                          <MapPin className="w-4 h-4 text-zinc-400" />
                                        </div>
                                        <div>
                                          <span className="text-sm font-bold text-zinc-900 block">
                                            Film City, Goregaon East
                                          </span>
                                          <span className="text-xs text-zinc-500 block">
                                            Mumbai, Maharashtra
                                          </span>
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </section>
                            {/* Selection Workflow for Background, Audition for Regular */}
                            <section>
                              {isBackground &&
                              applicationStep === "selection" ? (
                                <div className="bg-white rounded-2xl border border-indigo-200 shadow-lg overflow-hidden animate-in slide-in-from-bottom duration-300">
                                  <div className="bg-indigo-50/50 px-6 py-4 border-b border-indigo-100 flex items-center justify-between">
                                    <h4 className="font-bold text-indigo-900 text-sm tracking-tight uppercase flex items-center gap-2">
                                      <UserPlus className="w-4 h-4 text-indigo-600" />{" "}
                                      Select Applicants
                                    </h4>
                                  </div>
                                  <div className="p-6">
                                    <p className="text-sm text-zinc-600 mb-6">
                                      Select the number of profiles you want to
                                      submit for this bulk casting call.
                                    </p>
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                                      <div className="space-y-3">
                                        <label className="text-xs font-bold text-zinc-900 uppercase">
                                          Male Artists
                                        </label>
                                        <div className="flex items-center gap-3">
                                          <Button
                                            variant="outline"
                                            size="icon"
                                            onClick={() =>
                                              setBgSelection((p) => ({
                                                ...p,
                                                male: Math.max(0, p.male - 1),
                                              }))
                                            }
                                          >
                                            -
                                          </Button>
                                          <span className="font-bold text-xl w-8 text-center">
                                            {bgSelection.male}
                                          </span>
                                          <Button
                                            variant="outline"
                                            size="icon"
                                            onClick={() =>
                                              setBgSelection((p) => ({
                                                ...p,
                                                male: p.male + 1,
                                              }))
                                            }
                                          >
                                            +
                                          </Button>
                                        </div>
                                      </div>
                                      <div className="space-y-3">
                                        <label className="text-xs font-bold text-zinc-900 uppercase">
                                          Female Artists
                                        </label>
                                        <div className="flex items-center gap-3">
                                          <Button
                                            variant="outline"
                                            size="icon"
                                            onClick={() =>
                                              setBgSelection((p) => ({
                                                ...p,
                                                female: Math.max(
                                                  0,
                                                  p.female - 1,
                                                ),
                                              }))
                                            }
                                          >
                                            -
                                          </Button>
                                          <span className="font-bold text-xl w-8 text-center">
                                            {bgSelection.female}
                                          </span>
                                          <Button
                                            variant="outline"
                                            size="icon"
                                            onClick={() =>
                                              setBgSelection((p) => ({
                                                ...p,
                                                female: p.female + 1,
                                              }))
                                            }
                                          >
                                            +
                                          </Button>
                                        </div>
                                      </div>
                                      <div className="space-y-3">
                                        <label className="text-xs font-bold text-zinc-900 uppercase">
                                          Child Artists
                                        </label>
                                        <div className="flex items-center gap-3">
                                          <Button
                                            variant="outline"
                                            size="icon"
                                            onClick={() =>
                                              setBgSelection((p) => ({
                                                ...p,
                                                child: Math.max(0, p.child - 1),
                                              }))
                                            }
                                          >
                                            -
                                          </Button>
                                          <span className="font-bold text-xl w-8 text-center">
                                            {bgSelection.child}
                                          </span>
                                          <Button
                                            variant="outline"
                                            size="icon"
                                            onClick={() =>
                                              setBgSelection((p) => ({
                                                ...p,
                                                child: p.child + 1,
                                              }))
                                            }
                                          >
                                            +
                                          </Button>
                                        </div>
                                      </div>
                                    </div>
                                    <Button
                                      className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold h-12"
                                      onClick={handleBgApply}
                                    >
                                      Submit Application for{" "}
                                      {bgSelection.male +
                                        bgSelection.female +
                                        bgSelection.child}{" "}
                                      Artists
                                    </Button>
                                  </div>
                                </div>
                              ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                  {/* Audition */}
                                  <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden flex flex-col">
                                    <div className="bg-zinc-50/50 px-6 py-4 border-b border-zinc-100 flex items-center justify-between">
                                      <h4 className="font-bold text-zinc-900 text-sm tracking-tight uppercase flex items-center gap-2">
                                        <Video className="w-4 h-4 text-zinc-400" />{" "}
                                        Audition
                                      </h4>
                                    </div>

                                    <div className="p-6 flex-1 flex flex-col">
                                      <div className="space-y-6 flex-1">
                                        <div className="grid grid-cols-2 gap-4">
                                          <div className="p-3 rounded-xl bg-zinc-50 border border-zinc-100">
                                            <span className="text-[10px] font-bold text-zinc-400 uppercase block mb-1">
                                              Format
                                            </span>
                                            <span className="text-sm font-bold text-zinc-900">
                                              In-Person
                                            </span>
                                          </div>
                                          <div className="p-3 rounded-xl bg-zinc-50 border border-zinc-100">
                                            <span className="text-[10px] font-bold text-zinc-400 uppercase block mb-1">
                                              Callback
                                            </span>
                                            <span className="text-sm font-bold text-zinc-900">
                                              Oct 25
                                            </span>
                                          </div>
                                        </div>

                                        <div>
                                          <span className="text-[10px] font-bold text-zinc-400 uppercase block mb-2">
                                            Venue
                                          </span>
                                          <p className="text-sm font-bold text-zinc-900 leading-tight">
                                            Unit 401, Laxmi Industrial Estate
                                          </p>
                                          <p className="text-xs text-zinc-500 mt-1">
                                            Andheri West, Mumbai
                                          </p>
                                        </div>

                                        <div className="pt-4 mt-auto border-t border-zinc-100">
                                          <div className="bg-amber-50 rounded-lg p-3 mb-4 border border-amber-100">
                                            <p className="text-xs text-amber-900 italic leading-snug">
                                              "Prepare a 2-minute monologue.
                                              Learn the provided scene."
                                            </p>
                                          </div>
                                          <Button
                                            size="sm"
                                            variant="outline"
                                            className="w-full bg-white text-zinc-900 border-zinc-200 hover:bg-zinc-50 font-bold h-9 shadow-sm"
                                          >
                                            <FileText className="w-3.5 h-3.5 mr-2 text-zinc-400" />{" "}
                                            Download Script
                                          </Button>
                                        </div>
                                      </div>
                                    </div>
                                  </div>

                                  {/* Compensation */}
                                  <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden flex flex-col">
                                    <div className="bg-zinc-50/50 px-6 py-4 border-b border-zinc-100 flex items-center justify-between">
                                      <h4 className="font-bold text-zinc-900 text-sm tracking-tight uppercase flex items-center gap-2">
                                        <DollarSign className="w-4 h-4 text-emerald-600" />{" "}
                                        Compensation
                                      </h4>
                                    </div>
                                    <div className="p-6 flex-1 flex flex-col justify-between space-y-6">
                                      <div>
                                        <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-1">
                                          Daily Rate
                                        </span>
                                        <div className="flex items-baseline gap-1">
                                          <span className="text-3xl font-bold text-zinc-900 tracking-tight">
                                            {role.rate || "₹20,000"}
                                          </span>
                                        </div>
                                        <div className="flex gap-2 mt-3">
                                          <Badge
                                            variant="outline"
                                            className="text-[10px] h-5 bg-zinc-50 border-zinc-200 text-zinc-500"
                                          >
                                            Fixed
                                          </Badge>
                                          <Badge
                                            variant="outline"
                                            className="text-[10px] h-5 bg-zinc-50 border-zinc-200 text-zinc-500"
                                          >
                                            GST Req
                                          </Badge>
                                        </div>
                                      </div>

                                      <div className="space-y-3">
                                        <div className="flex justify-between text-sm py-2 border-b border-zinc-50">
                                          <span className="text-zinc-500 font-medium">
                                            Overtime
                                          </span>
                                          <span className="text-zinc-900 font-bold">
                                            ₹2,000 / hr
                                          </span>
                                        </div>
                                        <div className="flex justify-between text-sm py-2 border-b border-zinc-50">
                                          <span className="text-zinc-500 font-medium">
                                            Holiday
                                          </span>
                                          <span className="text-zinc-900 font-bold">
                                            1.5x Rate
                                          </span>
                                        </div>
                                        <div className="flex justify-between text-sm pt-1">
                                          <span className="text-zinc-500 font-medium">
                                            Payment
                                          </span>
                                          <span className="text-zinc-900 font-bold">
                                            Net 15
                                          </span>
                                        </div>
                                      </div>

                                      <div className="bg-emerald-50 rounded-xl p-3 border border-emerald-100 flex gap-3">
                                        <div className="shrink-0 pt-0.5">
                                          <CheckCircle className="w-4 h-4 text-emerald-600" />
                                        </div>
                                        <p className="text-xs text-emerald-800 font-medium leading-snug">
                                          Includes Meals, Travel Pickup, Fitting
                                          Fee & Travel Expenses.
                                        </p>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              )}
                            </section>
                            <div className="h-12" /> {/* Bottom spacer */}
                          </>
                        )}
                      </div>

                      {/* Drawer Footer Actions */}
                      {applicationStep !== "success" && (
                        <div className="shrink-0 p-6 border-t border-zinc-100 bg-white shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] z-10">
                          <div className="flex items-center gap-4">
                            <Button
                              variant="outline"
                              className="flex-1 h-12 rounded-xl border-zinc-200 font-bold text-zinc-600 hover:bg-zinc-50"
                            >
                              <Bookmark className="w-4 h-4 mr-2" /> Save
                            </Button>
                            <Button
                              className="flex-[2] h-12 rounded-xl bg-zinc-800 text-white font-bold hover:bg-zinc-700 shadow-lg shadow-zinc-900/10"
                              onClick={() =>
                                isBackground
                                  ? setApplicationStep("selection")
                                  : handleBgApply()
                              }
                            >
                              {applicationStep === "selection"
                                ? "Complete Application"
                                : "Apply for Role"}
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
