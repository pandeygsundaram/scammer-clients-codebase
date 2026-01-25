/**
 * Shared components for Audition Management
 * Reusable, single-responsibility components
 */

import React, { FC } from "react";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Card } from "../ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { Input } from "../ui/input";
import {
  AuditionStatus,
  PriorityLevel,
} from "@/features/auditions/lib/utils/types";
import { AlertCircle, ChevronDown, Search, X } from "lucide-react";

// ============================================================================
// STATUS BADGE COMPONENT
// ============================================================================

interface StatusBadgeProps {
  status: AuditionStatus;
  variant?: "default" | "outline" | "destructive";
}

export const StatusBadge: FC<StatusBadgeProps> = ({
  status,
  variant = "default",
}) => {
  const statusColors: Record<AuditionStatus, string> = {
    [AuditionStatus.DRAFT]: "bg-gray-100 text-gray-700",
    [AuditionStatus.PUBLISHED]: "bg-blue-100 text-blue-700",
    [AuditionStatus.ACTIVE]: "bg-green-100 text-green-700",
    [AuditionStatus.PAUSED]: "bg-yellow-100 text-yellow-700",
    [AuditionStatus.CLOSED]: "bg-red-100 text-red-700",
    [AuditionStatus.ARCHIVED]: "bg-gray-200 text-gray-600",
  };

  return <Badge className={statusColors[status]}>{status}</Badge>;
};

// ============================================================================
// PRIORITY BADGE COMPONENT
// ============================================================================

interface PriorityBadgeProps {
  priority: PriorityLevel;
}

export const PriorityBadge: FC<PriorityBadgeProps> = ({ priority }) => {
  const priorityColors: Record<PriorityLevel, string> = {
    [PriorityLevel.CRITICAL]: "bg-red-100 text-red-700 border-red-300",
    [PriorityLevel.HIGH]: "bg-orange-100 text-orange-700 border-orange-300",
    [PriorityLevel.MEDIUM]: "bg-yellow-100 text-yellow-700 border-yellow-300",
    [PriorityLevel.LOW]: "bg-green-100 text-green-700 border-green-300",
  };

  return (
    <Badge className={`border ${priorityColors[priority]}`}>{priority}</Badge>
  );
};

// ============================================================================
// SEARCH BAR COMPONENT
// ============================================================================

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  onClear?: () => void;
}

export const SearchBar: FC<SearchBarProps> = ({
  value,
  onChange,
  placeholder = "Search auditions...",
  onClear,
}) => {
  return (
    <div className="relative">
      <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
      <Input
        type="text"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="pl-10 pr-8"
      />
      {value && (
        <button
          onClick={() => {
            onChange("");
            onClear?.();
          }}
          className="absolute right-3 top-3"
        >
          <X className="w-4 h-4 text-gray-400 hover:text-gray-600" />
        </button>
      )}
    </div>
  );
};

// ============================================================================
// FILTER DROPDOWN COMPONENT
// ============================================================================

interface FilterOption {
  value: string;
  label: string;
}

interface FilterDropdownProps {
  label: string;
  options: FilterOption[];
  value?: string;
  onChange: (value: string) => void;
  placeholder?: string;
  multiple?: boolean;
}

export const FilterDropdown: FC<FilterDropdownProps> = ({
  label,
  options,
  value,
  onChange,
  placeholder = "Select...",
  multiple = false,
}) => {
  return (
    <div className="flex flex-col gap-2">
      <label className="text-sm font-medium text-gray-700">{label}</label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger className="w-full">
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};

// ============================================================================
// EMPTY STATE COMPONENT
// ============================================================================

interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: React.ReactNode;
  action?: {
    label: string;
    onClick: () => void;
  };
}

export const EmptyState: FC<EmptyStateProps> = ({
  title,
  description,
  icon,
  action,
}) => {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4">
      {icon && <div className="mb-4 text-gray-400">{icon}</div>}
      <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
      {description && (
        <p className="text-gray-600 mb-6 max-w-md text-center">{description}</p>
      )}
      {action && (
        <Button onClick={action.onClick} className="mt-4">
          {action.label}
        </Button>
      )}
    </div>
  );
};

// ============================================================================
// ERROR ALERT COMPONENT
// ============================================================================

interface ErrorAlertProps {
  message: string;
  onDismiss?: () => void;
  details?: string;
}

export const ErrorAlert: FC<ErrorAlertProps> = ({
  message,
  onDismiss,
  details,
}) => {
  return (
    <div className="rounded-lg bg-red-50 border border-red-200 p-4 flex gap-4">
      <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
      <div className="flex-1">
        <h3 className="font-medium text-red-900">{message}</h3>
        {details && <p className="text-sm text-red-700 mt-1">{details}</p>}
      </div>
      {onDismiss && (
        <button
          onClick={onDismiss}
          className="text-red-600 hover:text-red-800 flex-shrink-0"
        >
          <X className="w-5 h-5" />
        </button>
      )}
    </div>
  );
};

// ============================================================================
// LOADING SKELETON COMPONENT
// ============================================================================

interface SkeletonProps {
  count?: number;
  height?: string;
  width?: string;
  circle?: boolean;
}

export const Skeleton: FC<SkeletonProps> = ({
  count = 1,
  height = "h-4",
  width = "w-full",
  circle = false,
}) => {
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className={`
            animate-pulse rounded-md 
            ${circle ? "rounded-full" : ""}
            ${height} ${width}
            bg-gray-200
            ${count > 1 ? "mb-3" : ""}
          `}
        />
      ))}
    </>
  );
};

// ============================================================================
// STATS CARD COMPONENT
// ============================================================================

interface StatsCardProps {
  label: string;
  value: number | string;
  icon?: React.ReactNode;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  onClick?: () => void;
}

export const StatsCard: FC<StatsCardProps> = ({
  label,
  value,
  icon,
  trend,
  onClick,
}) => {
  return (
    <Card
      className="p-6 cursor-pointer hover:shadow-lg transition-shadow"
      onClick={onClick}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-gray-600">{label}</p>
          <p className="text-2xl font-bold text-gray-900 mt-2">{value}</p>
          {trend && (
            <p
              className={`text-sm mt-2 ${trend.isPositive ? "text-green-600" : "text-red-600"}`}
            >
              {trend.isPositive ? "+" : "-"}
              {Math.abs(trend.value)}%
            </p>
          )}
        </div>
        {icon && <div className="text-gray-400">{icon}</div>}
      </div>
    </Card>
  );
};

// ============================================================================
// CONFIRMATION DIALOG COMPONENT
// ============================================================================

interface ConfirmationDialogProps {
  title: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  isOpen: boolean;
  isLoading?: boolean;
  onConfirm: () => void | Promise<void>;
  onCancel: () => void;
  isDangerous?: boolean;
}

export const ConfirmationDialog: FC<ConfirmationDialogProps> = ({
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  isOpen,
  isLoading = false,
  onConfirm,
  onCancel,
  isDangerous = false,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <Card className="w-full max-w-md mx-4">
        <div className="p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-2">{title}</h2>
          {description && (
            <p className="text-gray-600 text-sm mb-6">{description}</p>
          )}
          <div className="flex gap-3 justify-end">
            <Button variant="outline" onClick={onCancel} disabled={isLoading}>
              {cancelLabel}
            </Button>
            <Button
              onClick={onConfirm}
              disabled={isLoading}
              className={isDangerous ? "bg-red-600 hover:bg-red-700" : ""}
            >
              {isLoading ? "Loading..." : confirmLabel}
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
};

// ============================================================================
// PAGINATION COMPONENT
// ============================================================================

interface PaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  isLoading?: boolean;
}

export const Pagination: FC<PaginationProps> = ({
  page,
  totalPages,
  onPageChange,
  isLoading = false,
}) => {
  return (
    <div className="flex items-center justify-center gap-2 mt-6">
      <Button
        variant="outline"
        onClick={() => onPageChange(Math.max(1, page - 1))}
        disabled={page === 1 || isLoading}
      >
        Previous
      </Button>
      <span className="text-sm text-gray-600">
        Page {page} of {totalPages}
      </span>
      <Button
        variant="outline"
        onClick={() => onPageChange(Math.min(totalPages, page + 1))}
        disabled={page === totalPages || isLoading}
      >
        Next
      </Button>
    </div>
  );
};
