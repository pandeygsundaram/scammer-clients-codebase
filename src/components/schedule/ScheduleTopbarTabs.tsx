"use client";

import { useRouter, usePathname } from "next/navigation";

const tabs = [
  { label: "Schedule",      icon: "/icons/schedule.svg", href: "/schedule" },
  { label: "Strip Board",   icon: "/icons/b2.svg",       href: "/schedule/strip-board" },
  { label: "Shooting Days", icon: "/icons/b3.svg",       href: "/schedule/shooting-days" },
];

/**
 * LEFT content of the producer Topbar when viewing the Schedule flow:
 * Schedule / Strip Board / Shooting Days tabs. The V2 badge + project name are
 * rendered persistently by the Topbar itself, so they stay consistent across
 * every movie menu and don't re-mount on navigation.
 */
export function ScheduleTopbarTabs() {
  const router = useRouter();
  const pathname = usePathname();

  const isActive = (href: string) =>
    href === "/schedule" ? pathname === href : pathname.startsWith(href);

  return (
    <div className="flex items-center gap-0.5 sm:gap-1 shrink-0">
      {tabs.map((tab) => (
          <button
            key={tab.label}
            onClick={() => router.push(tab.href)}
            title={tab.label}
            className={`flex items-center gap-2 px-2 sm:px-3 py-1.5 rounded-lg text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
              isActive(tab.href)
                ? "bg-blue-50 text-blue-500"
                : "text-gray-600 hover:bg-gray-50"
            }`}
          >
            <img src={tab.icon} alt={tab.label} className="w-4 h-4 shrink-0" />
            <span className="hidden lg:inline">{tab.label}</span>
          </button>
        ))}
    </div>
  );
}
