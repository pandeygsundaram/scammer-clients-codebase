"use client";

import {
  Bookmark,
  Calendar,
  Clock,
  GitCompare,
  Globe,
  Languages,
  Newspaper as NewspaperIcon,
  Share2,
  UserRound,
  Users,
  X,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { SheetDescription, SheetTitle } from "@/components/ui/sheet";
import type { NewsAgency, NewspaperDetails } from "@/types/newspaper";
import { MediaType } from "../../config/types";

export function DetailsDrawerHeader({
  newspaper,
  newspaperDetails,
  onClose,
  onCompare,
  onSave,
  mediaType,
}: {
  newspaper: NewsAgency;
  newspaperDetails: NewspaperDetails | null;
  onClose: () => void;
  onCompare: () => void;
  onSave: () => void;
  mediaType: MediaType;
}) {
  const router = useRouter();
  const lang =
    newspaperDetails?.language || (newspaper as any).languages[0]?.name;
  const format = newspaperDetails?.format || (newspaper as any).schedule;
  const readership =
    newspaperDetails?.readership || (newspaper as any).readership;
  const circulation =
    newspaperDetails?.circulation || (newspaper as any).circulation;
  const establishedYear =
    (newspaperDetails as any)?.established_year || (newspaper as any).estd_year;
  const editions =
    (newspaperDetails as any)?.editions || (newspaper as any).editions;

  const badge =
    "flex items-center gap-[6px] group bg-[#F1F5F9] rounded-[8px] border border-[#E2E8F0] px-[6px] py-[2px] ";
  const icon =
    "p-1 rounded-full bg-slate-100 group-hover:bg-[#4880FF]/10 transition-colors flex items-center justify-center";
  const iconClass = "w-3.5 h-3.5 text-slate-500 group-hover:text-[#4880FF]";
  const label = "text-[12px] font-semibold text-[#314158]";

  return (
    <div className="p-4  border-b border-border bg-white flex-shrink-0">
      <SheetTitle className="sr-only ">
        {newspaperDetails?.name || newspaper.name}
      </SheetTitle>
      <SheetDescription className="sr-only">
        View detailed advertising package information, customize ad formats,
        select page positions, and add to cart
      </SheetDescription>

      <div className="flex justify-between items-start gap-4">
        <div className="flex-1 space-y-1.5 min-w-0">
          <div className="flex items-center gap-3">
            <h2 className="text-xl font-bold text-slate-900 leading-tight">
              {newspaperDetails?.name || newspaper.name}
            </h2>

            <span className=" border-l-[3px] border-l-[#FE9A00] bg-[#FEF3C6] px-[6px] py-[4px] text-[12px] font-semibold text-[#BB4D00]">
              {mediaType === "magazine" ? "Magazine" : "Newspaper"}
            </span>
            <div className="h-5 w-px bg-[#62748E]" />

            <button
              type="button"
              onClick={() => {
                if (!newspaper.agency_details) return;

                router.push(`/portfolio/${newspaper.agency_details}`);
              }}
              disabled={!newspaper.agency_details}
              className="inline-flex items-center gap-1 rounded-[4px] border border-[#4880FF] bg-white px-[6px] py-[4px] text-[12px] font-semibold text-[#2563EB] hover:bg-[#EFF6FF] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <UserRound size={14} strokeWidth={2} />
              <span>View Profile</span>
              <span className="text-[14px] leading-none">→</span>
            </button>
          </div>

          {(newspaperDetails?.description ||
            (newspaper as any).description) && (
            <div className="pl-3 border-l-2 border-slate-300">
              <p className="text-[12px] text-slate-600 leading-relaxed line-clamp-2">
                {newspaperDetails?.description ||
                  (newspaper as any).description}
              </p>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-x-1 gap-y-1.5 pt-0.5">
            {lang && (
              <div className={badge}>
                <div className={icon}>
                  <Languages className={iconClass} />
                </div>
                <span className={label}>{lang}</span>
              </div>
            )}
            {format && (
              <div className={badge}>
                <div className={icon}>
                  <Clock className={iconClass} />
                </div>
                <span className={label}>
                  {format
                    .split("_")
                    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
                    .join(" ")}
                </span>
              </div>
            )}
            {readership && (
              <div className={badge}>
                <div className={icon}>
                  <Users className={iconClass} />
                </div>
                <span className={label}>{readership} Readership</span>
              </div>
            )}
            {circulation && (
              <div className={badge}>
                <div className={icon}>
                  <NewspaperIcon className={iconClass} />
                </div>
                <span className={label}>{circulation} Circulation</span>
              </div>
            )}
            {editions && (
              <div className={badge}>
                <div className={icon}>
                  <Globe className={iconClass} />
                </div>
                <span className={label}>
                  {editions} Edition{Number(editions) !== 1 ? "s" : ""}
                </span>
              </div>
            )}
            {establishedYear && (
              <div className={badge}>
                <div className={icon}>
                  <Calendar className={iconClass} />
                </div>
                <span className={label}> Est.{establishedYear}</span>
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1 pt-0.5 flex-shrink-0">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-slate-500 hover:text-[#4880FF] hover:bg-[#4880FF]/10"
            onClick={onCompare}
            title="Compare"
          >
            <GitCompare className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-slate-500 hover:text-[#4880FF] hover:bg-[#4880FF]/10"
            onClick={onSave}
            title="Save"
          >
            <Bookmark className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-slate-500 hover:text-[#4880FF] hover:bg-[#4880FF]/10"
            title="Share"
          >
            <Share2 className="w-4 h-4" />
          </Button>
          <div className="w-px h-5 bg-slate-200 mx-1.5" />
          <button
            onClick={onClose}
            title="Close"
            className="h-9 w-9 rounded-md flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
