"use client";

import {
  CheckCircle,
  X,
  ArrowLeft,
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
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { getLocation } from "@/hooks/cast-crew/hooks";
import { ActionButton } from "@/components/ActionButton";
import { ApplyJobDialog } from "./ApplyJobDialog";
import { useEffect, useState } from "react";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import { useCastCrewStore } from "@/store/useCastCrewStore";

type SetViewMode = React.Dispatch<React.SetStateAction<boolean>>;

type RoleDetailsDrawerProps = {
  setSelectedRole?: any;
  onClose?: () => void;
  job?: any;
  role?: any;
  viewMode?: boolean;
  isLoading?: boolean;
  layoutMode?: "drawer" | "page";

  applicationStep?: any;
  setApplicationStep?: any;
  bgSelection?: any;
  setBgSelection?: any;

  handleBgApply?: () => void;
  handleShare?: () => void;

  setViewMode?: SetViewMode;
  isBackground?: boolean;
};

function RoleDetailsDrawer({
  setSelectedRole,
  onClose,
  job,
  role,
  applicationStep,
  setApplicationStep,
  bgSelection,
  setBgSelection,
  viewMode,
  handleBgApply,
  handleShare,
  isBackground = false,
  isLoading = false,
  setViewMode,
  layoutMode = "drawer",
}: RoleDetailsDrawerProps) {
  const [apply, setApply] = useState<boolean>(false);
  const character = role?.character || {};
  const physical = role?.physical_requirements || {};
  const contentReq = role?.content_requirements || {};
  const skills = role?.skill_requirements || {};
  const experienceReq = role?.experience_requirements || {};
  const payment = role?.payment || {};
  const { profile } = useCastCrewStore();

  const isCrew =
    role?.department !== undefined ||
    role?.type?.toLowerCase()?.includes("crew") ||
    role?.role_for === "Crew";
  const sk = "animate-pulse bg-zinc-200 rounded";
  const actualLoading = isLoading || !role;
  const isPageLayout = layoutMode === "page";
  const handleClose = () => {
    if (onClose) {
      onClose();
      return;
    }
    setSelectedRole?.();
    setViewMode?.((prev: boolean) => !prev);
  };

  return (
    <>
      <div
        className={`flex h-full w-full flex-col overflow-x-hidden bg-white ${isPageLayout ? "max-w-5xl mx-auto" : "border-l border-zinc-200"
          }`}
      >
        {/* Drawer Header */}
        <div className="shrink-0 h-16 border-b border-zinc-100 bg-white/80 sticky top-0 z-10 flex items-center">
          <div className={`w-full ${isPageLayout ? "mx-5" : "max-w-3xl mx-auto px-6"} flex items-center justify-between`}>
            <div className="flex items-center gap-3">
              <h3 className="text-lg font-bold text-zinc-900 tracking-tight">
                Role Details
              </h3>
              <div className="h-4 w-px bg-zinc-200" />
              <span className="text-sm font-medium text-zinc-500">
                {actualLoading ? (
                  <span className={`${sk} h-4 w-24 inline-block`} />
                ) : (
                  role?.role_category?.name || role?.type || ""
                )}
              </span>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleClose}
              className="h-8 w-8 rounded-full text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100 transition-colors"
              aria-label={isPageLayout ? "Back to roles" : "Close role details"}
            >
              {isPageLayout ? (
                <ArrowLeft className="w-5 h-5" />
              ) : (
                <X className="w-5 h-5" />
              )}
            </Button>
          </div>
        </div>

        {/* Body */}
        <div className={`${isPageLayout ? "py-6" : "p-6 md:p-8"} flex-1 overflow-y-auto overflow-x-hidden bg-zinc-50 `}>
          <div className={`${isPageLayout ? 'max-w-5xl' : 'max-w-3xl'} mx-auto space-y-8`}>
            {actualLoading ? (
              /* ── Skeleton ── */
              <div className="space-y-6">
                {/* Character card skeleton */}
                <div className="bg-white rounded-xl border border-zinc-200 shadow-sm overflow-hidden">
                  <div className="bg-zinc-50/40 px-6 py-4 border-b border-zinc-100">
                    <div className={`${sk} h-4 w-40`} />
                  </div>
                  <div className="p-6 md:p-8 grid grid-cols-1 md:grid-cols-12 gap-8">
                    <div className="md:col-span-4 space-y-4">
                      <div className={`${sk} h-3 w-16`} />
                      <div className={`${sk} h-7 w-36`} />
                      <div className={`${sk} h-3 w-12`} />
                      <div className={`${sk} h-8 w-24`} />
                    </div>
                    <div className="md:col-span-8">
                      <div className={`${sk} h-full min-h-[120px] w-full rounded-xl`} />
                    </div>
                  </div>
                  <div className="px-6 pb-6 md:px-8 space-y-4">
                    <div className={`${sk} h-3 w-32`} />
                    {[100, 80, 90, 70].map((w, i) => (
                      <div key={i} className="space-y-1">
                        <div className={`${sk} h-2.5 w-24`} />
                        <div className={`${sk} h-4`} style={{ width: `${w}%` }} />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Requirements skeleton */}
                <div className="bg-white rounded-xl border border-zinc-200 shadow-sm overflow-hidden">
                  <div className="px-6 py-5 border-b border-zinc-100 flex items-center gap-3">
                    <div className={`${sk} h-8 w-8 rounded-full`} />
                    <div className={`${sk} h-4 w-32`} />
                  </div>
                  <div className="p-6 grid grid-cols-2 md:grid-cols-4 gap-6">
                    {Array.from({ length: 8 }).map((_, i) => (
                      <div key={i} className="space-y-2">
                        <div className={`${sk} h-2.5 w-16`} />
                        <div className={`${sk} h-4 w-24`} />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Payment skeleton */}
                <div className="bg-white rounded-xl border border-zinc-200 shadow-sm p-6 space-y-4">
                  <div className={`${sk} h-4 w-32`} />
                  {[60, 80, 50].map((w, i) => (
                    <div key={i} className="flex justify-between">
                      <div className={`${sk} h-3 w-24`} />
                      <div className={`${sk} h-3`} style={{ width: `${w}px` }} />
                    </div>
                  ))}
                </div>

                {/* Apply button skeleton */}
                <div className={`${sk} h-12 w-full rounded-full`} />
              </div>
            ) : applicationStep === "success" ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-8">
                <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center">
                  <CheckCircle className="w-8 h-8" />
                </div>
                <h3 className="text-2xl font-bold text-zinc-900 mb-2">
                  Application Sent!
                </h3>
                <p className="text-zinc-500 max-w-sm mb-8">
                  Your profile and availability have been shared with the
                  casting team. You will be notified via email for next steps.
                </p>
                <Button
                  onClick={() => setSelectedRole()}
                  className="rounded-full px-8"
                >
                  Close Details
                </Button>
              </div>
            ) : role ? (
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
                        {/* Left Column: Identity */}
                        <div className="md:col-span-4 space-y-6">
                          <div>
                            <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-1.5">
                              Role Name
                            </label>
                            <h2 className="text-2xl font-bold text-zinc-900 leading-tight">
                              {role.title || role.role_category?.name || role.subdepartment?.name || role.type || "Untitled Role"}
                            </h2>
                          </div>

                          <div>
                            <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-2">
                              Gender
                            </label>
                            <div className="inline-flex items-center gap-2.5 px-3 py-2 bg-white border border-zinc-200 rounded-lg shadow-sm">
                              <div className="w-2 h-2 rounded-full bg-zinc-900" />
                              <span className="text-sm font-bold text-zinc-900">
                                {role.gender_role?.length > 0 ? role.gender_role.map((g: any) => g.name || g).join(", ") : "Any"}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Right Column: Description */}
                        <div className="md:col-span-8">
                          <div className="bg-zinc-50 h-full rounded-xl border border-zinc-100 p-5 md:p-6">
                            <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                              <Info className="w-3 h-3" /> Role Description
                            </label>
                            <p className="text-[rgb(0,0,0)] leading-relaxed text-sm">
                              {role.description}
                            </p>
                          </div>
                        </div>
                      </div>

                      <Separator className="bg-zinc-100" />

                      {/* 2. In-Depth Role Information */}
                      <div>
                        <h5 className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-6">
                          In-Depth Information
                        </h5>

                        <div className="relative border-l border-zinc-200 ml-1.5 space-y-5 pl-6">
                          <div className="relative">
                            <div className="space-y-1">
                              <span className="text-[11px] font-bold text-zinc-500 uppercase tracking-wide">
                                Character Arc / Journey
                              </span>
                              <p className="font-medium text-zinc-900 leading-normal text-sm">
                                {character.character_arc
                                  ? character.character_arc
                                  : isBackground
                                    ? "N/A - Background artist role for crowd and atmosphere."
                                    : "Not specified"}
                              </p>
                            </div>
                          </div>

                          <div className="relative">
                            <div className="space-y-1">
                              <span className="text-[11px] font-bold text-zinc-500 uppercase tracking-wide">
                                Relationship to Main Character
                              </span>
                              <p className="text-sm font-medium text-zinc-900 leading-normal">
                                {character.main_char_relation
                                  ? character.main_char_relation
                                  : isBackground
                                    ? "None direct. Atmosphere interaction only."
                                    : "Not specified"}
                              </p>
                            </div>
                          </div>

                          <div className="relative">
                            <div className="space-y-1">
                              <span className="text-[11px] font-bold text-zinc-500 uppercase tracking-wide">
                                Scenes & Episodes
                              </span>
                              <p className="text-sm font-medium text-zinc-900 leading-normal">
                                {character.scenes
                                  ? character.scenes
                                  : isBackground
                                    ? "Shoot days / scenes as scheduled"
                                    : "Not specified"}
                              </p>
                            </div>
                          </div>

                          <div className="relative">
                            <div className="space-y-1">
                              <span className="text-[11px] font-bold text-zinc-500 uppercase tracking-wide">
                                Dialogue Amount
                              </span>
                              <div className="flex items-center gap-2">
                                <span className="text-sm font-medium text-zinc-900 leading-normal">
                                  {character.dialogue_amount
                                    ? character.dialogue_amount
                                    : isBackground
                                      ? "Silent / Crowd Noise"
                                      : "Not specified"}
                                </span>
                                {!isBackground && (
                                  <Badge
                                    variant="outline"
                                    className="text-[10px] h-5 px-1.5 bg-zinc-50"
                                  >
                                    Script Available
                                  </Badge>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Background Specific Count - Integrated Minimalist */}
                      {isBackground && role.openings && (
                        <div className="mt-8 pt-8 border-t border-zinc-100">
                          <div className="flex items-center justify-between mb-4">
                            <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">
                              Required Artists Breakdown
                            </span>
                            <Badge
                              variant="secondary"
                              className="bg-zinc-100 text-zinc-700"
                            >
                              {role.openings?.total || role.num_of_opening || 0} Total Openings
                            </Badge>
                          </div>
                          <div className="grid grid-cols-3 gap-4">
                            <div className="p-3 rounded-lg border border-zinc-100 bg-zinc-50/50 flex flex-col items-center justify-center text-center">
                              <span className="text-2xl font-bold text-zinc-900 block">
                                {role.openings?.male || 0}
                              </span>
                              <span className="text-[10px] font-medium text-zinc-500 uppercase">
                                Male
                              </span>
                            </div>
                            <div className="p-3 rounded-lg border border-zinc-100 bg-zinc-50/50 flex flex-col items-center justify-center text-center">
                              <span className="text-2xl font-bold text-zinc-900 block">
                                {role.openings?.female || 0}
                              </span>
                              <span className="text-[10px] font-medium text-zinc-500 uppercase">
                                Female
                              </span>
                            </div>
                            <div className="p-3 rounded-lg border border-zinc-100 bg-zinc-50/50 flex flex-col items-center justify-center text-center">
                              <span className="text-2xl font-bold text-zinc-900 block">
                                {role.openings?.child || 0}
                              </span>
                              <span className="text-[10px] font-medium text-zinc-500 uppercase">
                                Child
                              </span>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </section>
                {/* Requirements Grid (Only if not background or simplified for BG) */}
                <section className="space-y-6">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-1 h-6 bg-zinc-900 rounded-full" />
                    <h3 className="text-lg font-bold text-zinc-900 tracking-tight">
                      Detailed Requirements
                    </h3>
                  </div>

                  <div className="bg-white rounded-xl border border-zinc-200 shadow-sm divide-y divide-zinc-100">
                    {/* 1. Physical Attributes (Cast) / Technical Profile (Crew) */}
                    {isCrew ? (
                      <div className="p-8">
                        <div className="flex items-center gap-3 mb-6 pb-4 border-b border-zinc-100">
                          <div className="p-2 bg-zinc-100 rounded-full">
                            <Briefcase className="w-4 h-4 text-zinc-900" />
                          </div>
                          <h3 className="text-sm font-bold text-zinc-900 uppercase tracking-wide">
                            Technical & Software Requirements
                          </h3>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-y-8 gap-x-6">
                          <div>
                            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-1.5">
                              Software & Tools Proficiencies
                            </span>
                            <span className="text-sm font-medium text-zinc-900 block mt-1">
                              {role.software_requirements?.length > 0
                                ? role.software_requirements.map((s: any) => s.name || s).join(", ")
                                : role.other_softwares || "No specific software tools required"}
                            </span>
                          </div>
                          <div>
                            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-1.5">
                              Required Equipment & Gear
                            </span>
                            <span className="text-sm font-medium text-zinc-900 block mt-1">
                              {role.equipment_gear?.length > 0
                                ? role.equipment_gear.map((e: any) => e.name || e).join(", ")
                                : role.other_equipments || "No specific hardware tools required"}
                            </span>
                          </div>
                          {role.software_gear_requirements && (
                            <div className="md:col-span-2">
                              <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-1.5">
                                Software Details & Notes
                              </span>
                              <span className="text-sm text-zinc-750 block bg-zinc-50 p-3 rounded-lg border border-zinc-100 mt-1">
                                {role.software_gear_requirements}
                              </span>
                            </div>
                          )}
                          {role.equipment_gear_requirements && (
                            <div className="md:col-span-2">
                              <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-1.5">
                                Equipment Details & Notes
                              </span>
                              <span className="text-sm text-zinc-755 block bg-zinc-50 p-3 rounded-lg border border-zinc-100 mt-1">
                                {role.equipment_gear_requirements}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div className="p-8">
                        <div className="flex items-center gap-3 mb-6 pb-4 border-b border-zinc-100">
                          <div className="p-2 bg-zinc-100 rounded-full">
                            <Users className="w-4 h-4 text-zinc-900" />
                          </div>
                          <h3 className="text-sm font-bold text-zinc-900 uppercase tracking-wide">
                            Physical Profile
                          </h3>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-y-8 gap-x-4">
                          {[
                            {
                              label: "Height",
                              val:
                                physical.height_min && physical.height_max
                                  ? `${physical.height_min} - ${physical.height_max} ft`
                                  : "Any",
                            },
                            {
                              label: "Build",
                              val:
                                physical.body_type?.length > 0
                                  ? physical.body_type
                                    .map((b: any) => b?.name || b)
                                    .join(", ")
                                  : physical.weight_build_note || "Any",
                            },
                            {
                              label: "Ethnicity",
                              val:
                                physical.ethnicity?.length > 0
                                  ? physical.ethnicity
                                    .map((e: any) => e?.name || e)
                                    .join(", ")
                                  : "Any",
                            },
                            {
                              label: "Skin Tone",
                              val:
                                physical.skin_tone?.length > 0
                                  ? physical.skin_tone
                                    .map((s: any) => s?.name || s)
                                    .join(", ")
                                  : "Any",
                            },
                            {
                              label: "Hair",
                              val:
                                physical.hair_type?.name ||
                                physical.hair_color ||
                                "Any",
                            },
                            {
                              label: "Eyes",
                              val: physical.eye_color || "Any",
                            },
                            {
                              label: "Facial Hair",
                              val:
                                physical.hair_facial?.name ||
                                "No specific requirement",
                            },
                            {
                              label: "Distinctive",
                              val: physical.distinctive_feature || "None",
                            },
                          ].map((item, i) => (
                            <div key={i}>
                              <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-1.5">
                                {item.label}
                              </span>
                              <span className="text-sm font-medium text-zinc-900">
                                {item.val}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* 2. Skills & Experience */}
                    <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-zinc-100">
                      <div className="p-8">
                        <div className="flex items-center gap-3 mb-6">
                          <div className="p-2 bg-zinc-100 rounded-full">
                            <CheckCircle className="w-4 h-4 text-zinc-900" />
                          </div>
                          <h3 className="text-sm font-bold text-zinc-900 uppercase tracking-wide">
                            Skills & Abilities
                          </h3>
                        </div>
                        <div className="space-y-6">
                          <div>
                            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-3">
                              Languages
                            </span>
                            <p className="text-sm font-medium text-zinc-900 leading-relaxed">
                              {skills.language_skills?.length
                                ? skills.language_skills
                                  .map((l: any) => l?.name || l)
                                  .join(", ")
                                : "No specific language requirement"}
                            </p>
                          </div>
                          <div>
                            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-3">
                              Performance Skills
                            </span>
                            <p className="text-sm font-medium text-zinc-900 leading-relaxed">
                              {[
                                ...(skills.acting_skills || []),
                                ...(skills.physical_skills || []),
                                ...(skills.musical_skills || []),
                              ]
                                .map((s: any) => s?.name || s)
                                .join(", ") ||
                                skills.other_talents ||
                                "Not specified"}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="p-8">
                        <div className="flex items-center gap-3 mb-6">
                          <div className="p-2 bg-zinc-100 rounded-full">
                            <Briefcase className="w-4 h-4 text-zinc-900" />
                          </div>
                          <h3 className="text-sm font-bold text-zinc-900 uppercase tracking-wide">
                            Experience & Education
                          </h3>
                        </div>
                        <div className="space-y-4">
                          <div className="border-b border-zinc-100 pb-3">
                            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-1">
                              Experience Level
                            </span>
                            <span className="text-sm font-medium text-zinc-900">
                              {experienceReq.experience_level?.name ||
                                role.experience_level ||
                                "Not specified"}
                            </span>
                          </div>
                          <div className="border-b border-zinc-100 pb-3">
                            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-1">
                              Education
                            </span>
                            <span className="text-sm font-medium text-zinc-900">
                              {experienceReq.training || "Not specified"}
                            </span>
                          </div>
                          <div className="border-b border-zinc-100 pb-3">
                            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-1">
                              Previous Work
                            </span>
                            <span className="text-sm font-medium text-zinc-900">
                              {experienceReq.work_type?.length
                                ? experienceReq.work_type
                                  .map((w: any) => w?.name || w)
                                  .join(", ")
                                : "Not specified"}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* 3. Logistics & Content */}
                    <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-zinc-100">
                      {(role.union_affiliation || role.union_jurisdiction || role.open_to_non_union_member !== undefined) && (
                        <div className="p-8">
                          <div className="flex items-center gap-3 mb-6">
                            <div className="p-2 bg-zinc-100 rounded-full">
                              <FileText className="w-4 h-4 text-zinc-900" />
                            </div>
                            <h3 className="text-sm font-bold text-zinc-900 uppercase tracking-wide">
                              Union Details
                            </h3>
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-1.5">
                                Affiliation
                              </span>
                              <span className="text-sm font-medium text-zinc-900">
                                {role.union_affiliation || "Non-Union"}
                              </span>
                            </div>
                            <div>
                              <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-1.5">
                                Jurisdiction
                              </span>
                              <span className="text-sm font-medium text-zinc-900">
                                {role.union_jurisdiction || "Not specified"}
                              </span>
                            </div>
                          </div>
                          <div className="mt-4 flex items-center gap-2 text-xs font-medium text-zinc-600 bg-zinc-50 p-2 rounded border border-zinc-100 w-fit">
                            <CheckCircle className="w-3.5 h-3.5 text-zinc-400" />{" "}
                            {role.open_to_non_union_member ? "Open to Non-Union members" : "Union members only"}
                          </div>
                        </div>
                      )}

                      {Object.keys(contentReq).length !== 0 && (
                        <div className="p-8 bg-zinc-50/30">
                          <div className="flex items-center gap-3 mb-6">
                            <div className="p-2 bg-rose-50 text-rose-600 rounded-full border border-rose-100">
                              <Clapperboard className="w-4 h-4" />
                            </div>
                            <h3 className="text-sm font-bold text-zinc-900 uppercase tracking-wide">
                              Scene Content
                            </h3>
                          </div>
                          <div className="grid grid-cols-2 gap-6 mb-4">
                            <div>
                              <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-1.5">
                                Intimacy
                              </span>
                              <span className="text-sm font-medium text-zinc-900">
                                {contentReq.intimacy_level?.name ||
                                  "Not specified"}
                              </span>
                            </div>
                            <div>
                              <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-1.5">
                                Nudity
                              </span>
                              <span className="text-sm font-medium text-zinc-900">
                                {contentReq.nudity_level?.name ||
                                  "Not specified"}
                              </span>
                            </div>
                          </div>
                          {(contentReq.sensitive_content ||
                            contentReq.special_requirements) && (
                              <div className="text-xs text-zinc-500 leading-relaxed border-t border-zinc-100 pt-3">
                                <span className="font-bold text-zinc-700">
                                  Sensitive content:
                                </span>{" "}
                                {contentReq.sensitive_content ||
                                  contentReq.special_requirements}
                              </div>
                            )}
                        </div>
                      )}
                    </div>
                  </div>
                </section>
                {/* Selection Workflow for Background, Audition for Regular */}
                <section>
                  {isBackground && applicationStep === "selection" ? (
                    <div className="bg-white rounded-2xl border border-indigo-200 shadow-lg overflow-hidden animate-in slide-in-from-bottom duration-300">
                      <div className="bg-indigo-50/50 px-6 py-4 border-b border-indigo-100 flex items-center justify-between">
                        <h4 className="font-bold text-indigo-900 text-sm tracking-tight uppercase flex items-center gap-2">
                          <UserPlus className="w-4 h-4 text-indigo-600" />{" "}
                          Select Applicants
                        </h4>
                      </div>
                      <div className="p-6">
                        <p className="text-sm text-zinc-600 mb-6">
                          Select the number of profiles you want to submit for
                          this bulk casting call.
                        </p>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                          <div className="space-y-3">
                            <label className="text-xs font-bold text-zinc-900 uppercase">
                              Male Artists
                            </label>
                            <div className="flex items-center gap-3">
                              <Button
                                variant="outline"
                                size="icon"
                                onClick={() =>
                                  setBgSelection((p: any) => ({
                                    ...p,
                                    male: Math.max(0, p.male - 1),
                                  }))
                                }
                              >
                                -
                              </Button>
                              <span className="font-bold text-xl w-8 text-center">
                                {bgSelection.male}
                              </span>
                              <Button
                                variant="outline"
                                size="icon"
                                onClick={() =>
                                  setBgSelection((p: any) => ({
                                    ...p,
                                    male: p.male + 1,
                                  }))
                                }
                              >
                                +
                              </Button>
                            </div>
                          </div>
                          <div className="space-y-3">
                            <label className="text-xs font-bold text-zinc-900 uppercase">
                              Female Artists
                            </label>
                            <div className="flex items-center gap-3">
                              <Button
                                variant="outline"
                                size="icon"
                                onClick={() =>
                                  setBgSelection((p: any) => ({
                                    ...p,
                                    female: Math.max(0, p.female - 1),
                                  }))
                                }
                              >
                                -
                              </Button>
                              <span className="font-bold text-xl w-8 text-center">
                                {bgSelection.female}
                              </span>
                              <Button
                                variant="outline"
                                size="icon"
                                onClick={() =>
                                  setBgSelection((p: any) => ({
                                    ...p,
                                    female: p.female + 1,
                                  }))
                                }
                              >
                                +
                              </Button>
                            </div>
                          </div>
                          <div className="space-y-3">
                            <label className="text-xs font-bold text-zinc-900 uppercase">
                              Child Artists
                            </label>
                            <div className="flex items-center gap-3">
                              <Button
                                variant="outline"
                                size="icon"
                                onClick={() =>
                                  setBgSelection((p: any) => ({
                                    ...p,
                                    child: Math.max(0, p.child - 1),
                                  }))
                                }
                              >
                                -
                              </Button>
                              <span className="font-bold text-xl w-8 text-center">
                                {bgSelection.child}
                              </span>
                              <Button
                                variant="outline"
                                size="icon"
                                onClick={() =>
                                  setBgSelection((p: any) => ({
                                    ...p,
                                    child: p.child + 1,
                                  }))
                                }
                              >
                                +
                              </Button>
                            </div>
                          </div>
                        </div>
                        <Button
                          className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold h-12"
                          onClick={handleBgApply}
                        >
                          Submit Application for{" "}
                          {bgSelection.male +
                            bgSelection.female +
                            bgSelection.child}{" "}
                          Artists
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-6">
                      {/* Audition */}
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
                                  Online Self-Tape & In-Person Studio Audition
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
                                {role.audition_start_date}
                              </div>
                            </div>
                            <div className="h-10 w-px bg-zinc-100" />
                            <div className="space-y-1.5">
                              <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
                                End Date
                              </span>
                              <div className="text-xl font-bold text-zinc-900 tracking-tight">
                                {role.audition_end_date}
                              </div>
                            </div>
                            <div className="h-10 w-px bg-zinc-100" />
                            <div className="space-y-1.5">
                              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600">
                                Callback
                              </span>
                              <div className="text-xl font-bold text-emerald-700 tracking-tight">
                                {role.callback_date}
                              </div>
                            </div>
                          </div>

                          <Separator className="bg-zinc-100" />

                          {/* Location & Specs Grid */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            {/* In-Person */}
                            <div className="space-y-4">
                              <div className="flex items-center gap-2 mb-2">
                                <div className="p-1.5 bg-zinc-100 rounded-md">
                                  <MapPin className="w-3.5 h-3.5 text-zinc-900" />
                                </div>
                                <h5 className="text-xs font-bold text-zinc-900 uppercase tracking-wide">
                                  In-Person Location
                                </h5>
                              </div>

                              <div className="space-y-3 pl-1">
                                <div>
                                  <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-1">
                                    Address
                                  </span>
                                  <p className="text-sm font-semibold text-zinc-900 leading-snug">
                                    {getLocation(job)}
                                  </p>
                                  <p className="text-xs text-zinc-500 mt-0.5">
                                    {/* Andheri West, Mumbai */}
                                  </p>
                                </div>

                                <div className="flex flex-col gap-2">
                                  <a
                                    href="https://www.google.com/maps/search/?api=1&query=Laxmi+Industrial+Estate+Andheri+West+Mumbai"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center text-[14px] font-bold text-blue-600 hover:text-blue-700 hover:underline gap-1"
                                  >
                                    View on Google Maps{" "}
                                    <ArrowRight className="w-2.5 h-2.5" />
                                  </a>
                                  <div className="flex items-center gap-2 text-xs font-medium text-zinc-700">
                                    <Clock className="w-3.5 h-3.5 text-zinc-400" />{" "}
                                    10:00 AM - 5:00 PM
                                  </div>
                                </div>
                              </div>
                            </div>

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

                              <div className="grid grid-cols-2 gap-3">
                                <div>
                                  <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-1">
                                    Max Length
                                  </span>
                                  <span className="text-sm font-bold text-zinc-900">
                                    3 Minutes
                                  </span>
                                </div>
                                <div>
                                  <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-1">
                                    Background
                                  </span>
                                  <span className="text-sm font-bold text-zinc-900">
                                    Neutral/Grey
                                  </span>
                                </div>
                              </div>
                              <div className="bg-zinc-50 p-3 rounded-lg border border-zinc-100 mt-2 flex gap-2 items-start">
                                <Info className="w-3.5 h-3.5 text-zinc-400 shrink-0 mt-0.5" />
                                <p className="text-[12px] text-zinc-600 leading-snug">
                                  <span className="font-bold text-zinc-900">
                                    Slate Req:
                                  </span>{" "}
                                  Name, Role, Location at start of video.
                                </p>
                              </div>
                            </div>
                          </div>

                          {/* Footer Actions */}
                          {role.script && (
                            <>
                              <Separator className="bg-zinc-100" />
                              <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                                <div className="flex items-start gap-2 text-xs text-zinc-600 max-w-sm">
                                  <Info className="w-4 h-4 text-zinc-400 shrink-0 mt-0.5" />
                                  <p className="text-[12px]">
                                    Prepare the attached monologue. Learn
                                    provided scene. For self-tapes, ensure clear
                                    audio.
                                  </p>
                                </div>

                                <div className="flex items-center gap-3 w-full md:w-auto">
                                  {role.script &&
                                    <Button
                                      onClick={() => window.open(role.script)}
                                      variant="outline"
                                      className="flex-1  md:flex-none border-zinc-200 text-zinc-700 font-bold h-10 text-xs shadow-sm bg-white hover:bg-zinc-50"
                                    >
                                      <FileText className="w-3.5 cursor-none h-3.5 mr-2 text-zinc-400" />{" "}
                                      Script PDF
                                    </Button>
                                  }
                                  <Button className="flex-1 md:flex-none bg-emerald-50 text-emerald-700 font-bold h-10 text-xs shadow-sm hover:bg-emerald-100 px-6">
                                    Deadline: {role.audition_end_date}
                                  </Button>
                                </div>
                              </div>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </section>
                {/* Production Timeline (Same for both) */}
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
                        {/* Dates */}
                        <div className="flex-1 w-full grid grid-cols-3 gap-4 text-center">
                          <div className="space-y-1">
                            <span className="text-[10px] font-bold text-zinc-400 uppercase">
                              Start
                            </span>
                            <div className="text-lg font-bold text-zinc-900">
                              {role.shooting_start_date || "TBD"}
                            </div>
                          </div>
                          <div className="relative flex items-center justify-center">
                            <div className="w-full h-px bg-zinc-200 absolute top-1/2 left-0" />
                            <span className="relative z-10 bg-white px-2 text-[10px] font-bold text-zinc-400 uppercase">
                              {role.total_days
                                ? `${role.total_days} Days`
                                : "Duration TBD"}
                            </span>
                          </div>
                          <div className="space-y-1">
                            <span className="text-[10px] font-bold text-zinc-400 uppercase">
                              End
                            </span>
                            <div className="text-lg font-bold text-zinc-900">
                              {role.shooting_end_date || "TBD"}
                            </div>
                          </div>
                        </div>

                        <div className="hidden md:block w-px h-16 bg-zinc-100" />

                        {/* Location Info */}
                        <div className="md:w-1/2 w-full space-y-4">
                          <div className="flex items-start gap-3">
                            <div className="shrink-0 mt-1">
                              <MapPin className="w-4 h-4 text-zinc-400" />
                            </div>
                            <div>
                              <span className="text-sm font-bold text-zinc-900 block">
                                {role.location_info || "Project Location"}
                              </span>
                              <span className="text-xs text-zinc-500 block mb-1.5 leading-relaxed">
                                {(() => {
                                  const shootLoc = [
                                    role.city_shooting?.name || role.shooting_city,
                                    role.state_shooting?.name || role.shooting_state,
                                    role.shooting_country
                                  ].filter(Boolean).join(", ");

                                  const isUuid = (val: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(val);
                                  const auditCity = role.city_audition?.name || (role.audition_city && !isUuid(role.audition_city) ? role.audition_city : "");
                                  const auditLoc = [
                                    auditCity,
                                    role.audition_address
                                  ].filter(Boolean).join(", ");

                                  if (shootLoc && auditLoc) {
                                    return (
                                      <>
                                        <span className="block"><strong>Shooting:</strong> {shootLoc}</span>
                                        <span className="block mt-0.5"><strong>Audition:</strong> {auditLoc}</span>
                                      </>
                                    );
                                  }
                                  return shootLoc || auditLoc || "Location details to be shared";
                                })()}
                              </span>
                              {(role.audition_location_map_link || role.shooting_address) && (
                                <a
                                  href={role.audition_location_map_link || role.shooting_address}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center text-[14px] font-bold text-blue-600 hover:text-blue-700 hover:underline gap-1"
                                >
                                  View on Google Maps{" "}
                                  <ArrowRight className="w-2.5 h-2.5" />
                                </a>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>

                      <Separator className="bg-zinc-100" />

                      {/* Additional Details: Shooting Time & Wrap */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="bg-zinc-50 rounded-lg p-4 border border-zinc-100 flex items-start gap-3">
                          <div className="shrink-0 p-1.5 bg-white rounded-md border border-zinc-200 shadow-sm text-zinc-500">
                            <Clock className="w-4 h-4" />
                          </div>
                          <div>
                            <span className="text-[10px] font-bold text-zinc-400 uppercase block mb-1">
                              Call Sheet Schedule
                            </span>
                            <span className="text-sm font-bold text-zinc-900 block">
                              {role.has_report_to_location ? "Report to Location" : "Regular Call Sheet"}
                            </span>
                            <span className="text-xs text-zinc-500 block">
                              {role.callsheet_start_time && role.callsheet_end_time
                                ? `${role.callsheet_start_time} to ${role.callsheet_end_time}`
                                : "Time TBD"}
                            </span>
                          </div>
                        </div>
                        <div className="bg-zinc-50 rounded-lg p-4 border border-zinc-100 flex items-start gap-3">
                          <div className="shrink-0 p-1.5 bg-white rounded-md border border-zinc-200 shadow-sm text-zinc-500">
                            <Clapperboard className="w-4 h-4" />
                          </div>
                          <div>
                            <span className="text-[10px] font-bold text-zinc-400 uppercase block mb-1">
                              Estimated Wrap
                            </span>
                            <span className="text-sm font-bold text-zinc-900 block">
                              {role.estimated_wrap_day || "TBD"}
                            </span>
                            <span className="text-xs text-zinc-500 block">
                              {role.work_day_per_week ? `${role.work_day_per_week} days/week` : "Flexible schedule"}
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
                        <DollarSign className="w-4 h-4 text-emerald-600" />{" "}
                        Compensation
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {payment.rate_negotiable && (
                          <Badge
                            variant="outline"
                            className="text-[10px] h-5 bg-emerald-50 border-emerald-200 text-emerald-700"
                          >
                            Negotiable
                          </Badge>
                        )}
                        {payment.tds_applicable && (
                          <Badge
                            variant="outline"
                            className="text-[10px] h-5 bg-zinc-50 border-zinc-200 text-zinc-500"
                          >
                            TDS Applicable
                          </Badge>
                        )}
                        {payment.gst_bill_required && (
                          <Badge
                            variant="outline"
                            className="text-[10px] h-5 bg-zinc-50 border-zinc-200 text-zinc-500"
                          >
                            GST Bill Req
                          </Badge>
                        )}
                      </div>
                    </div>

                    <div className="p-6 space-y-6">
                      {/* Primary Financials */}
                      <div className="space-y-3">
                        {/* Row 1: Primary Figures */}
                        <div className="grid grid-cols-2 gap-3">
                          {/* Total Amount - Highlighted */}
                          <div className="bg-emerald-50/50 rounded-lg p-4 border border-emerald-100 flex flex-col justify-between h-24">
                            <div className="flex items-center gap-1.5">
                              <DollarSign className="w-4 h-4 text-emerald-600" />
                              <span className="text-[12px] font-bold text-emerald-700 uppercase tracking-wider">
                                Total Pay
                              </span>
                            </div>
                            <div>
                              <span className="text-2xl font-bold text-emerald-900 tracking-tight block">
                                {payment.total_amount || "To be discussed"}
                              </span>
                              <span className="text-[12px] text-emerald-600 font-medium">
                                {payment.payment_basis?.name || ""}
                              </span>
                            </div>
                          </div>

                          {/* Travel */}
                          <div className="bg-zinc-50 rounded-lg p-4 border border-zinc-100 flex flex-col justify-between h-24">
                            <div className="flex items-center gap-1.5">
                              <Car className="w-4 h-4 text-zinc-400" />
                              <span className="text-[12px] font-bold text-zinc-400 uppercase tracking-wider">
                                Allowance
                              </span>
                            </div>
                            <div>
                              <span className="text-2xl font-bold text-zinc-700 block tracking-tight">
                                {payment.travel_allowances_amount ||
                                  payment.travel_allowances?.name ||
                                  "Not provided"}
                              </span>
                              <span className="text-[12px] text-zinc-500 font-medium">
                                Travel
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Row 2: Breakdown */}
                        <div className="grid grid-cols-2 gap-3">
                          {/* Advance */}
                          {payment.advance_payment && (
                            <div className="bg-white rounded-lg p-3 border border-zinc-200 border-dashed flex items-center justify-between shadow-sm">
                              <div className="flex flex-col">
                                <span className="text-[12px] font-bold text-zinc-400 uppercase tracking-wider">
                                  Advance
                                </span>
                                <span className="text-[10px] text-zinc-400">
                                  {payment.advance_payment?.name ||
                                    "Upon signing"}
                                </span>
                              </div>
                              {/* <span className="text-sm font-bold text-zinc-700">
                            {payment.advance_payment_amount || "-"}
                          </span> */}
                            </div>
                          )}

                          {/* Balance */}
                          {payment.balance_payment && (
                            <div className="bg-white rounded-lg p-3 border border-zinc-200 border-dashed flex items-center justify-between shadow-sm">
                              <div className="flex flex-col">
                                <span className="text-[12px] font-bold text-zinc-400 uppercase tracking-wider">
                                  Balance
                                </span>
                                <span className="text-[10px] text-zinc-400">
                                  {payment.balance_payment?.name || "On wrap"}
                                </span>
                              </div>
                              {/* <span className="text-sm font-bold text-zinc-700">
                            {payment.balance_payment_amount || "-"}
                          </span> */}
                            </div>
                          )}
                        </div>
                      </div>

                      <Separator className="bg-zinc-100" />

                      {/* Rates & Additional */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="space-y-3">
                          <h5 className="text-xs font-bold text-zinc-900 uppercase tracking-wide flex items-center gap-1.5">
                            <Clock className="w-3 h-3 text-zinc-400" /> Rate
                            Cards
                          </h5>
                          <div className="space-y-2">
                            {payment.over_time_rate && (
                              <div className="flex justify-between text-sm py-1 border-b border-zinc-50 border-dashed">
                                <span className="text-zinc-500">
                                  Overtime Rate
                                </span>
                                <span className="font-medium text-zinc-900">
                                  {payment.over_time_rate?.name}
                                </span>
                              </div>
                            )}
                            {payment.holiday_rate && (
                              <div className="flex justify-between text-sm py-1 border-b border-zinc-50 border-dashed">
                                <span className="text-zinc-500">
                                  Holiday / Weekend
                                </span>
                                <span className="font-medium text-zinc-900">
                                  {payment.holiday_rate?.name}
                                </span>
                              </div>
                            )}
                            {payment.night_shift && (
                              <div className="flex justify-between text-sm py-1 border-b border-zinc-50 border-dashed">
                                <span className="text-zinc-500">
                                  Night Shoot Premium
                                </span>
                                <span className="font-medium text-zinc-900">
                                  {payment.night_shift?.name}
                                </span>
                              </div>
                            )}
                          </div>
                        </div>

                        {payment.additional_compensation?.length > 0 && (
                          <div className="space-y-3">
                            <h5 className="text-xs font-bold text-zinc-900 uppercase tracking-wide flex items-center gap-1.5">
                              <Plus className="w-3 h-3 text-zinc-400" />{" "}
                              Additional Comp
                            </h5>
                            <div className="space-y-2">
                              {payment.additional_compensation.map(
                                (item: any, idx: number) => (
                                  <div
                                    key={idx}
                                    className="flex justify-between text-sm py-1 border-b border-zinc-50 border-dashed"
                                  >
                                    <span className="text-zinc-500">
                                      {item.name}
                                    </span>
                                    <span className="font-medium text-zinc-900">
                                      {item.amount || "-"}
                                    </span>
                                  </div>
                                ),
                              )}
                            </div>
                          </div>
                        )}
                      </div>

                      {Object.keys(payment || {}).length === 0 && (
                        <Separator className="bg-zinc-100" />
                      )}

                      {/* Benefits & Notes */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="space-y-3">
                          <h5 className="text-xs font-bold text-zinc-900 uppercase tracking-wide">
                            Essential Benefits
                          </h5>
                          <div className="flex flex-col gap-2">
                            <div className="flex items-center gap-2 text-xs text-zinc-600 bg-zinc-50 p-2 rounded border border-zinc-100">
                              <Utensils className="w-3.5 h-3.5 text-emerald-600" />
                              <span className="text-[14px]">
                                <span className="font-semibold text-zinc-900">
                                  Food:
                                </span>{" "}
                                {payment.food_on_set?.name || "Not provided"}
                              </span>
                            </div>
                            <div className="flex items-center gap-2 text-xs text-zinc-600 bg-zinc-50 p-2 rounded border border-zinc-100">
                              <Car className="w-3.5 h-3.5 text-emerald-600" />
                              <span className="text-[14px]">
                                <span className="font-semibold text-zinc-900">
                                  Transport:
                                </span>{" "}
                                {payment.transport?.name || "Not provided"}
                              </span>
                            </div>
                            <div className="flex items-center gap-2 text-xs text-zinc-600 bg-zinc-50 p-2 rounded border border-zinc-100">
                              <Home className="w-3.5 h-3.5 text-emerald-600" />
                              <span className="text-[14px]">
                                <span className="font-semibold text-zinc-900">
                                  Accommodation:
                                </span>{" "}
                                {payment.accommodation?.name || "Not provided"}
                              </span>
                            </div>
                            <div className="flex items-center gap-2 text-xs text-zinc-600 bg-zinc-50 p-2 rounded border border-zinc-100">
                              <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                              <span className="text-[14px]">
                                <span className="font-semibold text-zinc-900">
                                  Insurance:
                                </span>{" "}
                                {payment.insurance_provided
                                  ? "Provided"
                                  : "Not provided"}
                              </span>
                            </div>
                            <div className="flex items-center gap-2 text-xs text-zinc-600 bg-zinc-50 p-2 rounded border border-zinc-100">
                              <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                              <span className="text-[14px]">
                                <span className="font-semibold text-zinc-900">
                                  Certificate:
                                </span>{" "}
                                {payment.certificate_provided
                                  ? "Provided"
                                  : "Not provided"}
                              </span>
                            </div>
                          </div>
                        </div>
                        {payment.payment_description && (
                          <div className="space-y-3">
                            <h5 className="text-xs font-bold text-zinc-900 uppercase tracking-wide">
                              Payment Terms & Notes
                            </h5>
                            <div className="bg-zinc-50 p-3 rounded-lg border border-zinc-100">
                              <p className="text-zinc-500 leading-relaxed text-[14px]">
                                {payment.payment_description}
                              </p>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </section>
              </>
            ) : null}
          </div>
        </div>
        {applicationStep !== "success" && !viewMode && (
          <div className="shrink-0 p-4 border-t border-zinc-100/50 bg-white/80 backdrop-blur-sm shadow-sm z-10">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-around gap-3">
                <ActionButton
                  label="Save"
                  icon={<Bookmark className="w-4 h-4 opacity-70" />}
                />
                {/* Share disabled — not functional yet
                  <ActionButton
                    label="Share"
                    icon={<Share2 className="w-4 h-4 opacity-70" />}
                    onClick={handleShare}
                  />
                  */}
              </div>

              <Dialog>
                <DialogTrigger asChild>
                  <ActionButton
                    variantType="primary"
                    label={
                      applicationStep === "selection"
                        ? "Complete Application"
                        : "Apply for Role"
                    }
                    onClick={() => setApply((pre) => !pre)}
                    className="flex-1 px-8"
                  />
                </DialogTrigger>
                {/* {viewMode && ( */}
                {/* )}{" "} */}
              </Dialog>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

export default RoleDetailsDrawer;

