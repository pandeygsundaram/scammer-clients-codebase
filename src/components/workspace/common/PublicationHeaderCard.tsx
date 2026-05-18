"use client";

import { motion } from "framer-motion";
import { Calendar, Languages, MapPin, Newspaper, Users } from "lucide-react";
import type { PublicationDetailsData } from "@/components/workspace/newspaper/PublicationDetails";
import type { MainTabType } from "./workspaceTypes";
import { formatToReadableNumber } from "./workspaceUtils";

type Props = {
  publicationData: PublicationDetailsData;
  selectedStateNames: string[];
  selectedCityNames: string[];
  activeMainTab: MainTabType;
  setActiveMainTab: (tab: MainTabType) => void;
};

const mainTabs: MainTabType[] = ["List of Ads", "Profile Setting"];

export function PublicationHeaderCard({
  publicationData,
  selectedStateNames,
  selectedCityNames,
  activeMainTab,
  setActiveMainTab,
}: Props) {
  const location = [selectedCityNames.join(", "), selectedStateNames.join(", ")]
    .filter(Boolean)
    .join(", ");

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white dark:bg-gray-900 rounded-2xl border border-slate-200 dark:border-gray-800 overflow-hidden mb-6 shadow-sm w-full"
    >
      <div className="p-6">
        <div className="flex flex-col md:flex-row gap-8 items-start">
          <div className="w-36 h-36 rounded-2xl bg-slate-50 dark:bg-gray-800 border border-slate-100 dark:border-gray-700 flex items-center justify-center flex-shrink-0 shadow-sm overflow-hidden">
            {publicationData.logo ? (
              <img src={publicationData.logo} alt={publicationData.newspaperName} className="w-full h-full object-cover" />
            ) : (
              <span className="text-4xl font-bold text-gray-400 dark:text-gray-600">
                {publicationData.newspaperName ? publicationData.newspaperName.charAt(0) : "P"}
              </span>
            )}
          </div>

          <div className="flex-1 min-w-0 py-1">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <h1 className="text-4xl font-bold text-slate-900 dark:text-white tracking-tight">
                    {publicationData.newspaperName || "Publication Name"}
                  </h1>
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-[#4880FF]/10 text-[#4880FF] border-0">
                    Verified Publication
                  </span>
                </div>
                <p className="text-slate-600 dark:text-gray-400 text-sm leading-relaxed line-clamp-2">
                  {publicationData.description || "No description provided"}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-y-3 gap-x-6 text-sm text-slate-600 dark:text-gray-400">
              {publicationData.language && <HeaderMeta Icon={Languages} label={publicationData.language} />}
              {publicationData.schedule && <HeaderMeta Icon={Calendar} label={publicationData.schedule} />}
              {publicationData.readership && <HeaderMeta Icon={Users} label={`${publicationData.readership} Readership`} />}
              {publicationData.circulation && (
                <HeaderMeta Icon={Newspaper} label={`${formatToReadableNumber(publicationData.circulation)} Circulation`} />
              )}
              {publicationData.establishedYear && <HeaderMeta Icon={Calendar} label={publicationData.establishedYear} />}
              {location && <HeaderMeta Icon={MapPin} label={location} strong />}
            </div>
          </div>
        </div>
      </div>

      <div className="px-6 border-t border-slate-100 bg-slate-50/50">
        <div className="flex gap-6">
          {mainTabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveMainTab(tab)}
              className={`py-3 text-sm font-semibold transition-all border-b-2 -mb-[1px] ${
                activeMainTab === tab
                  ? "text-blue-600 border-blue-600"
                  : "text-slate-500 border-transparent hover:text-slate-900 hover:border-slate-300"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

function HeaderMeta({ Icon, label, strong = false }: { Icon: any; label: string; strong?: boolean }) {
  return (
    <div className="flex items-center gap-2 group">
      <div className="p-1.5 rounded-full bg-slate-100 dark:bg-gray-800 group-hover:bg-[#4880FF]/10 transition-colors">
        <Icon className="w-4 h-4 text-slate-500 dark:text-gray-400 group-hover:text-[#4880FF]" />
      </div>
      <span className={strong ? "font-semibold text-slate-700 dark:text-white" : "font-semibold"}>{label}</span>
    </div>
  );
}
