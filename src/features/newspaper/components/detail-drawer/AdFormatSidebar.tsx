'use client';

import { Ruler } from 'lucide-react';

import { ScrollArea } from '@/components/ui/scroll-area';
import { CUSTOM_SENTINEL, CustomDimension, EnrichedAdFormat } from '../../config/types';
import { buildFormatGroups, formatDimStr, getFormatDisplayName, isCustomFmt } from '../../config/detailsDrawer.helpers';
import { LoadingSpinner } from './LoadingState';

export function AdFormatSidebar({
  isLoading,
  formats,
  nonCustomByCategory,
  allCustomDimensions,
  customSentinelFormat,
  selectedFormat,
  isCustomSelected,
  onSelectFormat,
}: {
  isLoading: boolean;
  formats: EnrichedAdFormat[];
  nonCustomByCategory: Record<string, EnrichedAdFormat[]>;
  allCustomDimensions: CustomDimension[];
  customSentinelFormat?: EnrichedAdFormat;
  selectedFormat: string;
  isCustomSelected: boolean;
  onSelectFormat: (formatId: string) => void;
}) {
  const groups = buildFormatGroups({
    nonCustomByCategory,
    hasCustomDimensions: allCustomDimensions.length > 0,
    customSentinelFormat,
  });

  return (
    <div className="w-[360px] shrink-0 flex flex-col border-r border-border">
      <div className="px-4 py-3 border-b border-border bg-white flex-shrink-0">
        <h4 className="text-sm flex items-center gap-2.5 text-slate-900 font-semibold">
          <div className="flex items-center justify-center w-6 h-6 rounded bg-[#4880FF]/10 text-[#4880FF]">
            <Ruler className="w-3.5 h-3.5" />
          </div>
          Customize Ad
        </h4>
      </div>

      <ScrollArea className="flex-1 bg-slate-50/50 overflow-y-scroll">
        <div className="p-4 space-y-4 pb-6">
          {isLoading ? (
            <LoadingSpinner />
          ) : (
            <>
              {groups.map(({ label, items }) => (
                <div key={label}>
                  <div className="text-sm font-semibold text-slate-900 mb-3 flex items-center gap-2">
                    <div className="w-1 h-4 bg-[#4880FF] rounded-full" />
                    {label}
                  </div>

                  <div className="space-y-1.5">
                    {items.map((item) => {
                      if (item === 'custom') {
                        return (
                          <CustomFormatButton
                            key="__custom__"
                            isSelected={isCustomSelected}
                            formats={formats}
                            allCustomDimensions={allCustomDimensions}
                            onClick={() => onSelectFormat(CUSTOM_SENTINEL)}
                          />
                        );
                      }

                      return (
                        <FormatButton
                          key={item.id}
                          format={item}
                          isSelected={selectedFormat === item.id}
                          onClick={() => onSelectFormat(item.id)}
                        />
                      );
                    })}
                  </div>
                </div>
              ))}

              {formats.length === 0 && <div className="text-center py-8 text-xs text-slate-500">No formats available</div>}
            </>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}

function CustomFormatButton({
  isSelected,
  formats,
  allCustomDimensions,
  onClick,
}: {
  isSelected: boolean;
  formats: EnrichedAdFormat[];
  allCustomDimensions: CustomDimension[];
  onClick: () => void;
}) {
  const rates = formats
    .filter(isCustomFmt)
    .map((format) => parseFloat(String(format.price)) || 0)
    .filter((rate) => rate > 0);

  return (
    <button
      onClick={onClick}
      className={`w-full text-left px-3 py-3 rounded-md transition-all border ${
        isSelected
          ? 'bg-[#4880FF]/5 text-[#4880FF] border-[#4880FF]/50 ring-1 ring-[#4880FF]/30 shadow-sm'
          : 'bg-white text-slate-600 border-slate-200 hover:border-[#4880FF]/30 hover:bg-slate-50 hover:text-slate-900'
      }`}
    >
      <div className="flex justify-between items-start gap-2">
        <div className="flex-1 min-w-0">
          <div className={`text-[14px] font-medium mb-0.5 ${isSelected ? 'text-[#4880FF]' : 'text-slate-900'}`}>Custom Sized Ad</div>
          <div className={`text-[12px] font-medium ${isSelected ? 'text-[#4880FF]/70' : 'text-slate-800'}`}>
            Flexible · {allCustomDimensions.length} sizes
          </div>
        </div>

        <div className="text-right shrink-0">
          <div className={`text-[14px] font-semibold ${isSelected ? 'text-[#4880FF]' : 'text-slate-800'}`}>
            {rates.length > 0 ? `₹${Math.min(...rates).toLocaleString('en-IN')}` : '—'}
          </div>
          <div className={`text-[12px] font-medium mt-0.5 ${isSelected ? 'text-[#4880FF]/70' : 'text-slate-800'}`}>per sq cm</div>
        </div>
      </div>
    </button>
  );
}

function FormatButton({
  format,
  isSelected,
  onClick,
}: {
  format: EnrichedAdFormat;
  isSelected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`w-full text-left px-3 py-3 rounded-[10px] transition-all border ${
        isSelected
          ? 'bg-[#4880FF]/5 text-[#4880FF] border-[#4880FF]/50 ring-1 ring-[#4880FF]/30 shadow-sm'
          : 'bg-white text-slate-600 border-slate-200 hover:border-[#4880FF]/30 hover:bg-slate-50 hover:text-slate-900'
      }`}
    >
      <div className="flex gap-2.5 items-start">
        <div className="flex-1 min-w-0">
          <div className="flex justify-between items-start gap-2">
            <div className="flex-1 min-w-0">
              <div className={`text-[12px] font-medium  truncate ${isSelected ? 'text-[#4880FF]' : 'text-[#45556C]'}`}>
                {getFormatDisplayName(format)}
              </div>
              {format.dimensions && (
                <div className={`text-[12px] font-[400] ${isSelected ? 'text-[#4880FF]' : 'text-[#45556C]'}`}>
                  {formatDimStr(format.dimensions)}
                </div>
              )}
            </div>

            <div className="text-right shrink-0">
              <div className={`text-[12px] font-medium ${isSelected ? 'text-[#4880FF]' : 'text-[#45556C]'}`}>
                ₹{Math.round(parseFloat(String(format.price)) || 0).toLocaleString('en-IN')}
              </div>
              {format.area_sq_cm && (
                <div className={`text-[12px] font-[400]  ${isSelected ? 'text-[#4880FF]' : 'text-[#45556C]'}`}>
                  {format.area_sq_cm} sq cm
                </div>
              )}
            </div>
          </div>

          {format.tagline && (
            <div className={`flex items-center font-[400] gap-1 text-[12px] ${isSelected ? 'text-[#4880FF]' : 'text-[#45556C]'}`}>
              <span className="truncate">{format.tagline}</span>
            </div>
          )}
        </div>
      </div>
    </button>
  );
}
