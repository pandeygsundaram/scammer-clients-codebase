import { useState } from "react";
import {
  Aperture,
  Box,
  CalendarDays,
  Clock,
  CreditCard,
  Headphones,
  Layers,
  Mic2,
  MonitorPlay,
  Palette,
  Scissors,
  Sliders,
  Volume2,
  Wand2,
} from "lucide-react";
import { serviceConfig } from "../../config/addStudio";
import { StudioType } from "../../types/addStudio";
import { cn } from "@/lib/utils";
import { Calendar } from "lucide-react";

export const BookingFormView = ({ services, studioType }: any) => {
  const [isMultiDay, setIsMultiDay] = useState(false);

  const enabledServices = serviceConfig[studioType as StudioType].filter(
    (sc) => services[sc.key]?.enabled,
  );
  const firstEnabled = enabledServices[0];
  const activeSvc = firstEnabled ? services[firstEnabled.key] : null;
  const activeLabel = firstEnabled?.label || "";

  // Gather icons for service tabs
  const svcIcons: Record<string, typeof Mic2> = {
    voiceDialogue: Mic2,
    soundDesign: Volume2,
    mixMastering: Sliders,
    fullSuite: Headphones,
    editing: Scissors,
    diColourist: Palette,
    fullSuiteStudio: MonitorPlay,
    compositing: Aperture,
    animation3d: Box,
    fullPipeline: Wand2,
  };

  if (enabledServices.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center px-6">
        <div className="relative mb-5">
          <div className="h-16 w-16 rounded-2xl bg-[#007FFF]/8 border border-[#007FFF]/10 flex items-center justify-center">
            <CreditCard className="h-7 w-7 text-[#007FFF]/25" />
          </div>
          <div className="absolute -top-1 -right-1 h-3.5 w-3.5 rounded-full bg-[#007FFF]/15 animate-pulse" />
        </div>
        <h4 className="text-[14px] font-semibold text-zinc-400">
          Booking form preview
        </h4>
        <p className="text-[12px] text-zinc-400 mt-1.5 max-w-[240px] leading-relaxed">
          Enable services in the "Services & Payment" tab to see how the
          producer booking form will appear.
        </p>
      </div>
    );
  }
  return (
    <>
      <div className="px-4 py-4 space-y-4">
        {/* ── SELECT SERVICE ── */}
        <div>
          <p className="text-[10px] text-zinc-900 uppercase tracking-[0.12em] font-semibold mb-2">
            Select Service
          </p>
          <div className="flex gap-1.5 flex-wrap">
            {enabledServices.map((sc, idx) => {
              const SIcon = svcIcons[sc.key] || Layers;
              const isFirst = idx === 0;
              return (
                <div
                  key={sc.key}
                  className={cn(
                    "flex flex-col items-center gap-1 rounded-lg border px-3 py-2 min-w-[72px] text-center transition-all cursor-default",
                    isFirst
                      ? "border-zinc-900 bg-zinc-900 text-white shadow-sm"
                      : "border-zinc-200 bg-white text-zinc-500 hover:border-zinc-300",
                  )}
                >
                  <SIcon
                    className={cn(
                      "h-3.5 w-3.5",
                      isFirst ? "text-white" : "text-zinc-400",
                    )}
                  />
                  <span
                    className={cn(
                      "text-[9px] font-semibold leading-tight",
                      isFirst ? "text-white" : "text-zinc-600",
                    )}
                  >
                    {sc.label
                      .replace("Recording", "")
                      .replace("Suite", "Suite")
                      .replace("& Dialogue", "& Dialogue")
                      .trim()
                      .split(" ")
                      .slice(0, 2)
                      .join("\n")}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* ── SELECT RATE PLAN ── */}
        {activeSvc && (
          <div>
            <p className="text-[10px] text-zinc-900 uppercase tracking-[0.12em] font-semibold mb-2">
              Select Rate Plan
            </p>

            {/* Hourly Rate Card */}
            {(activeSvc.rateType === "standard" || !activeSvc.rateType) &&
              activeSvc.hourlyRate && (
                <div className="rounded-lg border border-zinc-900 p-3 bg-white">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[10px] font-semibold text-zinc-900 uppercase tracking-wide">
                      Hourly Rate
                    </span>
                    <span className="text-[9px] font-semibold bg-emerald-100 text-emerald-700 rounded-full px-1.5 py-0.5">
                      Selected
                    </span>
                  </div>
                  <div className="flex items-end justify-between">
                    <div>
                      <span className="text-[18px] font-semibold text-zinc-900">
                        ₹{activeSvc.hourlyRate}
                      </span>
                      <span className="text-[10px] text-zinc-400 ml-1">
                        Total Amt
                      </span>
                    </div>
                    {isMultiDay ? (
                      <div className="flex flex-col items-end gap-1.5 shrink-0">
                        <div className="flex items-center gap-1 rounded-md border border-zinc-200 px-2 py-1 bg-zinc-50">
                          <span className="text-[13px] font-semibold text-zinc-900">
                            20
                          </span>
                          <span className="text-[9px] text-zinc-400 uppercase tracking-wider">
                            Total Hours
                          </span>
                        </div>
                        <div className="text-[9px] font-black text-black uppercase tracking-wider border border-black rounded-full px-2.5 py-0.5 bg-white whitespace-nowrap">
                          5 HRS PER DAY
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1 rounded-md border border-zinc-200 px-2 py-1 bg-zinc-50">
                        <span className="text-[13px] font-semibold text-zinc-900">
                          2
                        </span>
                        <span className="text-[9px] text-zinc-400 uppercase tracking-wider">
                          Hours
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              )}

            {/* Per-minute Rate Card */}
            {activeSvc.rateType === "minute_reel" &&
              activeSvc.perMinuteRate && (
                <div className="rounded-lg border border-zinc-900 p-3 bg-white">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[10px] font-semibold text-zinc-900 uppercase tracking-wide">
                      Per Minute Rate
                    </span>
                    <span className="text-[9px] font-semibold bg-emerald-100 text-emerald-700 rounded-full px-1.5 py-0.5">
                      Selected
                    </span>
                  </div>
                  <div className="flex items-end justify-between">
                    <div>
                      <span className="text-[18px] font-semibold text-zinc-900">
                        ₹{activeSvc.perMinuteRate}
                      </span>
                      <span className="text-[10px] text-zinc-400 ml-1">
                        /min
                      </span>
                    </div>
                    <div className="flex items-center gap-1 rounded-md border border-zinc-200 px-2 py-1 bg-zinc-50">
                      <span className="text-[13px] font-semibold text-zinc-900">
                        30
                      </span>
                      <span className="text-[9px] text-zinc-400 uppercase tracking-wider">
                        Mins
                      </span>
                    </div>
                  </div>
                </div>
              )}

            {/* Mix & Master Format Cards */}
            {activeSvc.rateType === "mix_master" &&
              activeSvc.mixFormats &&
              (() => {
                const activeFormats = activeSvc.mixFormats.filter(
                  (f: any) => f.enabled,
                );
                const firstFmt = activeFormats[0];
                if (!firstFmt) return null;
                return (
                  <div className="rounded-lg border border-zinc-900 p-3 bg-white">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[10px] font-semibold text-zinc-900 uppercase tracking-wide">
                        {firstFmt.label}
                      </span>
                      <span className="text-[9px] font-semibold bg-emerald-100 text-emerald-700 rounded-full px-1.5 py-0.5">
                        Selected
                      </span>
                    </div>
                    <div className="flex items-end justify-between">
                      <div>
                        <span className="text-[18px] font-semibold text-zinc-900">
                          ₹
                          {firstFmt.perMinuteRate || firstFmt.hourlyRate || "—"}
                        </span>
                        <span className="text-[10px] text-zinc-400 ml-1">
                          {firstFmt.perMinuteRate ? "/min" : "/hr"}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 rounded-md border border-zinc-200 px-2 py-1 bg-zinc-50">
                        <span className="text-[13px] font-semibold text-zinc-900">
                          30
                        </span>
                        <span className="text-[9px] text-zinc-400 uppercase tracking-wider">
                          {firstFmt.perMinuteRate ? "Mins" : "Hours"}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })()}
          </div>
        )}

        {/* ── REQUESTED SLOT ── */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <p className="text-[10px] text-zinc-900 uppercase tracking-[0.12em] font-semibold">
              Requested Slot
            </p>
            <div className="flex items-center gap-1.5">
              <span className={cn("text-[10px] font-semibold", isMultiDay ? "text-zinc-900" : "text-zinc-400")}>
                Multi-day
              </span>
              <div
                onClick={() => setIsMultiDay(!isMultiDay)}
                className={cn(
                  "w-7 h-[16px] rounded-full relative cursor-pointer transition-all duration-200",
                  isMultiDay ? "bg-zinc-950" : "bg-zinc-200"
                )}
              >
                <div
                  className={cn(
                    "absolute top-[2px] h-[12px] w-[12px] rounded-full bg-white shadow-sm transition-all duration-200",
                    isMultiDay ? "left-[14px]" : "left-[2px]"
                  )}
                />
              </div>
            </div>
          </div>

          {/* Date / Date range selection */}
          {isMultiDay ? (
            <div className="grid grid-cols-2 gap-2 mb-2">
              <div>
                <p className="text-[9px] text-zinc-400 uppercase tracking-wider mb-1">
                  Start Date
                </p>
                <div className="flex items-center gap-2 rounded-lg border border-zinc-200 px-3 py-2 bg-white">
                  <CalendarDays className="h-3.5 w-3.5 text-zinc-400 shrink-0" />
                  <span className="text-[12px] text-zinc-700 flex-1 whitespace-nowrap">
                    22 Jun 2026
                  </span>
                </div>
              </div>
              <div>
                <p className="text-[9px] text-zinc-400 uppercase tracking-wider mb-1">
                  End Date
                </p>
                <div className="flex items-center gap-2 rounded-lg border border-zinc-200 px-3 py-2 bg-white">
                  <CalendarDays className="h-3.5 w-3.5 text-zinc-400 shrink-0" />
                  <span className="text-[12px] text-zinc-700 flex-1 whitespace-nowrap">
                    25 Jun 2026
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="mb-2">
              <p className="text-[9px] text-zinc-400 uppercase tracking-wider mb-1">
                Date
              </p>
              <div className="flex items-center gap-2 rounded-lg border border-zinc-200 px-3 py-2 bg-white">
                <CalendarDays className="h-3.5 w-3.5 text-zinc-400 shrink-0" />
                <span className="text-[12px] text-zinc-700 flex-1">
                  22 Jun 2026
                </span>
                <Calendar className="h-3.5 w-3.5 text-zinc-300 shrink-0" />
              </div>
            </div>
          )}

          {/* Start / End time */}
          <div className="grid grid-cols-2 gap-2">
            <div>
              <p className="text-[9px] text-zinc-400 uppercase tracking-wider mb-1">
                Start Time
              </p>
              <div className="flex items-center gap-1.5 rounded-lg border border-zinc-200 px-3 py-2 bg-white">
                <Clock className="h-3 w-3 text-zinc-400 shrink-0" />
                <span className="text-[12px] text-zinc-700 flex-1">
                  11:00 AM
                </span>
              </div>
            </div>
            <div>
              <p className="text-[9px] text-zinc-400 uppercase tracking-wider mb-1">
                End Time
              </p>
              <div className="flex items-center gap-1.5 rounded-lg border border-zinc-200 px-3 py-2 bg-white">
                <Clock className="h-3 w-3 text-zinc-400 shrink-0" />
                <span className="text-[12px] text-zinc-700 flex-1">
                  {isMultiDay ? "04:00 PM" : "01:00 PM"}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* ── DAY SHIFT & PACKAGE CARDS ── */}
        {activeSvc && (
          <div className="space-y-2">
            {activeSvc.dayShiftRate && (
              <div className="rounded-lg bg-zinc-50 border border-zinc-100 px-3 py-2.5">
                <p className="text-[9px] text-zinc-400 uppercase tracking-wider font-semibold mb-0.5">
                  Daily Rate ({activeSvc.dayShiftDuration || "8"} Hrs Shift)
                </p>
                <div className="flex items-baseline gap-1">
                  <span className="text-[16px] font-semibold text-zinc-900">
                    ₹{activeSvc.dayShiftRate}
                  </span>
                  <span className="text-[10px] text-zinc-400">/ day</span>
                </div>
              </div>
            )}
            {activeSvc.fullPackagePrice && (
              <div className="rounded-lg bg-zinc-50 border border-zinc-100 px-3 py-2.5">
                <p className="text-[9px] text-zinc-400 uppercase tracking-wider font-semibold mb-0.5">
                  Full Movie Package
                </p>
                <div className="flex items-baseline gap-1">
                  <span className="text-[16px] font-semibold text-zinc-900">
                    ₹{activeSvc.fullPackagePrice}
                  </span>
                  <span className="text-[10px] text-zinc-400">/ hr (bulk)</span>
                </div>
                {activeSvc.fullPackageMaxDuration && (
                  <p className="text-[9px] text-zinc-400 mt-0.5">
                    Up to {activeSvc.fullPackageMaxDuration} hrs
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        {/* ── DELIVERABLES & MASTERING ── */}
        {activeSvc &&
          activeSvc.deliverables &&
          activeSvc.deliverables.length > 0 && (
            <div>
              <p className="text-[10px] text-zinc-900 uppercase tracking-[0.12em] font-semibold mb-2">
                Deliverables & Mastering
              </p>
              <div className="space-y-1.5">
                {activeSvc.deliverables.map((del: any) => (
                  <div
                    key={del.id}
                    className="flex items-center gap-2.5 rounded-lg border border-zinc-100 bg-zinc-50/50 px-3 py-2"
                  >
                    <div className="h-4 w-4 rounded-full border-2 border-zinc-300 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-[10px] font-semibold text-zinc-800 uppercase tracking-wide">
                        {del.heading}
                      </p>
                      <p className="text-[9px] text-zinc-400 truncate">
                        {del.description}
                      </p>
                    </div>
                    {del.price && (
                      <span className="text-[12px] font-semibold text-zinc-700 shrink-0">
                        +₹{del.price}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

        {/* ── Mix Format Deliverables (for mix_master type) ── */}
        {activeSvc?.rateType === "mix_master" &&
          activeSvc.mixFormats &&
          (() => {
            const allDeliverables = activeSvc.mixFormats
              .filter(
                (f: any) =>
                  f.enabled && f.deliverables && f.deliverables.length > 0,
              )
              .flatMap((f: any) => f.deliverables || []);
            if (allDeliverables.length === 0) return null;
            return (
              <div>
                <p className="text-[10px] text-zinc-900 uppercase tracking-[0.12em] font-semibold mb-2">
                  Deliverables & Mastering
                </p>
                <div className="space-y-1.5">
                  {allDeliverables.map((del: any) => (
                    <div
                      key={del.id}
                      className="flex items-center gap-2.5 rounded-lg border border-zinc-100 bg-zinc-50/50 px-3 py-2"
                    >
                      <div className="h-4 w-4 rounded-full border-2 border-zinc-300 shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-[10px] font-semibold text-zinc-800 uppercase tracking-wide">
                          {del.heading}
                        </p>
                        <p className="text-[9px] text-zinc-400 truncate">
                          {del.description}
                        </p>
                      </div>
                      {del.price && (
                        <span className="text-[12px] font-semibold text-zinc-700 shrink-0">
                          +₹{del.price}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            );
          })()}

        {/* ── Full Suite Breakdown ── */}
        {activeSvc?.fullSuiteConfig && (
          <div>
            <p className="text-[10px] text-zinc-900 uppercase tracking-[0.12em] font-semibold mb-2">
              Package Breakdown
            </p>
            <div className="space-y-1.5">
              {activeSvc?.fullSuiteConfig?.dubbing?.enabled && (
                <div className="rounded-lg bg-zinc-50 border border-zinc-100 px-3 py-2.5">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-[10px] font-semibold text-zinc-700 uppercase tracking-wide">
                        Dubbing / Voice
                      </p>
                      {activeSvc.fullSuiteConfig.dubbing.includedHours && (
                        <p className="text-[9px] text-zinc-400 mt-0.5">
                          {activeSvc.fullSuiteConfig.dubbing.includedHours} hrs
                          included
                          {activeSvc.fullSuiteConfig.dubbing.includedDays
                            ? ` (~${activeSvc.fullSuiteConfig.dubbing.includedDays} days)`
                            : ""}
                        </p>
                      )}
                    </div>
                    {activeSvc.fullSuiteConfig.dubbing.price && (
                      <span className="text-[14px] font-semibold text-zinc-900">
                        ₹{activeSvc.fullSuiteConfig.dubbing.price}
                      </span>
                    )}
                  </div>
                </div>
              )}
              {activeSvc.fullSuiteConfig.songRecording?.enabled && (
                <div className="rounded-lg bg-zinc-50 border border-zinc-100 px-3 py-2.5">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-[10px] font-semibold text-zinc-700 uppercase tracking-wide">
                        Song Recording
                      </p>
                      {activeSvc.fullSuiteConfig.songRecording.songCount && (
                        <p className="text-[9px] text-zinc-400 mt-0.5">
                          {activeSvc.fullSuiteConfig.songRecording.songCount}{" "}
                          songs
                        </p>
                      )}
                    </div>
                    {activeSvc.fullSuiteConfig.songRecording.price && (
                      <span className="text-[14px] font-semibold text-zinc-900">
                        ₹{activeSvc.fullSuiteConfig.songRecording.price}
                      </span>
                    )}
                  </div>
                </div>
              )}
              {activeSvc.fullSuiteConfig.soundDesign?.enabled && (
                <div className="rounded-lg bg-zinc-50 border border-zinc-100 px-3 py-2.5">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-[10px] font-semibold text-zinc-700 uppercase tracking-wide">
                        Sound Design
                      </p>
                      {activeSvc.fullSuiteConfig.soundDesign.maxMinutes && (
                        <p className="text-[9px] text-zinc-400 mt-0.5">
                          Up to{" "}
                          {activeSvc.fullSuiteConfig.soundDesign.maxMinutes}{" "}
                          mins
                        </p>
                      )}
                    </div>
                    {activeSvc.fullSuiteConfig.soundDesign.price && (
                      <span className="text-[14px] font-semibold text-zinc-900">
                        ₹{activeSvc.fullSuiteConfig.soundDesign.price}
                      </span>
                    )}
                  </div>
                </div>
              )}
              {activeSvc.fullSuiteConfig.offlineEditing?.enabled && (
                <div className="rounded-lg bg-zinc-50 border border-zinc-100 px-3 py-2.5">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-[10px] font-semibold text-zinc-700 uppercase tracking-wide">
                        Offline Editing
                      </p>
                      {activeSvc.fullSuiteConfig.offlineEditing.totalHours && (
                        <p className="text-[9px] text-zinc-400 mt-0.5">
                          {activeSvc.fullSuiteConfig.offlineEditing.totalHours}{" "}
                          hrs total
                          {Number(
                            activeSvc.fullSuiteConfig.offlineEditing.totalHours,
                          ) >= 8
                            ? ` (~${Math.ceil(Number(activeSvc.fullSuiteConfig.offlineEditing.totalHours) / 8)} days)`
                            : ""}
                        </p>
                      )}
                    </div>
                    {activeSvc.fullSuiteConfig.offlineEditing.price && (
                      <span className="text-[14px] font-semibold text-zinc-900">
                        ₹{activeSvc.fullSuiteConfig.offlineEditing.price}
                      </span>
                    )}
                  </div>
                </div>
              )}
              {activeSvc.fullSuiteConfig.diColorGrading?.enabled && (
                <div className="rounded-lg bg-zinc-50 border border-zinc-100 px-3 py-2.5">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-[10px] font-semibold text-zinc-700 uppercase tracking-wide">
                        DI & Colour Grading
                      </p>
                      {activeSvc.fullSuiteConfig.diColorGrading
                        .totalMinutes && (
                        <p className="text-[9px] text-zinc-400 mt-0.5">
                          {
                            activeSvc.fullSuiteConfig.diColorGrading
                              .totalMinutes
                          }{" "}
                          mins total
                        </p>
                      )}
                    </div>
                    {activeSvc.fullSuiteConfig.diColorGrading.price && (
                      <span className="text-[14px] font-semibold text-zinc-900">
                        ₹{activeSvc.fullSuiteConfig.diColorGrading.price}
                      </span>
                    )}
                  </div>
                </div>
              )}
              {activeSvc.fullSuiteConfig.mixMaster?.enabled &&
                activeSvc.fullSuiteConfig.mixMaster.formats.some(
                  (f: any) => f.enabled,
                ) && (
                  <div className="rounded-lg bg-zinc-50 border border-zinc-100 px-3 py-2.5 space-y-1.5">
                    <p className="text-[10px] font-semibold text-zinc-700 uppercase tracking-wide">
                      Mix & Mastering
                    </p>
                    {activeSvc.fullSuiteConfig.mixMaster.formats
                      .filter((f: any) => f.enabled)
                      .map((fmt: any) => (
                        <div
                          key={fmt.id}
                          className="flex items-center justify-between pl-2 border-l-2 border-[#007FFF]/30"
                        >
                          <div>
                            <p className="text-[10px] text-zinc-600">
                              {fmt.label}
                            </p>
                            {fmt.maxMinutes && (
                              <p className="text-[9px] text-zinc-400">
                                {fmt.maxMinutes} mins
                              </p>
                            )}
                          </div>
                          {fmt.price && (
                            <span className="text-[12px] font-semibold text-zinc-900">
                              ₹{fmt.price}
                            </span>
                          )}
                        </div>
                      ))}
                  </div>
                )}
            </div>
          </div>
        )}

        {/* Volume Discounts */}
        {activeSvc && activeSvc.volumeDiscountTiers.length > 0 && (
          <div>
            <p className="text-[10px] text-zinc-900 uppercase tracking-[0.12em] font-semibold mb-2">
              Volume Discounts
            </p>
            <div className="space-y-1">
              {activeSvc.volumeDiscountTiers.map((tier: any) => (
                <div
                  key={tier.id}
                  className="flex items-center justify-between rounded-md bg-emerald-50/50 border border-emerald-100 px-3 py-2"
                >
                  <span className="text-[10px] text-emerald-700">
                    {tier.days}+ days booked
                  </span>
                  <span className="text-[10px] font-semibold text-emerald-700">
                    {tier.percentOff}% off
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </>
  );
};
