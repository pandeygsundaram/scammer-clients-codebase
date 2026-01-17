"use client";

import { FC, useState } from "react";
import { Search, SlidersHorizontal, LayoutGrid, List, FileText, Users, Film, CheckCircle, TrendingUp } from "lucide-react";
import clsx from "clsx";
import { Dropdown } from "@/shared/components/Dropdown";
import { DropdownOption } from "@/shared/types/types";
import StatCard from "./StatCard";

type SortOption =
    | "newest"
    | "oldest"
    | "deadline"
    | "applications"
    | "views"
    | "performance"
    | "attention";

const SORT_OPTIONS: DropdownOption<SortOption>[] = [
    { value: "newest", label: "Newest First" },
    { value: "oldest", label: "Oldest First" },
    { value: "deadline", label: "Deadline Soon" },
    { value: "applications", label: "Most Applications" },
    { value: "views", label: "Most Views" },
    { value: "performance", label: "Best Performance" },
    { value: "attention", label: "Needs Attention" },
];


export type AuditionStatus = "all" | "active" | "draft" | "paused" | "closed";
type ViewMode = "grid" | "list" | "doc";

interface AuditionToolbarProps {
    search: string;
    status: AuditionStatus;
    sort: SortOption;
    view: ViewMode;

    counts?: Partial<Record<AuditionStatus, number>>;

    onSearchChange: (value: string) => void;
    onStatusChange: (status: AuditionStatus) => void;
    onSortChange: (value: SortOption) => void;
    onViewChange: (view: ViewMode) => void;
    onFilterClick?: () => void;
}

export const AuditionToolbar: FC<AuditionToolbarProps> = ({
    search,
    status,
    sort,
    view,
    counts = {},
    onSearchChange,
    onStatusChange,
    onSortChange,
    onViewChange,
    onFilterClick,
}) => {
    return (
        <div className="flex flex-col gap-6">
            <div className="flex gap-10">
                <StatCard
                    title="Total Auditions"
                    value={24}
                    icon={Film}
                    trend={{
                        value: "12%",
                        label: "this month",
                        direction: "up",
                    }}
                />

                <StatCard
                    title="Active Auditions"
                    value={12}
                    icon={CheckCircle}
                    iconBgClass="bg-green-100"
                    iconColorClass="text-green-600"
                    badge={{
                        text: "3 closing soon",
                        variant: "warning",
                    }}
                />
                <StatCard
                    title="Total Applications"
                    value="2,314"
                    icon={Users}
                    badge={{
                        text: "456 new",
                        variant: "danger",
                    }}
                />
                <StatCard
                    title="Avg. Conversion"
                    value="21.4%"
                    icon={TrendingUp}
                    iconBgClass="bg-yellow-100"
                    iconColorClass="text-yellow-600"
                    subtitle="views → applications"
                />

            </div>
            <div className="flex flex-wrap items-center gap-3 rounded-lg border bg-white p-4">

                {/* Search */}
                <div className="relative flex-1 min-w-[240px]">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                    <input
                        value={search}
                        onChange={(e) => onSearchChange(e.target.value)}
                        placeholder="Search by title, project, or location..."
                        className="w-full rounded-lg border bg-gray-50 py-2.5 pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                    />
                </div>

                {/* Status Tabs */}
                <div className="flex items-center gap-1 rounded-xl bg-gray-100 p-1">
                    <StatusTab
                        label="All"
                        active={status === "all"}
                        onClick={() => onStatusChange("all")}
                    />

                    <StatusTab
                        label="Active"
                        count={counts.active}
                        active={status === "active"}
                        onClick={() => onStatusChange("active")}
                    />

                    <StatusTab
                        label="Draft"
                        active={status === "draft"}
                        onClick={() => onStatusChange("draft")}
                    />

                    <StatusTab
                        label="Paused"
                        active={status === "paused"}
                        onClick={() => onStatusChange("paused")}
                    />

                    <StatusTab
                        label="Closed"
                        active={status === "closed"}
                        onClick={() => onStatusChange("closed")}
                    />
                </div>

                {/* Filters */}
                <button
                    onClick={onFilterClick}
                    className="flex items-center gap-2 rounded-md border px-4 py-2 text-sm font-medium hover:bg-gray-50"
                >
                    <SlidersHorizontal className="h-4 w-4" />
                    Filters
                </button>

                {/* Sort */}
                <Dropdown
                    value={sort}
                    options={SORT_OPTIONS}
                    onChange={onSortChange}
                    className="w-56"
                />


                {/* View Toggle */}
                <div className="flex rounded-md border bg-white overflow-hidden">
                    <ViewButton
                        active={view === "grid"}
                        onClick={() => onViewChange("grid")}
                    >
                        <LayoutGrid className="h-4 w-4" />
                    </ViewButton>

                    <ViewButton
                        active={view === "list"}
                        onClick={() => onViewChange("list")}
                    >
                        <List className="h-4 w-4" />
                    </ViewButton>

                    <ViewButton
                        active={view === "doc"}
                        onClick={() => onViewChange("doc")}
                    >
                        <FileText className="h-4 w-4" />
                    </ViewButton>
                </div>
            </div>
        </div>
    );
};

const StatusTab: FC<{
    label: string;
    count?: number;
    active: boolean;
    onClick: () => void;
}> = ({ label, count, active, onClick }) => (
    <button
        onClick={onClick}
        className={`flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium transition
      ${active
                ? "bg-white text-blue-600 shadow"
                : "text-gray-600 hover:text-gray-900"
            }`}
    >
        {label}
        {count !== undefined && (
            <span className="rounded-full bg-green-100 px-2 text-xs text-green-700">
                {count}
            </span>
        )}
    </button>
);

const ViewButton: FC<{
    active: boolean;
    onClick: () => void;
    children: React.ReactNode;
}> = ({ active, onClick, children }) => (
    <button
        type="button"
        onClick={onClick}
        className={clsx(
            "flex items-center justify-center px-3 py-2 transition",
            "border-r last:border-r-0",
            active
                ? "bg-muted text-foreground"
                : "text-muted-foreground hover:bg-muted/60"
        )}
    >
        {children}
    </button>
);