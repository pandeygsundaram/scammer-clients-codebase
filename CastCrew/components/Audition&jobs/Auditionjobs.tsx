"use client";

import { useState } from "react";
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
import { productionsData } from "./AuditionsData";
import { MyApplications } from "./MyApplications";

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
  const [activeTab, setActiveTab] = useState("all-jobs");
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

  const productions = productionsData;

  // Producer Interest Data
  const producerInterests = [
    {
      id: 1,
      production: "Dil Ki Dhadkan - Season 2",
      producer: "Rajesh Sharma",
      producerCompany: "Dharma Productions",
      role: "Aarav Malhotra (Lead)",
      roleType: "Lead",
      message:
        'We loved your audition tape for "Mumbai Nights" and think you\'d be perfect for this role. Your emotional range is exactly what we need. Would love to schedule a callback next week at our Khar office.',
      receivedDate: "2 days ago",
      status: "new",
      image:
        "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop",
      pay: "₹1.2L - ₹1.5L",
      location: "Mumbai",
      shootDates: "Mar 15 - Apr 30, 2025",
      productionType: "Web Series",
      responseDeadline: "Dec 24, 2024",
      matchScore: 95,
      badge: "strong-match",
      verified: true,
      companyRating: 4.8,
      companyReviews: 127,
      memberSince: "2018",
      responseRate: 92,
      conversationStatus: null,
      urgency: "high",
    },
    {
      id: 2,
      production: "Rathri - Malayalam Thriller",
      producer: "Suresh Menon",
      producerCompany: "Aashirvad Cinemas",
      role: "Inspector Ravi (Supporting)",
      roleType: "Supporting",
      message:
        "Your profile matches what we are looking for. You have the perfect look for this character-driven thriller. Interested in discussing this opportunity? Please call our Kochi office at your earliest convenience.",
      receivedDate: "5 days ago",
      status: "read",
      image:
        "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop",
      pay: "₹85,000 - ₹1L",
      location: "Kochi, Kerala",
      shootDates: "Feb 10 - Mar 20, 2025",
      productionType: "Feature Film",
      responseDeadline: "Dec 26, 2024",
      matchScore: 88,
      badge: "director-pick",
      verified: true,
      companyRating: 4.6,
      companyReviews: 89,
      memberSince: "2019",
      responseRate: 87,
      conversationStatus: "awaiting-reply",
      urgency: "medium",
    },
    {
      id: 3,
      production: "Chennai Express Musical",
      producer: "Priya Ramachandran",
      producerCompany: "Sun Pictures",
      role: "Lead Singer (Lead)",
      roleType: "Lead",
      message:
        "We think you would be perfect for this role. Your vocal range demo was outstanding. Can you come in for a live audition at our T Nagar studio? We're looking to finalize casting this week.",
      receivedDate: "1 week ago",
      status: "read",
      image:
        "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop",
      pay: "₹2L - ₹2.5L",
      location: "Chennai",
      shootDates: "Jan 20 - Feb 15, 2025",
      productionType: "Feature Film",
      responseDeadline: "Dec 22, 2024",
      matchScore: 92,
      badge: "urgent",
      verified: true,
      companyRating: 4.9,
      companyReviews: 203,
      memberSince: "2016",
      responseRate: 95,
      conversationStatus: null,
      urgency: "urgent",
    },
  ];

  const filteredProductions = productions.filter((prod) => {
    if (showSavedOnly && !prod.saved) return false;
    return true;
  });

  const totalJobs = filteredProductions.reduce(
    (acc, prod) => acc + prod.roles.length,
    0,
  );
  const totalProductions = filteredProductions.length;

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

  const filteredInterests = producerInterests.filter((interest) => {
    if (
      interestedStatusFilter !== "all" &&
      interest.status !== interestedStatusFilter
    )
      return false;
    if (
      interestedRoleTypeFilter !== "all" &&
      interest.roleType !== interestedRoleTypeFilter
    )
      return false;
    return true;
  });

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
    <div className="w-full mx-auto space-y-8 font-sans text-zinc-900 pb-20">
      {/* Header & Title */}
      <div className="bg-white p-5 rounded-[24px] border border-zinc-200 shadow-sm flex flex-col space-y-1.5">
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
            {filteredProductions.reduce(
              (acc, p) => acc + (p.roles?.length || 0),
              0,
            )}
          </span>{" "}
          open roles matching your profile across{" "}
          <span className="font-bold text-zinc-900">
            {filteredProductions.length}
          </span>{" "}
          productions.
        </p>
      </div>

      {/* Main Tabs */}
      <div className="bg-white p-2 rounded-[24px] border border-zinc-200 shadow-sm flex items-center justify-between gap-2">
        <button
          onClick={() => setActiveTab("all-jobs")}
          className={`flex-1 flex items-center justify-center gap-2.5 py-3 rounded-2xl font-bold text-[13px] tracking-wide transition-all duration-300 ${activeTab === "all-jobs" ? "bg-zinc-100 text-zinc-900" : "text-zinc-500 hover:text-zinc-800 hover:bg-zinc-50"}`}
        >
          <Briefcase
            className={`w-4 h-4 transition-colors ${activeTab === "all-jobs" ? "text-zinc-900" : "text-zinc-400 group-hover:text-zinc-600"}`}
            strokeWidth={2.5}
          />
          All Jobs
        </button>
        <button
          onClick={() => setActiveTab("interested")}
          className={`flex-1 flex items-center justify-center gap-2.5 py-3 rounded-2xl font-bold text-[13px] tracking-wide transition-all duration-300 ${activeTab === "interested" ? "bg-zinc-100 text-zinc-900" : "text-zinc-500 hover:text-zinc-800 hover:bg-zinc-50"}`}
        >
          <Target
            className={`w-4 h-4 transition-colors ${activeTab === "interested" ? "text-zinc-900" : "text-zinc-400 group-hover:text-zinc-600"}`}
            strokeWidth={2.5}
          />
          Interested in You
        </button>
        <button
          onClick={() => setActiveTab("applications")}
          className={`flex-1 flex items-center justify-center gap-2.5 py-3 rounded-2xl font-bold text-[13px] tracking-wide transition-all duration-300 ${activeTab === "applications" ? "bg-zinc-100 text-zinc-900" : "text-zinc-500 hover:text-zinc-800 hover:bg-zinc-50"}`}
        >
          <Send
            className={`w-4 h-4 transition-colors ${activeTab === "applications" ? "text-zinc-900" : "text-zinc-400 group-hover:text-zinc-600"}`}
            strokeWidth={2.5}
          />
          My Applications
        </button>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-[24px] border border-zinc-200 shadow-sm flex flex-col md:flex-row items-center gap-4">
        <div className="flex-1 w-full grid grid-cols-2 md:grid-cols-4 gap-4">
          {/* Location */}
          <div className="relative">
            <label className="absolute -top-2 left-3 bg-white px-1 text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
              Location
            </label>
            <Select value={locationFilter} onValueChange={setLocationFilter}>
              <SelectTrigger className="h-12 rounded-xl border-zinc-200 bg-zinc-50/50 focus:ring-purple-500/20 font-medium">
                <SelectValue placeholder="All Locations" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="any">All Locations</SelectItem>
                <SelectItem value="mumbai">Mumbai</SelectItem>
                <SelectItem value="hyderabad">Hyderabad</SelectItem>
                <SelectItem value="chennai">Chennai</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Job Type */}
          <div className="relative">
            <label className="absolute -top-2 left-3 bg-white px-1 text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
              Job Type
            </label>
            <Select value={jobTypeFilter} onValueChange={setJobTypeFilter}>
              <SelectTrigger className="h-12 rounded-xl border-zinc-200 bg-zinc-50/50 focus:ring-purple-500/20 font-medium">
                <SelectValue placeholder="All Types" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="lead">Lead Role</SelectItem>
                <SelectItem value="supporting">Supporting</SelectItem>
                <SelectItem value="voice">Voiceover</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Gender */}
          <div className="relative">
            <label className="absolute -top-2 left-3 bg-white px-1 text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
              Gender
            </label>
            <Select value={genderFilter} onValueChange={setGenderFilter}>
              <SelectTrigger className="h-12 rounded-xl border-zinc-200 bg-zinc-50/50 focus:ring-purple-500/20 font-medium">
                <SelectValue placeholder="Any Gender" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="any">Any Gender</SelectItem>
                <SelectItem value="female">Female</SelectItem>
                <SelectItem value="male">Male</SelectItem>
                <SelectItem value="non-binary">Non-Binary</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Age */}
          <div className="relative">
            <label className="absolute -top-2 left-3 bg-white px-1 text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
              Age
            </label>
            <Select value={ageFilter} onValueChange={setAgeFilter}>
              <SelectTrigger className="h-12 rounded-xl border-zinc-200 bg-zinc-50/50 focus:ring-purple-500/20 font-medium">
                <SelectValue placeholder="Any Age" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="any">Any Age</SelectItem>
                <SelectItem value="18-25">18-25</SelectItem>
                <SelectItem value="25-35">25-35</SelectItem>
                <SelectItem value="35-50">35-50</SelectItem>
                <SelectItem value="50+">50+</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <Button className="w-full md:w-auto bg-[rgb(72,128,255)] hover:bg-[#7C3AED] text-white rounded-xl px-8 h-12 font-bold text-base shadow-[0_4px_12px_rgba(139,92,246,0.3)] transition-all hover:translate-y-[-1px]">
          <Search className="w-5 h-5 mr-2" />
          Search
        </Button>
      </div>

      {/* Saved Jobs Bar */}
      <div className="bg-[#EEF2FF] p-4 rounded-[20px] flex flex-col sm:flex-row items-center justify-between gap-4 border border-[#E0E7FF]">
        <div className="flex items-center gap-2">
          <span className="font-bold text-zinc-900 text-sm">
            Your Jobs & Searches:
          </span>
        </div>
        <Button className="bg-[rgb(72,128,255)] hover:bg-[#7C3AED] text-white rounded-xl gap-2 font-bold shadow-sm h-10">
          <Heart className="w-4 h-4 fill-white/20" />
          Saved Jobs
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 py-1">
        <div className="text-[14px] text-zinc-500">
          Showing{" "}
          <span className="font-bold text-zinc-900">
            {filteredProductions.length}
          </span>{" "}
          jobs with{" "}
          <span className="font-bold text-zinc-900">All Locations</span>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex p-1 bg-zinc-100 rounded-lg border border-zinc-200">
            <button
              onClick={() => setViewMode("productions")}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-bold transition-all ${viewMode === "productions" ? "bg-white text-zinc-900 shadow-sm" : "text-zinc-500 hover:text-zinc-700"}`}
            >
              <List className="w-3.5 h-3.5" />
              Productions
            </button>
            <button
              onClick={() => setViewMode("roles")}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-bold transition-all ${viewMode === "roles" ? "bg-white text-zinc-900 shadow-sm" : "text-zinc-500 hover:text-zinc-700"}`}
            >
              <Grid className="w-3.5 h-3.5" />
              Roles
            </button>
          </div>

          <Select defaultValue="relevant">
            <SelectTrigger className="w-[140px] h-[34px] bg-white border-zinc-200 rounded-lg text-xs font-bold shadow-sm focus:ring-0">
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
      <div className="space-y-6 font-['Inter']">
        {viewMode === "productions" ? (
          filteredProductions.map((production) => (
            <Card
              key={production.id}
              className="group relative border border-zinc-200 rounded-[24px] shadow-sm hover:shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:border-zinc-300 transition-all duration-300 bg-white overflow-hidden"
            >
              <div className="flex flex-col xl:flex-row items-stretch">
                {/* Left: Project Info & Poster */}
                <div className="flex-1 p-5 sm:p-6 flex gap-5">
                  {/* Poster Image */}
                  <div className="shrink-0 w-[140px] hidden sm:block relative">
                    <div
                      className="aspect-[2/3] w-full rounded-xl overflow-hidden shadow-[0_2px_12px_rgba(0,0,0,0.08)] border border-zinc-100 relative group/poster cursor-pointer ring-1 ring-black/5"
                      onClick={() => {
                        setSelectedJob(production);
                        setShowJobDetails(true);
                      }}
                    >
                      <img
                        src="https://images.unsplash.com/photo-1579692944153-e6b629542cc1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtb3ZpZSUyMHBvc3RlciUyMGJvbGx5d29vZHxlbnwxfHx8fDE3Njg1ODY1OTZ8MA&ixlib=rb-4.1.0&q=80&w=1080"
                        alt={production.title}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover/poster:scale-105"
                      />
                      <div className="absolute inset-0 bg-black/20 opacity-0 group-hover/poster:opacity-100 transition-opacity flex items-center justify-center">
                        <Eye className="w-8 h-8 text-white drop-shadow-lg" />
                      </div>
                    </div>
                  </div>

                  {/* Main Info Content */}
                  <div className="flex-1 flex flex-col min-w-0">
                    {/* Header Section */}
                    <div className="mb-2">
                      <div className="flex justify-between items-start gap-3">
                        <div className="space-y-0.5">
                          <h3
                            className="font-bold text-zinc-900 leading-none tracking-tight cursor-pointer group-hover:text-blue-500 transition-colors text-[24px] mt-[0px] mr-[0px] mb-[10px] ml-[0px]"
                            onClick={() => {
                              setSelectedJob(production);
                              setShowJobDetails(true);
                            }}
                          >
                            {production.title}
                          </h3>
                          <div className="flex items-center gap-2 text-xs text-zinc-500 font-medium">
                            <div className="flex items-center gap-1.5 bg-zinc-50 px-2 py-0.5 rounded-full border border-zinc-100">
                              <Briefcase className="w-3 h-3 text-zinc-400" />
                              <span className="text-zinc-700 text-[14px] font-bold">
                                {production.companyName || "Studio"}
                              </span>
                            </div>
                            <span className="text-zinc-300">•</span>
                            <div className="flex items-center gap-1.5">
                              <MapPin className="w-3 h-3 text-zinc-400" />
                              <span className="text-[14px]">
                                {production.location}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex gap-1 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100 rounded-full"
                          >
                            <Share2 className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100 rounded-full"
                          >
                            <Bookmark className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </div>

                    {/* Metadata Badges */}
                    <div className="mb-2">
                      <div className="flex items-center gap-2 mb-1.5">
                        <Badge className="bg-zinc-50 text-zinc-900 hover:bg-zinc-100 border border-zinc-200 rounded-md px-2.5 py-1 text-[12px] font-bold uppercase tracking-wider shadow-sm">
                          {production.tags?.[0] || "Web Series"}
                        </Badge>
                        <div className="w-px h-3 bg-zinc-200" />
                        <div className="flex items-center gap-1.5 text-[11px] font-medium text-zinc-500">
                          <Clock className="w-3 h-3 text-zinc-400" />
                          <span className="text-[12px]">
                            {production.postedDate}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 text-[12px] font-medium text-zinc-500">
                        <span className="text-zinc-400 uppercase tracking-wider font-bold text-[9px]">
                          Dir:
                        </span>
                        <span className="text-[rgb(14,14,14)] font-medium font-bold">
                          {production.director || "Rajkumar Hirani"}
                        </span>
                        <span className="text-zinc-300 mx-1">/</span>
                        <span className="text-zinc-400 uppercase tracking-wider font-bold text-[9px]">
                          Prod:
                        </span>
                        <span className="text-zinc-900 font-medium font-bold">
                          {production.producer || "Vidhu Vinod Chopra"}
                        </span>
                      </div>
                    </div>

                    {/* Description */}
                    <p className="text-zinc-600 text-[14px] leading-snug mb-3 line-clamp-2 font-[Inter]">
                      {production.fullDescription ||
                        'Seeking talented actors for "Rangoli," a family drama web series for leading OTT platform. Story revolves around three generations of women living in a traditional household in Hyderabad.'}
                    </p>

                    {/* Info Grid - Single Line Style */}
                    <div className="flex items-center justify-between py-2.5 border-y border-dashed border-zinc-100 mb-2">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
                          IND
                        </span>
                        <span className="text-xs font-bold text-zinc-900">
                          {(production.industry || "Bollywood").split(",")[0]}
                        </span>
                      </div>
                      <div className="w-px h-3 bg-zinc-200" />
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
                          Genre
                        </span>
                        <span className="text-xs font-bold text-zinc-900">
                          {(production.genre || "Drama").split(",")[0]}
                        </span>
                      </div>
                      <div className="w-px h-3 bg-zinc-200" />
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
                          Lang
                        </span>
                        <span className="text-xs font-bold text-zinc-900">
                          {(production.language || "Hindi").split(",")[0]}
                        </span>
                      </div>
                      <div className="w-px h-3 bg-zinc-200" />
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
                          Status
                        </span>
                        <div className="flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_4px_rgba(16,185,129,0.4)]" />
                          <span className="text-xs font-bold text-emerald-600">
                            {production.status || "Shooting"}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Footer Actions */}
                    <div className="mt-auto flex items-center justify-between pt-2">
                      <div className="flex items-center gap-4">
                        {/* Budget */}
                        <div className="flex items-center gap-2">
                          <div className="bg-emerald-50 p-1.5 rounded-lg border border-emerald-100/50">
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2.5"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              className="w-3.5 h-3.5 text-emerald-600"
                            >
                              <path d="M6 3h12" />
                              <path d="M6 8h12" />
                              <path d="m6 13 8.5 8" />
                              <path d="M6 13h3" />
                              <path d="M9 13c6.667 0 6.667-10 0-10" />
                            </svg>
                          </div>
                          <div className="space-y-0.5">
                            <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider leading-none">
                              Budget
                            </p>
                            <p className="text-xs font-bold text-zinc-900 leading-none">
                              {(() => {
                                if (
                                  production.roles &&
                                  production.roles.length > 1
                                ) {
                                  const rates = production.roles
                                    .map((r: any) => {
                                      const match =
                                        r.rate.match(/[₹]?\s*([\d,]+)/);
                                      return match
                                        ? parseInt(
                                            match[1].replace(/,/g, ""),
                                            10,
                                          )
                                        : 0;
                                    })
                                    .filter((n: number) => n > 0);

                                  if (rates.length > 0) {
                                    const min = Math.min(...rates);
                                    const max = Math.max(...rates);
                                    if (min !== max) {
                                      return `₹${min.toLocaleString("en-IN")} - ₹${max.toLocaleString("en-IN")}`;
                                    }
                                  }
                                }
                                return production.payRange || "Paid";
                              })()}
                            </p>
                          </div>
                        </div>

                        {/* Separator */}
                        <div className="w-px h-6 bg-zinc-100" />

                        {/* Roles Count */}
                        <div className="flex items-center gap-2">
                          <div className="bg-blue-50 p-1.5 rounded-lg border border-blue-100/50">
                            <Users className="w-3.5 h-3.5 text-blue-600" />
                          </div>
                          <div className="space-y-0.5">
                            <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider leading-none">
                              Roles
                            </p>
                            <p className="text-xs font-bold text-zinc-900 leading-none">
                              {production.roles?.length || 0} Open
                            </p>
                          </div>
                        </div>
                      </div>

                      <Button
                        variant="ghost"
                        className="h-8 px-3 text-[rgb(66,66,77)] hover:text-zinc-900 hover:bg-zinc-100 text-xs font-bold rounded-lg transition-all flex items-center gap-1.5 text-[14px]"
                        onClick={() => {
                          setSelectedJob(production);
                          setShowJobDetails(true);
                        }}
                      >
                        View Details
                        <ChevronRight className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                </div>

                {/* Right Column: Roles List */}
                <div className="w-full xl:w-[260px] shrink-0 bg-white border-t xl:border-t-0 xl:border-l border-zinc-100 p-4 flex flex-col">
                  <div className="mb-3">
                    <h4 className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider">
                      Roles ({production.roles.length})
                    </h4>
                  </div>

                  <div className="space-y-2.5 flex-1 overflow-y-auto">
                    {production.roles.slice(0, 3).map((role: any) => (
                      <div
                        key={role.id}
                        className="bg-white border border-zinc-200 rounded-[16px] p-3 hover:border-zinc-300 hover:shadow-sm transition-all cursor-pointer group/role"
                        onClick={() => {
                          setSelectedJob(production);
                          setSelectedRoleFromProduction(role.id);
                          setShowJobDetails(true);
                        }}
                      >
                        <div className="flex justify-between items-center mb-1.5">
                          <h5 className="font-bold text-zinc-900 text-sm leading-tight group-hover/role:text-blue-500 transition-colors line-clamp-1">
                            {role.name}
                          </h5>
                          <span className="bg-emerald-50 text-emerald-700 border border-emerald-100/50 font-bold text-[10px] px-1.5 py-0.5 rounded-md shrink-0">
                            {role.rate.split("/")[0]}
                          </span>
                        </div>

                        <div className="text-[12px] text-zinc-500 font-medium">
                          {role.gender} • {role.ageRange} • {role.type}
                        </div>
                      </div>
                    ))}

                    {production.roles.length > 3 && (
                      <button
                        className="w-full py-2 text-[10px] font-bold text-zinc-400 hover:text-emerald-600 transition-colors uppercase tracking-wide mt-1"
                        onClick={() => {
                          setSelectedJob(production);
                          setShowJobDetails(true);
                        }}
                      >
                        + {production.roles.length - 3} More
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </Card>
          ))
        ) : (
          // Roles View (Simplified Grid)
          <div className="flex flex-col gap-3">
            {filteredProductions
              .flatMap((prod) =>
                prod.roles.map((role) => ({ ...role, production: prod })),
              )
              .map((role: any) => (
                <Card
                  key={`${role.production.id}-${role.id}`}
                  className="group p-4 md:p-5 border border-zinc-200/60 rounded-2xl hover:border-blue-300 hover:shadow-[0_8px_30px_rgb(0,0,0,0.04)] transition-all duration-300 cursor-pointer bg-white flex flex-col md:flex-row gap-5 md:gap-6 items-stretch"
                  onClick={() => {
                    setSelectedJob(role.production);
                    setSelectedRoleFromProduction(role.id);
                    setShowJobDetails(true);
                  }}
                >
                  {/* Poster Image */}
                  <div className="w-full md:w-[120px] aspect-[2/3] shrink-0 rounded-lg overflow-hidden bg-zinc-100 border border-zinc-100 shadow-sm relative group-hover:shadow-md transition-all">
                    <img
                      src={
                        role.production.image ||
                        "https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&q=80&w=2059&ixlib=rb-4.0.3"
                      }
                      alt={role.production.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors" />
                  </div>

                  {/* Middle Content */}
                  <div className="flex-1 py-1 flex flex-col justify-center min-w-0">
                    <div className="flex items-center justify-between md:justify-start gap-3 mb-2.5">
                      <h3 className="font-bold text-zinc-900 text-[20px] leading-tight group-hover:text-blue-600 transition-colors truncate">
                        {role.name}
                      </h3>
                      <Badge className="bg-white text-zinc-600 border border-zinc-200 text-[12px] px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider shadow-sm shrink-0 group-hover:border-blue-200 group-hover:text-blue-600 group-hover:bg-blue-50 transition-all duration-300">
                        {role.type}
                      </Badge>
                    </div>

                    <div className="mb-3 flex flex-col gap-1.5">
                      <div className="flex items-center gap-2 text-zinc-900 font-bold text-[15px] leading-snug truncate">
                        <Clapperboard className="w-4 h-4 text-zinc-400 shrink-0" />
                        {role.production.title}
                      </div>
                      <div className="flex items-center gap-2 text-[13px] font-medium text-zinc-500 leading-snug truncate">
                        <Building2 className="w-4 h-4 text-zinc-400 shrink-0" />
                        {role.production.productionCompany ||
                          "Production Company"}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 mb-3">
                      <span className="text-[13px] font-medium text-zinc-600 whitespace-nowrap">
                        {role.gender}
                      </span>
                      <span className="w-1 h-1 rounded-full bg-zinc-300 shrink-0" />
                      <span className="text-[13px] font-medium text-zinc-600 whitespace-nowrap">
                        {role.ageRange}
                      </span>
                      <span className="w-1 h-1 rounded-full bg-zinc-300 shrink-0" />
                      <span className="text-[13px] font-medium text-zinc-600 whitespace-nowrap">
                        {role.ethnicity || "Any Ethnicity"}
                      </span>
                    </div>

                    <p className="text-[14px] text-zinc-500 line-clamp-2 leading-relaxed">
                      {role.description}
                    </p>
                  </div>

                  {/* Right Action Section */}
                  <div className="flex flex-row md:flex-col items-center md:items-end justify-between md:justify-center gap-7 border-t md:border-t-0 border-zinc-100 pt-4 md:pt-0 pl-0 md:pl-10 md:border-l md:border-zinc-100 md:w-[20%] shrink-0 md:pr-4">
                    <div className="flex flex-col items-start md:items-end mb-1">
                      <span className="text-[18px] font-bold text-zinc-900 leading-tight tracking-tight">
                        {role.rate}
                      </span>
                      <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wide mt-1.5">
                        Rate / Budget
                      </span>
                    </div>

                    <Button className="h-8 px-5 bg-white hover:bg-blue-50 border border-zinc-200 hover:border-blue-200 text-zinc-600 hover:text-blue-600 font-bold text-[12px] rounded-full shadow-sm transition-all flex items-center justify-center mt-1">
                      View Details
                      <ChevronRight className="w-3 h-3 ml-1" />
                    </Button>
                  </div>
                </Card>
              ))}
          </div>
        )}
      </div>
    </div>
  );
}
