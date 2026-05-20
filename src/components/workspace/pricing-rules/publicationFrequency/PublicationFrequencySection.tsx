import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

import { DURATION_OPTIONS } from '../pricing.constants';
import type { DurationType } from '../pricing.types';
import { SectionHeader,InfoBox } from '../MagazineSharedComponents';

interface PublicationFrequencySectionProps {
  durationType: DurationType;
  onDurationChange: (value: DurationType) => void;
}

export function PublicationFrequencySection({
  durationType,
  onDurationChange,
}: PublicationFrequencySectionProps) {
  const selectedOption = DURATION_OPTIONS.find((opt) => opt.value === durationType);

  return (
    <div className="bg-white border border-slate-200 shadow-sm rounded-xl overflow-hidden">
      <SectionHeader
        title="Publication Frequency"
        subtitle="Select how often your magazine is published — this defines the edition schedule cadence"
      />

      <div className="p-6 space-y-5">
        <InfoBox>
          <span className="font-semibold">How it works:</span> Select how often
          your magazine is published (e.g., Monthly, Quarterly). The system will
          automatically create a schedule of upcoming edition dates for you. You
          can then set a price multiplier for each edition — use values above 1.0
          to charge more for premium or festive editions, or below 1.0 to offer
          discounted rates.
        </InfoBox>

        <div className="border border-slate-200 rounded-lg p-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="space-y-1.5 shrink-0">
              <Label className="text-sm font-medium text-slate-700">
                Publication Frequency
              </Label>

              <Select
                value={durationType}
                onValueChange={(value) => onDurationChange(value as DurationType)}
              >
                <SelectTrigger className="w-[220px] h-10 bg-white border-slate-200 focus:border-[#4880FF] text-sm">
                  <SelectValue placeholder="Select frequency" />
                </SelectTrigger>

                <SelectContent>
                  {DURATION_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      <div className="flex items-center justify-between w-full gap-4">
                        <span>{opt.label}</span>
                        <span className="text-slate-400 text-[12px]">
                          {opt.desc}
                        </span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex-1 bg-[#F0F5FF] border border-[#D6E4FF] rounded-lg px-4 py-3">
              <p className="text-xs text-slate-600 leading-relaxed">
                This magazine publishes{' '}
                <span className="font-semibold text-[#4880FF]">
                  {durationType === 'Annual/Yearbook'
                    ? 'annually'
                    : durationType.toLowerCase()}
                </span>
                {' — '}
                {selectedOption?.description}
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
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
        </div>
      </div>
    </div>
  );
}
