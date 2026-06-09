"use client";

import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { Calendar, Languages, Loader2, MapPin, Newspaper, Pencil, Users } from "lucide-react";
import toast from "react-hot-toast";
import type { PublicationDetailsData } from "@/components/workspace/newspaper/PublicationDetails";
import type { MainTabType } from "./workspaceTypes";
import { formatToReadableNumber } from "./workspaceUtils";

type Props = {
  publicationData: PublicationDetailsData;
  selectedStateNames: string[];
  selectedCityNames: string[];
  activeMainTab: MainTabType;
  setActiveMainTab: (tab: MainTabType) => void;
  onImageUpload: (image: File) => Promise<string>;
};

const mainTabs: MainTabType[] = ["List of Ads", "Profile Setting"];

export function PublicationHeaderCard({
  publicationData,
  selectedStateNames,
  selectedCityNames,
  activeMainTab,
  setActiveMainTab,
  onImageUpload,
}: Props) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploadingImage, setIsUploadingImage] = useState(false);

  const imageUrl =
    typeof publicationData.image === "string"
      ? publicationData.image
      : publicationData.logo;

  const handleImageChange = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image file.");
      return;
    }

    try {
      setIsUploadingImage(true);
      await onImageUpload(file);
      toast.success("Publication image updated successfully.");
    } catch (error) {
      console.error("Failed to update publication image:", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to update publication image.",
      );
    } finally {
      setIsUploadingImage(false);
    }
  };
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
          <div className="relative w-36 h-36 rounded-2xl bg-slate-50 dark:bg-gray-800 border border-slate-100 dark:border-gray-700 flex items-center justify-center flex-shrink-0 shadow-sm overflow-hidden">
            {imageUrl ? (
              <img
                src={imageUrl}
                alt={publicationData.newspaperName || "Publication"}
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="text-4xl font-bold text-gray-400 dark:text-gray-600">
                {publicationData.newspaperName
                  ? publicationData.newspaperName.charAt(0)
                  : "P"}
              </span>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleImageChange}
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploadingImage}
              aria-label="Edit publication image"
              className="absolute bottom-2 right-2 inline-flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-70 dark:border-gray-700 dark:bg-gray-900 dark:text-white"
            >
              {isUploadingImage ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Pencil className="h-4 w-4" />
              )}
            </button>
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
              {publicationData.readership && <HeaderMeta Icon={Users} label={`${publicationData.readership} Readership `} />}
              {publicationData.circulation && (
                <HeaderMeta Icon={Newspaper} label={`${publicationData.circulation.toLocaleString()} Circulation`} />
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
