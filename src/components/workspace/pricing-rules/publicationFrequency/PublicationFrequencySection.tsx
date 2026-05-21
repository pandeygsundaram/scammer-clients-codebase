import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { PUBLICATION_SCHEDULE_OPTIONS } from "../pricing.constants";
import type { DurationType } from "../pricing.types";
import { SectionHeader, InfoBox } from "../MagazineSharedComponents";

interface PublicationFrequencySectionProps {
  durationType: string | null;
}

export function PublicationFrequencySection({
  durationType,
}: PublicationFrequencySectionProps) {
  const selectedOption = PUBLICATION_SCHEDULE_OPTIONS.find(
    (option) => option.value === durationType,
  );
  return (
    <div className="bg-white  overflow-hidden">
      {/* <SectionHeader
        title="Publication Frequency"
        subtitle="Select how often your magazine is published — this defines the edition schedule cadence"
      /> */}

      <div className="p-6 space-y-5">
        <InfoBox>
          <span className="font-semibold ">How it works:</span> Select how often
          your magazine is published (e.g., Monthly, Quarterly). The system will
          automatically create a schedule of upcoming edition dates for you. You
          can then set a price multiplier for each edition — use values above
          1.0 to charge more for premium or festive editions, or below 1.0 to
          offer discounted rates.
        </InfoBox>

        <div className="">
          <Label className="text-sm font-medium text-[#314158] mb-2">
            Publication Frequency
          </Label>
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 border border-[#E2E8F0] rounded-[8px] p-4">
            <div className="space-y-1.5 shrink-0">
              <Select value={durationType || "Duration"} disabled={true}>
                <SelectTrigger className="w-[220px] h-10 bg-white border-slate-200 focus:border-[#4880FF] text-sm">
                  <SelectValue placeholder="Select frequency" />
                </SelectTrigger>

                <SelectContent>
                  {selectedOption && (
                    <SelectItem value={selectedOption.value}>
                      <div className="flex items-center justify-between w-full gap-4">
                        <span>{selectedOption.label}</span>

                        <span className="text-slate-400 text-[12px]">
                          {selectedOption.desc}
                        </span>
                      </div>
                    </SelectItem>
                  )}
                </SelectContent>
              </Select>
            </div>

            <div className="flex-1 bg-[#F8FAFC]  rounded-[10px] px-4 py-3">
              <p className="text-xs text-[#62748E] leading-relaxed">
                This magazine publishes{" "}
                <span className="font-semibold text-[#4880FF]">
                  {selectedOption?.label.toLowerCase()}
                </span>{" "}
                — {selectedOption?.description}
              </p>
            </div>
          </div>
        </div>

        {/* <div className="flex flex-wrap gap-2">
          {DURATION_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => onDurationChange(opt.value)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                durationType === opt.value
                  ? 'bg-[#4880FF] border-[#4880FF] text-white shadow-sm'
                  : 'bg-white border-slate-200 text-slate-600 hover:border-[#4880FF] hover:text-[#4880FF]'
              }`}
            >
              {opt.label}
              <span
                className={`ml-1.5 text-[10px] ${
                  durationType === opt.value ? 'text-blue-200' : 'text-slate-400'
                }`}
              >
                {opt.desc}
              </span>
            </button>
          ))}
        </div> */}
      </div>
    </div>
  );
}
