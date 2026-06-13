"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, Languages, MapPin, Search, X } from "lucide-react";

import { cn } from "@/lib/utils";
import type { FilterOption, FilterType } from "../../config/types";

export type SortOptionValue =
  | "price_low_to_high"
  | "price_high_to_low"
  | "newest"
  | "oldest";

const sortOptions: Array<{ label: string; value: SortOptionValue }> = [
  { label: "Price: Low to High", value: "price_low_to_high" },
  { label: "Price: High to Low", value: "price_high_to_low" },
  { label: "Newest", value: "newest" },
  { label: "Oldest", value: "oldest" },
];

interface Props {
  searchPlaceholder: string;

  searchQuery: string;
  onSearchChange: (value: string) => void;

  selectedLocations: string[];
  selectedLanguages: string[];
  selectedFormats: string[];
  locationOptions: FilterOption[];
  languageOptions: FilterOption[];
  isFilterOptionsLoading?: boolean;

  sortOption: SortOptionValue;
  onSortChange: (value: SortOptionValue) => void;

  onToggleLocation: (value: string) => void;
  onToggleLanguage: (value: string) => void;
  onToggleFormat: (value: string) => void;

  onRemoveFilter: (type: FilterType, value: string) => void;
  onClearAllFilters: () => void;

  hasActiveFilters: boolean;
}

type DropdownType = "location" | "language" | "format" | "sort" | null;

export function PublicationFilters({
  searchPlaceholder,
  searchQuery,
  onSearchChange,
  selectedLocations,
  selectedLanguages,
  sortOption,
  onSortChange,
  onToggleLocation,
  onToggleLanguage,
  onRemoveFilter,
  onClearAllFilters,
  hasActiveFilters,
  locationOptions,
  languageOptions,
  isFilterOptionsLoading = false,
}: Props) {
  const [openDropdown, setOpenDropdown] = useState<DropdownType>(null);
  const filtersRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        filtersRef.current &&
        !filtersRef.current.contains(event.target as Node)
      ) {
        setOpenDropdown(null);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);

    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const toggleDropdown = (type: DropdownType) => {
    setOpenDropdown((current) => (current === type ? null : type));
  };

  const removeAllFiltersOfType = (
    type: FilterType,
    selectedValues: string[],
  ) => {
    selectedValues.forEach((value) => onRemoveFilter(type, value));
  };

  const selectedSortLabel =
    sortOptions.find((option) => option.value === sortOption)?.label ?? "Newest";

  const getSelectedLabels = (
    selectedValues: string[],
    options: FilterOption[],
  ) =>
    selectedValues.map((value) => {
      const matchedOption = options.find(
        (option) => option.value === value || option.id === value,
      );

      return matchedOption?.label ?? value;
    });

  return (
    <div
      ref={filtersRef}
      className="border-b border-[#E8E8EF] bg-[#FFFFFF99] px-6 pb-3 pt-2 shadow-[0px_1px_2px_-1px_#0000001A,0px_1px_3px_0px_#0000001A]"
    >
      <div className="flex flex-wrap items-center  gap-3">
        <div className="relative max-w-70 lg:min-w-50">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#B0B0C0]" />

          <input
            type="text"
            placeholder={searchPlaceholder}
            value={searchQuery}
            onChange={(event) => onSearchChange(event.target.value)}
            className="h-[36px] w-full rounded-[10px] border border-[rgba(56,56,56,0.11)] bg-[#ECECF0]/30 py-[4px] pl-[36px] pr-[36px] text-[14px] font-normal text-[#717182] placeholder:text-[#717182] focus:outline-none focus:ring-0"
          />

          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 rounded-full p-0.5 hover:bg-[#F5F6FA]"
              aria-label="Clear search"
            >
              <X className="h-3.5 w-3.5 text-[#717182]" />
            </button>
          )}
        </div>

        <FilterDropdown
          label="Location"
          icon={<MapPin className="h-4 w-4 text-[#717182]" />}
          options={locationOptions}
          selectedValues={selectedLocations}
          isOpen={openDropdown === "location"}
          isLoading={isFilterOptionsLoading}
          onToggleDropdown={() => toggleDropdown("location")}
          onToggleValue={onToggleLocation}
        />

        <FilterDropdown
          label="Language"
          icon={<Languages className="h-4 w-4 text-[#717182]" />}
          options={languageOptions}
          selectedValues={selectedLanguages}
          isOpen={openDropdown === "language"}
          isLoading={isFilterOptionsLoading}
          onToggleDropdown={() => toggleDropdown("language")}
          onToggleValue={onToggleLanguage}
        />
        {hasActiveFilters && (
          <button
            type="button"
            onClick={onClearAllFilters}
            className=" p-2 h-full  inline-flex items-center gap-2 text-[14px] font-normal text-[#4880FF] transition-opacity hover:opacity-80"
          >
            <X className="h-4 w-4" />
            Clear filters
          </button>
        )}

        <div className="relative ml-auto ">
          <button
            type="button"
            onClick={() => toggleDropdown("sort")}
            className="flex h-10 items-center gap-2 rounded-xl border border-[#E8E8EF] bg-white px-4 text-[14px] font-medium transition-colors hover:border-[#030213]"
          >
            <span className="text-[14px] font-normal text-black">
             {selectedSortLabel}
            </span>
            <ChevronDown className="h-4 w-4" />
          </button>

          {openDropdown === "sort" && (
            <div className="absolute right-0 top-full z-50 mt-2 min-w-[180px] rounded-xl border border-[#E8E8EF] bg-white shadow-lg">
              <div className="space-y-0.5 p-2">
                {sortOptions.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onMouseDown={(event) => event.stopPropagation()}
                    onClick={(event) => {
                      event.stopPropagation();
                      onSortChange(option.value);
                      setOpenDropdown(null);
                    }}
                    className={cn(
                      "w-full rounded-lg px-3 py-2.5 text-left text-[14px] transition-colors hover:bg-[#F5F6FA]",
                      sortOption === option.value
                        ? "bg-[#F5F6FA] font-medium text-[#030213]"
                        : "text-[#717182]",
                    )}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {hasActiveFilters && (
        <div className="mt-3">
          <div className="flex flex-wrap items-center gap-2">
            {selectedLocations.length > 0 && (
              <SelectedFilterGroup
                label="Location"
                values={selectedLocations.map((value, index) => ({
                  value,
                  label: getSelectedLabels(selectedLocations, locationOptions)[index],
                }))}
                onRemove={(value) => onRemoveFilter("location", value)}
              />
            )}

            {selectedLanguages.length > 0 && (
              <SelectedFilterGroup
                label="Language"
                values={selectedLanguages.map((value, index) => ({
                  value,
                  label: getSelectedLabels(selectedLanguages, languageOptions)[index],
                }))}
                onRemove={(value) => onRemoveFilter("language", value)}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
interface FilterDropdownProps {
  label: string;
  icon: React.ReactNode;
  options: FilterOption[];
  selectedValues: string[];
  isOpen: boolean;
  isLoading?: boolean;
  onToggleDropdown: () => void;
  onToggleValue: (value: string) => void;
}

function FilterDropdown({
  label,
  icon,
  options,
  selectedValues,
  isOpen,
  isLoading = false,
  onToggleDropdown,
  onToggleValue,
}: FilterDropdownProps) {
  return (
    <div className="relative">
      <button
        type="button"
        onClick={onToggleDropdown}
        className={cn(
          "flex h-10 items-center gap-2 rounded-xl border bg-white px-4 text-[14px] font-medium shadow-[0px_1px_2px_-1px_#0000001A,0px_1px_3px_0px_#0000001A] transition-colors",
          selectedValues.length > 0
            ? "border-[#030213] text-[#030213]"
            : "border-[#E8E8EF] text-[#717182] hover:border-[#030213] hover:text-[#030213]",
        )}
      >
        {icon}
        <span className="text-[14px] font-medium text-[#0A0A0A]">{label}</span>

        {selectedValues.length > 0 && (
          <span className="ml-0.5 rounded-full bg-[#030213] px-1.5 py-0.5 text-[10px] font-bold text-white">
            {selectedValues.length}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute left-0 top-full z-50 mt-2 min-w-[200px] rounded-xl border border-[#E8E8EF] bg-white shadow-lg">
          <div className="max-h-[260px] space-y-0.5 overflow-y-auto p-2">
            {isLoading ? (
              <div className="px-3 py-2.5 text-[13px] text-[#717182]">
                Loading options...
              </div>
            ) : options.length === 0 ? (
              <div className="px-3 py-2.5 text-[13px] text-[#717182]">
                No options found
              </div>
            ) : (
              options.map((option) => (
                <label
                  key={option.id || option.value}
                  className="flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2.5 hover:bg-[#F5F6FA]"
                  onMouseDown={(event) => event.stopPropagation()}
                  onClick={(event) => {
                    event.preventDefault();
                    event.stopPropagation();
                    onToggleValue(option.value);
                  }}
                >
                  <input
                    type="checkbox"
                    checked={selectedValues.includes(option.value)}
                    onChange={() => {}}
                    className="pointer-events-none h-4 w-4 rounded border-[#D0D0D8] accent-[#030213]"
                  />

                  <span className="text-[13px] text-[#030213]">
                    {option.label}
                  </span>
                </label>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function SelectedFilterGroup({
  label,
  values,
  onRemove,
}: {
  label: string;
  values: Array<{ value: string; label: string }>;
  onRemove: (value: string) => void;
}) {
  return (
    <div className="flex max-w-full flex-wrap items-center gap-1.5">
      <span className="shrink-0 text-[13px] font-medium leading-[18px] text-[#1D1D1F]">
        {label}:
      </span>

      {values.map((item) => (
        <div
          key={item.value}
          className="inline-flex min-h-[24px] items-center gap-1.5 rounded-[6px] border border-[#DCDCE3] bg-[#F5F5F7] px-2 py-0.5 text-[13px] leading-[18px] text-[#4880FF]"
        >
          <span className="font-normal">{item.label}</span>

          <button
            type="button"
            onClick={() => onRemove(item.value)}
            className="shrink-0 rounded-full p-0.5 text-[#8A8A98] transition-colors hover:bg-[#E7E7EC] hover:text-[#1D1D1F]"
            aria-label={`Remove ${item.label} from ${label.toLowerCase()} filters`}
          >
            <X className="h-3 w-3" />
          </button>
        </div>
      ))}
    </div>
  );
}
