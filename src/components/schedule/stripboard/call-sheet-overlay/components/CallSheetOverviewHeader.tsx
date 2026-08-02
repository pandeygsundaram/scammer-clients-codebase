"use client";

import { Clock } from "lucide-react";
import type { CallSheetOption } from "../types";

interface Props {
  callSheetOptions: CallSheetOption[];
  activeCallSheetId: string;
  activeCallSheetName: string;
  activeGeneralCall: string;
  activeEstWrap: string;
  dayIndex: number;
  dateLabel: string;
  productionName: string;
  movieTitle: string;
  directorName: string;
  producerName: string;
  readyToShoot: string;
  lunchStart: string;
  lunchEnd: string;
  onActiveCallSheetChange: (id: string) => void;
  onDirectorNameChange: (value: string) => void;
  onProducerNameChange: (value: string) => void;
  onGeneralCallChange: (value: string) => void;
  onReadyToShootChange: (value: string) => void;
  onEstWrapChange: (value: string) => void;
  getCallSheetTimeLabel: (option: CallSheetOption) => string;
}

export default function CallSheetOverviewHeader({
  callSheetOptions,
  activeCallSheetId,
  activeCallSheetName,
  activeGeneralCall,
  activeEstWrap,
  dayIndex,
  dateLabel,
  productionName,
  movieTitle,
  directorName,
  producerName,
  readyToShoot,
  lunchStart,
  lunchEnd,
  onActiveCallSheetChange,
  onDirectorNameChange,
  onProducerNameChange,
  onGeneralCallChange,
  onReadyToShootChange,
  onEstWrapChange,
  getCallSheetTimeLabel,
}: Props) {
  return (
    <>
      <div className="border-b border-gray-200 pb-5">
        <div className="grid grid-cols-[minmax(0,1fr)_260px] items-start gap-10">
          <div className="min-w-0">
            <div
              className="inline-flex max-w-full items-center gap-1 overflow-x-auto p-1"
              style={{ background: "#F3F4F6", borderRadius: 10 }}
            >
              {callSheetOptions.map((callSheet) => {
                const active = callSheet.id === activeCallSheetId;

                return (
                  <button
                    key={callSheet.id}
                    type="button"
                    onClick={() => onActiveCallSheetChange(callSheet.id)}
                    className="relative flex  flex-none cursor-pointer items-center justify-center px-1.5 transition-all"
                    style={{
                      height: 32,
                      borderRadius: 8,
                      background: active ? "#FFFFFF" : "transparent",
                      boxShadow: active
                        ? "0px 1px 3px rgba(0,0,0,0.1), 0px 1px 2px -1px rgba(0,0,0,0.1)"
                        : "none",
                    }}
                  >
                    <span
                      className="whitespace-nowrap text-[11px] font-[900] uppercase leading-4 tracking-wide"
                      style={{
                        fontFamily: "Inter, sans-serif",
                        color: active ? "#101828" : "#99A1AF",
                      }}
                    >
                      {callSheet.name}
                      <span
                        className="ml-1.5 text-[10px] font-[500] normal-case tracking-normal"
                        style={{ color: active ? "#98A2B3" : "#B0B7C3" }}
                      >
                        {getCallSheetTimeLabel(callSheet)}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-3">
              <h1
                className="truncate text-[28px] font-extrabold uppercase leading-8 tracking-[-0.7px] text-[#101828]"
                style={{ fontFamily: "Inter, sans-serif" }}
              >
                {activeCallSheetName || "Regular Call"}
              </h1>

              <div
                className="mt-1 flex items-center gap-2 text-sm font-semibold leading-5 text-[#667085]"
                style={{ fontFamily: "Inter, sans-serif" }}
              >
                <Clock className="h-4 w-4" strokeWidth={1.8} />
                <span>
                  {activeGeneralCall} — {activeEstWrap}
                </span>
              </div>

              <div
                className="mt-3 flex items-center gap-3"
                style={{ fontFamily: "Inter, sans-serif" }}
              >
                <span
                  className="rounded px-3 py-0.5 text-[10px] font-semibold text-white"
                  style={{
                    background: "#101828",
                    lineHeight: "15px",
                    letterSpacing: "0.25px",
                  }}
                >
                  DAY {dayIndex}
                </span>

                <span className="text-[12px] font-semibold text-[#D0D5DD]">|</span>

                <span className="text-[12px] font-semibold uppercase leading-4 tracking-[0.3px] text-[#667085]">
                  {dateLabel}
                </span>
              </div>
            </div>
          </div>

          <div
            className="flex w-[260px] shrink-0 flex-col items-center "
            style={{ fontFamily: "Inter, sans-serif" }}
          >
            <div className="flex w-full min-w-0 flex-col items-end gap-0.5">
              <p className="w-full text-right text-[10px] font-bold uppercase leading-[15px] tracking-[1px] text-[#99A1AF]">
                Production
              </p>
              <p
                className="w-full min-w-0 truncate text-right text-[20px] font-bold leading-[28px] tracking-[-0.5px] text-[#101828]"
                title={productionName}
              >
                {productionName || "—"}
              </p>
            </div>

            <div className="mt-1 flex w-full min-w-0 flex-col items-end gap-0.5">
              <p className="w-full text-right text-[10px] font-bold uppercase leading-[15px] tracking-[1px] text-[#99A1AF]">
                Film Name
              </p>
              <p
                className="w-full min-w-0 truncate text-right text-[16px] font-bold italic leading-6 text-[#364153]"
                title={movieTitle}
              >
                {movieTitle || "—"}
              </p>
            </div>

            <div className="mt-4 grid w-full grid-cols-2 gap-5">
              <div className="flex min-w-0 flex-col items-end">
                <p className="w-full text-right text-[10px] font-semibold uppercase leading-[13.5px] text-[#99A1AF]">
                  Director
                </p>
                <input
                  value={directorName}
                  onChange={(event) => onDirectorNameChange(event.target.value)}
                  placeholder="Director name"
                  className="w-full min-w-0 border-b border-transparent bg-transparent text-right text-[12px] font-bold uppercase leading-4 text-[#1E2939] outline-none transition placeholder:font-normal placeholder:normal-case placeholder:text-[#98A2B3] focus:border-[#98A2B3]"
                />
              </div>

              <div className="flex min-w-0 flex-col items-end">
                <p className="w-full text-right text-[10px] font-semibold uppercase leading-[13.5px] text-[#99A1AF]">
                  Producer
                </p>
                <input
                  value={producerName}
                  onChange={(event) => onProducerNameChange(event.target.value)}
                  placeholder="Producer name"
                  className="w-full min-w-0 border-b border-transparent bg-transparent text-right text-[12px] font-bold uppercase leading-4 text-[#1D2939] outline-none transition placeholder:font-normal placeholder:normal-case placeholder:text-[#98A2B3] focus:border-[#98A2B3]"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-0 mt-3  border-y border-gray-300 divide-x divide-gray-300">
        {[
          {
            label: "GENERAL CALL",
            value: activeGeneralCall,
            onChange: onGeneralCallChange,
          },
          {
            label: "READY TO SHOOT",
            value: readyToShoot,
            onChange: onReadyToShootChange,
          },
          {
            label: "LUNCH",
            value: `${lunchStart} – ${lunchEnd}`,
            onChange: null,
          },
          {
            label: "EST. WRAP",
            value: activeEstWrap,
            onChange: onEstWrapChange,
          },
        ].map((item, index) => (
          <div
            key={item.label}
            className={`text-center py-1.5 px-2 ${index === 3 ? "bg-gray-50" : ""}`}
          >
            <p
              className="mb-0.5 text-center text-[10px] font-semibold uppercase leading-[15px] tracking-[1px] text-[#6A7282]"
              style={{ fontFamily: "Inter, sans-serif" }}
            >
              {item.label}
            </p>

            {item.onChange ? (
              <input
                value={item.value}
                onChange={(event) => item.onChange?.(event.target.value)}
                className={`w-full bg-transparent text-center text-base font-extrabold leading-[1rem] outline-none border-b border-transparent focus:border-blue-300 transition ${
                  index === 3 ? "text-[#E7000B]" : index === 0? "text-[#155DFC]" : "text-[#101828]"
                }`}
                style={{ fontFamily: "Inter, sans-serif" }}
              />
            ) : (
              <p
                className="text-center text-base font-extrabold leading-[1rem] text-[#101828]"
                style={{ fontFamily: "Inter, sans-serif" }}
              >
                {item.value}
              </p>
            )}
          </div>
        ))}
      </div>
    </>
  );
}
