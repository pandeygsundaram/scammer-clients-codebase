"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertCircle,
  Camera,
  ChevronDown,
  Clapperboard,
  Clock,
  DollarSign,
  Edit,
  ExternalLink,
  Eye,
  Film,
  MapPin,
  MoreVertical,
  Play,
  Star,
  Trash2,
  User,
  Pause,
  FileText,
  TrendingUp,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import QuickActions from "./QuickActions";
import RoleDetailsDrawer from "@/features/cast-crew/components/Audition&jobs/RoleDetailsDrawer";
import { useEffect, useState } from "react";
import { api } from "@/lib/api/client";
import { useAuditionStore } from "@/store/useAuditionStore";
import { useRouter, useSearchParams } from "next/navigation";
import ExtendDeadline from "./ExtendDeadline";
import { useAuditionTab } from "@/hooks/audition";

export default function AuditionCardGrid({
  audition,
  isSelected,
  setauditionsAll,
  onToggleSelect,
  getStatusBadge,
  getPriorityBadge,
  isFeatured,
  onToggleFeatured,
  onNavigateToPipeline,
}: any) {
  const [viewMode, setViewMode] = useState(false);
  const [deadline, setDeadline] = useState(false);
  const [role, setRole] = useState(null);

  const { setAuditionTab } = useAuditionTab();

  const isCrew = audition.type?.toLowerCase().includes("crew");
  
  const totalApplications = audition.no_of_application ?? 0;
  const shortlisted = audition.shortlisted ?? 0;
  const views = audition.views ?? Math.floor(Math.random() * 2000) + 500;

  const formatDate = (dateStr: string) => {
    if (!dateStr) return "TBD";
    try {
      return new Date(dateStr).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
    } catch (e) {
      return "TBD";
    }
  };

  const priorityLabel = typeof audition.priority === 'string' 
    ? audition.priority.charAt(0).toUpperCase() + audition.priority.slice(1).toLowerCase()
    : "Medium";

  const statusLabel = typeof audition.status === 'string' 
    ? audition.status.charAt(0).toUpperCase() + audition.status.slice(1).toLowerCase()
    : "Active";

  const genderLabel = Array.isArray(audition.gender_role) 
    ? audition.gender_role.map((g: any) => typeof g === 'object' && g !== null ? g.name || '' : g).filter(Boolean).join(", ") 
    : audition.gender;

  const setSelectedAuditionId = useAuditionStore((state: any) => state.setSelectedAuditionId);

  return (
    <Card className={`group relative transition-all duration-300 hover:shadow-xl rounded-[20px] border border-slate-100 overflow-hidden bg-white ${
      isSelected ? "ring-2 ring-blue-500" : ""
    } ${isCrew ? "border-t-4 border-t-slate-900" : "border-t-4 border-t-blue-500"}`}>
      <CardContent className="p-6">
        {/* Top Header Row */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Badge className={`px-2.5 py-0.5 rounded-full font-semibold text-[11px] tracking-wider border-none shadow-none ${
              isCrew ? "bg-slate-100 text-slate-500" : "bg-blue-100 text-blue-600"
            }`}>
              {isCrew ? "CREW" : "CAST"}
            </Badge>
            <span className="text-[12px] font-semibold text-slate-400 truncate max-w-[120px] uppercase tracking-wide">
              {audition.subdepartment || audition.role_category_name || "LEAD"}
            </span>
            <div className="bg-rose-50 text-rose-600 text-[11px] font-semibold px-2 py-0.5 rounded-full">
              +{totalApplications > 99 ? "99" : totalApplications}
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button 
              onClick={onToggleFeatured}
              className={`p-1.5 rounded-full transition-all hover:scale-110 ${isFeatured ? "text-amber-400" : "text-slate-200"}`}
            >
              <Star className="w-5 h-5" fill={isFeatured ? "currentColor" : "none"} strokeWidth={2} />
            </button>
            <Checkbox 
              checked={isSelected} 
              onCheckedChange={onToggleSelect} 
              className="w-5 h-5 rounded-md border-slate-200"
            />
          </div>
        </div>

        {/* Title Section */}
        <div className="mb-4">
          <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest mb-1 opacity-70">
            {isCrew ? "POSITION / JOB TITLE" : "ROLE / CHARACTER NAME"}
          </p>
          <h3 className="text-[20px] font-semibold text-slate-900 leading-tight line-clamp-1">
            {audition.title || "Untitled Role"}
          </h3>
        </div>

        {/* Feature Tags Row */}
        <div className="flex flex-wrap gap-2 mb-5">
          {genderLabel && (
            <div className="border border-slate-100 text-slate-500 px-3 py-1 rounded-lg text-[12px] font-medium">
              {genderLabel}
            </div>
          )}
          {(audition.age_from || audition.age_to) && (
            <div className="border border-slate-100 text-slate-500 px-3 py-1 rounded-lg text-[12px] font-medium">
              {audition.age_from || "0"}-{audition.age_to || "100"} yrs
            </div>
          )}
          <div className="border border-slate-100 text-slate-500 px-3 py-1 rounded-lg text-[12px] font-medium">
            {audition.audition_format || "Hybrid"}
          </div>
          <div className="border border-emerald-100 text-emerald-600 px-3 py-1 rounded-lg text-[12px] font-semibold bg-emerald-50/20">
            Paid
          </div>
        </div>

        {/* Interactive Selectors Row */}
        <div className="flex items-center gap-3 mb-6">
          <Select defaultValue={statusLabel}>
            <SelectTrigger className={`w-fit h-9 px-3 border border-slate-100 rounded-lg font-semibold text-[13px] bg-white text-slate-600 focus:ring-0 [&>svg]:hidden`}>
              <div className="flex items-center gap-2">
                {statusLabel === "Active" ? <Play className="w-4 h-4 text-emerald-500 fill-emerald-500" /> : 
                 statusLabel === "Paused" ? <Pause className="w-4 h-4 text-amber-500 fill-amber-500" /> :
                 <FileText className="w-4 h-4 text-slate-400" />}
                <SelectValue />
              </div>
            </SelectTrigger>
            <SelectContent className="rounded-xl border-slate-100 shadow-xl">
               <SelectItem value="Active" className="rounded-lg">Active</SelectItem>
               <SelectItem value="Draft" className="rounded-lg">Draft</SelectItem>
               <SelectItem value="Paused" className="rounded-lg">Paused</SelectItem>
            </SelectContent>
          </Select>

          <Select defaultValue={priorityLabel}>
            <SelectTrigger className={`w-fit h-9 px-3 border border-slate-100 rounded-lg font-semibold text-[13px] bg-white text-slate-600 focus:ring-0 [&>svg]:hidden`}>
              <div className="flex items-center gap-2">
                {priorityLabel === "High" ? <AlertCircle className="w-4 h-4 text-rose-500" /> : <TrendingUp className="w-4 h-4 text-blue-500" />}
                <SelectValue />
              </div>
            </SelectTrigger>
            <SelectContent className="rounded-xl border-slate-100 shadow-xl">
               <SelectItem value="High" className="rounded-lg">High</SelectItem>
               <SelectItem value="Medium" className="rounded-lg">Medium</SelectItem>
               <SelectItem value="Low" className="rounded-lg">Low</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Information Table */}
        <div className="space-y-3 mb-6 text-[14px]">
          <div className="flex justify-between items-center">
            <span className="text-slate-400 font-medium font-normal">Location</span>
            <span className="text-slate-900 font-semibold">{audition.audition_city || audition.shooting_city || "TBD"}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-slate-400 font-medium font-normal">Compensation</span>
            <span className="text-slate-900 font-semibold">
              {audition.compensation || (audition.payment?.total_amount ? `₹${Number(audition.payment.total_amount).toLocaleString('en-IN')}` : "Negotiable")}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-slate-400 font-medium font-normal">Audition Start</span>
            <span className="text-emerald-500 font-semibold">{formatDate(audition.audition_date || audition.audition_start_date)}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-slate-400 font-medium font-normal">Created On</span>
            <span className="text-slate-400 font-medium opacity-70">{formatDate(audition.created_at)}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-slate-400 font-medium font-normal">Application Deadline</span>
            <span className="text-blue-500 font-semibold">{formatDate(audition.audition_end_date)}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-slate-400 font-medium font-normal">Shooting Period</span>
            <span className="text-slate-500 font-medium text-[12px]">
              {audition.shooting_start_date ? `${formatDate(audition.shooting_start_date)} - ${formatDate(audition.shooting_end_date)}` : "TBD"}
            </span>
          </div>
        </div>

        {/* Stats Section */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          <div className="bg-slate-50/50 rounded-xl py-3 text-center border border-slate-100">
            <div className="text-blue-500 text-[18px] font-semibold mb-0.5">{totalApplications}</div>
            <div className="text-slate-400 text-[9px] font-semibold uppercase tracking-wider">Applied</div>
          </div>
          <div className="bg-slate-50/50 rounded-xl py-3 text-center border border-slate-100">
            <div className="text-emerald-500 text-[18px] font-semibold mb-0.5">{shortlisted}</div>
            <div className="text-slate-400 text-[9px] font-semibold uppercase tracking-wider">Shortlisted</div>
          </div>
          <div className="bg-slate-50/50 rounded-xl py-3 text-center border border-slate-100">
            <div className="text-slate-400 text-[18px] font-semibold mb-0.5">{views}</div>
            <div className="text-slate-400 text-[9px] font-semibold uppercase tracking-wider">Views</div>
          </div>
        </div>

        {/* Card Footer Actions */}
        <div className="flex gap-3 mt-auto">
          <Button
            onClick={() => {
              setAuditionTab("pipeline");
              setSelectedAuditionId(audition.id);
              const { setSelectedRoleType } = useAuditionStore.getState();
              setSelectedRoleType(isCrew ? "crew" : "cast");
            }}
            className="flex-1 bg-blue-500 hover:bg-blue-600 text-white font-semibold h-11 rounded-lg text-[14px] shadow-none"
          >
            Pipeline
          </Button>

          <QuickActions
            setAuditionTab={setAuditionTab}
            audition={audition.id}
            setDeadline={setDeadline}
            setViewMode={setViewMode}
            trigger={
              <Button
                variant="outline"
                className="w-full border-slate-200 text-slate-800 font-semibold h-11 rounded-lg text-[14px] hover:bg-slate-50"
              >
                Actions
              </Button>
            }
          />
        </div>

        {viewMode && (
          <RoleDetailsDrawer setViewMode={setViewMode} role={role} />
        )}

        {deadline && (
          <ExtendDeadline
            setauditionsAll={setauditionsAll}
            auditionId={audition.id}
            setDeadline={setDeadline}
          />
        )}
      </CardContent>
    </Card>
  );
}

