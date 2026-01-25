"use client";

import { useEffect, useState } from "react";
import { Card } from "../ui/card";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
import {
  Search,
  Filter,
  MapPin,
  Clock,
  Briefcase,
  Star,
  MessageCircle,
  ExternalLink,
  Send,
  Heart,
  Share2,
  EyeOff,
  Check,
  Bookmark,
  ChevronDown,
  List,
  Grid,
  Award,
  Eye,
  Users,
  TrendingUp,
  AlertTriangle,
  Shield,
  Zap,
  Target,
  Crown,
  Flame,
  Archive,
  X,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Clapperboard,
  Building2,
  FileUser,
  Waypoints,
  Mic,
  Film,
  CheckCircle,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
} from "../ui/dialog";
import { Textarea } from "../ui/textarea";
import { Label } from "../ui/label";
import { JobDetailsPage } from "./JobDetails";
// import { getAllAuditions } from "./AuditionsData";
// import { MyApplications } from "./MyApplications";
import Image from "next/image";
import { useAppDispatch, useAppSelector } from "@/shared/store/hooks";
import { setActiveTab } from "@/CastCrew/redux/castCrewSlice";
import ProductionJobs from "./ProductionJobs";
import { api } from "@/shared/lib/api/client";

export default function Auditionjobs() {
  const [viewMode, setViewMode] = useState<"productions" | "roles">(
    "productions",
  );
  const [sortBy, setSortBy] = useState("most-relevant");
  const [showSavedOnly, setShowSavedOnly] = useState(false);

  // Filters state
  const [locationFilter, setLocationFilter] = useState("any");
  const [jobTypeFilter, setJobTypeFilter] = useState("all");
  const [genderFilter, setGenderFilter] = useState("any");
  const [ageFilter, setAgeFilter] = useState("any");
  const dispatch = useAppDispatch();
  const activeTab = useAppSelector((state) => state.castCrew.activeTab);
  const [showJobDetails, setShowJobDetails] = useState(false);
  const [selectedJob, setSelectedJob] = useState<any>(null);
  const [selectedRoleFromProduction, setSelectedRoleFromProduction] = useState<
    string | null
  >(null);

  // Interested in You - Filters & Sorting
  const [interestedStatusFilter, setInterestedStatusFilter] = useState("all");
  const [interestedRoleTypeFilter, setInterestedRoleTypeFilter] =
    useState("all");
  const [interestedSortBy, setInterestedSortBy] = useState("newest");

  const [productions, setProductions] = useState([]);

  useEffect(() => {
    async function fetchProductions() {
      try {
        if (viewMode === "roles") {
          console.log("FETCHING ROLES DATA");
          const data = await api.get(
            "/audition-projects/audition-role-listing/",
          );
          setProductions(data?.results);
        } else {
          console.log("FETCHING PRODUCTIONS DATA");
          const data = await api.get("/audition-projects/audition-listing/");
          setProductions(data?.results);
        }
      } catch (error) {
        console.error("Failed to fetch productions", error);
      }
    }

    fetchProductions();
  }, [viewMode]);

  // Producer Interest Data
  // const producerInterests = [
  //   {
  //     id: 1,
  //     production: "Dil Ki Dhadkan - Season 2",
  //     producer: "Rajesh Sharma",
  //     producerCompany: "Dharma Productions",
  //     role: "Aarav Malhotra (Lead)",
  //     roleType: "Lead",
  //     message:
  //       'We loved your audition tape for "Mumbai Nights" and think you\'d be perfect for this role. Your emotional range is exactly what we need. Would love to schedule a callback next week at our Khar office.',
  //     receivedDate: "2 days ago",
  //     status: "new",
  //     image:
  //       "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop",
  //     pay: "₹1.2L - ₹1.5L",
  //     location: "Mumbai",
  //     shootDates: "Mar 15 - Apr 30, 2025",
  //     productionType: "Web Series",
  //     responseDeadline: "Dec 24, 2024",
  //     matchScore: 95,
  //     badge: "strong-match",
  //     verified: true,
  //     companyRating: 4.8,
  //     companyReviews: 127,
  //     memberSince: "2018",
  //     responseRate: 92,
  //     conversationStatus: null,
  //     urgency: "high",
  //   },
  //   {
  //     id: 2,
  //     production: "Rathri - Malayalam Thriller",
  //     producer: "Suresh Menon",
  //     producerCompany: "Aashirvad Cinemas",
  //     role: "Inspector Ravi (Supporting)",
  //     roleType: "Supporting",
  //     message:
  //       "Your profile matches what we are looking for. You have the perfect look for this character-driven thriller. Interested in discussing this opportunity? Please call our Kochi office at your earliest convenience.",
  //     receivedDate: "5 days ago",
  //     status: "read",
  //     image:
  //       "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop",
  //     pay: "₹85,000 - ₹1L",
  //     location: "Kochi, Kerala",
  //     shootDates: "Feb 10 - Mar 20, 2025",
  //     productionType: "Feature Film",
  //     responseDeadline: "Dec 26, 2024",
  //     matchScore: 88,
  //     badge: "director-pick",
  //     verified: true,
  //     companyRating: 4.6,
  //     companyReviews: 89,
  //     memberSince: "2019",
  //     responseRate: 87,
  //     conversationStatus: "awaiting-reply",
  //     urgency: "medium",
  //   },
  //   {
  //     id: 3,
  //     production: "Chennai Express Musical",
  //     producer: "Priya Ramachandran",
  //     producerCompany: "Sun Pictures",
  //     role: "Lead Singer (Lead)",
  //     roleType: "Lead",
  //     message:
  //       "We think you would be perfect for this role. Your vocal range demo was outstanding. Can you come in for a live audition at our T Nagar studio? We're looking to finalize casting this week.",
  //     receivedDate: "1 week ago",
  //     status: "read",
  //     image:
  //       "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop",
  //     pay: "₹2L - ₹2.5L",
  //     location: "Chennai",
  //     shootDates: "Jan 20 - Feb 15, 2025",
  //     productionType: "Feature Film",
  //     responseDeadline: "Dec 22, 2024",
  //     matchScore: 92,
  //     badge: "urgent",
  //     verified: true,
  //     companyRating: 4.9,
  //     companyReviews: 203,
  //     memberSince: "2016",
  //     responseRate: 95,
  //     conversationStatus: null,
  //     urgency: "urgent",
  //   },
  // ];

  // const filteredProductions = productions?.filter((prod) => {
  //   if (showSavedOnly && !prod.saved) return false;
  //   return true;
  // });

  // const totalJobs = filteredProductions?.reduce(
  //   (acc, prod) => acc + prod.roles.length,
  //   0,
  // );
  // const totalProductions = filteredProductions?.length;

  const renderInterestBadge = (badge: string, matchScore: number) => {
    switch (badge) {
      case "strong-match":
        return (
          <Badge className="bg-gradient-to-r from-[#10B981] to-[#059669] text-white text-xs font-semibold px-2.5 py-1 rounded-full">
            <Target className="w-3 h-3 mr-1" />
            STRONG MATCH {matchScore}%
          </Badge>
        );
      case "director-pick":
        return (
          <Badge className="bg-gradient-to-r from-[#8B5CF6] to-[#7C3AED] text-white text-xs font-semibold px-2.5 py-1 rounded-full">
            <Star className="w-3 h-3 mr-1" />
            DIRECTOR'S PICK
          </Badge>
        );
      case "urgent":
        return (
          <Badge className="bg-gradient-to-r from-[#EF4444] to-[#DC2626] text-white text-xs font-semibold px-2.5 py-1 rounded-full animate-pulse">
            <Zap className="w-3 h-3 mr-1" />
            URGENT
          </Badge>
        );
      case "exclusive":
        return (
          <Badge className="bg-gradient-to-r from-[#F59E0B] to-[#D97706] text-white text-xs font-semibold px-2.5 py-1 rounded-full">
            <Crown className="w-3 h-3 mr-1" />
            EXCLUSIVE - TOP 3
          </Badge>
        );
      case "premium":
        return (
          <Badge className="bg-gradient-to-r from-[#6366F1] to-[#4F46E5] text-white text-xs font-semibold px-2.5 py-1 rounded-full">
            <Flame className="w-3 h-3 mr-1" />
            PREMIUM PROJECT
          </Badge>
        );
      default:
        return null;
    }
  };

  // const filteredInterests = producerInterests.filter((interest) => {
  //   if (
  //     interestedStatusFilter !== "all" &&
  //     interest.status !== interestedStatusFilter
  //   )
  //     return false;
  //   if (
  //     interestedRoleTypeFilter !== "all" &&
  //     interest.roleType !== interestedRoleTypeFilter
  //   )
  //     return false;
  //   return true;
  // });

  if (showJobDetails && selectedJob) {
    return (
      <JobDetailsPage
        job={selectedJob}
        onBack={() => {
          setShowJobDetails(false);
          setSelectedJob(null);
          setSelectedRoleFromProduction(null);
        }}
        selectedRoleId={selectedRoleFromProduction}
      />
    );
  }

  return (
    <div className="w-full mx-auto space-y-4 font-sans text-zinc-900 pb-20">
      {/* Header & Title */}
      <div className="bg-white p-5 rounded-md border border-zinc-200 shadow-sm flex flex-col space-y-1.5">
        <div className="flex items-center gap-3">
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900">
            Auditions & Jobs
          </h1>
          <div className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-emerald-800 gap-1.5 shadow-sm">
            <span className="relative flex h-1.5 w-1.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-600"></span>
            </span>
            Live Casting
          </div>
        </div>
        <p className="text-zinc-500 text-[15px] font-medium max-w-2xl">
          Discover{" "}
          <span className="font-bold text-zinc-900">
            {/* {filteredProductions.reduce(
              (acc, p) => acc + (p.roles?.length || 0),
              0,
            )} */}
          </span>{" "}
          open roles matching your profile across{" "}
          <span className="font-bold text-zinc-900">
            {/* {filteredProductions.length} */}
          </span>{" "}
          productions.
        </p>
      </div>

      {/* Main Tabs */}
      <div className="rounded-md border">
        <div className="flex h-12 bg-white/80 rounded-t-md backdrop-blur-sm border-b overflow-hidden">
          <button
            onClick={() => dispatch(setActiveTab("all-jobs"))}
            className={`flex-1 flex items-center justify-center gap-2 text-sm font-medium transition-all duration-200 ${
              activeTab === "all-jobs"
                ? "border-b-2 border-black"
                : "text-zinc-500 hover:text-zinc-900 border-b-2 border-transparent hover:border-zinc-300"
            }`}
          >
            <Clapperboard className={`w-5 h-5 text-zinc-400`} strokeWidth={2} />
            All Jobs
          </button>

          <button
            onClick={() => dispatch(setActiveTab("interested"))}
            className={`flex-1 flex items-center justify-center gap-2 text-sm font-medium transition-all duration-200 ${
              activeTab === "interested"
                ? "border-b-2 border-black"
                : "text-zinc-500 hover:text-zinc-900 border-b-2 border-transparent hover:border-zinc-300"
            }`}
          >
            <Waypoints className={`w-5 h-5 text-zinc-400`} strokeWidth={2} />
            Interested
          </button>

          <button
            onClick={() => dispatch(setActiveTab("applications"))}
            className={`flex-1 flex items-center justify-center gap-2 text-sm font-medium transition-all duration-200 ${
              activeTab === "applications"
                ? "border-b-2 border-black"
                : "text-zinc-500 hover:text-zinc-900 border-b-2 border-transparent hover:border-zinc-300"
            }`}
          >
            <FileUser className={`w-5 h-5 text-zinc-400`} strokeWidth={2} />
            My Applications
          </button>

          <button
            onClick={() => dispatch(setActiveTab("saved-jobs"))}
            className={`flex-1 flex items-center justify-center gap-2 text-sm font-medium transition-all duration-200 ${
              activeTab === "saved-jobs"
                ? "border-b-2 border-black"
                : "text-zinc-500 hover:text-zinc-900 border-b-2 border-transparent hover:border-zinc-300"
            }`}
          >
            <Heart className={`w-5 h-5 text-zinc-400`} strokeWidth={2} />
            Saved Jobs
          </button>
        </div>

        {/* Filter Bar */}
        <div className="bg-white/80 backdrop-blur-sm p-6 flex rounded-b-md flex-col md:flex-row items-end gap-6 mx-auto">
          <div className="flex-1 w-full grid grid-cols-2 md:grid-cols-4 gap-6">
            {/* Location */}
            <div className="relative group">
              <label className="absolute -top-3 left-4 bg-white/90 px-2 py-0.5 text-xs font-bold text-zinc-500 uppercase tracking-wider backdrop-blur-sm rounded-full border border-zinc-200/50">
                Location
              </label>
              <Select value={locationFilter} onValueChange={setLocationFilter}>
                <SelectTrigger className="h-14 rounded-sm border border-zinc-200/50 bg-gradient-to-r from-white to-zinc-50/50 hover:from-zinc-50 hover:shadow-md focus:ring-2 focus:ring-zinc-200/50 focus:border-zinc-300 font-medium text-sm transition-all duration-200 group-hover:shadow-sm">
                  <SelectValue placeholder="All Locations" />
                </SelectTrigger>
                <SelectContent className="border-zinc-100/50 bg-white/95 backdrop-blur-sm shadow-xl">
                  <SelectItem value="any">All Locations</SelectItem>
                  <SelectItem value="mumbai">Mumbai</SelectItem>
                  <SelectItem value="hyderabad">Hyderabad</SelectItem>
                  <SelectItem value="chennai">Chennai</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Job Type */}
            <div className="relative group">
              <label className="absolute -top-3 left-4 bg-white/90 px-2 py-0.5 text-xs font-bold text-zinc-500 uppercase tracking-wider backdrop-blur-sm rounded-full border border-zinc-200/50">
                Job Type
              </label>
              <Select value={jobTypeFilter} onValueChange={setJobTypeFilter}>
                <SelectTrigger className="h-14 rounded-sm border border-zinc-200/50 bg-gradient-to-r from-white to-zinc-50/50 hover:from-zinc-50 hover:shadow-md focus:ring-2 focus:ring-zinc-200/50 focus:border-zinc-300 font-medium text-sm transition-all duration-200 group-hover:shadow-sm">
                  <SelectValue placeholder="All Types" />
                </SelectTrigger>
                <SelectContent className="border-zinc-100/50 bg-white/95 backdrop-blur-sm shadow-xl">
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="lead">Lead Role</SelectItem>
                  <SelectItem value="supporting">Supporting</SelectItem>
                  <SelectItem value="voice">Voiceover</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Gender */}
            <div className="relative group">
              <label className="absolute -top-3 left-4 bg-white/90 px-2 py-0.5 text-xs font-bold text-zinc-500 uppercase tracking-wider backdrop-blur-sm rounded-full border border-zinc-200/50">
                Gender
              </label>
              <Select value={genderFilter} onValueChange={setGenderFilter}>
                <SelectTrigger className="h-14 rounded-sm border border-zinc-200/50 bg-gradient-to-r from-white to-zinc-50/50 hover:from-zinc-50 hover:shadow-md focus:ring-2 focus:ring-zinc-200/50 focus:border-zinc-300 font-medium text-sm transition-all duration-200 group-hover:shadow-sm">
                  <SelectValue placeholder="Any Gender" />
                </SelectTrigger>
                <SelectContent className="border-zinc-100/50 bg-white/95 backdrop-blur-sm shadow-xl">
                  <SelectItem value="any">Any Gender</SelectItem>
                  <SelectItem value="female">Female</SelectItem>
                  <SelectItem value="male">Male</SelectItem>
                  <SelectItem value="non-binary">Non-Binary</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Age */}
            <div className="relative group">
              <label className="absolute -top-3 left-4 bg-white/90 px-2 py-0.5 text-xs font-bold text-zinc-500 uppercase tracking-wider backdrop-blur-sm rounded-full border border-zinc-200/50">
                Age
              </label>
              <Select value={ageFilter} onValueChange={setAgeFilter}>
                <SelectTrigger className="h-14 rounded-sm border border-zinc-200/50 bg-gradient-to-r from-white to-zinc-50/50 hover:from-zinc-50 hover:shadow-md focus:ring-2 focus:ring-zinc-200/50 focus:border-zinc-300 font-medium text-sm transition-all duration-200 group-hover:shadow-sm">
                  <SelectValue placeholder="Any Age" />
                </SelectTrigger>
                <SelectContent className="border-zinc-100/50 bg-white/95 backdrop-blur-sm shadow-xl">
                  <SelectItem value="any">Any Age</SelectItem>
                  <SelectItem value="18-25">18-25</SelectItem>
                  <SelectItem value="25-35">25-35</SelectItem>
                  <SelectItem value="35-50">35-50</SelectItem>
                  <SelectItem value="50+">50+</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <Button className="w-full md:w-auto h-10 px-10 bg-gradient-to-r from-slate-900 via-zinc-900 to-slate-900/90 hover:from-slate-800 hover:to-slate-800/90 text-white rounded-md font-bold text-sm shadow-xl shadow-slate-900/20 hover:shadow-2xl hover:shadow-slate-900/30 hover:-translate-y-0.5 transition-all duration-200 border-0">
            <Search className="w-5 h-5 mr-0" />
            Search Jobs
          </Button>
        </div>
      </div>

      {/* Saved Jobs Bar */}
      {/* <div className="bg-[#EEF2FF] p-4 rounded-[20px] flex flex-col sm:flex-row items-center justify-between gap-4 border border-[#E0E7FF]">
        <div className="flex items-center gap-2">
          <span className="font-bold text-zinc-900 text-sm">
            Your Jobs & Searches:
          </span>
        </div>
        <Button className="bg-[rgb(72,128,255)] hover:bg-[#7C3AED] text-white rounded-xl gap-2 font-bold shadow-sm h-10">
          <Heart className="w-4 h-4 fill-white/20" />
          Saved Jobs
        </Button>
      </div> */}

      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 py-1">
        {/* <div className="text-[14px] text-zinc-500">
          Showing{" "}
          <span className="font-bold text-zinc-900">
            {filteredProductions.length}
          </span>{" "}
          jobs with{" "}
          <span className="font-bold text-zinc-900">All Locations</span>
        </div> */}

        <div className="inline-flex items-center gap-2 px-4 py-2 backdrop-blur-sm rounded-sm text-sm font-medium text-zinc-600 shadow-sm">
          {/* <div className="w-2 h-2 bg-gradient-to-r from-zinc-400 to-zinc-500 rounded-full animate-pulse" /> */}
          Showing
          <span className="font-bold bg-gradient-to-r from-zinc-900 to-zinc-800 bg-clip-text text-transparent">
            {/* {filteredProductions.length} */}
          </span>
          jobs in
          <span className="font-bold bg-gradient-to-r from-zinc-900 to-zinc-800 bg-clip-text text-transparent">
            All Locations
          </span>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex p-1 bg-zinc-100 rounded-md border border-zinc-200">
            <button
              onClick={() => setViewMode("productions")}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-sm text-xs font-bold transition-all ${viewMode === "productions" ? "bg-white text-zinc-900 shadow-sm" : "text-zinc-500 hover:text-zinc-700"}`}
            >
              <List className="w-4 h-4" />
              Productions
            </button>
            <button
              onClick={() => setViewMode("roles")}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-sm text-xs font-bold transition-all ${viewMode === "roles" ? "bg-white text-zinc-900 shadow-sm" : "text-zinc-500 hover:text-zinc-700"}`}
            >
              <Grid className="w-4 h-4" />
              Roles
            </button>
          </div>

          <Select defaultValue="relevant">
            <SelectTrigger className="w-[140px] h-[34px] bg-white border-zinc-200 rounded-md text-xs font-bold shadow-sm focus:ring-0">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="relevant">Most Relevant</SelectItem>
              <SelectItem value="recent">Newest First</SelectItem>
              <SelectItem value="salary">Highest Paid</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Productions List */}
      {activeTab === "all-jobs" && (
        <ProductionJobs
          setSelectedJob={setSelectedJob}
          setSelectedRoleFromProduction={setSelectedRoleFromProduction}
          setShowJobDetails={setShowJobDetails}
          filteredProductions={productions}
          viewMode={viewMode}
        />
      )}
    </div>
  );
}
