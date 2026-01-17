"use client";

import { BarChart3, Plus } from "lucide-react";

interface AuditionsHeaderProps {
  title: string;
  subtitle: string;
  onAnalyticsClick?: () => void;
  onCreateClick?: () => void;
}

export const AuditionsHeader = ({
  title,
  subtitle,
  onAnalyticsClick,
  onCreateClick,
}: AuditionsHeaderProps) => {
  return (
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">{title}</h1>
        <p className="text-sm text-gray-500">{subtitle}</p>
      </div>

      <div className="flex items-center gap-3">
        <button
          onClick={onAnalyticsClick}
          className="flex items-center gap-2 rounded-xl border bg-white px-4 py-2 text-sm font-medium hover:bg-gray-50"
        >
          <BarChart3 className="h-4 w-4" />
          Analytics
        </button>

        <button
          onClick={onCreateClick}
          className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
        >
          <Plus className="h-4 w-4" />
          Create New Audition
        </button>
      </div>
    </div>
  );
};
