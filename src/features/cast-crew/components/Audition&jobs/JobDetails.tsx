"use client";

import { useState, useEffect } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Heart,
  Share2,
  Users,
  CheckCircle,
  Mic,
  Building,
  FileText,
  Bookmark,
  ArrowRight,
  Clapperboard,
  Film,
  X,
  ChevronLeft,
  MapPin,
} from "lucide-react";
import RoleDetailsDrawer from "./RoleDetailsDrawer";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { getLocation } from "@/hooks/cast-crew/hooks";
import toast from "react-hot-toast";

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

export function JobDetailsPage({
  job,
  jobId,
  selectedRoleId,
}: JobDetailsPageProps) {
  const [selectedRole, setSelectedRole] = useState<string | null>(null);
  const [selectedRoleData, setSelectedRoleData] = useState<any>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [saved, setSaved] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isDrawerMounted, setIsDrawerMounted] = useState(false);
  const auditions = Array.isArray(job?.audition_role)
    ? job.audition_role
    : job
      ? [job]
      : [];
  const primaryRole = auditions[0] ?? job ?? {};
  const projectSetup = job?.project_setup ?? primaryRole?.project_setup ?? {};
  const projectTitle =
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
    "N/A";
  const filmStatus = projectSetup?.status ?? job?.status ?? "";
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
  const locationLabel = [
    primaryRole?.shooting_city?.name ?? primaryRole?.shooting_city,
    primaryRole?.city_shooting?.name ?? primaryRole?.city_shooting,
    primaryRole?.state_shooting?.name ?? primaryRole?.state_shooting,
    primaryRole?.shooting_country?.name ?? primaryRole?.shooting_country,
  ]
    .filter(Boolean)
    .join(", ");
  const projectDescription =
    primaryRole?.description ?? job?.description ?? projectSetup?.description ?? "";

  const budgetText = primaryRole?.payment?.total_amount
    ? `₹${parseFloat(primaryRole.payment.total_amount).toLocaleString()}`
    : "Negotiable";

  const [applicationStep, setApplicationStep] = useState<
    "details" | "selection" | "success"
  >("details");

  const [bgSelection, setBgSelection] = useState({
    male: 0,
    female: 0,
    child: 0,
  });

  // const fetchRoleDetails = async (roleId: string) => {
  //   try {
  //     const res = await api.getWithParams(
  //       "/audition-projects/audition-role-listing/",
  //       { role: roleId },
  //     );
  //     return res;
  //   } catch (err) {
  //     console.error("Failed to fetch role details", err);
  //     return null;
  //   }
  // };

  const openDrawerWithRole = async (roleId: string) => {
    if (!roleId) return;
    const params = new URLSearchParams(searchParams.toString());
    params.set("role", roleId);

    router.replace(`?${params.toString()}`, { scroll: false });
    const res: any =
      auditions.find((el: any) => el.id === roleId) ??
      (job?.id === roleId ? job : null);

    setSelectedRole(roleId);
    setSelectedRoleData(res);

    setIsDrawerMounted(true);
    requestAnimationFrame(() => {
      setIsDrawerOpen(true);
    });

    setApplicationStep("details");
    setBgSelection({ male: 0, female: 0, child: 0 });
  };

  // const handleCloseTab = () => {
  // };

  const handleCloseTab = () => {
    window.close();
    router.back(); // go to previous page
  };

  const closeDrawer = () => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("role");

    router.replace(`?${params.toString()}`, { scroll: false });
    setIsDrawerOpen(false);

    setTimeout(() => {
      setIsDrawerMounted(false);
      setSelectedRole(null);
    }, 300);
  };

  useEffect(() => {
    if (selectedRoleId && selectedRoleId !== "") {
      openDrawerWithRole(selectedRoleId);
    }
  }, [selectedRoleId]);

  useEffect(() => {
    if (!job) router.back();
  }, [job, router]);

  const toggleSave = () => setSaved((s) => !s);

  const handleShare = async () => {
    const url = window.location.href;
    // if (navigator.clipboard && window.isSecureContext) {
    //   try {
    //     await navigator.share({ title: "Job", url });
    //     return;
    //   } catch {}
    // }
    await navigator.clipboard.writeText(url);
    toast.success("Link copied to clipboard");
  };

  const handleBgApply = () => setApplicationStep("success");

  const formatDate = (dateString: string) =>
    new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });

  return (
    <div className="fixed inset-0 bg-white z-50 overflow-y-auto overflow-x-hidden text-zinc-900">
      {/* Header */}
      <div className="sticky top-0 z-40 border-b border-zinc-200 bg-white/80 backdrop-blur-md transition-all duration-200">
        <div className="max-w-5xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Button
                onClick={handleCloseTab}
                variant="ghost"
                className="rounded-full h-9 w-9 p-0 hover:bg-zinc-100 text-zinc-500 hover:text-zinc-900"
                title="Close tab"
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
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
                onClick={handleShare}
                variant="outline"
                className="rounded-full h-9 px-4 text-xs font-semibold text-zinc-600 border-zinc-200 hover:bg-zinc-50 hover:text-zinc-900 transition-colors"
              >
                <Share2 className="w-3.5 h-3.5 mr-2" />
                Share
              </Button>
            </div>
            <div className="flex items-center gap-3">
              <div className="text-xs font-medium text-zinc-400 uppercase tracking-wider hidden sm:block">
                {primaryRole?.audition_end_date && (
                  <>
                    Expires{" "}
                    <span className="text-zinc-900 ml-1 font-semibold">
                      {formatDate(primaryRole.audition_end_date)}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="relative mx-auto max-w-5xl overflow-x-hidden px-4 py-10 sm:px-6">
        <div className="absolute right-0 top-0 h-64 w-64 -translate-y-1/2 translate-x-1/3 rounded-full bg-zinc-50 opacity-50 pointer-events-none" />
        <div className="relative z-10 mb-12 overflow-hidden rounded-[24px] border border-zinc-200 bg-white p-6 shadow-sm md:p-8">
          <div className="flex flex-col gap-8 md:flex-row">
            <div className="w-full shrink-0 md:w-[240px]">
              <div className="group relative aspect-[2/3] overflow-hidden rounded-xl border border-zinc-200 shadow-lg">
              {posterImage && (
                <Image
                  src={posterImage}
                  alt={projectTitle}
                  fill
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
              )}
              </div>
              <div className="mt-4 md:hidden">
                <Button className="h-11 w-full rounded-full bg-zinc-900 font-bold text-white">
                  Apply Now
                </Button>
              </div>
            </div>

            <div className="flex min-w-0 flex-1 flex-col">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <h1 className="text-[24px] font-bold tracking-tight text-blue-600 sm:text-[28px]">
                    {projectTitle}
                  </h1>
                  <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2 text-[14px] text-zinc-500">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-0.5 font-semibold text-zinc-700">
                      <Building className="h-3.5 w-3.5 text-zinc-400" />
                      {projectSetup?.production_details?.registered_name ||
                        projectSetup?.production_details?.brand_name ||
                        producerName ||
                        "Production Company"}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-zinc-400" />
                      <span>{locationLabel || getLocation(job) || "No location details"}</span>
                    </span>
                  </div>
                </div>
                <div className="hidden shrink-0 items-center gap-2 text-zinc-400 md:flex">
                  <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full">
                    <Share2 className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full">
                    <Bookmark className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                {job.category?.map((category: any, index: number) => (
                  <Badge key={`${category?.name || category}-${index}`} variant="outline" className="rounded-md border-zinc-200 bg-white px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-zinc-800">
                    {category?.name || category}
                  </Badge>
                ))}
              </div>

              <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-[13px] text-zinc-500">
                <span>
                  <span className="font-semibold uppercase tracking-wide text-zinc-400">DIR:</span>{" "}
                  <span className="font-semibold text-zinc-700">{directorName || "TBA"}</span>
                </span>
                <span className="text-zinc-300">/</span>
                <span>
                  <span className="font-semibold uppercase tracking-wide text-zinc-400">PROD:</span>{" "}
                  <span className="font-semibold text-zinc-700">{producerName || "TBA"}</span>
                </span>
              </div>

              <p className="mt-3 line-clamp-2 text-[14px] leading-[1.45] text-zinc-600">
                {projectDescription || "No description available."}
              </p>

              <div className="mt-4 grid grid-cols-2 gap-0 border-t border-b border-zinc-100 py-3 text-center sm:grid-cols-4">
                <div className="px-2">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Film Industry</div>
                  <div className="mt-1 text-[13px] font-bold text-zinc-900">{industry.length > 0 ? industry.join(", ") : "N/A"}</div>
                </div>
                <div className="border-l border-zinc-100 px-2">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Language</div>
                  <div className="mt-1 text-[13px] font-bold text-zinc-900">{language.length > 0 ? language.join(", ") : "N/A"}</div>
                </div>
                <div className="border-l border-zinc-100 px-2">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Genre</div>
                  <div className="mt-1 text-[13px] font-bold text-zinc-900">{projectType}</div>
                </div>
                <div className="border-l border-zinc-100 px-2">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Status</div>
                  <div className="mt-1 inline-flex items-center rounded-full bg-emerald-100 px-2.5 py-0.5 text-[12px] font-semibold text-emerald-700 capitalize">
                    {filmStatus || "Shooting"}
                  </div>
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2 rounded-[18px] bg-white px-2 py-1">
                    <div className="rounded-xl bg-emerald-50 p-2 text-emerald-600">
                      <Clapperboard className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Budget</div>
                      <div className="text-[13px] font-bold text-zinc-900">{budgetText}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 rounded-[18px] bg-white px-2 py-1">
                    <div className="rounded-xl bg-blue-50 p-2 text-blue-600">
                      <Users className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Roles</div>
                      <div className="text-[13px] font-bold text-zinc-900">{production?.no_of_roles || roles.length || 0} Open</div>
                    </div>
                  </div>
                </div>
                <Link href={`/cast-crew/audition-jobs/${production.id}`} target="_blank" rel="noopener noreferrer" className="group inline-flex items-center gap-1 text-[14px] font-semibold text-zinc-600 transition-colors hover:text-zinc-900">
                  View Details
                  <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto flex max-w-5xl flex-col justify-between gap-4 rounded-2xl border border-zinc-200 bg-white px-5 py-4 shadow-sm sm:px-6 md:flex-row md:items-center">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="flex items-center gap-3 text-2xl font-bold tracking-tight text-zinc-800">
              <Users className="h-6 w-6 text-zinc-500" />
              Roles in this project
            </h2>
            <div className="inline-flex items-center justify-center rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-sm font-semibold text-blue-500">
              {auditions.length}
            </div>
          </div>
          <p className="mt-2 text-sm text-zinc-500">
            Select a role below to view full details and requirements.
          </p>
        </div>

        <div className="hidden items-center gap-2 md:flex md:self-start">
          <Button
            onClick={toggleSave}
            variant="outline"
            className="rounded-full h-9 px-4 text-sm font-medium text-zinc-600 border-zinc-200 hover:bg-zinc-50 hover:text-zinc-900 hover:border-zinc-300 transition-all shadow-sm"
          >
            <Bookmark className="w-4 h-4 mr-2" /> Save
          </Button>
          <Button
            onClick={handleShare}
            variant="outline"
            className="rounded-full h-9 px-4 text-sm font-medium text-zinc-600 border-zinc-200 hover:bg-zinc-50 hover:text-zinc-900 hover:border-zinc-300 transition-all shadow-sm"
          >
            <Share2 className="w-4 h-4 mr-2" /> Share
          </Button>
        </div>
      </div>
      <div className="mx-auto max-w-5xl space-y-4 px-4 py-10 sm:px-6">
        {auditions.map((role: any) => {
          return (
            <div
              key={role.id}
              className={`group overflow-hidden rounded-3xl border bg-white transition-all duration-300 ${isDrawerOpen ? "border-zinc-500 shadow-2xl ring-1 ring-zinc-900/5" : "border-zinc-200 hover:border-zinc-300 hover:shadow-lg"}`}
            >
              <div className="relative flex flex-col overflow-hidden md:flex-row md:items-center">
                {/* Status Strip */}
                <div
                  className={`absolute left-0 top-0 w-full h-1.5 md:w-1.5 md:h-full transition-colors duration-300 ${isDrawerOpen ? "bg-zinc-500" : "bg-zinc-200 group-hover:bg-zinc-300"}`}
                />

                {/* Main Content */}
                <div className="min-w-0 flex-1 px-6 py-5 md:pl-8">
                  <div className="flex min-w-0 flex-col gap-5 md:flex-row md:items-center md:justify-between">
                    <div className="min-w-0 space-y-1.5">
                      <div className="flex min-w-0 flex-wrap items-center gap-3">
                        <h4 className="min-w-0 break-words text-[18px] font-bold tracking-tight text-zinc-800 sm:text-[20px]">
                          {role.title || role.role_category?.name || role.type || "Untitled Role"}
                        </h4>
                        <Badge
                          variant="secondary"
                          className="rounded-md border-blue-200 bg-blue-50 px-2.5 font-medium text-blue-700"
                        >
                          {role.type}
                        </Badge>
                      </div>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] font-medium text-zinc-500">
                        <span className="inline-flex min-w-0 items-center gap-1.5">
                          <Users className="w-3.5 h-3.5 text-zinc-400" />{" "}
                          {role.num_of_opening} Opening
                          {role.num_of_opening !== 1 ? "s" : ""}
                        </span>
                        {role.subdepartment && (
                          <>
                            <span className="w-1 h-1 rounded-full bg-zinc-300" />
                            <span className="min-w-0 break-words">{role.subdepartment.name}</span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-3 md:ml-4 md:mt-0">
                      {role.payment?.total_amount && (
                        <div className="text-right hidden md:block">
                          <span className="block text-[16px] font-bold leading-none text-zinc-800">
                            ₹
                            {parseFloat(
                              role.payment.total_amount,
                            ).toLocaleString()}
                          </span>
                          <span className="mt-1 block text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                            {role.payment.rate_per || "Total Pay"}
                          </span>
                        </div>
                      )}

                      <div
                        // onClick={() => setExpandedRoles((pre) => !pre)}
                        onClick={() => openDrawerWithRole(role.id)}
                        className="flex items-center gap-2.5"
                      >
                        <Button
                          className="h-10 rounded-full bg-zinc-800 px-6 font-bold text-white shadow-sm hover:bg-zinc-700"
                          onClick={() => openDrawerWithRole(role.id)}
                        >
                          Apply Now
                        </Button>
                        <button
                          onClick={() => {
                            // setExpandedRoles((pre) => !pre);
                            setSelectedRole(role.id);
                            // toggleRole(role.id);
                          }}
                          className="flex h-10 w-10 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-400 transition-all duration-300 hover:border-zinc-300 hover:text-zinc-600"
                        >
                          <ArrowRight className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {isDrawerMounted && (
                <>
                  {/* Backdrop */}
                  <div
                    onClick={closeDrawer}
                    className={`fixed inset-0 bg-black/20 z-40 transition-opacity duration-300 ${
                      isDrawerOpen ? "opacity-100" : "opacity-0"
                    }`}
                  />

                  {/* Drawer */}
                  <div
                    className={`fixed inset-y-0 right-0 z-50 w-full sm:w-[420px] md:w-[480px] bg-white shadow-2xl transition-transform duration-300 cubic-bezier(0.22, 1, 0.36, 1) ${
                      isDrawerOpen ? "translate-x-0" : "translate-x-full"
                    }`}
                  >
                    <RoleDetailsDrawer
                      setSelectedRole={closeDrawer}
                      role={selectedRoleData}
                      job={job}
                      applicationStep={applicationStep}
                      setApplicationStep={setApplicationStep}
                      bgSelection={bgSelection}
                      setBgSelection={setBgSelection}
                      handleBgApply={handleBgApply}
                      handleShare={handleShare}
                    />
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

