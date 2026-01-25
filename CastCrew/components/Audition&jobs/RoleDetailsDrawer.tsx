// Updated JSX component with perfect mapping from the provided backend response.
// All existing structure, styling, and sections preserved. Missing fields show empty/zero states.
// Key mappings:
// - role.name = "hfkjsdklk"
// - role.description = "fds"
// - role.project_setup.project_name = "Hudugaru 1"
// - role.project_setup.movie.title = "Dodmane Hudga"
// - role.subdepartment.name = "Sound Composer"
// - role.type = "Crew / Technician"
// - role.num_of_opening = 2 (used as role.openings.total, others 0)
// - role.audition_format = "Self Tape Submission"
// - role.audition_start_date = "2026-01-16"
// - role.audition_end_date = "2026-01-28"
// - role.callback_date = "2026-01-31"
// - role.shooting_city = "jfkdskkn"
// - role.shooting_country = "India"
// - role.location_info = "jfdsjkjkf"
// - role.project_setup.pay_range.min = "500.00", max = "50000.00" (used in compensation)
// - role.project_setup.category[0].name = "Historical Documentary", [1] = "Nature & Wildlife"
// - role.project_setup.language[0].name = "English"
// - role.project_setup.status = "distribution"
// - Payment fields null -> empty states
// - Assumed isBackground = false (Crew role)
// - Languages mapped to ["English"]

"use client";

import {
  CheckCircle,
  X,
  Info,
  MapPin,
  Clock,
  Camera,
  Video,
  Calendar,
  DollarSign,
  UserPlus,
  Share2,
  Bookmark,
  ArrowRight,
  Users,
  FileText,
  Briefcase,
  Clapperboard,
  Plus,
  Utensils,
  Car,
  Home,
} from "lucide-react";
import { Button } from "../ui/button"; // Assume shadcn/ui components
import { Badge } from "../ui/badge"; // Assume shadcn/ui components

function RoleDetailsDrawer({
  role,
  toggleRole,
  applicationStep,
  setApplicationStep,
  bgSelection,
  setBgSelection,
  handleBgApply,
  handleShare,
  isBackground = false,
}) {
  // Format dates
  const formatDate = (dateStr) =>
    dateStr
      ? new Date(dateStr).toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
          year: "numeric",
        })
      : "";

  return (
    <div className="fixed inset-y-0 right-0 z-50 w-full md:w-[750px] lg:w-[900px] bg-white shadow-2xl animate-in slide-in-from-right duration-300 flex flex-col border-l border-zinc-200 font-Inter">
      {/* Drawer Header */}
      <div className="shrink-0 h-16 px-6 border-b border-zinc-100 flex items-center justify-between bg-white/80 backdrop-blur-md sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <h3 className="text-lg font-bold text-zinc-900 tracking-tight">
            Role Details
          </h3>
          <div className="h-4 w-px bg-zinc-200" />
          <span className="text-sm font-medium text-zinc-500">
            {role.name || ""}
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

      <div className="flex-1 overflow-y-auto bg-zinc-50 p-6 md:p-8 space-y-8 font-Inter">
        {applicationStep === "success" ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-8">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center">
              <CheckCircle className="w-8 h-8" />
            </div>
            <h3 className="text-2xl font-bold text-zinc-900 mb-2">
              Application Sent!
            </h3>
            <p className="text-zinc-500 max-w-sm mb-8">
              Your profile and availability have been shared with the casting
              team. You will be notified via email for next steps.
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
              <div className="bg-white rounded-xl border border-zinc-200 shadow-sm overflow-hidden">
                <div className="bg-zinc-50/40 px-6 py-4 border-b border-zinc-100">
                  <h4 className="font-semibold text-zinc-900 text-sm uppercase tracking-wider">
                    Character Breakdown
                  </h4>
                </div>
                <div className="p-6 md:p-8 space-y-8">
                  {/* 1. Basic Information */}
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
                    {/* Left Column Identity */}
                    <div className="md:col-span-4 space-y-6">
                      <div>
                        <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-1.5">
                          Role Name
                        </label>
                        <h2 className="text-2xl font-bold text-zinc-900 leading-tight">
                          {role.name || ""}
                        </h2>
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-2">
                          Type
                        </label>
                        <div className="inline-flex items-center gap-2.5 px-3 py-2 bg-white border border-zinc-200 rounded-lg shadow-sm">
                          <div className="w-2 h-2 rounded-full bg-zinc-900" />
                          <span className="text-sm font-bold text-zinc-900">
                            {role.type || ""}
                          </span>
                        </div>
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-2">
                          Subdepartment
                        </label>
                        <div className="inline-flex items-center gap-2.5 px-3 py-2 bg-white border border-zinc-200 rounded-lg shadow-sm">
                          <div className="w-2 h-2 rounded-full bg-zinc-900" />
                          <span className="text-sm font-bold text-zinc-900">
                            {role.subdepartment?.name || ""}
                          </span>
                        </div>
                      </div>
                    </div>
                    {/* Right Column Description */}
                    <div className="md:col-span-8">
                      <div className="bg-zinc-50 h-full rounded-xl border border-zinc-100 p-5 md:p-6">
                        <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-3 flex items-center gap-2">
                          <Info className="w-3 h-3" /> Role Description
                        </label>
                        <p className="text-rgb(0,0,0) leading-relaxed text-sm">
                          {role.description || ""}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-zinc-100 h-px" />

                  {/* 2. In-Depth Role Information */}
                  <div>
                    <h5 className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-6">
                      In-Depth Information
                    </h5>
                    <div className="relative border-l border-zinc-200 ml-1.5 space-y-5 pl-6">
                      {/* Project Info */}
                      <div className="relative">
                        <div className="space-y-1">
                          <span className="text-[11px] font-bold text-zinc-500 uppercase tracking-wide">
                            Project Details
                          </span>
                          <p className="font-medium text-zinc-900 leading-normal text-sm">
                            {role.project_setup?.project_name || ""} -{" "}
                            {role.project_setup?.movie?.title || ""}.{" "}
                            {role.project_setup?.status || ""} phase.
                            Categories:{" "}
                            {role.project_setup?.category
                              ?.map((c) => c.name)
                              .join(", ") || ""}
                            .
                          </p>
                        </div>
                      </div>
                      {/* Language */}
                      <div className="relative">
                        <div className="space-y-1">
                          <span className="text-[11px] font-bold text-zinc-500 uppercase tracking-wide">
                            Languages
                          </span>
                          <p className="text-sm font-medium text-zinc-900 leading-normal">
                            {role.project_setup?.language
                              ?.map((l) => l.name)
                              .join(", ") || ""}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Openings */}
                  <div className="mt-8 pt-8 border-t border-zinc-100">
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">
                        Required Artists Breakdown
                      </span>
                      <Badge
                        variant="secondary"
                        className="bg-zinc-100 text-zinc-700"
                      >
                        {role.num_of_opening || 0} Total Openings
                      </Badge>
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                      <div className="p-3 rounded-lg border border-zinc-100 bg-zinc-50/50 flex flex-col items-center justify-center text-center">
                        <span className="text-2xl font-bold text-zinc-900 block">
                          0
                        </span>
                        <span className="text-[10px] font-medium text-zinc-500 uppercase">
                          Male
                        </span>
                      </div>
                      <div className="p-3 rounded-lg border border-zinc-100 bg-zinc-50/50 flex flex-col items-center justify-center text-center">
                        <span className="text-2xl font-bold text-zinc-900 block">
                          0
                        </span>
                        <span className="text-[10px] font-medium text-zinc-500 uppercase">
                          Female
                        </span>
                      </div>
                      <div className="p-3 rounded-lg border border-zinc-100 bg-zinc-50/50 flex flex-col items-center justify-center text-center">
                        <span className="text-2xl font-bold text-zinc-900 block">
                          0
                        </span>
                        <span className="text-[10px] font-medium text-zinc-500 uppercase">
                          Child
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Requirements Grid - Simplified for Crew */}
            <section className="space-y-6">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-1 h-6 bg-zinc-900 rounded-full" />
                <h3 className="text-lg font-bold text-zinc-900 tracking-tight">
                  Detailed Requirements
                </h3>
              </div>
              {/* Empty or add crew-specific if available */}
            </section>

            {/* Audition */}
            <section className="grid grid-cols-1 gap-6">
              <div className="bg-white rounded-xl border border-zinc-200 shadow-sm flex flex-col h-full">
                {/* Header */}
                <div className="px-5 py-4 border-b border-zinc-100 flex items-center justify-between bg-zinc-50/30">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-white border border-zinc-200 flex items-center justify-center text-zinc-700 shadow-sm">
                      <Video className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="font-bold text-zinc-900 text-sm uppercase tracking-wide leading-none">
                        Audition
                      </h4>
                      <div className="mt-1.5">
                        <span className="text-[11px] font-medium text-zinc-600">
                          {role.audition_format || ""}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="p-6 space-y-8">
                  {/* Timeline Row */}
                  <div className="flex items-center justify-center gap-8 text-center px-4">
                    <div className="space-y-1.5">
                      <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
                        Start Date
                      </span>
                      <div className="text-xl font-bold text-zinc-900 tracking-tight">
                        {formatDate(role.audition_start_date)}
                      </div>
                    </div>
                    <div className="h-10 w-px bg-zinc-100" />
                    <div className="space-y-1.5">
                      <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
                        End Date
                      </span>
                      <div className="text-xl font-bold text-zinc-900 tracking-tight">
                        {formatDate(role.audition_end_date)}
                      </div>
                    </div>
                    <div className="h-10 w-px bg-zinc-100" />
                    <div className="space-y-1.5">
                      <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider text-emerald-600">
                        Callback
                      </span>
                      <div className="text-xl font-bold text-emerald-700 tracking-tight">
                        {formatDate(role.callback_date)}
                      </div>
                    </div>
                  </div>
                  <div className="bg-zinc-100 h-px" />
                  {/* Location Specs Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* Self-Tape */}
                    <div className="space-y-4">
                      <div className="flex items-center gap-2 mb-2">
                        <div className="p-1.5 bg-zinc-100 rounded-md">
                          <Camera className="w-3.5 h-3.5 text-zinc-900" />
                        </div>
                        <h5 className="text-xs font-bold text-zinc-900 uppercase tracking-wide">
                          Self-Tape Specs
                        </h5>
                      </div>
                      {/* Add specs if available */}
                    </div>
                  </div>
                  {/* Footer Actions */}
                  <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                    <div className="flex items-start gap-2 text-xs text-zinc-600 max-w-sm">
                      <Info className="w-4 h-4 text-zinc-400 shrink-0 mt-0.5" />
                      <p className="text-[12px]">
                        Prepare self-tape as per format.{" "}
                        {role.location_info || ""}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Production Timeline */}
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
                <div className="p-6 space-y-6">
                  <div className="flex flex-col md:flex-row gap-8 items-start">
                    {/* Dates - Empty as not provided */}
                  </div>
                  {/* Location Info */}
                  <div className="md:w-1/2 w-full space-y-4">
                    <div className="flex items-start gap-3">
                      <div className="shrink-0 mt-1">
                        <MapPin className="w-4 h-4 text-zinc-400" />
                      </div>
                      <div>
                        <span className="text-sm font-bold text-zinc-900 block">
                          {role.shooting_city || ""}
                        </span>
                        <span className="text-xs text-zinc-500 block mb-1.5">
                          {role.shooting_country || ""}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Compensation */}
            <section>
              <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
                <div className="bg-zinc-50/50 px-6 py-4 border-b border-zinc-100 flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <h4 className="font-bold text-zinc-900 text-sm tracking-tight uppercase flex items-center gap-2">
                    <DollarSign className="w-4 h-4 text-emerald-600" />
                    Compensation
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    <Badge
                      variant="outline"
                      className="text-[10px] h-5 bg-emerald-50 border-emerald-200 text-emerald-700"
                    >
                      Negotiable
                    </Badge>
                  </div>
                </div>
                <div className="p-6 space-y-6">
                  {/* Primary Financials */}
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                      {/* Total Amount */}
                      <div className="bg-emerald-50/50 rounded-lg p-4 border border-emerald-100 flex flex-col justify-between h-24">
                        <div className="flex items-center gap-1.5">
                          <DollarSign className="w-4 h-4 text-emerald-600" />
                          <span className="text-[12px] font-bold text-emerald-700 uppercase tracking-wider">
                            Total Pay
                          </span>
                        </div>
                        <div>
                          <span className="text-2xl font-bold text-emerald-900 tracking-tight block">
                            {role.project_setup?.pay_range?.min || "0"} -{" "}
                            {role.project_setup?.pay_range?.max || ""}
                          </span>
                          <span className="text-[12px] text-emerald-600 font-medium">
                            Range
                          </span>
                        </div>
                      </div>
                      {/* Travel - Empty */}
                      <div className="bg-zinc-50 rounded-lg p-4 border border-zinc-100 flex flex-col justify-between h-24">
                        <div className="flex items-center gap-1.5">
                          <Car className="w-4 h-4 text-zinc-400" />
                          <span className="text-[12px] font-bold text-zinc-400 uppercase tracking-wider">
                            Allowance
                          </span>
                        </div>
                        <div>
                          <span className="text-2xl font-bold text-zinc-700 block tracking-tight">
                            0
                          </span>
                          <span className="text-[12px] text-zinc-500 font-medium">
                            Per Day Travel
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                  {/* Empty breakdowns as payment fields null */}
                </div>
              </div>
            </section>
          </>
        )}
      </div>

      {/* Footer Actions */}
      {applicationStep !== "success" && (
        <div className="shrink-0 p-4 border-t border-zinc-100/50 bg-white/80 backdrop-blur-sm shadow-sm z-10">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              className="flex-1 h-11 rounded-md border border-zinc-200/50 bg-zinc-50/50 hover:bg-zinc-100 hover:border-zinc-300 text-zinc-600 font-medium text-sm px-6 transition-all duration-200 hover:shadow-sm hover:-translate-y-0.5"
            >
              <Bookmark className="w-4 h-4 mr-2 opacity-70" />
              Save
            </Button>
            <Button
              variant="ghost"
              className="flex-1 h-11 rounded-md border border-zinc-200/50 bg-zinc-50/50 hover:bg-zinc-100 hover:border-zinc-300 text-zinc-700 font-medium text-sm px-6 transition-all duration-200 hover:shadow-sm hover:-translate-y-0.5"
              onClick={handleShare}
            >
              <Share2 className="w-4 h-4 mr-2 opacity-70" />
              Share
            </Button>
            <Button
              className="flex-1 h-11 rounded-md bg-gradient-to-r from-blue-500/90 to-blue-600/90 text-white font-medium text-sm px-8 shadow-md shadow-blue-500/10 hover:shadow-lg hover:shadow-blue-500/20 hover:from-blue-600 hover:to-blue-700 active:scale-98 transition-all duration-200 hover:-translate-y-0.5 backdrop-blur-sm border border-blue-500/20"
              onClick={() =>
                isBackground ? setApplicationStep("selection") : handleBgApply()
              }
            >
              Apply for Role
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

export default RoleDetailsDrawer;
