"use client";

import { useEffect, useRef, useState } from "react";
import {
  ChevronDown,
  Languages,
  LayoutPanelTop,
  MapPin,
  Search,
  X,
} from "lucide-react";

import { cn } from "@/lib/utils";
import {

    formatOptions,

  sortOptions,
} from "../../config/constants";

import { FilterOption,FilterType } from "../../config/types";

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

  sortOption: string;
  onSortChange: (value: string) => void;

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
  selectedFormats,
  sortOption,
  onSortChange,
  onToggleLocation,
  onToggleLanguage,
  onToggleFormat,
  onRemoveFilter,
  onClearAllFilters,
  hasActiveFilters,
   locationOptions,
  languageOptions,
  isFilterOptionsLoading,
}: Props) {
  const [openDropdown, setOpenDropdown] = useState<DropdownType>(null);
  const filtersRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        filtersRef.current &&
        !filtersRef.current.contains(e.target as Node)
      ) {
        setOpenDropdown(null);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);

    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const toggleDropdown = (type: DropdownType) => {
    setOpenDropdown((prev) => (prev === type ? null : type));
  };

  return (
    <div
      ref={filtersRef}
      className="bg-[#FFFFFF99] dark:bg-card border-b border-[#E8E8EF] shadow-[0px_1px_2px_-1px_#0000001A,0px_1px_3px_0px_#0000001A] dark:border-border px-6 pb-3 pt-2 "
    >
      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative lg:min-w-50 max-w-70">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#B0B0C0]" />

          <input
            type="text"
            placeholder={searchPlaceholder}
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full h-[36px] pl-[36px] pr-[12px] py-[4px] text-[14px] rounded-[10px] bg-[#ECECF0]/30 border border-[rgba(56,56,56,0.11)] text-[#717182] placeholder:text-[#717182] font-normal focus:outline-none focus:ring-0"
          />

          {searchQuery && (
            <button
              onClick={() => onSearchChange("")}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 p-0.5 hover:bg-[#F5F6FA] rounded-full"
            >
              <X className="w-3.5 h-3.5 text-[#717182]" />
            </button>
          )}
        </div>

<FilterDropdown
  type="location"
  label="Location"
  icon={<MapPin className="w-4 h-4 text-[#717182]" />}
  options={locationOptions}
  selectedValues={selectedLocations}
  isOpen={openDropdown === "location"}
  onToggleDropdown={() => toggleDropdown("location")}
  onToggleValue={onToggleLocation}
/>

<FilterDropdown
  type="language"
  label="Language"
  icon={<Languages className="w-4 h-4 text-[#717182]" />}
  options={languageOptions}
  selectedValues={selectedLanguages}
  isOpen={openDropdown === "language"}
  onToggleDropdown={() => toggleDropdown("language")}
  onToggleValue={onToggleLanguage}
/>

        {/* <FilterDropdown
          type="format"
          label="Format"
          icon={<LayoutPanelTop className="w-4 h-4 text-black" />}
          options={formatOptions}
          selectedValues={selectedFormats}
          isOpen={openDropdown === "format"}
          onToggleDropdown={() => toggleDropdown("format")}
          onToggleValue={onToggleFormat}
        /> */}

        <div className="relative ml-auto hidden">
          <button
            onClick={() => toggleDropdown("sort")}
            className="flex items-center gap-2 h-10 px-4 text-[14px] border border-[#E8E8EF] rounded-xl bg-white dark:bg-card hover:border-[#030213] font-medium transition-colors"
          >
            <span className="text-black text-[14px] font-normal">
              Sort by: {sortOption}
            </span>
            <ChevronDown className="w-4 h-4" />
          </button>

          {openDropdown === "sort" && (
            <div className="absolute top-full mt-2 right-0 bg-white dark:bg-card border border-[#E8E8EF] rounded-xl shadow-lg z-50 min-w-[180px]">
              <div className="p-2 space-y-0.5">
                {sortOptions.map((option) => (
                  <button
                    key={option}
                    disabled={true}
                    onMouseDown={(e) => e.stopPropagation()}
                    onClick={(e) => {
                      e.stopPropagation();
                      onSortChange(option);
                      setOpenDropdown(null);
                      
                    }}
                    className={cn(
                      "w-full text-left px-3 py-2.5 text-[14px] rounded-lg hover:bg-[#F5F6FA] transition-colors",
                      sortOption === option
                        ? "bg-[#F5F6FA] font-medium text-[#030213]"
                        : "text-[#717182]"
                    )}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {hasActiveFilters && (
        <div className="hidden flex items-center gap-2 mt-3 flex-wrap">
          {selectedLocations.map((value) => (
            <FilterChip
              key={value}
              value={value}
              onRemove={() => onRemoveFilter("location", value)}
            />
          ))}

          {selectedLanguages.map((value) => (
            <FilterChip
              key={value}
              value={value}
              onRemove={() => onRemoveFilter("language", value)}
            />
          ))}

          {/* {selectedFormats.map((value) => (
            <FilterChip
              key={value}
              value={value}
              onRemove={() => onRemoveFilter("format", value)}
            />
          ))} */}

          <button
            onClick={onClearAllFilters}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] text-[#d4183d] hover:bg-[#d4183d]/10 rounded-full font-medium"
          >
            <X className="w-3 h-3" />
            Clear all
          </button>
        </div>
      )}
    </div>
  );
}

interface FilterDropdownProps {
  type: FilterType;
  label: string;
  icon: React.ReactNode;
  options: FilterOption[];
  selectedValues: string[];
  isOpen: boolean;
  onToggleDropdown: () => void;
  onToggleValue: (value: string) => void;
}

function FilterDropdown({
  label,
  icon,
  options,
  selectedValues,
  isOpen,
  onToggleDropdown,
  onToggleValue,
}: FilterDropdownProps) {
  return (
    <div className="relative">
      <button
        onClick={onToggleDropdown}
        className={cn(
          "flex items-center gap-2 h-10 px-4 text-[14px] border shadow-[0px_1px_2px_-1px_#0000001A,0px_1px_3px_0px_#0000001A] rounded-xl transition-colors bg-white dark:bg-card font-medium",
          selectedValues.length > 0
            ? "border-[#030213] text-[#030213]"
            : "border-[#E8E8EF] text-[#717182] hover:border-[#030213] hover:text-[#030213]"
        )}
      >
        {icon}

        <span className="text-[#0A0A0A] text-[14px] font-medium">{label}</span>

        {selectedValues.length > 0 && (
          <span className="ml-0.5 px-1.5 py-0.5 text-[10px] bg-[#030213] text-white rounded-full font-bold">
            {selectedValues.length}
          </span>
        )}
      </button>

{isOpen && (
  <div className="absolute top-full mt-2 left-0 bg-white dark:bg-card border border-[#E8E8EF] rounded-xl shadow-lg z-50 min-w-[200px]">
    <div className="p-2 space-y-0.5">
      {options.length === 0 ? (
        <div className="px-3 py-2.5 text-[13px] text-[#717182]">
          No options found
        </div>
      ) : (
        options.map((option) => (
          <label
            key={option.id || option.value}
            className="flex items-center gap-2.5 px-3 py-2.5 hover:bg-[#F5F6FA] rounded-lg cursor-pointer"
            onMouseDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onToggleValue(option.value);
            }}
          >
            <input
              type="checkbox"
              checked={selectedValues.includes(option.value)}
              onChange={() => {}}
              className="w-4 h-4 rounded border-[#D0D0D8] accent-[#030213] pointer-events-none"
            />

            <span className="text-[13px] text-[#030213] dark:text-white">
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

function FilterChip({
  value,
  onRemove,
}: {
  value: string;
  onRemove: () => void;
}) {
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] bg-[#030213]/8 text-[#030213] rounded-full font-medium">
      {value}

      <button
        onClick={onRemove}
        className="hover:bg-[#030213]/15 rounded-full p-0.5"
      >
        <X className="w-3 h-3" />
      </button>
    </span>
  );
}