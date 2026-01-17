"use client";

import { useEffect, useState } from "react";
import { Download, Film, RefreshCcw, Users } from "lucide-react";

import { useAppDispatch, useAppSelector } from "@/shared/store/hooks";
import {
  fetchAuditions,
  fetchStatistics,
  setFilters,
} from "../redux/auditionSlice";

import { AuditionsHeader } from "./AuditionHeader";
import { AuditionToolbar, AuditionStatus } from "./AuditionToolbar";
import { AuditionCard } from "./AuditionCard";
import StatCard from "./StatCard";

export default function AllAudition() {
  const dispatch = useAppDispatch();

  const { auditions, statistics, filters, loading } = useAppSelector(
    (state) => state.audition
  );

  const [view, setView] = useState<"grid" | "list" | "doc">("grid");

  /* ---------------- Fetch Data ---------------- */
  useEffect(() => {
    dispatch(fetchAuditions(filters));
    dispatch(fetchStatistics());
  }, [dispatch, filters]);

  /* ---------------- Handlers ---------------- */
  const handleSearchChange = (value: string) => {
    dispatch(setFilters({ search: value }));
  };

  const handleStatusChange = (status: AuditionStatus) => {
    dispatch(setFilters({ status }));
  };

  const handleSortChange = (
    value:
      | "newest"
      | "oldest"
      | "deadline"
      | "applications"
      | "views"
      | "performance"
      | "attention"
  ) => {
    const sortMap: Record<string, string> = {
      newest: "-created_at",
      oldest: "created_at",
      deadline: "deadline",
      applications: "-applications",
      views: "-views",
      performance: "-applications", // placeholder
      attention: "deadline", // placeholder
    };
    dispatch(setFilters({ sort: sortMap[value] || "-created_at" }));
  };

  const handleRefresh = () => {
    dispatch(fetchAuditions(filters));
    dispatch(fetchStatistics());
  };

  /* ---------------- Render ---------------- */
  return (
    <div className="space-y-6">
      {/* Header */}
      <AuditionsHeader
        title="All Auditions"
        subtitle="Manage and track all your casting calls and crew postings"
        onAnalyticsClick={() => console.log("Analytics")}
        onCreateClick={() => console.log("Create audition")}
      />

      {/* Toolbar */}
      <AuditionToolbar
        search={filters.search}
        status={filters.status as AuditionStatus}
        sort={filters.sort === "-created_at" ? "newest" : "oldest"}
        view={view}
        counts={{ active: statistics?.active || 0 }}
        onSearchChange={handleSearchChange}
        onStatusChange={handleStatusChange}
        onSortChange={handleSortChange}
        onViewChange={setView}
        onFilterClick={() => console.log("Filters")}
      />

      {/* Sub Header */}
      <div className="flex items-center justify-between text-sm text-gray-500">
        <p>
          Showing <span className="font-medium">{auditions.length}</span> of{" "}
          <span className="font-medium">
            {statistics?.total ?? auditions.length}
          </span>{" "}
          auditions
        </p>

        <div className="flex items-center gap-4">
          <button className="flex items-center gap-2 hover:text-gray-700">
            <Download className="h-4 w-4" />
            Export View
          </button>

          <button
            onClick={handleRefresh}
            className="flex items-center gap-2 hover:text-gray-700"
          >
            <RefreshCcw className="h-4 w-4" />
            Refresh
          </button>
        </div>
      </div>

      {/* Cards */}
      {loading ? (
        <p className="text-center text-sm text-gray-500">Loading auditions…</p>
      ) : auditions.length === 0 ? (
        <p className="text-center text-sm text-gray-500">No auditions found</p>
      ) : (
        <div
          className={
            view === "grid"
              ? "grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
              : "space-y-4"
          }
        >
          {auditions.map((audition) => (
            <AuditionCard
              key={audition.id}
              audition={audition}
              onManagePipeline={() => console.log("Pipeline:", audition.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
