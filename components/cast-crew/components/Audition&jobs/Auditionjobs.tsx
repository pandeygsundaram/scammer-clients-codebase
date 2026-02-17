"use client";

import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../ui/select";
import { List, Grid, RefreshCw, X } from "lucide-react";
import { JobDetailsPage } from "./JobDetails";
import { useAppDispatch, useAppSelector } from "@/shared/store/hooks";
import { setActiveTab } from "@/components/cast-crew/redux/castCrewSlice";
import ProductionJobs from "./ProductionJobs";
import { api } from "@/shared/lib/api/client";
import { setViewMode } from "@/components/cast-crew/redux/castCrewSlice";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useGetAuditionsQuery } from "../../lib/api";
import { useIntersection } from "../../lib/hooks/hooks";
import Listing from "./Listing";
import { ProductionCardSkeleton, RoleCardSkeleton } from "./Skeletons";
// import { InterestCard } from "./InterestCard";
// import { MyApplications } from "./MyApplications";

export default function Auditionjobs() {
  const dispatch = useAppDispatch();
  const { activeTab, viewMode } = useAppSelector((state) => state.castCrew);

  const [locationFilter, setLocationFilter] = useState("any");
  const [jobTypeFilter, setJobTypeFilter] = useState("all");
  const [genderFilter, setGenderFilter] = useState("any");
  const [ageFilter, setAgeFilter] = useState("any");
  const [productions, setProductions] = useState<any>({});

  const [page, setPage] = useState(1);
  const [items, setItems] = useState<any[]>([]);

  const { data, isFetching, isLoading, refetch } = useGetAuditionsQuery(
    {
      viewMode,
      page,
    },
    { refetchOnMountOrArgChange: true },
  );

  const hasNextPage = Boolean(data?.links?.next);

  useEffect(() => {
    if (!data?.results) return;

    setItems((prev) => {
      if (page === 1) return data.results;
      return [...prev, ...data.results];
    });
  }, [data, page]);

  useEffect(() => {
    setItems([]);
    setPage(1);
  }, [viewMode]);

  const loadMore = useCallback(() => {
    if (isFetching) return;
    if (!hasNextPage) return;
    setPage((p) => p + 1);
  }, [isFetching, data?.links?.next]);

  const loaderRef = useIntersection(loadMore);

  return (
    <div className="w-full mx-auto space-y-4 font-sans text-zinc-900">
      {/* Header & Title */}
      <div className="flex items-center justify-between bg-white border border-zinc-200 rounded-xl px-8 py-6 shadow-sm">
        <div>
          <h1
            className="text-3xl font-bold text-zinc-900 tracking-tight mb-1"
            style={{ fontFamily: "Poppins, sans-serif" }}
          >
            Auditions & Jobs
          </h1>
          <div
            className="flex items-center gap-3 mt-2"
            style={{ fontFamily: "Poppins, sans-serif" }}
          >
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-100 text-emerald-700 text-[10px] font-bold uppercase tracking-wider">
              <span className="relative flex h-1.5 w-1.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
              </span>
              Live
            </div>
            <p className="text-zinc-500 text-[15px] font-medium">
              Browse <span className="text-zinc-900 font-bold">10 roles</span>{" "}
              across{" "}
              <span className="text-zinc-900 font-bold">5 productions</span>
            </p>
          </div>
        </div>
      </div>
      {/* Main Tabs */}
      <div className="w-full grid grid-flow-col px-1.5 col-span-3 bg-white border items-center border-zinc-200 rounded-md h-auto flex-wrap gap-1 mb-4">
        <button
          onClick={() => dispatch(setActiveTab("all-jobs"))}
          className={`px-4 py-2 text-sm font-medium transition-all ${
            activeTab === "all-jobs"
              ? "border-b-2 border-black text-black"
              : "text-zinc-600 hover:bg-zinc-100"
          }`}
          style={{ fontFamily: "Poppins, sans-serif" }}
        >
          All Jobs
        </button>

        <button
          onClick={() => dispatch(setActiveTab("interested"))}
          className={`px-4 py-2 text-sm font-medium transition-all ${
            activeTab === "interested"
              ? "border-b-2 border-black text-black"
              : "text-zinc-600 hover:bg-zinc-100"
          }`}
          style={{ fontFamily: "Poppins, sans-serif" }}
        >
          Interested in You
        </button>

        <button
          onClick={() => dispatch(setActiveTab("applications"))}
          className={`px-4 py-2 text-sm font-medium transition-all ${
            activeTab === "applications"
              ? "border-b-2 border-black text-black"
              : "text-zinc-600 hover:bg-zinc-100"
          }`}
          style={{ fontFamily: "Poppins, sans-serif" }}
        >
          My Applications
        </button>
      </div>

      {/* Filter Bar */}
      <Card className="border border-zinc-200 rounded-xl shadow-sm bg-white">
        <div className="p-6" style={{ fontFamily: "Inter, sans-serif" }}>
          <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-6">
            <div className="flex items-center gap-4 shrink-0">
              <h3 className="font-bold text-zinc-900 text-lg">
                {viewMode === "productions"
                  ? `${3} Project${1 !== 1 ? "s" : ""} • ${10} Role${1 !== 1 ? "s" : ""} Available`
                  : `${10} Role${1 !== 1 ? "s" : ""} Available`}
              </h3>
              <div className="hidden xl:block w-px h-8 bg-zinc-200"></div>
            </div>

            <div className="flex flex-wrap items-center gap-3 w-full xl:w-auto">
              <Select value={locationFilter} onValueChange={setLocationFilter}>
                <SelectTrigger className="w-full md:w-[160px] rounded-[14px] border-zinc-200 bg-white h-11 text-sm font-medium text-zinc-900 focus:ring-2 focus:ring-blue-500/20 shadow-sm hover:border-zinc-300 transition-colors">
                  <SelectValue placeholder="Location" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="any">All Locations</SelectItem>
                  <SelectItem value="mumbai">Mumbai</SelectItem>
                  <SelectItem value="hyderabad">Hyderabad</SelectItem>
                  <SelectItem value="chennai">Chennai</SelectItem>
                  <SelectItem value="kolkata">Kolkata</SelectItem>
                  <SelectItem value="bengaluru">Bengaluru</SelectItem>
                </SelectContent>
              </Select>

              <Select value={jobTypeFilter} onValueChange={setJobTypeFilter}>
                <SelectTrigger className="w-full md:w-[160px] rounded-[14px] border-zinc-200 bg-white h-11 text-sm font-medium text-zinc-900 focus:ring-2 focus:ring-blue-500/20 shadow-sm hover:border-zinc-300 transition-colors">
                  <SelectValue placeholder="Job Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="feature">Feature Film</SelectItem>
                  <SelectItem value="web-series">Web Series</SelectItem>
                  <SelectItem value="commercial">Commercial</SelectItem>
                  <SelectItem value="dubbing">Dubbing</SelectItem>
                </SelectContent>
              </Select>

              <Select value={genderFilter} onValueChange={setGenderFilter}>
                <SelectTrigger className="w-full md:w-[140px] rounded-[14px] border-zinc-200 bg-white h-11 text-sm font-medium text-zinc-900 focus:ring-2 focus:ring-blue-500/20 shadow-sm hover:border-zinc-300 transition-colors">
                  <SelectValue placeholder="Gender" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="any">Any Gender</SelectItem>
                  <SelectItem value="male">Male</SelectItem>
                  <SelectItem value="female">Female</SelectItem>
                  <SelectItem value="non-binary">Non-Binary</SelectItem>
                </SelectContent>
              </Select>

              <Select value={ageFilter} onValueChange={setAgeFilter}>
                <SelectTrigger className="w-full md:w-[130px] rounded-[14px] border-zinc-200 bg-white h-11 text-sm font-medium text-zinc-900 focus:ring-2 focus:ring-blue-500/20 shadow-sm hover:border-zinc-300 transition-colors">
                  <SelectValue placeholder="Age" />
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

          {/* Active Filters */}
          {(locationFilter !== "any" ||
            jobTypeFilter !== "all" ||
            genderFilter !== "any" ||
            ageFilter !== "any") && (
            <div className="flex flex-wrap items-center gap-3 mt-4 pt-4 border-t border-zinc-100">
              {locationFilter !== "any" && (
                <Badge
                  variant="outline"
                  className="rounded-full border-blue-200 bg-blue-50 text-blue-700 pl-3 pr-1 py-1 h-8 gap-1 font-medium hover:bg-blue-100 transition-colors"
                >
                  {locationFilter.charAt(0).toUpperCase() +
                    locationFilter.slice(1)}
                  <button
                    onClick={() => setLocationFilter("any")}
                    className="p-0.5 hover:bg-blue-200 rounded-full transition-colors text-blue-600"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </Badge>
              )}
              {jobTypeFilter !== "all" && (
                <Badge
                  variant="outline"
                  className="rounded-full border-blue-200 bg-blue-50 text-blue-700 pl-3 pr-1 py-1 h-8 gap-1 font-medium hover:bg-blue-100 transition-colors"
                >
                  {jobTypeFilter === "web-series"
                    ? "Web Series"
                    : jobTypeFilter.charAt(0).toUpperCase() +
                      jobTypeFilter.slice(1)}
                  <button
                    onClick={() => setJobTypeFilter("all")}
                    className="p-0.5 hover:bg-blue-200 rounded-full transition-colors text-blue-600"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </Badge>
              )}
              {genderFilter !== "any" && (
                <Badge
                  variant="outline"
                  className="rounded-full border-blue-200 bg-blue-50 text-blue-700 pl-3 pr-1 py-1 h-8 gap-1 font-medium hover:bg-blue-100 transition-colors"
                >
                  {genderFilter.charAt(0).toUpperCase() + genderFilter.slice(1)}
                  <button
                    onClick={() => setGenderFilter("any")}
                    className="p-0.5 hover:bg-blue-200 rounded-full transition-colors text-blue-600"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </Badge>
              )}
              {ageFilter !== "any" && (
                <Badge
                  variant="outline"
                  className="rounded-full border-blue-200 bg-blue-50 text-blue-700 pl-3 pr-1 py-1 h-8 gap-1 font-medium hover:bg-blue-100 transition-colors"
                >
                  {ageFilter}
                  <button
                    onClick={() => setAgeFilter("any")}
                    className="p-0.5 hover:bg-blue-200 rounded-full transition-colors text-blue-600"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </Badge>
              )}

              <button
                onClick={() => {
                  setLocationFilter("any");
                  setJobTypeFilter("all");
                  setGenderFilter("any");
                  setAgeFilter("any");
                }}
                className="text-blue-600 hover:text-blue-700 text-xs font-medium flex items-center gap-1.5 transition-colors ml-1"
              >
                <X className="w-3 h-3" /> Clear filters
              </button>
            </div>
          )}
        </div>
      </Card>

      {/* Middle Bar */}
      <div className="bg-white border border-zinc-200 rounded-lg shadow-sm px-6 flex flex-col md:flex-row md:items-center justify-between gap-4 md:gap-0">
        {/* LEFT: Tabs */}
        <div
          className="flex items-center gap-6 overflow-x-auto"
          style={{ fontFamily: "Inter, sans-serif" }}
        >
          <button
            // onClick={() => setShowSavedOnly(false)}
            className={`text-sm transition-all py-4 px-2 border-b-2 whitespace-nowrap ${
              true
                ? "font-bold text-zinc-900 border-zinc-900"
                : "font-medium text-zinc-500 border-transparent hover:text-zinc-900"
            }`}
          >
            Recommended Jobs
          </button>

          <button
            // onClick={() => setShowSavedOnly(true)}
            className={`text-sm transition-all py-4 px-2 border-b-2 whitespace-nowrap ${
              false
                ? "font-bold text-zinc-900 border-zinc-900"
                : "font-medium text-zinc-500 border-transparent hover:text-zinc-900"
            }`}
          >
            Saved Jobs
          </button>
        </div>

        {/* RIGHT: View Mode + Sort + Refresh */}
        <div className="flex items-center justify-between md:justify-end gap-6 pb-4 md:pb-0">
          {/* View Mode Toggle */}
          <div className="flex items-center gap-1 bg-zinc-100 p-1 rounded-lg border border-zinc-200">
            <button
              onClick={() => {
                setItems([]);
                setPage(1);
                dispatch(setViewMode("productions"));
              }}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-all ${
                viewMode === "productions"
                  ? "bg-white text-zinc-900 shadow-sm"
                  : "text-zinc-500 hover:text-zinc-900"
              }`}
            >
              <List className="w-4 h-4" />
              Productions
            </button>

            <button
              onClick={() => {
                setItems([]);
                setPage(1);
                dispatch(setViewMode("roles"));
              }}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-all ${
                viewMode === "roles"
                  ? "bg-white text-zinc-900 shadow-sm"
                  : "text-zinc-500 hover:text-zinc-900"
              }`}
            >
              <Grid className="w-4 h-4" />
              Roles
            </button>
          </div>

          {/* Sort */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-zinc-400 font-medium">Sort by</span>
            <Select
              value={"most-relevant"}
              onValueChange={() => "most-relevant"}
            >
              <SelectTrigger className="w-auto p-1 px-2 h-auto border-none bg-transparent rounded-sm text-sm font-semibold text-zinc-900">
                <SelectValue />
              </SelectTrigger>
              <SelectContent align="end">
                <SelectItem value="most-relevant">Most Relevant</SelectItem>
                <SelectItem value="newest">Newest First</SelectItem>
                <SelectItem value="ending-soon">Ending Soon</SelectItem>
                <SelectItem value="highest-pay">Highest Pay</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Refresh */}
          <div className="flex items-center bg-zinc-100 p-1 rounded-lg border border-zinc-200">
            <button
              onClick={() => {
                refetch();
              }}
              className="flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium bg-white text-zinc-900 shadow-sm transition-all duration-150 active:scale-95 active:shadow-inner"
            >
              <RefreshCw className="w-4 h-4" />
              Refresh
            </button>
          </div>
        </div>
      </div>

      {/* Productions List */}
      {activeTab === "all-jobs" &&
        (viewMode === "roles" ? (
          <Listing filteredProductions={items} viewMode={viewMode} />
        ) : (
          <ProductionJobs filteredProductions={items} viewMode={viewMode} />
        ))}

      <div ref={loaderRef} className="h-1 w-full" />

      {/* Optional loading hint */}
      {(isFetching || isLoading) &&
        (viewMode === "roles" ? (
          <RoleCardSkeleton />
        ) : (
          
          <ProductionCardSkeleton />
        ))}

      {/* {activeTab === "interested" && <InterestCard />} */}
    </div>
  );
}
