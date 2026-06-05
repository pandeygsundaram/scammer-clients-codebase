'use client';

import { CustomDimension, EnrichedAdFormat } from '../../config/types';
import { AdFormatPreview } from './AdFormatPreview';

type SampleImage = {
  id:string;
  image: string;
};

export function PreviewPanel({
  selectedFormatData,
  selectedCustomDim,
  selectedFormatImages,
}: {
  selectedFormatData?: EnrichedAdFormat;
  selectedCustomDim?: CustomDimension | null;
  selectedFormatImages: SampleImage[];
}) {

return (
    <div className="relative h-[220px] border-b border-border bg-slate-50/50 flex items-center justify-between p-2 flex-shrink-0 overflow-hidden">
      <div className="flex-1 flex items-center justify-center h-full">       
        <AdFormatPreview
          format={selectedFormatData}
          selectedCustomDim={selectedCustomDim}
          images={selectedFormatImages}
          showEnlargeButton
        />
      </div>

      {selectedFormatImages.length > 0 && (
        <div className="w-[140px] border-l bg-white p-3 h-full overflow-y-auto space-y-2 flex flex-col">
          {selectedFormatImages.map((image, index) => (
            <div key={image?.id || index} className="w-full rounded-lg overflow-hidden border border-slate-200 shadow-sm">
              <img src={image?.image} className="w-full h-[88px] object-contain bg-white" alt={`Preview ${index + 1}`} />
              <div className="text-center text-[9px] text-slate-400 py-0.5 bg-slate-50">
                {index + 1}/{selectedFormatImages.length}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
