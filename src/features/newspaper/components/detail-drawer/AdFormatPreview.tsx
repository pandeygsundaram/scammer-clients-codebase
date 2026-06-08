'use client';

import { useEffect, useState } from 'react';
import { Award, Bookmark, FileText, Layers, Newspaper as NewspaperIcon, Ruler, Star, X, ZoomIn } from 'lucide-react';

import { CustomDimension, EnrichedAdFormat, CUSTOM_SENTINEL } from '../../config/types';
import { formatDimStr, getCategoryLower, getCategoryName, getFormatImages, isCustomFmt } from '../../config/detailsDrawer.helpers';

export function AdFormatPreview({
  format,
  selectedCustomDim,
  images: providedImages,
  selectedImageIndex,
  onSelectImage,
  showEnlargeButton = false,
}: {
  format?: EnrichedAdFormat;
  selectedCustomDim?: CustomDimension | null;
  images?: Array<{ id?: string; image: string }>;
  selectedImageIndex?: number;
  onSelectImage?: (index: number) => void;
  showEnlargeButton?: boolean;
}) {
  const [isZoomed, setIsZoomed] = useState(false);
  const [internalActiveImage, setInternalActiveImage] = useState(0);

  const images = providedImages ?? (selectedCustomDim
    ? getFormatImages(selectedCustomDim as any)
    : getFormatImages(format));
  const requestedImageIndex = selectedImageIndex ?? internalActiveImage;
  const activeImage = images.length > 0
    ? Math.min(requestedImageIndex, images.length - 1)
    : 0;
  const setActiveImage = (index: number) => {
    if (onSelectImage) {
      onSelectImage(index);
      return;
    }

    setInternalActiveImage(index);
  };
  const formatName = format
    ? format.id === CUSTOM_SENTINEL
      ? 'Custom Sized Ad'
      : format.name || getCategoryName(format.category) || 'Ad Format'
    : '';

  useEffect(() => {
    if (selectedImageIndex === undefined) {
      setInternalActiveImage(0);
    }
  }, [format?.id, selectedCustomDim?.id, selectedImageIndex]);

  const renderPlaceholder = (scaled = false) => {
    const scaleStyle = scaled ? { transform: 'scale(3.2)', transformOrigin: 'center' } : {};

    if (!format) {
      return (
        <div className="w-28 h-28 bg-slate-100 border-[3px] border-slate-300 rounded flex items-center justify-center">
          <div className="text-center text-xs text-slate-600 px-2">
            <FileText className="w-6 h-6 mx-auto mb-1" />
            <div className="text-[10px]">Select Format</div>
          </div>
        </div>
      );
    }

    if (format.id === CUSTOM_SENTINEL || isCustomFmt(format)) {
      const length = selectedCustomDim ? parseFloat(String(selectedCustomDim.length)) || 0 : 0;
      const width = selectedCustomDim ? parseFloat(String(selectedCustomDim.width)) || 0 : 0;
      const dimLabel = length && width ? `${length} × ${width} cm` : 'Custom';
      const maxPx = 130;
      const maxVal = Math.max(length, width, 1);
      const scale = Math.min(maxPx / maxVal, 8);
      const pxWidth = Math.max(Math.round(width * scale), 56);
      const pxHeight = Math.max(Math.round(length * scale), 56);

      return (
        <div style={scaleStyle}>
          <div
            className="border-4 border-dashed border-blue-400 bg-blue-50 rounded flex items-center justify-center transition-all duration-300"
            style={{ width: `${Math.min(pxWidth, 160)}px`, height: `${Math.min(pxHeight, 160)}px` }}
          >
            <div className="text-center px-2">
              <Ruler className="w-5 h-5 mx-auto mb-1 text-blue-600" />
              <div className="text-xs text-blue-700 font-medium leading-tight">{dimLabel}</div>
              <div className="text-[10px] text-blue-600 mt-0.5">Custom</div>
            </div>
          </div>
        </div>
      );
    }

    const category = getCategoryLower(format.category);
    const name = (format.name || '').toLowerCase();
    let node: React.ReactNode;

    if (category.includes('quarter') || name.includes('quarter')) {
      node = <div className="w-24 h-32 bg-white border-4 border-green-500 shadow-lg rounded flex items-center justify-center"><div className="text-center p-2"><Layers className="w-5 h-5 mx-auto mb-1 text-green-600" /><div className="text-xs text-slate-700 font-bold">Quarter</div>{format.dimensions && <div className="text-[10px] text-slate-500">{formatDimStr(format.dimensions)}</div>}</div></div>;
    } else if (category.includes('half') || name.includes('half')) {
      node = <div className="w-28 h-36 bg-white border-4 border-purple-500 shadow-lg rounded flex items-center justify-center"><div className="text-center p-2"><NewspaperIcon className="w-6 h-6 mx-auto mb-1 text-purple-600" /><div className="text-xs text-slate-700 font-bold">Half Page</div>{format.dimensions && <div className="text-[10px] text-slate-500">{formatDimStr(format.dimensions)}</div>}</div></div>;
    } else if (category.includes('full') || name.includes('full')) {
      node = <div className="w-28 h-40 bg-white border-4 border-orange-500 shadow-xl rounded flex items-center justify-center"><div className="text-center p-2"><FileText className="w-8 h-8 mx-auto mb-1 text-orange-600" /><div className="text-xs text-slate-700 font-bold">Full Page</div>{format.dimensions && <div className="text-[10px] text-slate-500">{formatDimStr(format.dimensions)}</div>}</div></div>;
    } else if (name.includes('jacket') && name.includes('front')) {
      node = <div className="w-32 h-40 bg-gradient-to-br from-amber-400 to-yellow-500 border-4 border-yellow-600 shadow-xl rounded-lg flex items-center justify-center"><div className="text-center text-white px-2"><Award className="w-8 h-8 mx-auto mb-1" /><div className="font-bold text-xs">Jacket Front</div><div className="text-[10px]">Premium Wrap</div></div></div>;
    } else if (name.includes('jacket') && name.includes('back')) {
      node = <div className="w-32 h-40 bg-gradient-to-br from-amber-300 to-yellow-400 border-4 border-yellow-500 shadow-xl rounded-lg flex items-center justify-center"><div className="text-center text-gray-800 px-2"><Star className="w-8 h-8 mx-auto mb-1" /><div className="font-bold text-xs">Jacket Back</div><div className="text-[10px]">Back Cover</div></div></div>;
    } else if (category.includes('jacket') || name.includes('jacket')) {
      node = <div className="w-32 h-40 bg-gradient-to-br from-amber-400 to-yellow-500 border-4 border-yellow-600 shadow-xl rounded-lg flex items-center justify-center"><div className="text-center text-white px-2"><Award className="w-8 h-8 mx-auto mb-1" /><div className="font-bold text-xs">{format.name || 'Jacket'}</div><div className="text-[10px]">Premium</div></div></div>;
    } else if (category.includes('special') || category.includes('premium')) {
      node = <div className="w-32 h-36 bg-gradient-to-br from-purple-100 to-purple-200 border-4 border-purple-500 shadow-lg rounded-lg flex items-center justify-center"><div className="text-center px-2"><div className="text-3xl mb-1">✨</div><div className="text-xs text-slate-900 font-bold">{format.name || 'Special'}</div>{format.dimensions && <div className="text-[10px] opacity-70 text-slate-600">{formatDimStr(format.dimensions)}</div>}</div></div>;
    } else if (name.includes('bookmark')) {
      node = <div className="w-16 h-40 bg-gradient-to-b from-violet-200 to-violet-300 border-[3px] border-violet-500 shadow-lg rounded flex items-center justify-center"><div className="text-center text-xs text-violet-800 px-1"><Bookmark className="w-5 h-5 mx-auto mb-1" /><div className="text-[10px]">Bookmark</div></div></div>;
    } else {
      node = <div className="w-28 h-36 bg-white border-4 border-slate-400 shadow-md rounded flex items-center justify-center"><div className="text-center p-2"><FileText className="w-6 h-6 mx-auto mb-1 text-slate-600" /><div className="text-xs text-slate-700 font-bold">{format.name || getCategoryName(format.category) || 'Ad Format'}</div>{format.dimensions && <div className="text-[10px] text-slate-500">{formatDimStr(format.dimensions)}</div>}</div></div>;
    }

    return <div style={scaleStyle}>{node}</div>;
  };

  return (
    <>
      <div className="w-full h-full flex items-center justify-center overflow-hidden relative">
        {showEnlargeButton && (
          <button
            onClick={() => setIsZoomed(true)}
            className="absolute top-2 left-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/90 backdrop-blur border border-slate-200 shadow-md hover:bg-white transition-all z-10"
          >
            <ZoomIn className="w-3.5 h-3.5 text-slate-600" />
            <span className="text-[12px] font-medium text-slate-600">Enlarge</span>
          </button>
        )}

        <div className="cursor-pointer" onClick={() => setIsZoomed(true)}>
          {images.length > 0 ? (
            <div className="relative w-40 h-40 rounded-lg overflow-hidden border-4 border-slate-300 shadow-lg bg-white">
              <img src={images[activeImage]?.image} alt={formatName} className="w-full h-full object-contain" />
              {images.length > 1 && (
                <div className="absolute bottom-1 right-1 bg-black/50 text-white text-[9px] px-1.5 py-0.5 rounded">
                  {activeImage + 1}/{images.length}
                </div>
              )}
            </div>
          ) : (
            renderPlaceholder(false)
          )}
        </div>
      </div>

      {isZoomed && (
        <div className="fixed inset-0 z-[99999] flex items-center justify-center" onClick={() => setIsZoomed(false)}>
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
          <div
            className="relative bg-white rounded-2xl shadow-2xl w-[95vw] max-w-[1100px] h-[85vh] flex flex-col overflow-hidden"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b bg-slate-50">
              <div>
                <h3 className="text-sm font-semibold text-slate-900">{formatName}</h3>
                {format?.tagline && <p className="text-xs text-slate-500 mt-0.5">{format.tagline}</p>}
                {images.length > 1 && <p className="text-xs text-slate-400 mt-0.5">{activeImage + 1} of {images.length} images</p>}
              </div>
              <button onClick={() => setIsZoomed(false)} className="p-2 hover:bg-slate-200 rounded-lg transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-1 overflow-hidden">
              <div className="flex-1 flex items-center justify-center bg-slate-100 p-8">
                {images.length > 0 ? (
                  <img
                    key={activeImage}
                    src={images[activeImage].image}
                    className="max-h-full max-w-full object-contain rounded-lg shadow-lg transition-all duration-300"
                    alt={`${formatName} - Image ${activeImage + 1}`}
                  />
                ) : (
                  renderPlaceholder(true)
                )}
              </div>

              {images.length > 0 && (
                <div className="w-[140px] border-l bg-white p-4 overflow-y-auto space-y-3">
                  {images.map((image, index) => (
                    <button
                      key={image.id || index}
                      onClick={() => setActiveImage(index)}
                      className={`w-full rounded-lg overflow-hidden border-2 transition-all ${
                        activeImage === index ? 'border-[#4880FF] shadow-md' : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <img src={image.image} className="w-full h-[90px] object-contain bg-white" alt={`Thumbnail ${index + 1}`} />
                      <div className={`text-center text-[9px] py-1 font-medium ${activeImage === index ? 'text-[#4880FF] bg-[#4880FF]/5' : 'text-slate-400'}`}>
                        {index + 1}/{images.length}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
