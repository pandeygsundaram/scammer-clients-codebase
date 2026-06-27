"use client";

import { ArrowRight, MapPin, Star } from "lucide-react";
import { ListImageGallery } from "./ListImageGallery";
import { ImageWithFallback } from "./ImageWithFallback";

export type MarketplaceListItem = {
  id: string;
  type: string;
  subType: string;
  title: string;
  description?: string;
  location: string;
  image: string;
  images?: string[];
  price: string;
  unit: string;
  rating: number;
  tags: string[];
  featured?: boolean;
  agencyName?: string;
  agencyLogo?: string;
};

function ListingDescription({ item }: { item: MarketplaceListItem }) {
  const defaultDescription =
    "Premium production resource available for daily or weekly rentals.";
  const defaultTags =
    item.type === "Studio"
      ? ["Dubbing", "Sound Design", "7.1 Surround", "5.1 Surround"]
      : ["Industry Standard", "Maintained", "Ready to Shoot"];

  if (item.type === "Equipment" || item.type === "Stabilizer") {
    return (
      <p className="marketplace-list-clamp text-[13px] text-zinc-600 font-medium tracking-wide leading-[18px]">
        {(item.tags?.length ? item.tags : defaultTags).join(" • ")}
      </p>
    );
  }

  if (item.type === "Studio") {
    return (
      <>
        <p className="marketplace-list-clamp text-[13px] text-zinc-600 font-medium leading-[18px]">
          {item.description?.trim() || defaultDescription}
        </p>
        <p className="marketplace-list-clamp text-[13px] text-zinc-600 font-medium tracking-wide leading-[18px]">
          {(item.tags?.length ? item.tags : defaultTags).join(" • ")}
        </p>
      </>
    );
  }

  return (
    <p className="marketplace-list-clamp text-[13px] text-zinc-500 leading-[18px]">
      {item.description?.trim() ||
        `${defaultDescription} Fully equipped to meet industry standards.`}
    </p>
  );
}

const DEFAULT_AGENCY_LOGO =
  "https://images.unsplash.com/photo-1560179707-f14e90ef3623?w=100&h=100&fit=crop";

export function MarketplaceListCard({
  item,
  onSelect,
}: {
  item: MarketplaceListItem;
  onSelect: () => void;
}) {
  return (
    <div
      onClick={onSelect}
      className="group grid w-full max-w-full grid-cols-1 overflow-hidden rounded-xl border border-zinc-200 bg-white transition-all duration-300 hover:border-zinc-300 hover:shadow-md cursor-pointer md:grid-cols-[200px_minmax(0,1fr)_210px]"
    >
      <div className="min-w-0 overflow-hidden">
        <ListImageGallery item={item} />
      </div>

      <div className="flex min-w-0 flex-col overflow-hidden pt-2 pb-2 pl-5 pr-3">
        <div className="mb-1 hidden items-center justify-between gap-2 md:flex">
          <span className="rounded-[4px] bg-zinc-100 px-1.5 py-px text-[10px] font-semibold uppercase tracking-widest text-zinc-900">
            {item.subType === "Recording" ? "Audio" : item.subType}
          </span>
          {item.featured && (
            <span className="rounded-[4px] border border-amber-200 bg-amber-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-widest text-zinc-700 shadow-sm">
              Promoted
            </span>
          )}
        </div>

        <h3 className="marketplace-list-clamp mb-1 text-[20px] font-semibold leading-tight text-zinc-900 group-hover:text-black">
          {item.title}
        </h3>

        <div className="mb-1 flex flex-col gap-1 text-[13px] font-medium text-zinc-500">
          <div className="flex min-w-0 items-center gap-1.5 overflow-hidden">
            <MapPin className="h-3.5 w-3.5 shrink-0" />
            <span className="marketplace-list-clamp text-[12px]">
              {item.location}, Maharashtra
            </span>
          </div>
          <div className="flex min-w-0 items-center gap-2 overflow-hidden text-zinc-600">
            <div className="flex min-w-0 flex-1 items-center gap-1.5 overflow-hidden">
              <ImageWithFallback
                src={item.agencyLogo || DEFAULT_AGENCY_LOGO}
                alt="Agency"
                className="h-5 w-5 shrink-0 rounded-full border border-zinc-200 object-cover"
              />
              <span className="marketplace-list-clamp text-[14px]">
                {item.agencyName || "CineSpace Agency"}
              </span>
            </div>
            <div className="flex shrink-0 items-center gap-1 rounded-[4px] border border-zinc-100 bg-zinc-50 px-1 py-px text-[12px] font-semibold text-zinc-900">
              <Star className="h-3 w-3 fill-zinc-900 text-zinc-900" />
              {item.rating}
            </div>
          </div>
        </div>

        <div className="mt-1 flex min-w-0 flex-col gap-1 overflow-hidden">
          <ListingDescription item={item} />
        </div>
      </div>

      <div className="flex w-full shrink-0 flex-row items-center justify-between gap-0 border-t border-zinc-100 p-4 md:flex-col md:items-stretch md:justify-center md:border-l md:border-t-0 md:p-5 md:gap-6">
        <div className="flex w-full flex-col items-start pl-4">
          <span className="mb-1 text-[11px] font-bold uppercase tracking-wider text-zinc-400">
            Starting from
          </span>
          <div className="flex items-baseline gap-1 md:gap-1.5">
            <span className="text-xl font-bold leading-none text-zinc-900 md:text-2xl">
              {item.price}
            </span>
            <span className="text-xs font-medium text-zinc-500">{item.unit}</span>
          </div>
        </div>

        <div className="hidden w-full pl-4 md:flex">
          <button
            type="button"
            className="group/btn flex cursor-pointer items-center gap-1.5 border-none bg-transparent p-0 text-sm font-semibold text-blue-600"
          >
            <span className="border-b border-transparent transition-colors duration-200 group-hover/btn:border-blue-600">
              View Details
            </span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="flex items-center gap-2 text-sm font-semibold text-zinc-900 md:hidden">
          <span>View</span>
          <ArrowRight className="h-4 w-4" />
        </div>
      </div>
    </div>
  );
}
