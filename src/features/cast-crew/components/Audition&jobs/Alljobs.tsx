"use client";

import { useCallback, useEffect, useState } from "react";
import { useCastCrewStore } from "@/store/useCastCrewStore";
import ProductionJobs from "./ProductionJobs";
import { useGetAuditionsQuery } from "@/features/cast-crew/api";
import { useIntersection } from "@/hooks/cast-crew/hooks";
import Listing from "./Listing";
import { ProductionCardSkeleton, RoleCardSkeleton } from "./Skeletons";
import { JobFilterBar } from "./JobFilterBar";
import { JobViewOptionsBar } from "./JobViewOptionsBar";

export default function Alljobs() {
  const { activeTab, viewMode, setViewMode } = useCastCrewStore();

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
    setPage((p) => p + 1);
  }, [isFetching, data?.links?.next]);

  const loaderRef = useIntersection(loadMore);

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
      label: jobTypeFilter === "web-series" ? "Web Series" : jobTypeFilter.charAt(0).toUpperCase() + jobTypeFilter.slice(1),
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
    setLocationFilter("any");
    setJobTypeFilter("all");
    setGenderFilter("any");
    setAgeFilter("any");
  };

  const title = viewMode === "productions"
    ? `${3} Project${1 !== 1 ? "s" : ""} • ${10} Role${1 !== 1 ? "s" : ""} Available`
    : `${10} Role${1 !== 1 ? "s" : ""} Available`;

  return (
    <div>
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
        recommendedActive={true}
        onRecommendedClick={() => {}}
        savedActive={false}
        onSavedClick={() => {}}
      />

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
    </div>
  );
}

