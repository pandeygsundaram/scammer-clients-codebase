"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Heart,
  Users,
  CheckCircle,
  Mic,
  Building,
  FileText,
  Bookmark,
  ArrowRight,
  Clapperboard,
  Film,
  MapPin,
  Loader2,
} from "lucide-react";
import RoleDetailsDrawer from "./RoleDetailsDrawer";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { getLocation } from "@/hooks/cast-crew/hooks";
import toast from "react-hot-toast";
import { api } from "@/lib/api/client";
import { useEntitlementChecks } from "@/hooks/useEntitlements";
import { LimitMeter } from "@/components/subscription/FeatureGate";

interface Payment {
  id: string;
  rate_per: string | null;
  total_amount: string | null;
  over_time_rate: string | null;
  holiday_rate: string | null;
  additional_compensation: string[];
  travel_allowances_amount: string | null;
  daily_allowances: string | null;
}

interface AuditionRole {
  id: string;
  subdepartment: {
    id: string;
    name: string;
  };
  role_category: any;
  type: string;
  title: string;
  num_of_opening: number;
  description: string;
  audition_format: string;
  audition_start_date: string;
  audition_end_date: string;
  callback_date: string;
  shooting_city: string;
  shooting_country: string;
  location_info: string;
  payment: Payment;
}

interface JobDetailsPageProps {
  job: any;
  jobId: any;
  selectedRoleId?: string | null;
}

// Match the drawer's shell width in one place so it's easy to change.
const DRAWER_WIDTH_CLASS = "w-full md:w-[750px] lg:w-[900px]";
// Kept in sync with the CSS transition duration on the drawer container.
// The unmount timeout uses this so it doesn't need to guess.
const DRAWER_TRANSITION_MS = 300;

/**
 * Format a decimal string as an INR-grouped rupee amount. Returns null if
 * the input isn't a finite number so callers can render a placeholder
 * instead of the previous "₹NaN" leak.
 */
function formatRupeeAmount(raw: string | null | undefined): string | null {
  if (raw == null || raw === "") return null;
  const n = parseFloat(String(raw));
  if (!Number.isFinite(n)) return null;
  return `₹${n.toLocaleString("en-IN")}`;
}

export function JobDetailsPage({
  job,
  jobId,
  selectedRoleId,
}: JobDetailsPageProps) {
  const [selectedRole, setSelectedRole] = useState<string | null>(null);
  const [selectedRoleData, setSelectedRoleData] = useState<any>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isLoadingRole, setIsLoadingRole] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isDrawerMounted, setIsDrawerMounted] = useState(false);

  // Plan cap on audition applications (Starter 25, Professional 50, Premium
  // unlimited). `applied_count` comes back with the job payload; when it is
  // absent we let the backend be the judge rather than blocking optimistically.
  const { withinLimit, loading: entitlementsLoading } = useEntitlementChecks();
  const applicationsUsed = Number((job as { applied_count?: number })?.applied_count ?? 0);
  const auditionCapReached =
    !entitlementsLoading && !withinLimit("audition_limit", applicationsUsed);

  // Cancels the previous role-detail fetch when a new one starts, so a late
  // response from Click A can't overwrite the state Click B just set.
  const roleFetchAbortRef = useRef<AbortController | null>(null);

  // Tracks the setTimeout that finishes the drawer close animation so a
  // rapid re-open cancels the previous unmount instead of firing later
  // and blanking the new selection.
  const closeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      roleFetchAbortRef.current?.abort();
      if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
    };
  }, []);

  const auditions = Array.isArray(job?.audition_role)
    ? job.audition_role
    : job
      ? [job]
      : [];
  const primaryRole = auditions[0] ?? job ?? {};
  const projectSetup = job?.project_setup ?? primaryRole?.project_setup ?? {};
  const projectTitle =
    job?.movie?.title ??
    job?.project_name ??
    projectSetup?.movie?.title ??
    projectSetup?.project_name ??
    primaryRole?.title ??
    job?.title ??
    "Untitled Project";
  const posterImage = projectSetup?.image ?? job?.image ?? null;
  const projectType =
    projectSetup?.project_type?.name ??
    job?.project_type?.name ??
    job?.project_type ??
    "";
  const filmStatus = projectSetup?.status ?? job?.status ?? "";
  // Prefer a real founded-year field over the row's created_at, which is
  // when this audition row was inserted, not when the production house was
  // established. Renders nothing when neither is available.
  const foundedYear: number | null = (() => {
    const explicit =
      projectSetup?.production_details?.founded_year ??
      job?.production_details?.founded_year ??
      null;
    if (explicit) {
      const n = Number(explicit);
      return Number.isFinite(n) ? n : null;
    }
    return null;
  })();
  const industry = (
    projectSetup?.film_industry ??
    job?.film_industry ??
    job?.category ??
    []
  )
    .map((item: any) => item?.name || item)
    .filter(Boolean);
  const language = (projectSetup?.language ?? job?.language ?? [])
    .map((item: any) => item?.name || item)
    .filter(Boolean);
  const producerName =
    projectSetup?.producer_name ?? job?.producer_name ?? "";
  const directorName =
    projectSetup?.director_name ?? job?.director_name ?? "";
  // shooting_city and city_shooting are BE aliases for the same field.
  // Coalesce with ?? instead of joining both, otherwise the label reads
  // "Mumbai, Mumbai, Maharashtra, India".
  const locationLabel = useMemo(() => {
    const city =
      primaryRole?.shooting_city?.name ??
      primaryRole?.shooting_city ??
      primaryRole?.city_shooting?.name ??
      primaryRole?.city_shooting ??
      "";
    const state =
      primaryRole?.state_shooting?.name ??
      primaryRole?.state_shooting ??
      "";
    const country =
      primaryRole?.shooting_country?.name ??
      primaryRole?.shooting_country ??
      "";
    return [city, state, country].filter(Boolean).join(", ");
  }, [
    primaryRole?.shooting_city,
    primaryRole?.city_shooting,
    primaryRole?.state_shooting,
    primaryRole?.shooting_country,
  ]);
  const projectDescription =
    job?.description ?? primaryRole?.description ?? projectSetup?.description ?? "";

  const [applicationStep, setApplicationStep] = useState<
    "details" | "selection" | "success"
  >("details");

  const openDrawerWithRole = async (roleId: string) => {
    if (!roleId) return;

    // Cancel any in-flight fetch from a previous click so its late resolve
    // can't overwrite the newer role.
    roleFetchAbortRef.current?.abort();
    const controller = new AbortController();
    roleFetchAbortRef.current = controller;

    // Cancel any pending "finish close" timer so re-opens within the
    // transition window don't blank out the new selection later.
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }

    // Update URL
    const params = new URLSearchParams(searchParams.toString());
    params.set("role", roleId);
    router.replace(`?${params.toString()}`, { scroll: false });

    setSelectedRole(roleId);
    setApplicationStep("details");

    // Open drawer immediately with basic data while fetching.
    const basicData =
      auditions.find((el: any) => el.id === roleId) ??
      (job?.id === roleId ? job : null);
    setSelectedRoleData(basicData);
    setIsDrawerMounted(true);
    requestAnimationFrame(() => setIsDrawerOpen(true));

    try {
      setIsLoadingRole(roleId);
      const res = await api.getWithParams(
        "/audition-projects/audition-role-listing/",
        { role: roleId },
        { signal: controller.signal },
      );
      // If this request was aborted mid-flight, drop the result silently.
      if (controller.signal.aborted) return;
      const detail =
        Array.isArray(res?.data?.results)
          ? res.data.results[0]
          : Array.isArray(res?.data)
            ? res.data[0]
            : res?.data ?? basicData;
      if (detail) setSelectedRoleData(detail);
    } catch (err: any) {
      // AbortError just means a newer click superseded this one.
      if (err?.name === "AbortError" || controller.signal.aborted) return;
      console.error("Failed to fetch role details", err);
      // Basic data is already on screen; nothing more to do.
    } finally {
      if (!controller.signal.aborted) setIsLoadingRole(null);
    }
  };

  const closeDrawer = () => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("role");
    router.replace(`?${params.toString()}`, { scroll: false });
    setIsDrawerOpen(false);

    // Delay unmount so the slide-out transition can finish. Timer id is
    // tracked in a ref so a rapid re-open can clear it.
    closeTimeoutRef.current = setTimeout(() => {
      setIsDrawerMounted(false);
      setSelectedRole(null);
      closeTimeoutRef.current = null;
    }, DRAWER_TRANSITION_MS);
  };

  useEffect(() => {
    if (selectedRoleId && selectedRoleId !== "") {
      openDrawerWithRole(selectedRoleId);
    }
    // Intentionally not depending on openDrawerWithRole; it captures fresh
    // state on each render and adding it would loop.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedRoleId]);

  useEffect(() => {
    if (!job) router.back();
  }, [job, router]);

  const toggleSave = () => setSaved((s) => !s);

  const handleShare = async () => {
    const url = typeof window !== "undefined" ? window.location.href : "";
    if (!url) return;
    try {
      // navigator.clipboard requires a secure context and can throw on
      // permission denial. Wrap so the unhandled promise rejection doesn't
      // silently swallow the failure.
      await navigator.clipboard.writeText(url);
      toast.success("Link copied to clipboard");
    } catch (err) {
      console.error("clipboard.writeText failed", err);
      toast.error("Could not copy link. Please copy it from the address bar.");
    }
  };

  const formatDate = (dateString: string) =>
    new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });

  return (
    <div className="fixed inset-0 bg-white z-50 overflow-y-auto text-zinc-900 selection:bg-emerald-100 selection:text-emerald-900">

      {/* Header */}
      <div className="sticky top-0 z-80 bg-white/80 backdrop-blur-md border-b border-zinc-200 z-10 transition-all duration-200">
        <div className="max-w-5xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Button
                onClick={toggleSave}
                variant="outline"
                className={`rounded-full h-9 px-4 text-xs font-semibold border-zinc-200 hover:bg-zinc-50 hover:text-zinc-900 transition-colors ${saved ? "text-rose-500 border-rose-100 bg-rose-50 hover:bg-rose-100" : "text-zinc-600"}`}
                aria-label={saved ? "Unsave job" : "Save job"}
              >
                <Heart className={`w-3.5 h-3.5 mr-2 ${saved ? "fill-current" : ""}`} />
                {saved ? "Saved" : "Save Job"}
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">

        {/* Project Header Card */}
        <div className="bg-white rounded-[24px] border border-zinc-200 p-6 md:p-8 shadow-sm mb-12 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-zinc-50 rounded-full -translate-y-1/2 translate-x-1/2 opacity-50 pointer-events-none" />

          <div className="flex flex-col md:flex-row gap-8 relative z-10">
            {/* Poster */}
            <div className="w-full md:w-[240px] shrink-0">
              <div className="aspect-[2/3] rounded-xl overflow-hidden shadow-lg border border-zinc-200 relative group">
                {posterImage ? (
                  <Image
                    src={posterImage}
                    alt={projectTitle}
                    fill
                    // 240px matches the poster's md width; 100vw covers the
                    // sub-md stacked layout. Without sizes, next/image warns
                    // and requests the largest available variant.
                    sizes="(max-width: 768px) 100vw, 240px"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                ) : (
                  <div className="w-full h-full bg-zinc-100 flex items-center justify-center">
                    <Film className="w-12 h-12 text-zinc-300" />
                  </div>
                )}
              </div>
              <div className="mt-4 md:hidden">
                <Button className="w-full rounded-full bg-zinc-900 text-white font-bold h-11">Apply Now</Button>
              </div>
            </div>

            {/* Details */}
            <div className="flex-1 min-w-0 flex flex-col h-full">
              <div className="mb-3">
                <h1 className="md:text-4xl lg:text-5xl font-bold text-zinc-900 tracking-tight leading-[1.1] mb-1.5 text-[36px]">
                  {projectTitle}
                </h1>

                <div className="flex items-center gap-2 text-sm text-zinc-500 font-medium mb-3 flex-wrap">
                  <div className="flex items-center gap-2">
                    <Building className="w-4 h-4 text-zinc-400" />
                    <span>
                      {projectSetup?.production_details?.registered_name ||
                        projectSetup?.production_details?.brand_name ||
                        producerName ||
                        "Production House"}
                    </span>
                    {/* Only render the "Est. YYYY" badge when we have a real
                        founded_year on production_details. Previously we
                        rendered the row's created_at year, which is when the
                        audition record was inserted, not when the studio
                        was established. */}
                    {foundedYear && (
                      <>
                        <span className="w-1 h-1 rounded-full bg-zinc-300 mx-1" />
                        <span className="text-zinc-400">Est. {foundedYear}</span>
                      </>
                    )}
                  </div>
                </div>

                {/* Type / Director / Producer / Location */}
                <div className="flex flex-wrap gap-y-2 gap-x-8 border-y border-zinc-100 py-2.5">
                  <div>
                    <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-0.5">Project Type</span>
                    <span className="text-sm font-bold text-zinc-900">{projectType || "-"}</span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-0.5">Director</span>
                    <span className="text-sm font-bold text-zinc-900">{directorName || "TBA"}</span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-0.5">Producer</span>
                    <span className="text-sm font-bold text-zinc-900">{producerName || "TBA"}</span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-0.5">Location</span>
                    <div className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-zinc-400" />
                      <span className="text-sm font-bold text-zinc-900">{locationLabel || getLocation(job) || "TBA"}</span>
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
                  {projectDescription || "No description available."}
                </p>
              </div>

              {/* Metadata Grid */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-auto border-t border-zinc-100 pt-3">
                <div>
                  <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                    <Clapperboard className="w-3 h-3" /> Film Industry
                  </h4>
                  <p className="text-sm font-bold text-zinc-900  text-[14px]">
                    {industry.length > 0 ? industry.join(", ") : "-"}
                  </p>
                </div>
                <div>
                  <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                    <Mic className="w-3 h-3" /> Language
                  </h4>
                  <p className="font-bold text-zinc-900 leading-tight text-[14px]">
                    {language.length > 0 ? language.join(", ") : "-"}
                  </p>
                </div>
                <div>
                  <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                    <Film className="w-3 h-3" /> Genre
                  </h4>
                  <p className="font-bold text-zinc-900 leading-tight text-[14px]">
                    {job?.category?.map((c: string) => c).join(", ") || "-"}
                  </p>
                </div>
                <div>
                  <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                    <CheckCircle className="w-3 h-3" /> Status
                  </h4>
                  {/* Hide the badge when we don't have a status instead of
                      defaulting to "Shooting" (a misleading claim). */}
                  {filmStatus ? (
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-700">
                      {filmStatus}
                    </span>
                  ) : (
                    <span className="text-sm font-bold text-zinc-400">Status TBD</span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Roles Header Bar */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8 border border-zinc-200 rounded-2xl p-6 bg-white shadow-sm">
          <div>
            <h2 className="text-2xl font-bold text-zinc-800 tracking-tight flex items-center gap-3">
              <Users className="w-6 h-6 text-zinc-500" />
              Roles in this project
              <span className="ml-2 inline-flex items-center justify-center px-2.5 py-0.5 rounded-full bg-zinc-50 text-zinc-500 text-sm font-medium border border-zinc-200">
                {auditions.length}
              </span>
            </h2>
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 mt-2">
              <p className="text-sm text-zinc-500 font-medium">Select a role below to view full details and requirements.</p>
              {auditions[0]?.audition_start_date && (
                <>
                  <div className="hidden sm:block w-1 h-1 rounded-full bg-zinc-300" />
                  <div className="flex items-center gap-1.5 text-xs text-zinc-400 font-medium">
                    Published {formatDate(auditions[0].audition_start_date)}
                  </div>
                </>
              )}
            </div>
          </div>

          <div className="hidden md:flex items-center gap-2 self-start">
            <Button
              onClick={toggleSave}
              variant="outline"
              className="rounded-full h-9 px-4 text-sm font-medium text-zinc-600 border-zinc-200 hover:bg-zinc-50 hover:text-zinc-900 hover:border-zinc-300 transition-all shadow-sm"
              aria-label={saved ? "Unsave job" : "Save job"}
            >
              <Bookmark className="w-4 h-4 mr-2" /> Save
            </Button>
          </div>
        </div>

        {/* Roles List */}
        <div className="space-y-4">
          {auditions.map((role: any) => {
            const roleTitle = role.title || role.role_category?.name || role.subdepartment?.name || role.type || "Untitled Role";
            const roleType = role.type || role.subdepartment?.name || "";
            const genderLabel = Array.isArray(role?.gender_role)
              ? role?.gender_role.map((g: any) => g?.name || g).filter(Boolean).join(", ")
              : role?.gender || "";
            const ageLabel = role.age_from && role.age_to ? `${role.age_from}-${role.age_to} yrs` : "";
            const payAmount = formatRupeeAmount(role.payment?.total_amount);
            // Only show a per-unit label when the API actually provides one.
            // Defaulting to "Per Day" invented information the producer
            // hadn't confirmed.
            const payPer = role.payment?.rate_per || "";
            const isActive = isDrawerOpen && selectedRole === role.id;

            return (
              <div
                key={role.id}
                className={`rounded-[24px] transition-all duration-300 bg-white border group overflow-hidden ${isActive ? "border-zinc-800 shadow-2xl ring-1 ring-zinc-900/5" : "border-zinc-200 hover:border-zinc-300 hover:shadow-lg"}`}
              >
                <div className="flex flex-col md:flex-row relative overflow-hidden">
                  {/* Status Strip */}
                  <div className={`absolute left-0 top-0 w-full h-1.5 md:w-1.5 md:h-full transition-colors duration-300 ${isActive ? "bg-zinc-800" : "bg-zinc-200 group-hover:bg-zinc-300"}`} />

                  {/* Main Content */}
                  <div className="flex-1 p-6 md:pl-8">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-3 flex-wrap">
                          <h4 className="text-xl font-bold text-zinc-800 tracking-tight">{roleTitle}</h4>
                          {role?.role_category?.name && (
                            <Badge variant="secondary" className="bg-blue-50 text-blue-700 border-blue-200 font-medium px-2.5 rounded-md">
                              {role?.role_category?.name}
                            </Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-3 text-sm text-zinc-500 font-medium flex-wrap">
                          {genderLabel && <span>{genderLabel}</span>}
                          {genderLabel && ageLabel && <span className="w-1 h-1 rounded-full bg-zinc-300" />}
                          {ageLabel && <span>{ageLabel}</span>}
                          {role.num_of_opening != null && (
                            <>
                              {(genderLabel || ageLabel) && <span className="w-1 h-1 rounded-full bg-zinc-300" />}
                              <span className="flex items-center gap-1.5">
                                <Users className="w-3.5 h-3.5 text-zinc-400" />
                                {role.num_of_opening} Opening{role.num_of_opening !== 1 ? "s" : ""}
                              </span>
                            </>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-5 mt-4 md:mt-0">
                        {payAmount && (
                          <div className="text-right hidden md:block">
                            <span className="block text-lg font-bold text-zinc-800 leading-none">{payAmount}</span>
                            {payPer && (
                              <span className="block text-[11px] font-bold text-zinc-400 uppercase tracking-wider mt-1">{payPer}</span>
                            )}
                          </div>
                        )}

                        <div className="flex items-center gap-3">
                          <Button
                            className="h-10 rounded-full bg-zinc-800 hover:bg-zinc-700 text-white font-bold px-6 shadow-sm disabled:opacity-70"
                            onClick={() => openDrawerWithRole(role.id)}
                            // The backend enforces the plan's audition cap; this
                            // stops the user filling in a form only to be refused.
                            disabled={isLoadingRole === role.id || auditionCapReached}
                            title={auditionCapReached ? "You have used every audition application on your plan" : undefined}
                          >
                            {isLoadingRole === role.id ? (
                              <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Loading...</>
                            ) : auditionCapReached ? (
                              "Limit reached"
                            ) : (
                              "Apply Now"
                            )}
                          </Button>
                          <button
                            onClick={() => openDrawerWithRole(role.id)}
                            disabled={isLoadingRole === role.id}
                            className="w-10 h-10 rounded-full flex items-center justify-center border bg-white border-zinc-200 text-zinc-400 hover:border-zinc-300 hover:text-zinc-600 transition-all duration-300 disabled:opacity-50"
                            aria-label={`View role ${roleTitle}`}
                          >
                            {isLoadingRole === role.id
                              ? <Loader2 className="w-4 h-4 animate-spin" />
                              : <ArrowRight className="w-5 h-5" />}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Role Details Side Drawer */}
      {isDrawerMounted && (
        <>
          <div
            onClick={closeDrawer}
            className={`fixed inset-0 bg-zinc-900/20 backdrop-blur-sm z-40 transition-opacity duration-300 ${isDrawerOpen ? "opacity-100" : "opacity-0"}`}
          />
          <div
            className={`fixed inset-y-0 right-0 z-50 ${DRAWER_WIDTH_CLASS} bg-white shadow-2xl transition-transform duration-300 ${isDrawerOpen ? "translate-x-0" : "translate-x-full"}`}
          >
            <RoleDetailsDrawer
              setSelectedRole={closeDrawer}
              role={selectedRoleData}
              job={job}
              isLoading={isLoadingRole !== null}
              applicationStep={applicationStep}
              handleShare={handleShare}
            />
          </div>
        </>
      )}
    </div>
  );
}
