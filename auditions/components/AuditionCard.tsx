"use client";

import { FC } from "react";
import {
  MapPin,
  DollarSign,
  Clock,
  Bell,
  Camera,
  ExternalLink,
} from "lucide-react";
import { ActionMenu } from "@/shared/components/ActionMenu";

export type AuditionStatus = "active" | "draft" | "paused" | "closed" | "Active" | "Closed";
export type AuditionPriority = "high" | "medium" | "low" | "High" | "Medium" | "Low";

import {
  Eye,
  Pencil,
  Send,
  Calendar,
  Copy,
  Share2,
  Download,
  Pause,
  Archive,
  Trash,
} from "lucide-react";
import { ActionItem } from "@/shared/types/types";

export interface Audition {
  id: string;
  title: string;
  category?: string;
  project_id?: string;
  role: string;
  genre?: string;
  location: string;
  budget: number | string;
  deadline: string;
  status: AuditionStatus;
  priority: AuditionPriority;
  applications: number;
  shortlisted?: number;
  views: number;
  notifications?: number;
  created_at?: string;
  updated_at?: string;
  description?: string;
  requirements?: string;
  casting_director?: string;
}

export interface AuditionCardProps {
  audition: Audition;
  onView?: (id: string) => void;
  onSelect?: (id: string) => void;
  isSelected?: boolean;
  onManagePipeline?: () => void;
  onEdit?: () => void;
  onMessage?: () => void;
  onExtend?: () => void;
  onDuplicate?: () => void;
  onShare?: () => void;
  onExport?: () => void;
  onPause?: () => void;
  onArchive?: () => void;
  onRemove?: () => void;
}

const priorityStyles: Record<string, string> = {
  high: "bg-red-100 text-red-600",
  High: "bg-red-100 text-red-600",
  medium: "bg-yellow-100 text-yellow-600",
  Medium: "bg-yellow-100 text-yellow-600",
  low: "bg-green-100 text-green-600",
  Low: "bg-green-100 text-green-600",
};

export const AuditionCard: FC<AuditionCardProps> = ({
  audition,
  onView,
  onSelect,
  isSelected,
  onManagePipeline,
  onEdit,
  onMessage,
  onExtend,
  onDuplicate,
  onShare,
  onExport,
  onPause,
  onArchive,
  onRemove,
}) => {
  const {
    title,
    category = "Film",
    role,
    genre = "Drama",
    status,
    priority,
    location,
    budget,
    deadline,
    applications,
    shortlisted = 0,
    views,
    notifications = 0,
  } = audition;

  const actions: ActionItem[] = [
    { label: "View Details", icon: <Eye className="h-4 w-4" />, onClick: () => onView?.(audition.id) },
    { label: "Edit Audition", icon: <Pencil className="h-4 w-4" />, onClick: onEdit || (() => { }) },
    { label: "Message Applicants", icon: <Send className="h-4 w-4" />, onClick: onMessage || (() => { }) },
    { label: "Extend Deadline", icon: <Calendar className="h-4 w-4" />, onClick: onExtend || (() => { }) },
    { label: "Duplicate Audition", icon: <Copy className="h-4 w-4" />, onClick: onDuplicate || (() => { }) },
    { label: "Share Link", icon: <Share2 className="h-4 w-4" />, onClick: onShare || (() => { }) },
    { label: "Export Applications", icon: <Download className="h-4 w-4" />, onClick: onExport || (() => { }) },
    { label: "Pause Audition", icon: <Pause className="h-4 w-4" />, onClick: onPause || (() => { }) },
    { label: "Archive", icon: <Archive className="h-4 w-4" />, onClick: onArchive || (() => { }) },
    {
      label: "Delete",
      icon: <Trash className="h-4 w-4" />,
      onClick: onRemove || (() => { }),
      destructive: true,
    },
  ];
  return (
    <div className="w-full max-w-md rounded-2xl border bg-white p-5 shadow-sm space-y-4">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <span className="inline-block rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-600">
            {category}
          </span>

          <h3 className="text-lg font-semibold text-gray-900">{title}</h3>

          <p className="text-sm text-gray-500">
            {role} – {genre}
          </p>
        </div>

        <div className="flex items-center gap-3">
          {onSelect && (
            <input
              type="checkbox"
              checked={isSelected}
              onChange={(e) => onSelect(audition.id)}
              className="h-4 w-4"
            />
          )}
          <span className="h-2 w-2 rounded-full bg-green-500" />

          <div className="relative">
            <Bell className="h-5 w-5 text-gray-500" />
            {notifications > 0 && (
              <span className="absolute -top-2 -right-2 rounded-full bg-red-500 px-1.5 text-xs text-white">
                {notifications}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Tags */}
      <div className="flex flex-wrap gap-2">
        <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700">
          {status === 'active' || status === 'Active' ? 'Active' : status === 'closed' || status === 'Closed' ? 'Closed' : status}
        </span>

        <span
          className={`rounded-full px-3 py-1 text-xs font-medium ${priorityStyles[priority]}`}
        >
          {priority}
        </span>

        <span className="flex items-center gap-1 rounded-full bg-blue-100 px-3 py-1 text-xs text-blue-600">
          <Camera className="h-3 w-3" />
          Cast
        </span>
      </div>

      {/* Meta Info */}
      <div className="space-y-2 text-sm text-gray-600">
        <div className="flex items-center gap-2">
          <MapPin className="h-4 w-4" />
          {location}
        </div>

        <div className="flex items-center gap-2">
          <DollarSign className="h-4 w-4" />
          {typeof budget === 'number' ? `₹${budget.toLocaleString()}` : budget}
        </div>

        <div className="flex items-center gap-2">
          <Clock className="h-4 w-4" />
          Deadline: {deadline}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-2 rounded-xl bg-gray-50 p-3">
        <Stat value={applications} label="APPS" />
        <Stat value={shortlisted} label="SHORT" />
        <Stat value={views} label="VIEWS" />
      </div>

      {/* CTA */}
      <button
        onClick={onManagePipeline}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
      >
        <ExternalLink className="h-4 w-4" />
        Manage Pipeline
      </button>
      <ActionMenu actions={actions} />
    </div>
  );
};

const Stat: FC<{ value: number; label: string }> = ({ value, label }) => (
  <div className="text-center">
    <p className="text-base font-semibold text-gray-900">{value}</p>
    <p className="text-xs text-gray-500">{label}</p>
  </div>
);
