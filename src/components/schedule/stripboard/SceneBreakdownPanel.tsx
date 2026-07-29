"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  Building2,
  Calendar,
  CircleCheck,
  GripVertical,
  House,
  MapPin,
  Maximize2,
  Minimize2,
  Mountain,
} from "lucide-react";
import type { BreakdownScene } from "@/store/useStripBoardStore";
import {
  COMBO_TAG_COLORS,
  DocumentIcon,
  TAB_FILTERS,
  TabFilter,
  getComboTag,
} from "./stripboard.utils";


interface ShootLocation {
  id: string;
  name: string;
  address?: string | null;
  city?: string | null;
  state?: string | null;
  pincode?: string | null;
  google_map_url?: string | null;
  set_name?: string | null;
  icon?: string | null;
}

function LocationIcon({
  icon,
  className = "h-4 w-4",
}: {
  icon?: string | null;
  className?: string;
}) {
  switch (icon?.toLowerCase()) {
    case "building":
      return <Building2 className={className} />;
    case "home":
    case "house":
      return <House className={className} />;
    case "mountain":
    case "outdoor":
      return <Mountain className={className} />;
    default:
      return <MapPin className={className} />;
  }
}

function getLocationSubtext(location: ShootLocation): string {
  return [location.city?.trim(), location.state?.trim()]
    .filter(Boolean)
    .join(", ");
}

function SingleLocationContent({
  location,
  compact = false,
}: {
  location: ShootLocation;
  compact?: boolean;
}) {
  const subtext = getLocationSubtext(location);

  return (
    <div className="flex min-w-0 items-start gap-2">
      <LocationIcon
        icon={location.icon}
        className={`mt-0.5 shrink-0 text-[#4B5563] ${
          compact ? "h-3.5 w-3.5" : "h-4 w-4"
        }`}
      />

      <div className="min-w-0">
        {location.set_name?.trim() ? (
          <>
            <div className="flex min-w-0 items-center gap-1.5">
              <span
                className={`truncate font-bold text-[#111827] ${
                  compact ? "text-xs" : "text-sm"
                }`}
              >
                {location.set_name}
              </span>

              <span className="shrink-0 rounded-[2px] bg-[#E5E7EB] px-1.5 py-0.5 text-[9px] font-bold uppercase leading-none tracking-wide text-[#4B5563]">
                Set Name
              </span>
            </div>

            <p
              className={`truncate font-medium text-[#111827] ${
                compact ? "text-xs" : "text-sm"
              }`}
            >
              {location.name}
            </p>
          </>
        ) : (
          <p
            className={`truncate font-bold text-[#111827] ${
              compact ? "text-xs" : "text-sm"
            }`}
          >
            {location.name}
          </p>
        )}

        {subtext && (
          <p
            className={`truncate text-[#9CA3AF] ${
              compact ? "text-[10px]" : "text-xs"
            }`}
          >
            {subtext}
          </p>
        )}
      </div>
    </div>
  );
}


function CompactMultipleLocations({
  locations,
}: {
  locations: ShootLocation[];
}) {
  const triggerRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState({
    top: 0,
    left: 0,
  });

  useEffect(() => {
    if (!open) return;

    const updatePosition = () => {
      const trigger = triggerRef.current;
      if (!trigger) return;

      const rect = trigger.getBoundingClientRect();
      const dropdownWidth = 220;
      const viewportPadding = 12;

      const nextLeft = Math.min(
        Math.max(viewportPadding, rect.left),
        window.innerWidth - dropdownWidth - viewportPadding
      );

      setPosition({
        top: rect.bottom + 6,
        left: nextLeft,
      });
    };

    updatePosition();

    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);

    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [open]);

  return (
    <div
      ref={triggerRef}
      className="min-w-0"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <span className="block truncate cursor-default text-xs font-medium leading-[16px] text-[#6B7280]">
        Multiple locations
      </span>

      {open &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed z-[9999] w-[220px] max-w-[calc(100vw-24px)] rounded-lg border border-[#E5E7EB] bg-white p-2 shadow-[0_8px_20px_rgba(15,23,42,0.16)]"
            style={{
              top: position.top,
              left: position.left,
            }}
            onMouseEnter={() => setOpen(true)}
            onMouseLeave={() => setOpen(false)}
          >
            <div className="flex items-center justify-between border-b border-[#E5E7EB] px-1 pb-1.5">
              <span className="text-[11px] font-bold text-[#374151]">
                Locations ({locations.length})
              </span>
              <MapPin className="h-3 w-3 text-[#6B7280]" />
            </div>

            <div className="max-h-40 overflow-y-auto">
              {locations.map((location, index) => {
                const label = [
                  location.name?.trim(),
                  location.set_name?.trim(),
                ]
                  .filter(Boolean)
                  .join(" - ");

                const subtext = getLocationSubtext(location);

                return (
                  <div
                    key={location.id || `${location.name}-${index}`}
                    className={`px-1 py-2 ${
                      index !== locations.length - 1
                        ? "border-b border-[#F3F4F6]"
                        : ""
                    }`}
                  >
                    <p
                      className="truncate text-[11px] font-semibold leading-[14px] text-[#111827]"
                      title={label}
                    >
                      {label || "Unnamed location"}
                    </p>

                    {subtext && (
                      <p className="mt-0.5 truncate text-[9px] leading-[12px] text-[#9CA3AF]">
                        {subtext}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}

function SceneLocationDisplay({
  locations,
  compact = false,
}: {
  locations: ShootLocation[];
  compact?: boolean;
}) {
  if (locations.length === 0) {
    return (
      <div
        className={`flex min-w-0 items-center gap-1.5 text-gray-400 ${
          compact ? "text-xs" : "text-sm"
        }`}
      >
        {!compact && <MapPin className="h-3.5 w-3.5 shrink-0" />}
        <span className="truncate">No location</span>
      </div>
    );
  }

  if (locations.length === 1) {
    const location = locations[0];

    if (compact) {
      const compactLabel = [
        location.name?.trim(),
        location.set_name?.trim(),
      ]
        .filter(Boolean)
        .join(" - ");

      return (
        <p
          className="truncate text-xs font-medium leading-[16px] text-[#6B7280]"
          title={compactLabel}
        >
          {compactLabel || "No location"}
        </p>
      );
    }

    return <SingleLocationContent location={location} />;
  }

  if (compact) {
    return <CompactMultipleLocations locations={locations} />;
  }

  return (
    <div className="group/location relative min-w-0">
      <div className="flex min-w-0 cursor-default items-center gap-2">
        <MapPin className="h-4 w-4 shrink-0 text-[#4B5563]" />

        <span className="truncate text-sm font-bold text-[#111827]">
          Multiple Location
        </span>

        <span className="shrink-0 rounded-[3px] bg-[#E5E7EB] px-2 py-1 text-xs font-bold leading-none text-[#4B5563]">
          +{locations.length - 1} more
        </span>
      </div>

      <div className="invisible absolute left-0 top-full z-[80] mt-2 w-[300px] translate-y-1 rounded-xl border border-[#D1D5DB] bg-white px-5 py-4 opacity-0 shadow-[0_12px_30px_rgba(15,23,42,0.18)] transition-all duration-150 group-hover/location:visible group-hover/location:translate-y-0 group-hover/location:opacity-100">
        <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-3">
          <h4 className="text-base font-bold text-[#4B4B55]">
            All Locations ({locations.length})
          </h4>
          <MapPin className="h-4 w-4 text-[#4B5563]" />
        </div>

        <div>
          {locations.map((location, index) => (
            <div
              key={location.id || `${location.name}-${index}`}
              className={`py-4 ${
                index !== locations.length - 1
                  ? "border-b border-[#E5E7EB]"
                  : ""
              }`}
            >
              <SingleLocationContent location={location} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}


type SceneCardState =
  | "pending"
  | "scheduled"
  | "completed"
  | "scene-cancelled"
  | "day-cancelled";

function getSceneCardState(scene: BreakdownScene): SceneCardState {
  const cancellationType = String(
    scene.cancellation_type ?? "",
  )
    .trim()
    .toLowerCase();

  if (scene.is_cancelled) {
    return cancellationType === "day"
      ? "day-cancelled"
      : "scene-cancelled";
  }

  if (scene.is_completed) {
    return "completed";
  }

  const normalizedStatus = String(scene.status ?? "")
    .trim()
    .toLowerCase();

  if (
    
  
    normalizedStatus === "planned" ||
    normalizedStatus === "scheduled"
  ) {
    return "scheduled";
  }

  return "pending";
}

function getShotDayLabel(scene: BreakdownScene): string {
  if (scene.shooting_days?.trim()) {
    return scene.shooting_days.trim();
  }

  if (
    scene.shooting_day != null &&
    scene.total_shooting_days != null
  ) {
    return `${scene.shooting_day}/${scene.total_shooting_days}`;
  }

  return "";
}

function SceneStatusBadge({
  scene,
  state,
}: {
  scene: BreakdownScene;
  state: SceneCardState;
}) {
  if (state === "scheduled") {
    return (
      <span className="flex shrink-0 items-center gap-1 rounded-md border border-[#DBEAFE] bg-[#EFF6FF] px-2 py-1 text-[9px] font-bold uppercase tracking-wide text-[#4880FF]">
        <Calendar className="h-2.5 w-2.5" />
        Scheduled
      </span>
    );
  }

  if (state === "completed") {
    const shotDay = getShotDayLabel(scene);

    return (
      <span className="flex shrink-0 items-center gap-1 rounded-full border border-[#A7F3D0] bg-[#D1FAE5] px-2 py-1 text-[9px] font-bold uppercase tracking-wide text-[#059669]">
        <CircleCheck className="h-2.5 w-2.5" />
        {shotDay ? `Shot Day ${shotDay}` : "Shot"}
      </span>
    );
  }

  if (state === "scene-cancelled") {
    return (
      <span className="shrink-0 rounded-lg border border-[#F97316] bg-white px-2 py-1 text-[10px] font-bold text-[#EA580C]">
        Shoot Unmark
      </span>
    );
  }

  if (state === "day-cancelled") {
    return (
      <span className="shrink-0 rounded-lg border border-[#F97316] bg-white px-2 py-1 text-[10px] font-bold text-[#EA580C]">
        Shoot Cancel
      </span>
    );
  }

  return null;
}

function getCompactCardClasses(state: SceneCardState) {
  switch (state) {
    case "scheduled":
      return {
        card: "bg-[#F8FAFC] hover:bg-[#F3F7FF]",
        accent: "bg-[#BFDBFE]",
        number: "text-[#60A5FA]",
        title: "text-[#7C8FB8]",
        location: "",
      };
    case "completed":
      return {
        card: "bg-[#F3F4F6] hover:bg-[#EEF0F3]",
        accent: "bg-[#99F6E4]",
        number: "text-[#98A2B3]",
        title: "text-[#667085]",
        location: "opacity-80",
      };
    case "scene-cancelled":
    case "day-cancelled":
      return {
        card: "bg-white hover:bg-[#FFF7ED]",
        accent: "bg-transparent",
        number: "text-[#101828]",
        title: "text-[#1F2937]",
        location: "",
      };
    default:
      return {
        card:
          "bg-white hover:bg-[#EFF6FF4D] hover:pl-3 shadow-sm z-10 hover:shadow-md",
        accent: "bg-transparent group-hover:bg-indigo-500",
        number: "text-[#101828]",
        title: "text-gray-800",
        location: "",
      };
  }
}

interface SceneBreakdownPanelProps {
  scenes: BreakdownScene[];
  allScenesCount: number;
  loading: boolean;
  tab: TabFilter;
  onTabChange: (tab: TabFilter) => void;
  filter: string;
  onFilterChange: (v: string) => void;
  expanded: boolean;
  previewExpanded: boolean;
  onExpandedChange: (v: boolean) => void;
  onDragStart: (scene: BreakdownScene) => void;
}

export function SceneBreakdownPanel({
  scenes,
  allScenesCount,
  loading,
  tab,
  onTabChange,
  filter,
  onFilterChange,
  expanded,
  previewExpanded,
  onExpandedChange,
  onDragStart,
}: SceneBreakdownPanelProps) {
  return (
    <div
      className={`min-w-0 bg-white flex flex-col max-w-[1000px] z-10 shadow-lg shadow-black/5 transition-[flex-basis,width] duration-300 ease-in-out border-r border-gray-200  overflow-hidden ${
        expanded ? "basis-[70%]" : "basis-[300px]"
      }`}
    >
      {/* Header */}
      <div className="border-b bg-[#F9FAFB] p-3 border-[#E5E7EB]  flex flex-col gap-2  shrink-0">
        <div className="flex  items-center justify-between  ">
          <div className="flex items-center gap-2">
            <DocumentIcon className="text-[#364153]" />
            <span className="text-[12px] font-bold text-[#364153] leading-[16px] uppercase tracking-[0.6px]">
              Script Breakdown
            </span>
          </div>
          <div className="flex items-center gap-1">
            <span className="text-[10px] font-bold text-[#99A1AF] leading-[15px] tracking-[0.12px] bg-[#E5E7EB] px-1.5 rounded mr-2">
              {allScenesCount}
            </span>
            {expanded ? (
              <button
                onClick={() => onExpandedChange(false)}
                className="p-1 rounded hover:bg-white hover:shadow-sm text-gray-400 hover:text-indigo-600 transition-all cursor-pointer text-indigo-600 bg-white shadow-sm"
                title="Restore View"
                type="button"
              >
                <Minimize2 className="w-[14px] h-[14px]" />
              </button>
            ) : (
              <button
                onClick={() => onExpandedChange(true)}
                className="p-1 rounded hover:bg-white hover:shadow-sm text-gray-400 hover:text-indigo-600 transition-all cursor-pointer"
                title="Maximize Breakdown"
                type="button"
              >
                <Maximize2 className="w-[14px] h-[14px]" />
              </button>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div className="flex bg-[#E5E7EB] rounded-[10px] p-0.5">
          {TAB_FILTERS.map((t) => (
            <button
              key={t}
              onClick={() => onTabChange(t)}
              className={`flex-1 py-1 text-[10px] font-bold uppercase tracking-wide rounded-[8px] transition cursor-pointer ${
                tab === t
                  ? "bg-white text-gray-900 shadow-sm"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              {t}
            </button>
          ))}
        </div>

      
      </div>
  {/* Search */}
        {/* <div className="flex items-center gap-2 border border-gray-200 bg-white rounded-lg px-2.5 py-1.5">
          <svg
            className="w-3.5 h-3.5 text-gray-400 flex-shrink-0"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.35-4.35" />
          </svg>
          <input
            type="text"
            value={filter}
            onChange={(e) => onFilterChange(e.target.value)}
            placeholder="Search scenes..."
            className="text-sm bg-transparent outline-none text-gray-700 placeholder:text-gray-400 w-full"
          />
        </div> */}

        {/* Column headers */}
        {previewExpanded ? (
          <div className="flex items-center px-3 py-2 bg-gray-100 border-b border-gray-200 text-[10px] font-bold text-gray-500 uppercase grid grid-cols-[60px_2fr_1fr_1fr_140px] gap-4">
            <span className="text-center">Scene #</span>
            <span>Scene Name</span>
            <span className="text-center">Setting</span>
            <span>Location</span>
            <div className="flex items-center justify-end gap-1.5">
              <span>Cast ID</span>
            </div>
          </div>
        ) : (
          <div className="flex items-center px-3 py-2 bg-[#F3F4F6] border border-b border-[#E5E7EB]">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider w-8 flex-shrink-0">
              #
            </span>
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider flex-1">
              Slugline
            </span>
            <div className="flex items-center gap-2 flex-shrink-0">
              <button
                onClick={() => onExpandedChange(true)}
                className="p-0.5 rounded hover:bg-white text-gray-400 hover:text-indigo-600 transition-colors cursor-pointer"
                title="Expand Preview"
                type="button"
              >
                <Maximize2 className="w-[10px] h-[10px]" />
              </button>
            </div>
          </div>
        )}
      {/* Scene list */}
      <div className="flex-1 overflow-y-auto bg-white" style={{ scrollbarWidth: "thin" }}>
        {loading && (
          <div className="flex items-center justify-center h-16 text-xs text-gray-400">
            Loading scenes...
          </div>
        )}
        {!loading &&
          scenes.map((scene) => {
            const comboTag = getComboTag(scene.scene_label);
            const comboColor = comboTag
              ? COMBO_TAG_COLORS[comboTag] ?? "bg-gray-100 text-gray-500"
              : "";
            const displaySetting = scene.setting ?? "-";
            const displayLocations: ShootLocation[] = Array.isArray(
              scene.shoot_locations
            )
              ? (scene.shoot_locations as ShootLocation[])
              : [];
            const displayDescription = scene.description || "";
            const sceneCardState = getSceneCardState(scene);
            console.log(sceneCardState,scene.status)
            const compactCardClasses =
              getCompactCardClasses(sceneCardState);
            const isPendingCard =scene.status  == "pending";
           // console.log( isPendingCard,displayDescription );

            return previewExpanded ? (
              <div
                key={scene.id}
                draggable={isPendingCard}
                onDragStart={() => {
                  if (isPendingCard) {
                    onDragStart(scene);
                  }
                }}
                className={`grid grid-cols-[60px_2fr_1fr_1fr_140px] gap-4 items-center p-3 border-b border-gray-100 cursor-pointer group transition-colors ${
                  isPendingCard
                    ? "hover:bg-gray-50 bg-gray-50"
                    : "hover:bg-gray-50 bg-white"
                }`}
              >
                <div className="font-mono font-black text-xl text-gray-900 text-center border-r border-gray-200">
                  {scene.scene_number}
                </div>
                <div className="flex flex-col justify-center h-full min-w-0 pr-2">
                  <div className="font-medium text-sm text-gray-800 line-clamp-1 truncate">
                    {displayDescription || scene.scene_label}
                  </div>
                  {sceneCardState !== "pending" && (
                    <div className="mt-1 w-fit">
                      <SceneStatusBadge
                        scene={scene}
                        state={sceneCardState}
                      />
                    </div>
                  )}
                </div>
                <div className="text-xs font-bold uppercase text-gray-500 text-center">
                  <span
                    className={`px-2 py-1 rounded border ${
                      comboTag ? comboColor : "bg-white border-gray-300 text-gray-600"
                    }`}
                  >
                    {displaySetting}
                  </span>
                </div>
                <div className="min-w-0">
                  <SceneLocationDisplay locations={displayLocations} />
                </div>
                <div className="text-right pr-3">
                  {(scene.characters ?? []).length === 0 ? (
                    <span className="font-semibold text-[12px] text-gray-500">—</span>
                  ) : (
                    Array.from(
                      { length: Math.ceil((scene.characters ?? []).length / 4) },
                      (_, i) => (scene.characters ?? []).slice(i * 4, i * 4 + 4)
                    ).map((row, i) => (
                      <div key={i} className="font-semibold text-[12px] text-gray-500 whitespace-nowrap">
                        {row.join(", ")}
                      </div>
                    ))
                  )}
                </div>
              </div>
            ) : (
              <div
                key={scene.id}
                draggable={isPendingCard}
                onDragStart={() => {
                  if (isPendingCard) {
                    onDragStart(scene);
                  }
                }}
                className={`flex items-center gap-3 p-2.5 border-b border-gray-100 cursor-pointer group transition-all duration-200 relative ${
                  compactCardClasses.card
                } ${
                  isPendingCard
                    ? "cursor-grab active:cursor-grabbing"
                    : "cursor-default"
                }`}
              >
                <div
                  className={`absolute left-0 top-0 bottom-0 w-1 transition-all ${compactCardClasses.accent}`}
                />

                {isPendingCard && (
                  <div className="absolute left-1.5 text-gray-300 opacity-0 group-hover:opacity-100 transition-opacity">
                    <GripVertical className="w-3 h-3" />
                  </div>
                )}

                <span
                  className={`shrink-0 border-r border-gray-200 pr-3 text-right text-[18px] font-bold leading-[28px] transition-colors ${compactCardClasses.number}`}
                >
                  {scene.scene_number}
                </span>

                <div className="min-w-0 flex-1 pl-1">
                  <div className="flex flex-col gap-0.5">
                    <div className="flex items-start justify-between gap-2">
                      <span
                        className={`min-w-0 flex-1 truncate text-sm font-bold leading-none ${compactCardClasses.title}`}
                      >
                        {displayDescription || scene.scene_description}
                      </span>

                      {(sceneCardState === "scheduled" ||
                        sceneCardState === "completed") && (
                        <SceneStatusBadge
                          scene={scene}
                          state={sceneCardState}
                        />
                      )}
                    </div>

                    <div
                      className={`min-w-0 leading-tight ${compactCardClasses.location}`}
                    >
                      <SceneLocationDisplay
                        locations={displayLocations}
                        compact
                      />
                    </div>

                    <div className="mt-0.5 flex items-center justify-between">
                      <div className="flex min-w-0 items-center gap-2">
                        {comboTag && (
                          <span
                            className={`shrink-0 rounded-sm border px-1.5 py-0.5 text-[10px] font-bold transition-colors ${
                              sceneCardState === "completed"
                                ? "border-gray-300 bg-gray-200 text-gray-500"
                                : comboColor
                            }`}
                          >
                            {comboTag}
                          </span>
                        )}

                        {(sceneCardState === "scene-cancelled" ||
                          sceneCardState === "day-cancelled") && (
                          <SceneStatusBadge
                            scene={scene}
                            state={sceneCardState}
                          />
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        {!loading && scenes.length === 0 && (
          <div className="flex items-center justify-center min-h-[280px] w-full text-xs text-gray-400 text-center px-4">
            {allScenesCount === 0
              ? "No scenes loaded. Select a screenplay to import scenes."
              : "No scenes found"}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="p-2 border-t border-gray-100 bg-gray-50 text-center">
        <span className="text-[11px] text-gray-400">{allScenesCount} total scenes</span>
      </div>
    </div>
  );
}