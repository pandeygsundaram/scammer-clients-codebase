"use client";

import { NewsAgency } from "@/features/newspaper/api/newsAgency";
import { ArrowRight } from "lucide-react";
import Image from "next/image";
interface NewsCardProps {
  newspaper: NewsAgency;
  onViewDetails: (newspaper: NewsAgency) => void;
  viewMode?: "grid" | "list";
}

const FALLBACK_IMAGES = [
  "https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=800&q=80",
  "https://images.unsplash.com/photo-1585829365295-ab7cd400c167?w=800&q=80",
  "https://images.unsplash.com/photo-1586339949916-3e9457bef6d3?w=800&q=80",
  "https://images.unsplash.com/photo-1495020689067-958852a7765e?w=800&q=80",
  "https://images.unsplash.com/photo-1523995462485-3d171b5c8fa9?w=800&q=80",
];

export function NewsCard({
  newspaper,
  onViewDetails,
  viewMode = "grid",
}: NewsCardProps) {
  const getImageUrl = () => {
    if (newspaper.image) {
      return newspaper.image;
    }
    const hash = newspaper.id
      .toString()
      .split("")
      .reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return FALLBACK_IMAGES[hash % FALLBACK_IMAGES.length];
  };

  const getStartingPrice = () => {
    if (Array.isArray(newspaper.starting_price)) {
      return newspaper.starting_price[0] || 0;
    }
    return newspaper.starting_price || 0;
  };

  const safeString = (
    value: any,
    fallback: string = "Not specified",
  ): string => {
    if (typeof value === "string" && value.trim() !== "") return value;
    if (typeof value === "number") return value.toString();
    return fallback;
  };

  // Get language with extensive checking
  const getLanguageDisplay = (): string => {
    // Check languages array first (this has the actual data)
    if (
      newspaper.languages &&
      Array.isArray(newspaper.languages) &&
      newspaper.languages.length > 0
    ) {
      const firstLang = newspaper.languages[0];
      // Object array
      if (typeof firstLang === "object" && firstLang !== null) {
        const names = newspaper.languages
          .map((lang: any) => lang?.name)
          .filter((name) => name && name !== "Not specified");
        if (names.length > 0) return names.join(", ");
      }
    }

    return "English"; // Better default than "Not specified"
  };

  // Get format with extensive checking
  const getFormatDisplay = (): string => {
    // Check schedule field FIRST (this has the actual data!)
    const schedule = (newspaper as any).schedule;
    if (
      schedule &&
      typeof schedule === "string" &&
      schedule.trim() !== "" &&
      schedule !== "Not specified"
    ) {
      // Capitalize first letter
      return schedule.charAt(0).toUpperCase() + schedule.slice(1);
    }

    return "Daily"; // Better default
  };

  const imageUrl = getImageUrl();
  const startingPrice = getStartingPrice();
  const languageDisplay = getLanguageDisplay();
  const formatDisplay = getFormatDisplay();

  // LIST VIEW
  if (viewMode === "list") {
    return (
      <div
        className="group bg-card border border-border/50 rounded-xl  overflow-hidden hover:shadow-md transition-all duration-300 flex w-full min-w-0 cursor-pointer"
        onClick={() => onViewDetails(newspaper)}
      >
        {/* Image Area */}
        <div className="relative h-auto w-48 bg-muted overflow-hidden flex-shrink-0">
          <Image
            src={imageUrl}
            alt={newspaper.name}
            fill
            className="object-cover"
            sizes="192px"
            unoptimized={imageUrl.startsWith("http")}
          />
        </div>

        {/* Content Body */}
        <div className="p-4 flex flex-1 items-center gap-6 min-w-0 relative">
          {/* Main Info */}
          <div className="flex-1 min-w-0">
            <h3
              className="font-semibold text-[20px] leading-tight text-foreground  truncate"
              style={{ fontWeight: 600 }}
            >
              {newspaper.name}
            </h3>
            <p
              className="text-sm font-normal text-muted-foreground line-clamp-1"
              style={{ fontWeight: 400 }}
            >
              {newspaper.description ||
                `${formatDisplay} publication with extensive reach`}
            </p>

            {/* Metrics */}
            <div className="flex flex-wrap gap-x-6 gap-y-2 mt-4">
              <div className="flex flex-col min-w-0">
                <span className="text-[#717182] text-[10px]  font-normal uppercase tracking-wide">
                  Readership
                </span>
                <span className="text-[#0A0A0A] font-medium text-[14px] leading-tight">
                  {safeString(newspaper.readership, "N/A")}
                </span>
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-[#717182] text-[10px]  font-normal uppercase tracking-wide">
                  Circulation
                </span>
                <span className="text-[#0A0A0A] font-medium text-[14px] leading-tight">
                  {safeString(newspaper.circulation, "N/A")}
                </span>
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-[#717182] text-[10px]  font-normal uppercase tracking-wide">
                  Language
                </span>
                <span className="text-[#0A0A0A] font-medium text-[14px] leading-tight">
                  {languageDisplay}
                </span>
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-[#717182] text-[10px]  font-normal uppercase tracking-wide">
                  Schedule
                </span>
                <span className="text-[#0A0A0A] font-medium text-[14px] leading-tight">
                  {formatDisplay}
                </span>
              </div>
            </div>
          </div>

          {/* Price & Actions */}
          <div className="flex flex-col items-end gap-4 min-w-[140px] flex-shrink-0 justify-center pl-4 border-l border-border/50 my-2">
            <div className="text-right">
              <span className="text-muted-foreground text-[10px] font-medium uppercase tracking-wider block mb-1">
                Starting from
              </span>
              <span className="text-xl font-bold text-foreground leading-none block">
                <span>₹</span>
                {startingPrice.toLocaleString("en-IN")}
              </span>
              <span className="text-[10px] text-muted-foreground font-normal block mt-1">
                per insertion
              </span>
            </div>

            <button
              onClick={(e) => {
                e.stopPropagation();
                onViewDetails(newspaper);
              }}
              className="rounded-lg px-6 h-10 font-medium shadow-sm transition-all w-full bg-[#4880FF] hover:bg-[#3d6fe6] text-white flex items-center justify-center gap-2 text-xs whitespace-nowrap"
            >
              View Details <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // GRID VIEW
  return (
    <div
      className="group bg-card rounded-[16px]
border border-[#E5E7EB]
shadow-[0px_1px_3px_0px_rgba(0,0,0,0.08)]
hover:shadow-[0px_4px_12px_rgba(0,0,0,0.10)]
overflow-hidden transition-all duration-300 flex flex-col
w-full h-full min-w-0 cursor-pointer"
      onClick={() => onViewDetails(newspaper)}
    >
      {/* Image Area */}
   <div className="relative aspect-video w-full bg-muted overflow-hidden flex-shrink-0">
        <Image
          src={imageUrl}
          alt={newspaper.name}
          fill
          className="object-cover transition-transform duration-500 group-hover:scale-105"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          unoptimized={imageUrl.startsWith("http")}
        />
      </div>

      {/* Card Body */}
      <div className="p-4  flex flex-col flex-1 min-w-0 ">
        {/* Title Section */}
        <div className="pb-3">
          <h3 className="font-inter text-[16px] leading-[20px] font-bold tracking-[0px] min-h-[18px]">
            {newspaper.name}
          </h3>
          <p className="line-clamp-2 min-h-[38px]     font-inter text-[12px] leading-[16.5px] font-normal tracking-[0px] pt-[2px] text-[#717182] ">
            {newspaper.description ||
              `${formatDisplay} publication with extensive reach`}
          </p>
        </div>

        {/* Metrics Grid - 2 Columns */}
        <div className="grid mt-auto pb-3 grid-cols-2 gap-y-4 gap-x-3">
          <div className="flex flex-col min-w-0">
            <span className="text-[#717182] font-inter text-[10px] leading-[15px] font-medium tracking-[0.25px] uppercase pb-[2px]">
              Readership
            </span>
            <span className="text-[#0A0A0A] font-inter text-[12px] leading-[15px] font-semibold tracking-[0px] line-clamp-1">
              {safeString(newspaper.readership, "N/A")}
            </span>
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-[#717182] font-inter text-[10px] leading-[15px] font-medium tracking-[0.25px] uppercase pb-[2px]">
              Circulation
            </span>
            <span className="text-[#0A0A0A] font-inter text-[12px] leading-[15px] font-semibold tracking-[0px] line-clamp-1">
              {safeString(newspaper.circulation, "N/A")}
            </span>
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-[#717182] font-inter text-[10px] leading-[15px] font-medium tracking-[0.25px] uppercase pb-[2px]">
              Language
            </span>
            <span className="text-[#0A0A0A] font-inter text-[12px] leading-[15px] font-semibold tracking-[0px] line-clamp-1">
              {languageDisplay}
            </span>
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-[#717182] font-inter text-[10px] leading-[15px] font-medium tracking-[0.25px] uppercase pb-[2px]">
              Schedule
            </span>
            <span className="text-[#0A0A0A] font-inter text-[12px] leading-[15px] font-semibold tracking-[0px] line-clamp-1">
              {formatDisplay.split("_").map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join(" ")}
            </span>
          </div>
        </div>

        {/* Separator */}
        <div className="h-px w-full border-t border-[#F3F4F6] pb-3 " />

        {/* Footer */}
        <div className=" flex items-center justify-between gap-3">
          <div className="flex flex-col gap-0.5 min-w-0">
            <span className="text-[#717182] text-[10px] font-medium uppercase tracking-wide">
              Starting from
            </span>
            <span className="text-[18px] font-semibold text-[#0A0A0A] leading-none">
              <span>₹</span>
              {startingPrice.toLocaleString("en-IN")}
            </span>
            <span className="text-[10px] text-[#717182] font-normal">
              per insertion
            </span>
          </div>

          <button
            onClick={(e) => {
              e.stopPropagation();
              onViewDetails(newspaper);
            }}
            className="h-[36px] px-4 py-2 rounded-[10px] bg-[#4880FF] hover:bg-[#3d6fe6] text-white text-[12px] font-medium shadow-[0px_1px_2px_-1px_rgba(0,0,0,0.1),0px_1px_3px_0px_rgba(0,0,0,0.1)]  flex items-center justify-center gap-1 transition-all flex-shrink-0"
          >
            View Details <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
