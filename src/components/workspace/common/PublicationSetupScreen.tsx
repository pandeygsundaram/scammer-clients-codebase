"use client";

import { motion } from "framer-motion";
import { Newspaper, Settings } from "lucide-react";
import { PublicationDetails, type PublicationDetailsData } from "@/components/workspace/newspaper/PublicationDetails";
import type { LocationItem } from "@/lib/api/PublicationProfiles/agencyProfile";
import type { WorkspaceMediaType } from "./workspaceTypes";

type Props = {
  className?: string;
  showForm: boolean;
  setShowForm: (value: boolean) => void;
  publicationData: PublicationDetailsData;
  states: LocationItem[];
  cities: LocationItem[];
  setupDescription: string;
  mediaType?: WorkspaceMediaType;
  onSave: (details: PublicationDetailsData) => void;
  onUpdate: (details: PublicationDetailsData) => void;
};

export function PublicationSetupScreen({
  className = "",
  showForm,
  setShowForm,
  publicationData,
  states,
  cities,
  setupDescription,
  mediaType,
  onSave,
  onUpdate,
}: Props) {
  return (
    <div className={`flex flex-col min-h-screen ${className}`}>
      <main className="flex-1 overflow-y-auto bg-gray-50 dark:bg-gray-950">
        <div className="p-4 md:p-6 max-w-5xl mx-auto space-y-6 pb-12">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-6 shadow-sm"
          >
            <div className="flex items-center gap-5">
              <div className="w-20 h-20 bg-blue-50 dark:bg-blue-900/30 rounded-2xl flex items-center justify-center flex-shrink-0">
                <Newspaper className="w-9 h-9 text-[#4880FF]" strokeWidth={2} />
              </div>
              <div>
                <h1 className="text-2xl font-semibold text-gray-900 dark:text-white mb-2 tracking-tight">
                  Welcome to your Workspace
                </h1>
                <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed max-w-xl font-normal">
                  Your digital newsroom is ready. To get started, please set up your publication profile,
                  including circulation metrics and regional settings.
                </p>
              </div>
            </div>
          </motion.div>

          {!showForm && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-16 shadow-sm text-center"
            >
              <div className="flex justify-center mb-8">
                <div className="w-32 h-32 bg-blue-50 dark:bg-blue-900/20 rounded-full flex items-center justify-center ring-8 ring-blue-50/50 dark:ring-blue-900/10">
                  <Newspaper className="w-16 h-16 text-[#4880FF]" strokeWidth={1.5} />
                </div>
              </div>
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4 tracking-tight">
                Publication Setup Required
              </h2>
              <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed max-w-lg mx-auto mb-8 font-normal">
                {setupDescription}
              </p>
              <button
                onClick={() => setShowForm(true)}
                className="inline-flex items-center gap-2.5 px-8 py-3.5 bg-[#4880FF] hover:bg-[#386fe5] text-white rounded-full font-medium text-sm shadow-lg shadow-[#4880FF]/25 transition-all hover:-translate-y-0.5"
              >
                <Settings className="w-5 h-5" strokeWidth={2.5} />
                <span>Start Configuration</span>
              </button>
            </motion.div>
          )}

          {showForm && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
              <PublicationDetails
                onSave={onSave}
                onUpdate={onUpdate}
                initialData={publicationData}
                isInitialSetup
                states={states}
                cities={cities}
                mediaType={mediaType}
              />
            </motion.div>
          )}
        </div>
      </main>
    </div>
  );
}
