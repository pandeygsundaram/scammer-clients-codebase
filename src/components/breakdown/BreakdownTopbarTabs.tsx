"use client";

import { useRouter } from "next/navigation";

interface Props {
  projectName?: string;
  pageName?: string;
  movieId?: string;
}

/**
 * LEFT content of the producer Topbar when viewing the Breakdown flow:
 * project name + Breakdown / Elements / Reports tab strip. Passed into the
 * shared Topbar via `useTopbarSlot({ left: <BreakdownTopbarTabs ... /> })`
 * so the chrome stays mounted across SPA navigations.
 */
export function BreakdownTopbarTabs({ pageName, movieId }: Props) {
  const router = useRouter();
  const isActive = (label?: string) => !!pageName && pageName === label;

  return (
    <div className="flex items-center gap-1">
        <Tab
          icon="/icons/breakdownic.svg"
          label="Breakdown"
          active={isActive("Breakdown")}
          onClick={() => {
            if (movieId) router.push(`/breakdown/${movieId}/edit`);
          }}
        />
        <Tab
          icon="/icons/elements.svg"
          label="Elements"
          active={isActive("Elements")}
          onClick={() => {
            if (movieId) router.push(`/breakdown/${movieId}/elements`);
          }}
        />
        <Tab
          icon="/icons/report.svg"
          label="Reports"
          active={isActive("Reports")}
          onClick={() => {
            if (movieId) router.push(`/breakdown/${movieId}/reports`);
          }}
        />
    </div>
  );
}

function Tab({
  icon,
  label,
  active,
  onClick,
}: {
  icon: string;
  label: string;
  active?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`relative group flex items-center gap-2 px-3 py-1 rounded-md cursor-pointer transition ${
        active
          ? "text-blue-600 bg-blue-100"
          : "text-gray-700 hover:bg-gray-50"
      }`}
    >
      <img src={icon} alt={label} className="w-4 h-4" />
      <span className="relative text-sm font-medium">
        {label}
        <span className="pointer-events-none absolute left-0 -bottom-0.5 h-[2px] w-full origin-left scale-x-0 rounded-full bg-blue-500 transition-transform duration-300 ease-out group-hover:scale-x-100" />
      </span>
    </button>
  );
}
