'use client';

import { useEffect, useState } from 'react';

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
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  useEffect(() => {
    setSelectedImageIndex(0);
  }, [selectedFormatData?.id, selectedCustomDim?.id]);

  useEffect(() => {
    if (selectedImageIndex >= selectedFormatImages.length) {
      setSelectedImageIndex(0);
    }
  }, [selectedFormatImages.length, selectedImageIndex]);

return (
    <div className="relative h-[220px] border-b border-border bg-slate-50/50 flex items-center justify-between p-2 flex-shrink-0 overflow-hidden">
      <div className="flex-1 flex items-center justify-center h-full">       
        <AdFormatPreview
          format={selectedFormatData}
          selectedCustomDim={selectedCustomDim}
          images={selectedFormatImages}
          selectedImageIndex={selectedImageIndex}
          onSelectImage={setSelectedImageIndex}
          showEnlargeButton
        />
      </div>

      {selectedFormatImages.length > 0 && (
        <div className="w-[100px] border-l bg-white p-3 h-full overflow-y-auto space-y-2 flex flex-col">
          {selectedFormatImages.map((image, index) => (
            <button
              type="button"
              key={image?.id || index}
              onClick={() => setSelectedImageIndex(index)}
              className={`w-full rounded-lg overflow-hidden border-2 shadow-sm transition-all ${
                selectedImageIndex === index
                  ? 'border-[#4880FF] shadow-md'
                  : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <img src={image?.image} className="w-full h-[88px] object-contain bg-white" alt={`Preview ${index + 1}`} />
              <div
                className={`text-center text-[9px] py-0.5 ${
                  selectedImageIndex === index
                    ? 'bg-[#4880FF]/5 font-medium text-[#4880FF]'
                    : 'bg-slate-50 text-slate-400'
                }`}
              >
                {index + 1}/{selectedFormatImages.length}
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
