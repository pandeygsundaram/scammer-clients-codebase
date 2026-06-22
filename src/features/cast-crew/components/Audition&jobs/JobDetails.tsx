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
} from "lucide-react";
import RoleDetailsDrawer from "./RoleDetailsDrawer";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { getLocation } from "@/hooks/cast-crew/hooks";
import { api } from "@/lib/api/client";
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
  const auditions = job.audition_role;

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
    const res: any = auditions.find((el: any) => el.id === roleId);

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
    <div className="fixed inset-0 bg-white z-50 overflow-y-auto text-zinc-900">
      {/* Header */}
      <div className="sticky top-0 bg-white/80 backdrop-blur-md border-b border-zinc-200 z-40 transition-all duration-200">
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
                {job?.audition_role?.[0]?.audition_end_date && (
                  <>
                    Expires{" "}
                    <span className="text-zinc-900 ml-1 font-semibold">
                      {formatDate(job.audition_role[0].audition_end_date)}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
        {/* Background decoration */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-zinc-50 rounded-full -translate-y-1/2 translate-x-1/2 opacity-50 pointer-events-none" />
        <div className="flex flex-col md:flex-row gap-8 relative z-10">
          {/* Poster */}
          <div className="w-full md:w-60 shrink-0">
            <div className="aspect-2/3 rounded-xl overflow-hidden shadow-lg border border-zinc-200 relative group">
              {job?.image && (
                <Image
                  src={job?.image}
                  alt={"Project Poster"}
                  fill
                  className="w-full h-full object-cover transition-transform duration-700 group-hover/poster:scale-105"
                />
              )}
              {/* <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors" /> */}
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
                {job.movie?.title}
              </h1>

              <div className="flex items-center gap-2 text-sm text-zinc-500 font-medium mb-3 flex-wrap">
                <div className="flex items-center gap-2">
                  <Building className="w-4 h-4 text-zinc-400" />
                  <span>{job.production_details?.registered_name || job.production_details?.brand_name || job.producer_name || "Production Company"}</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-y-2 gap-x-8 border-y border-zinc-100 py-2.5">
                <div>
                  <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-0.5">
                    Project Type
                  </span>
                  <span className="text-sm font-bold text-zinc-900">
                    {job.project_type || "N/A"}
                  </span>
                </div>
                {job?.director_name && (
                  <div>
                    <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-0.5">
                      Director
                    </span>
                    <span className="text-sm font-bold text-zinc-900">
                      {job?.director_name}
                    </span>
                  </div>
                )}
                {job?.producer_name && (
                  <div>
                    <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-0.5">
                      Producer
                    </span>
                    <span className="text-sm font-bold text-zinc-900">
                      {job?.producer_name}
                    </span>
                  </div>
                )}
                <div>
                  <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-0.5">
                    Location
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-bold text-zinc-900">
                      {getLocation(job)}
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
                {job.description
                  ? job.description
                  : "No description available."}
              </p>
            </div>

            {/* Metadata Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-auto border-t border-zinc-100 pt-3">
              {/* {job.film_industry && job.film_industry.length > 0 && ( */}
              <div>
                <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                  <Clapperboard className="w-3 h-3" /> Film Industry
                </h4>
                <p className="text-sm font-bold text-zinc-900 truncate text-[14px]">
                  {Array.isArray(job.film_industry)
                    ? job.film_industry.map((i: any) => i.name || i).join(", ")
                    : job.film_industry}
                </p>
              </div>
              {/* )} */}
              {job.language && job.language.length > 0 && (
                <div>
                  <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                    <Mic className="w-3 h-3" /> Language
                  </h4>
                  <p className="font-bold text-zinc-900 leading-tight text-[14px]">
                    {job.language.map((l: any) => l.name || l).join(", ")}
                  </p>
                </div>
              )}
              {job.category && job.category.length > 0 && (
                <div>
                  <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                    <Film className="w-3 h-3" /> Category
                  </h4>

                  <p className="font-bold text-zinc-900 leading-tight text-[14px]">
                    {job.category?.map((c: any) => c.name || c).join(", ")}
                  </p>
                </div>
              )}
              {job.status && (
                <div>
                  <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                    <CheckCircle className="w-3 h-3" /> Status
                  </h4>
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-700 capitalize">
                    {job.status}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Action Bar (Desktop) & Roles Header */}
      <div className="flex flex-col max-w-5xl mx-auto sm:px-6 px-4 py-4 md:flex-row md:items-end justify-between border border-zinc-200 rounded-2xl bg-white shadow-sm">
        <div>
          <h2 className="text-2xl font-bold text-zinc-800 tracking-tight flex items-center gap-3">
            <Users className="w-6 h-6 text-zinc-500" />
            Roles in this project
            <div className="ml-1 inline-flex items-center bg-blue-50 justify-center px-2.5 rounded-full py-0.5 text-blue-500 text-sm font-semibold border border-blue-200">
              <p>{job?.audition_role?.length}</p>
            </div>
          </h2>
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 mt-2">
            <p className="text-sm text-zinc-500 font-mediu?m">
              Select a role below to view full details and requirements.
            </p>
          </div>
        </div>

        <div className="items-center gap-2 hidden md:flex self-start">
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
      {/* ROLES LIST */}
      <div className="space-y-4 max-w-5xl mx-auto px-4 sm:px-6 py-10">
        {job?.audition_role?.map((role: any) => {
          return (
            <div
              key={role.id}
              className={`rounded-3xl transition-all duration-300 bg-white border group overflow-hidden ${isDrawerOpen ? "border-zinc-500 shadow-2xl ring-1 ring-zinc-900/5" : "border-zinc-200 hover:border-zinc-300 hover:shadow-lg"}`}
            >
              <div className="flex flex-col md:flex-row relative overflow-hidden group">
                {/* Status Strip */}
                <div
                  className={`absolute left-0 top-0 w-full h-1.5 md:w-1.5 md:h-full transition-colors duration-300 ${isDrawerOpen ? "bg-zinc-500" : "bg-zinc-200 group-hover:bg-zinc-300"}`}
                />

                {/* Main Content */}
                <div className="flex-1 p-6 md:pl-8">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-3">
                        <h4 className="text-xl font-bold text-zinc-800 tracking-tight">
                          {role.title || role.role_category?.name || role.type || "Untitled Role"}
                        </h4>
                        <Badge
                          variant="secondary"
                          className="bg-blue-50 text-blue-700 border-blue-200 font-medium px-2.5 rounded-md"
                        >
                          {role.type}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-3 text-sm text-zinc-500 font-medium">
                        <span className="flex items-center gap-1.5">
                          <Users className="w-3.5 h-3.5 text-zinc-400" />{" "}
                          {role.num_of_opening} Opening
                          {role.num_of_opening !== 1 ? "s" : ""}
                        </span>
                        {role.subdepartment && (
                          <>
                            <span className="w-1 h-1 rounded-full bg-zinc-300" />
                            <span>{role.subdepartment.name}</span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-5 mt-4 md:mt-0">
                      {role.payment?.total_amount && (
                        <div className="text-right hidden md:block">
                          <span className="block text-lg font-bold text-zinc-800 leading-none">
                            ₹
                            {parseFloat(
                              role.payment.total_amount,
                            ).toLocaleString()}
                          </span>
                          <span className="block text-[11px] font-bold text-zinc-400 uppercase tracking-wider mt-1">
                            {role.payment.rate_per || "Total Pay"}
                          </span>
                        </div>
                      )}

                      <div
                        // onClick={() => setExpandedRoles((pre) => !pre)}
                        onClick={() => openDrawerWithRole(role.id)}
                        className="flex items-center gap-3"
                      >
                        <Button
                          className="h-10 rounded-full bg-zinc-800 hover:bg-zinc-700 text-white font-bold px-6 shadow-sm"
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
                          className="w-10 h-10 rounded-full flex items-center justify-center border bg-white border-zinc-200 text-zinc-400 hover:border-zinc-300 hover:text-zinc-600 transition-all duration-300"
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

