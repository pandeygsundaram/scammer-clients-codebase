"use client";

import { Check, Circle, FileText, LoaderCircle } from "lucide-react";
import type { PublishCallSheetStage } from "./call-sheet-overlay/hooks/useCallSheetActions";

interface CallSheetPublishLoaderProps {
  stage: PublishCallSheetStage | null;
  dayNumber: number;
}

const steps: Array<{
  id: PublishCallSheetStage;
  label: string;
  description: string;
}> = [
  {
    id: "preparing",
    label: "Preparing call sheet data...",
    description: "Collecting scenes, cast, crew and department details.",
  },
  {
    id: "publishing",
    label: "Publishing shooting day...",
    description: "Updating the shooting schedule and publish status.",
  },
  {
    id: "finalizing",
    label: "Finalizing call sheet...",
    description: "Saving final call sheet and distribution details.",
  },
];

const stageIndex: Record<PublishCallSheetStage, number> = {
  preparing: 0,
  publishing: 1,
  finalizing: 2,
};

export default function CallSheetPublishLoader({
  stage,
  dayNumber,
}: CallSheetPublishLoaderProps) {
  const activeStage = stage ?? "preparing";
  const activeIndex = stageIndex[activeStage];
  const progress = [28, 62, 90][activeIndex];

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-black/35 p-4 backdrop-blur-[2px] sm:p-6"
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <div className="max-h-[90dvh] w-full max-w-[560px] overflow-y-auto rounded-[24px] border border-white/60 bg-white px-5 py-7 shadow-[0_30px_80px_rgba(15,23,42,0.28)] sm:rounded-[28px] sm:px-10 sm:py-10 lg:px-12 lg:py-12">
        <div className="flex flex-col items-center text-center">
          <div className="flex h-[68px] w-[68px] items-center justify-center rounded-full border-2 border-blue-100 bg-white shadow-sm sm:h-[78px] sm:w-[78px]">
            <FileText className="h-7 w-7 text-[#4880FF] sm:h-8 sm:w-8" />
          </div>

          <h2 className="mt-6 text-[18px] font-black leading-6 text-[#101828] sm:text-[21px]">
            Publishing Call Sheet
          </h2>

          <p className="mt-1 text-[12px] font-medium leading-5 text-[#99A1AF] sm:text-[13px]">
            Day {dayNumber} · {steps[activeIndex].label}
          </p>
        </div>

        <div className="mx-auto mt-7 w-full max-w-[330px] sm:mt-8 sm:max-w-[360px]">
          <div className="h-1.5 overflow-hidden rounded-full bg-[#F1F3F5]">
            <div
              className="h-full rounded-full bg-[#1685FF] transition-[width] duration-500 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>

          <div className="mt-6 flex flex-col gap-4 sm:mt-7">
            {steps.map((step, index) => {
              const completed = index < activeIndex;
              const active = index === activeIndex;

              return (
                <div key={step.id} className="flex items-start gap-3 text-left">
                  <div className="mt-0.5 flex h-[18px] w-[18px] shrink-0 items-center justify-center">
                    {completed ? (
                      <span className="flex h-[18px] w-[18px] items-center justify-center rounded-full bg-[#1685FF]">
                        <Check className="h-3 w-3 text-white" strokeWidth={3} />
                      </span>
                    ) : active ? (
                      <span className="flex h-[18px] w-[18px] items-center justify-center rounded-full border-2 border-[#1685FF] bg-white">
                        <LoaderCircle className="h-3 w-3 animate-spin text-[#1685FF]" />
                      </span>
                    ) : (
                      <Circle className="h-[18px] w-[18px] text-[#D9DEE7]" strokeWidth={1.8} />
                    )}
                  </div>

                  <div className="min-w-0">
                    <p
                      className={`text-[12px] font-bold leading-[18px] sm:text-[13px] ${
                        active
                          ? "text-[#1685FF]"
                          : completed
                            ? "text-[#101828]"
                            : "text-[#A8B0BE]"
                      }`}
                    >
                      {step.label}
                    </p>

                    <p
                      className={`mt-0.5 text-[10px] leading-4 sm:text-[11px] ${
                        active || completed ? "text-[#7B8494]" : "text-[#C0C6D0]"
                      }`}
                    >
                      {step.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <p className="mt-7 text-center text-[10px] font-medium leading-4 text-[#A8B0BE] sm:mt-8 sm:text-[11px]">
          Please keep this window open until publishing is complete.
        </p>
      </div>
    </div>
  );
}