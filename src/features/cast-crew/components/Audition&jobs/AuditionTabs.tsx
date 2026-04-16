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
    <div className="w-full grid grid-flow-col px-1.5 col-span-3 bg-white border items-center border-zinc-200 rounded-md h-auto flex-wrap gap-1 mb-4">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onTabChange(tab.id)}
          className={`px-4 py-2 text-sm font-medium transition-colors ${
            activeTab === tab.id
              ? "border-b-2 border-black text-black"
              : "text-zinc-600 hover:bg-zinc-100"
          }`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
};
