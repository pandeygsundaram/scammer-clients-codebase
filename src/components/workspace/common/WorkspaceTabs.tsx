"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { DollarSign, Eye, Info, Layers, Newspaper, Settings, Tag } from "lucide-react";
import type { ListOfAdsSubTab, MainTabType, SubTabType } from "./workspaceTypes";

type Props = {
  activeMainTab: MainTabType;
  activeListOfAdsSubTab: ListOfAdsSubTab;
  setActiveListOfAdsSubTab: (tab: ListOfAdsSubTab) => void;
  activeSubTab: SubTabType;
  handleSubTabChange: (tab: SubTabType) => void;
};

const listTabs: { key: ListOfAdsSubTab; Icon: React.ElementType }[] = [
  { key: "List of Ads", Icon: Newspaper },
  { key: "Manage Settings", Icon: Settings },
  { key: "Live Preview", Icon: Eye },
];

const settingTabs: { key: SubTabType; Icon: React.ElementType }[] = [
  { key: "Ad Formats", Icon: Layers },
  { key: "Positions", Icon: Tag },
  { key: "Pricing Rules", Icon: DollarSign },
  { key: "GST Slab", Icon: Info },
];

export function WorkspaceTabs({
  activeMainTab,
  activeListOfAdsSubTab,
  setActiveListOfAdsSubTab,
  activeSubTab,
  handleSubTabChange,
}: Props) {
  return (
    <>
      <AnimatePresence>
        {activeMainTab === "List of Ads" && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="bg-white dark:bg-gray-900 border-b-2 border-b border-slate-200 dark:border-slate-700 px-6 shadow-sm mb-6"
          >
            <div className="flex h-auto w-full items-center justify-between max-w-4xl mx-auto">
              {listTabs.map(({ key, Icon }) => {
                const active = activeListOfAdsSubTab === key;
                return (
                  <button
                    key={key}
                    onClick={() => setActiveListOfAdsSubTab(key)}
                    className={`relative h-14 px-4 text-[14.5px] font-semibold tracking-[0.01em] transition-colors ${
                      active ? "text-[#4880FF]" : "text-slate-500 hover:text-[#4880FF]"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Icon size={16} className={active ? "text-[#4880FF]" : "text-slate-400"} />
                      <span>{key}</span>
                    </div>
                    {active && <span className="absolute left-[10%] right-[10%] bottom-0 h-[3px] bg-[#4880FF] rounded-t-md" />}
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {activeMainTab === "List of Ads" && activeListOfAdsSubTab === "Manage Settings" && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 mb-6 shadow-sm"
          >
            <div className="flex items-center justify-between px-6 py-4">
              <div className="flex items-center gap-3">
                {settingTabs.map(({ key, Icon }, index) => (
                  <React.Fragment key={key}>
                    <button
                      onClick={() => handleSubTabChange(key)}
                      className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                        activeSubTab === key
                          ? "bg-[#4880FF]/10 text-[#4880FF] ring-1 ring-[#4880FF]/30"
                          : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800"
                      }`}
                    >
                      <Icon className="w-4 h-4" strokeWidth={2.5} />
                      <span>{key}</span>
                    </button>
                    {index < settingTabs.length - 1 && <div className="h-5 w-px bg-slate-200 dark:bg-gray-700" />}
                  </React.Fragment>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
