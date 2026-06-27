"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useCastCrewStore } from "@/store/useCastCrewStore";
import ProductionJobs from "./ProductionJobs";
import { useGetAuditionsQuery } from "@/features/cast-crew/api";
import { useIntersection } from "@/hooks/cast-crew/hooks";
import Listing from "./Listing";
import { ProductionCardSkeleton, RoleCardSkeleton } from "./Skeletons";
import { JobFilterBar } from "./JobFilterBar";
import { JobViewOptionsBar } from "./JobViewOptionsBar";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, SlidersHorizontal, Sparkles, X } from "lucide-react";
import { cn } from "@/lib/utils";

export default function Alljobs() {
  const { activeTab, viewMode, setViewMode } = useCastCrewStore();

  const [searchQuery, setSearchQuery] = useState("");
  const [savedOnly, setSavedOnly] = useState(false);
  const [locationFilter, setLocationFilter] = useState("any");
  const [jobTypeFilter, setJobTypeFilter] = useState("all");
  const [genderFilter, setGenderFilter] = useState("any");
  const [ageFilter, setAgeFilter] = useState("any");

  const [page, setPage] = useState(1);
  const [items, setItems] = useState<any[]>([]);

  const { data, isFetching, isLoading, refetch } = useGetAuditionsQuery({
    viewMode,
    page,
  });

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
    setPage((current) => current + 1);
  }, [isFetching, hasNextPage]);

  const loaderRef = useIntersection(loadMore);

  const normalizeText = (value: any) =>
    String(value ?? "")
      .trim()
      .toLowerCase();

  const matchesLocation = (item: any) => {
    if (locationFilter === "any") return true;
    const locationValue = [
      item?.audition_city?.name,
      item?.audition_city,
      item?.city_audition?.name,
      item?.city_audition,
      item?.audition_address,
      item?.shooting_city?.name,
      item?.shooting_city,
      item?.city_shooting?.name,
      item?.city_shooting,
      item?.location_info,
      item?.project_setup?.project_name,
      item?.state_audition?.name,
      item?.state_audition,
      item?.audition_state?.name,
      item?.audition_state,
      item?.state_shooting?.name,
      item?.state_shooting,
      item?.shooting_state?.name,
      item?.shooting_state,
    ]
      .map(normalizeText)
      .join(" ");

    return locationValue.includes(normalizeText(locationFilter));
  };

  const matchesJobType = (item: any) => {
    if (jobTypeFilter === "all") return true;
    const typeValue = [
      item?.project_setup?.project_type?.name,
      item?.project_setup?.project_type?.code,
      item?.project_setup?.project_type,
      item?.project_type?.name,
      item?.project_type?.code,
      item?.project_type,
    ]
      .map(normalizeText)
      .join(" ");

    return typeValue.includes(normalizeText(jobTypeFilter));
  };

  const matchesGender = (item: any) => {
    if (genderFilter === "any") return true;
    const genderValue = [
      item?.gender,
      ...(Array.isArray(item?.gender_role)
        ? item.gender_role.map((gender: any) => gender?.name || gender)
        : []),
    ]
      .map(normalizeText)
      .join(" ");

    return genderValue.includes(normalizeText(genderFilter));
  };

  const matchesAge = (item: any) => {
    if (ageFilter === "any") return true;

    const minAge = Number(item?.age_from ?? item?.ageRangeMin ?? NaN);
    const maxAge = Number(item?.age_to ?? item?.ageRangeMax ?? NaN);

    switch (ageFilter) {
      case "18-25":
        return (Number.isNaN(maxAge) ? 100 : maxAge) >= 18 && (Number.isNaN(minAge) ? 0 : minAge) <= 25;
      case "25-35":
        return (Number.isNaN(maxAge) ? 100 : maxAge) >= 25 && (Number.isNaN(minAge) ? 0 : minAge) <= 35;
      case "35-50":
        return (Number.isNaN(maxAge) ? 100 : maxAge) >= 35 && (Number.isNaN(minAge) ? 0 : minAge) <= 50;
      case "50+":
        return (Number.isNaN(maxAge) ? 0 : maxAge) >= 50 || (Number.isNaN(minAge) ? 0 : minAge) >= 50;
      default:
        return true;
    }
  };

  const visibleItems = useMemo(() => {
    return items.filter((item) => {
      if (savedOnly) {
        const savedValue =
          item?.is_saved ??
          item?.saved ??
          item?.isBookmarked ??
          item?.bookmarked ??
          item?.saved_job ??
          item?.savedJob;
        if (!savedValue) return false;
      }

      if (searchQuery.trim()) {
        const searchableText = [
          item?.title,
          item?.name,
          item?.project_setup?.project_name,
          item?.project_setup?.production_details?.registered_name,
          item?.project_setup?.production_details?.brand_name,
          item?.project_setup?.producer_name,
          item?.description,
          item?.shooting_city?.name,
          item?.shooting_city,
          item?.audition_city,
          item?.city_audition,
          item?.location_info,
          ...(Array.isArray(item?.audition_role)
            ? item.audition_role.map((role: any) => role?.title || role?.subdepartment?.name || role?.role_category?.name || role?.type)
            : []),
        ]
          .map(normalizeText)
          .join(" ");

        if (!searchableText.includes(normalizeText(searchQuery))) return false;
      }

      if (!matchesLocation(item)) return false;
      if (!matchesJobType(item)) return false;

      if (viewMode === "roles") {
        if (!matchesGender(item)) return false;
        if (!matchesAge(item)) return false;
      }

      if (viewMode === "productions" && (genderFilter !== "any" || ageFilter !== "any")) {
        const auditionRoles = Array.isArray(item?.audition_role) ? item.audition_role : [];
        const roleMatch = auditionRoles.some((role: any) => {
          const roleGenderValue = [
            role?.gender,
            ...(Array.isArray(role?.gender_role)
              ? role.gender_role.map((gender: any) => gender?.name || gender)
              : []),
          ]
            .map(normalizeText)
            .join(" ");
          const roleMinAge = Number(role?.age_from ?? role?.ageRangeMin ?? NaN);
          const roleMaxAge = Number(role?.age_to ?? role?.ageRangeMax ?? NaN);

          const genderOk =
            genderFilter === "any" || roleGenderValue.includes(normalizeText(genderFilter));

          let ageOk = true;
          if (ageFilter !== "any") {
            switch (ageFilter) {
              case "18-25":
                ageOk =
                  (Number.isNaN(roleMaxAge) ? 100 : roleMaxAge) >= 18 &&
                  (Number.isNaN(roleMinAge) ? 0 : roleMinAge) <= 25;
                break;
              case "25-35":
                ageOk =
                  (Number.isNaN(roleMaxAge) ? 100 : roleMaxAge) >= 25 &&
                  (Number.isNaN(roleMinAge) ? 0 : roleMinAge) <= 35;
                break;
              case "35-50":
                ageOk =
                  (Number.isNaN(roleMaxAge) ? 100 : roleMaxAge) >= 35 &&
                  (Number.isNaN(roleMinAge) ? 0 : roleMinAge) <= 50;
                break;
              case "50+":
                ageOk =
                  (Number.isNaN(roleMaxAge) ? 0 : roleMaxAge) >= 50 ||
                  (Number.isNaN(roleMinAge) ? 0 : roleMinAge) >= 50;
                break;
            }
          }

          return genderOk && ageOk;
        });

        return roleMatch;
      }

      return true;
    });
  }, [items, savedOnly, searchQuery, locationFilter, jobTypeFilter, genderFilter, ageFilter, viewMode]);

  const visibleRoleCount = visibleItems.length;
  const visibleProjectCount = viewMode === "productions" ? visibleItems.length : 0;
  const activeLocationLabel = locationFilter === "any" ? "All Locations" : locationFilter;

  const filters = [
    {
      id: "location",
      placeholder: "Location",
      value: locationFilter,
      onValueChange: setLocationFilter,
      options: [
        { value: "any", label: "All Locations" },
        { value: "mumbai", label: "Mumbai" },
        { value: "hyderabad", label: "Hyderabad" },
        { value: "chennai", label: "Chennai" },
        { value: "kolkata", label: "Kolkata" },
        { value: "bengaluru", label: "Bengaluru" },
      ],
    },
    {
      id: "job-type",
      placeholder: "Job Type",
      value: jobTypeFilter,
      onValueChange: setJobTypeFilter,
      options: [
        { value: "all", label: "All Types" },
        { value: "feature", label: "Feature Film" },
        { value: "web-series", label: "Web Series" },
        { value: "commercial", label: "Commercial" },
        { value: "dubbing", label: "Dubbing" },
      ],
    },
    {
      id: "gender",
      placeholder: "Gender",
      value: genderFilter,
      onValueChange: setGenderFilter,
      width: "w-full md:w-[140px]",
      options: [
        { value: "any", label: "Any Gender" },
        { value: "male", label: "Male" },
        { value: "female", label: "Female" },
        { value: "non-binary", label: "Non-Binary" },
      ],
    },
    {
      id: "age",
      placeholder: "Age",
      value: ageFilter,
      onValueChange: setAgeFilter,
      width: "w-full md:w-[130px]",
      options: [
        { value: "any", label: "Any Age" },
        { value: "18-25", label: "18-25" },
        { value: "25-35", label: "25-35" },
        { value: "35-50", label: "35-50" },
        { value: "50+", label: "50+" },
      ],
    },
  ];

  const activeFilters = [];
  if (locationFilter !== "any") {
    activeFilters.push({
      id: "location",
      label: locationFilter.charAt(0).toUpperCase() + locationFilter.slice(1),
      onClear: () => setLocationFilter("any"),
    });
  }
  if (jobTypeFilter !== "all") {
    activeFilters.push({
      id: "job-type",
      label:
        jobTypeFilter === "web-series"
          ? "Web Series"
          : jobTypeFilter.charAt(0).toUpperCase() + jobTypeFilter.slice(1),
      onClear: () => setJobTypeFilter("all"),
    });
  }
  if (genderFilter !== "any") {
    activeFilters.push({
      id: "gender",
      label: genderFilter.charAt(0).toUpperCase() + genderFilter.slice(1),
      onClear: () => setGenderFilter("any"),
    });
  }
  if (ageFilter !== "any") {
    activeFilters.push({
      id: "age",
      label: ageFilter,
      onClear: () => setAgeFilter("any"),
    });
  }

  const handleClearAll = () => {
    setSearchQuery("");
    setSavedOnly(false);
    setLocationFilter("any");
    setJobTypeFilter("all");
    setGenderFilter("any");
    setAgeFilter("any");
  };

  const title =
    viewMode === "productions"
      ? `${visibleProjectCount} Project${visibleProjectCount === 1 ? "" : "s"} • ${visibleRoleCount} Role${visibleRoleCount === 1 ? "" : "s"} Available`
      : `${visibleRoleCount} Role${visibleRoleCount === 1 ? "" : "s"} Available`;

  return (
    <div className="space-y-4">
      <Card className="overflow-hidden border-zinc-200/80 bg-gradient-to-br from-white via-white to-zinc-50 shadow-sm">
        <div className="border-b border-zinc-100 px-5 py-5 sm:px-6">
          <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl">
                  Auditions & Jobs
                </h1>
                <Badge className="rounded-full bg-emerald-50 text-emerald-700 border-emerald-200 px-2.5 py-0.5 uppercase tracking-wider">
                  Live
                </Badge>
              </div>
              <p className="max-w-2xl text-sm text-zinc-500 sm:text-[15px]">
                Browse productions and roles, filter what matters, and jump into the detail view without leaving the page flow.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:flex sm:flex-wrap sm:items-center sm:justify-end">
              <div className="rounded-2xl border border-zinc-200 bg-white px-4 py-3 shadow-sm min-w-[145px]">
                <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Roles</div>
                <div className="mt-1 text-xl font-bold text-zinc-900">{visibleRoleCount}</div>
              </div>
              <div className="rounded-2xl border border-zinc-200 bg-white px-4 py-3 shadow-sm min-w-[145px]">
                <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Productions</div>
                <div className="mt-1 text-xl font-bold text-zinc-900">{visibleProjectCount || visibleRoleCount}</div>
              </div>
            </div>
          </div>
        </div>

        <div className="px-5 py-5 sm:px-6">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
            <div className="flex w-full max-w-3xl items-center gap-3">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                <Input
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Search productions, roles, locations..."
                  className="h-12 rounded-2xl border-zinc-200 bg-white pl-11 pr-10 text-sm shadow-sm placeholder:text-zinc-400"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-700"
                    aria-label="Clear search"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              <Button
                type="button"
                variant="outline"
                onClick={() => setSavedOnly((current) => !current)}
                className={cn(
                  "h-12 rounded-2xl border-zinc-200 px-4 text-sm font-semibold shadow-sm",
                  savedOnly && "border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100",
                )}
              >
                <Sparkles className="mr-2 h-4 w-4" />
                Saved Jobs
              </Button>

              <Button
                type="button"
                variant="outline"
                onClick={handleClearAll}
                className="h-12 rounded-2xl border-zinc-200 px-4 text-sm font-semibold shadow-sm"
              >
                <SlidersHorizontal className="mr-2 h-4 w-4" />
                Reset
              </Button>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-sm text-zinc-500">
              <span className="rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1.5 font-medium">
                Showing <span className="font-semibold text-zinc-900">{visibleRoleCount}</span> jobs
              </span>
              <span className="rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1.5 font-medium">
                {activeLocationLabel}
              </span>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-zinc-100 pt-4">
            <Button
              type="button"
              variant={savedOnly ? "default" : "outline"}
              onClick={() => setSavedOnly((current) => !current)}
              className="h-9 rounded-full px-4 text-xs font-semibold"
            >
              Saved Jobs
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setSearchQuery("")}
              className="h-9 rounded-full px-4 text-xs font-semibold"
              disabled={!searchQuery}
            >
              Clear Search
            </Button>
          </div>
        </div>
      </Card>

      <JobFilterBar
        title={title}
        filters={filters}
        activeFilters={activeFilters}
        onClearAll={handleClearAll}
      />

      <JobViewOptionsBar
        viewMode={viewMode}
        onViewModeChange={(mode) => {
          setItems([]);
          setPage(1);
          setViewMode(mode);
        }}
        onRefresh={() => refetch()}
        sortBy="most-relevant"
        onSortByChange={() => {}}
        recommendedActive={!savedOnly}
        onRecommendedClick={() => setSavedOnly(false)}
        savedActive={savedOnly}
        onSavedClick={() => setSavedOnly(true)}
      />

      {activeTab === "all-jobs" &&
        (viewMode === "roles" ? (
          <Listing filteredProductions={visibleItems} viewMode={viewMode} />
        ) : (
          <ProductionJobs filteredProductions={visibleItems} viewMode={viewMode} />
        ))}

      <div ref={loaderRef} className="h-1 w-full" />

      {(isFetching || isLoading) &&
        (viewMode === "roles" ? (
          <RoleCardSkeleton />
        ) : (
          <ProductionCardSkeleton />
        ))}
    </div>
  );
}
