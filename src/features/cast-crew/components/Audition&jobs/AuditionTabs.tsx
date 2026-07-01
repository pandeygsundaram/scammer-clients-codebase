"use client";

import React from "react";

interface Tab {
  id: string;
  label: string;
}

interface AuditionTabsProps {
  tabs: Tab[];
  activeTab: string;
  onTabChange: (tabId: string) => void;
}

export const AuditionTabs: React.FC<AuditionTabsProps> = ({
  tabs,
  activeTab,
  onTabChange,
}) => {
  return (
    <div className="w-full grid grid-cols-3 p-1.5 bg-white border border-zinc-200 rounded-2xl items-center gap-1.5 mb-6 shadow-sm">
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className={`w-full text-center py-2.5 text-sm font-semibold transition-all duration-200 rounded-xl ${
              isActive
                ? "bg-[#0f62fe] text-white shadow-sm font-bold"
                : "text-zinc-600 hover:text-zinc-900 hover:bg-zinc-50"
            }`}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
};
