// // components/newspaper/DetailsDrawer.tsx

// 'use client';
// import {
//   X, Bookmark, GitCompare, Calendar, Share2, Ruler, Clock, Users,
//   Newspaper as NewspaperIcon, Globe, Layers, FileText, Award, Star,
//   Plus, Languages, Tag,
// } from 'lucide-react';
// import { ZoomIn } from 'lucide-react';
// import { newsAgencyAPI, NewsAgency as APINewsAgency } from '@/features/newspaper/api/newsAgency';
// import { adFormatsAPI, AdFormat as APIAdFormat } from '@/lib/api/adFormats';
// import {
//   NewsAgency, NewspaperDetails, AdFormat, AdPosition, AdDay,
//   newsAgencyToSavedMedia, AddSpecialDay,
// } from '@/types/newspaper';
// import { useEffect, useState, useMemo } from 'react';
// import { useSavedStore } from '@/store/useSavedStore';
// import { useNewspaperStore } from '@/store/useNewspaperStore';
// import { useCartStore } from '@/store/useCartStore';
// import toast from 'react-hot-toast';
// import { Button } from '@/components/ui/button';
// import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet';
// import { ScrollArea } from '@/components/ui/scroll-area';
// import {
//   DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
// } from '@/components/ui/dropdown-menu';
// import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
// import { Separator } from '@/components/ui/separator';

// // ── Augment types/newspaper AdFormat locally with fields added by enrichment ───
// // Avoids modifying types/newspaper.ts while keeping full type safety here.
// type EnrichedAdFormat = AdFormat & {
//   tagline?: string | null;
//   images?: string[];
// };

// interface DetailsDrawerProps {
//   open: boolean;
//   onClose: () => void;
//   newspaper: NewsAgency | null;
// }

// const CUSTOM_SENTINEL = '__custom__';

// const getCategoryName = (category: any): string => {
//   if (!category) return '';
//   if (typeof category === 'string') return category;
//   if (typeof category === 'object') return category.name || category.label || category.title || '';
//   return String(category);
// };

// const getCategoryLower = (category: any): string => getCategoryName(category).toLowerCase();

// const formatDimStr = (dim: string | undefined): string => {
//   if (!dim) return '';
//   const normalized = dim.replace(/\s*[x×*]\s*/gi, ' × ');
//   const parts = normalized.split('×').map((p) => p.trim());
//   if (parts.length === 2) return `${parts[0]} cm × ${parts[1]} cm`;
//   return normalized;
// };

// const isCustomFmt = (fmt: AdFormat | APIAdFormat | EnrichedAdFormat) =>
//   fmt.format_type === 'custom' || !!(fmt.custom_dimensions?.length);

// // ── Helper: get all image URLs for a format ───────────────────────────────────
// function getFormatImages(format: AdFormat | APIAdFormat | EnrichedAdFormat | undefined): string[] {
//   if (!format) return [];
//   // 1. Normalized images array (set by adFormatsAPI.getAll)
//   if (Array.isArray((format as any).images) && (format as any).images.length > 0) {
//     return (format as any).images.filter(Boolean);
//   }
//   // 2. Raw ad_format_image array from backend
//   if (Array.isArray((format as any).ad_format_image) && (format as any).ad_format_image.length > 0) {
//     return (format as any).ad_format_image.filter(Boolean);
//   }
//   // 3. Single image field
//   if (format.image) return [format.image];
//   return [];
// }

// // ── AdFormatPreview ───────────────────────────────────────────────────────────
// const AdFormatPreview = ({
//   format,
//   selectedCustomDim,
//   showEnlargeButton = false,
// }: {
//   format: EnrichedAdFormat | undefined;
//   selectedCustomDim?: any | null;
//   showEnlargeButton?: boolean;
// }) => {
//   const [isZoomed, setIsZoomed] = useState(false);
//   const [activeImage, setActiveImage] = useState(0);

//   const images = getFormatImages(format);

//   const formatName = format
//     ? format.id === CUSTOM_SENTINEL
//       ? 'Custom Sized Ad'
//       : format.name || getCategoryName(format.category) || 'Ad Format'
//     : '';

//   // Reset active image when format changes
//   useEffect(() => { setActiveImage(0); }, [format?.id]);

//   const renderPlaceholder = (scaled = false) => {
//     const scaleStyle = scaled ? { transform: 'scale(3.2)', transformOrigin: 'center' } : {};

//     if (!format) {
//       return (
//         <div className="w-28 h-28 bg-slate-100 border-[3px] border-slate-300 rounded flex items-center justify-center">
//           <div className="text-center text-xs text-slate-600 px-2">
//             <FileText className="w-6 h-6 mx-auto mb-1" />
//             <div className="text-[10px]">Select Format</div>
//           </div>
//         </div>
//       );
//     }

//     if (format.id === CUSTOM_SENTINEL || isCustomFmt(format)) {
//       const l = selectedCustomDim ? parseFloat(String(selectedCustomDim.length)) || 0 : 0;
//       const w = selectedCustomDim ? parseFloat(String(selectedCustomDim.width)) || 0 : 0;
//       const dimLabel = l && w ? `${l} × ${w} cm` : 'Custom';
//       const maxPx = 130;
//       const maxVal = Math.max(l, w, 1);
//       const sc = Math.min(maxPx / maxVal, 8);
//       const pxW = Math.max(Math.round(w * sc), 56);
//       const pxH = Math.max(Math.round(l * sc), 56);
//       return (
//         <div style={scaleStyle}>
//           <div
//             className="border-4 border-dashed border-blue-400 bg-blue-50 rounded flex items-center justify-center transition-all duration-300"
//             style={{ width: `${Math.min(pxW, 160)}px`, height: `${Math.min(pxH, 160)}px` }}
//           >
//             <div className="text-center px-2">
//               <Ruler className="w-5 h-5 mx-auto mb-1 text-blue-600" />
//               <div className="text-xs text-blue-700 font-medium leading-tight">{dimLabel}</div>
//               <div className="text-[10px] text-blue-600 mt-0.5">Custom</div>
//             </div>
//           </div>
//         </div>
//       );
//     }

//     const category = getCategoryLower(format.category);
//     const name = (format.name || '').toLowerCase();
//     let node: React.ReactNode;

//     if (category.includes('quarter') || name.includes('quarter')) {
//       node = <div className="w-24 h-32 bg-white border-4 border-green-500 shadow-lg rounded flex items-center justify-center"><div className="text-center p-2"><Layers className="w-5 h-5 mx-auto mb-1 text-green-600" /><div className="text-xs text-slate-700 font-bold">Quarter</div>{format.dimensions && <div className="text-[10px] text-slate-500">{formatDimStr(format.dimensions)}</div>}</div></div>;
//     } else if (category.includes('half') || name.includes('half')) {
//       node = <div className="w-28 h-36 bg-white border-4 border-purple-500 shadow-lg rounded flex items-center justify-center"><div className="text-center p-2"><NewspaperIcon className="w-6 h-6 mx-auto mb-1 text-purple-600" /><div className="text-xs text-slate-700 font-bold">Half Page</div>{format.dimensions && <div className="text-[10px] text-slate-500">{formatDimStr(format.dimensions)}</div>}</div></div>;
//     } else if (category.includes('full') || name.includes('full')) {
//       node = <div className="w-28 h-40 bg-white border-4 border-orange-500 shadow-xl rounded flex items-center justify-center"><div className="text-center p-2"><FileText className="w-8 h-8 mx-auto mb-1 text-orange-600" /><div className="text-xs text-slate-700 font-bold">Full Page</div>{format.dimensions && <div className="text-[10px] text-slate-500">{formatDimStr(format.dimensions)}</div>}</div></div>;
//     } else if (name.includes('jacket') && name.includes('front')) {
//       node = <div className="w-32 h-40 bg-gradient-to-br from-amber-400 to-yellow-500 border-4 border-yellow-600 shadow-xl rounded-lg flex items-center justify-center"><div className="text-center text-white px-2"><Award className="w-8 h-8 mx-auto mb-1" /><div className="font-bold text-xs">Jacket Front</div><div className="text-[10px]">Premium Wrap</div></div></div>;
//     } else if (name.includes('jacket') && name.includes('back')) {
//       node = <div className="w-32 h-40 bg-gradient-to-br from-amber-300 to-yellow-400 border-4 border-yellow-500 shadow-xl rounded-lg flex items-center justify-center"><div className="text-center text-gray-800 px-2"><Star className="w-8 h-8 mx-auto mb-1" /><div className="font-bold text-xs">Jacket Back</div><div className="text-[10px]">Back Cover</div></div></div>;
//     } else if (category.includes('jacket') || name.includes('jacket')) {
//       node = <div className="w-32 h-40 bg-gradient-to-br from-amber-400 to-yellow-500 border-4 border-yellow-600 shadow-xl rounded-lg flex items-center justify-center"><div className="text-center text-white px-2"><Award className="w-8 h-8 mx-auto mb-1" /><div className="font-bold text-xs">{format.name || 'Jacket'}</div><div className="text-[10px]">Premium</div></div></div>;
//     } else if (category.includes('special') || category.includes('premium')) {
//       node = <div className="w-32 h-36 bg-gradient-to-br from-purple-100 to-purple-200 border-4 border-purple-500 shadow-lg rounded-lg flex items-center justify-center"><div className="text-center px-2"><div className="text-3xl mb-1">✨</div><div className="text-xs text-slate-900 font-bold">{format.name || 'Special'}</div>{format.dimensions && <div className="text-[10px] opacity-70 text-slate-600">{formatDimStr(format.dimensions)}</div>}</div></div>;
//     } else if (name.includes('bookmark')) {
//       node = <div className="w-16 h-40 bg-gradient-to-b from-violet-200 to-violet-300 border-[3px] border-violet-500 shadow-lg rounded flex items-center justify-center"><div className="text-center text-xs text-violet-800 px-1"><Bookmark className="w-5 h-5 mx-auto mb-1" /><div className="text-[10px]">Bookmark</div></div></div>;
//     } else {
//       node = <div className="w-28 h-36 bg-white border-4 border-slate-400 shadow-md rounded flex items-center justify-center"><div className="text-center p-2"><FileText className="w-6 h-6 mx-auto mb-1 text-slate-600" /><div className="text-xs text-slate-700 font-bold">{format.name || getCategoryName(format.category) || 'Ad Format'}</div>{format.dimensions && <div className="text-[10px] text-slate-500">{formatDimStr(format.dimensions)}</div>}</div></div>;
//     }

//     return <div style={scaleStyle}>{node}</div>;
//   };

//   return (
//     <>
//       {/* Inline thumbnail */}
//       <div className="w-full h-full flex items-center justify-center overflow-hidden relative">
//         {showEnlargeButton && (
//           <button
//             onClick={() => setIsZoomed(true)}
//             className="absolute top-2 left-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/90 backdrop-blur border border-slate-200 shadow-md hover:bg-white transition-all z-10"
//           >
//             <ZoomIn className="w-3.5 h-3.5 text-slate-600" />
//             <span className="text-[12px] font-medium text-slate-600">Enlarge</span>
//           </button>
//         )}
//         <div className="cursor-pointer" onClick={() => setIsZoomed(true)}>
//           {images.length > 0 ? (
//             <div className="relative w-40 h-40 rounded-lg overflow-hidden border-4 border-slate-300 shadow-lg bg-white">
//               <img
//                 src={images[activeImage]}
//                 alt={formatName}
//                 className="w-full h-full object-contain"
//               />
//               {images.length > 1 && (
//                 <div className="absolute bottom-1 right-1 bg-black/50 text-white text-[9px] px-1.5 py-0.5 rounded">
//                   {activeImage + 1}/{images.length}
//                 </div>
//               )}
//             </div>
//           ) : (
//             renderPlaceholder(false)
//           )}
//         </div>
//       </div>

//       {/* Zoom modal */}
//       {isZoomed && (
//         <div
//           className="fixed inset-0 z-[99999] flex items-center justify-center"
//           onClick={() => setIsZoomed(false)}
//         >
//           <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
//           <div
//             className="relative bg-white rounded-2xl shadow-2xl w-[95vw] max-w-[1100px] h-[85vh] flex flex-col overflow-hidden"
//             onClick={(e) => e.stopPropagation()}
//           >
//             {/* Header */}
//             <div className="flex items-center justify-between px-6 py-4 border-b bg-slate-50">
//               <div>
//                 <h3 className="text-sm font-semibold text-slate-900">{formatName}</h3>
//                 {format?.tagline && (
//                   <p className="text-xs text-slate-500 mt-0.5">{format.tagline}</p>
//                 )}
//                 {images.length > 1 && (
//                   <p className="text-xs text-slate-400 mt-0.5">{activeImage + 1} of {images.length} images</p>
//                 )}
//               </div>
//               <button
//                 onClick={() => setIsZoomed(false)}
//                 className="p-2 hover:bg-slate-200 rounded-lg transition-colors"
//               >
//                 <X className="w-4 h-4" />
//               </button>
//             </div>

//             {/* Body */}
//             <div className="flex flex-1 overflow-hidden">
//               {/* Main image area */}
//               <div className="flex-1 flex items-center justify-center bg-slate-100 p-8">
//                 {images.length > 0 ? (
//                   <img
//                     key={activeImage}
//                     src={images[activeImage]}
//                     className="max-h-full max-w-full object-contain rounded-lg shadow-lg transition-all duration-300"
//                     alt={`${formatName} - Image ${activeImage + 1}`}
//                   />
//                 ) : (
//                   renderPlaceholder(true)
//                 )}
//               </div>

//               {/* Thumbnails sidebar — shown when there are images */}
//               {images.length > 0 && (
//                 <div className="w-[140px] border-l bg-white p-4 overflow-y-auto space-y-3">
//                   {images.map((img, index) => (
//                     <button
//                       key={index}
//                       onClick={() => setActiveImage(index)}
//                       className={`w-full rounded-lg overflow-hidden border-2 transition-all ${
//                         activeImage === index
//                           ? 'border-[#4880FF] shadow-md'
//                           : 'border-slate-200 hover:border-slate-300'
//                       }`}
//                     >
//                       <img
//                         src={img}
//                         className="w-full h-[90px] object-contain bg-white"
//                         alt={`Thumbnail ${index + 1}`}
//                       />
//                       <div className={`text-center text-[9px] py-1 font-medium ${
//                         activeImage === index ? 'text-[#4880FF] bg-[#4880FF]/5' : 'text-slate-400'
//                       }`}>
//                         {index + 1}/{images.length}
//                       </div>
//                     </button>
//                   ))}
//                 </div>
//               )}
//             </div>
//           </div>
//         </div>
//       )}
//     </>
//   );
// };

// // ── Main Component ─────────────────────────────────────────────────────────────
// export function DetailsDrawer({ open, onClose, newspaper }: DetailsDrawerProps) {
//   const [selectedFormat, setSelectedFormat] = useState('');
//   const [selectedPosition, setSelectedPosition] = useState('');
//   const [selectedDays, setSelectedDays] = useState<string[]>([]);
//   const [selectedCustomDimIdx, setSelectedCustomDimIdx] = useState<number>(-1);
//   const [showQuoteModal, setShowQuoteModal] = useState(false);
//   const [projectName, setProjectName] = useState('');
//   const [adRequirements, setAdRequirements] = useState('');
//   const [newspaperDetails, setNewspaperDetails] = useState<NewspaperDetails | null>(null);
//   const [formats, setFormats] = useState<EnrichedAdFormat[]>([]);
//   const [positions, setPositions] = useState<AdPosition[]>([]);
//   const [dailyPricing, setDailyPricing] = useState<AdDay[]>([]);
//   const [isLoading, setIsLoading] = useState(true);
//   const [specialDays, setSpecialDays] = useState<AddSpecialDay[]>([]);

//   const { addToSaved, isSaved } = useSavedStore();
//   const { addToCart } = useCartStore();

//   const allCustomDimensions = useMemo(
//     () =>
//       formats
//         .filter(isCustomFmt)
//         .flatMap((f) =>
//           (f.custom_dimensions || []).map((dim: any) => ({
//             ...dim,
//             _sourceFormatId: f.id,
//             _sourcePricePerSqCm: parseFloat(String(f.price)) || 0,
//           }))
//         ),
//     [formats]
//   );

//   const customSentinelFormat = useMemo<EnrichedAdFormat | undefined>(() => {
//     if (allCustomDimensions.length === 0) return undefined;
//     // Aggregate images from all custom formats
//     const customFormatImages = formats
//       .filter(isCustomFmt)
//       .flatMap((f) => getFormatImages(f))
//       .filter(Boolean);
//     // Deduplicate
//     const uniqueImages = [...new Set(customFormatImages)];

//     return {
//       id: CUSTOM_SENTINEL,
//       name: 'Custom Sized Ad',
//       format_type: 'custom',
//       price: 0,
//       category: 'Custom',
//       images: uniqueImages,
//       custom_dimensions: allCustomDimensions,
//     } as any;
//   }, [allCustomDimensions, formats]);

//   const nonCustomByCategory = useMemo(() => {
//     const map: Record<string, EnrichedAdFormat[]> = {};
//     formats.forEach((fmt) => {
//       if (isCustomFmt(fmt)) return;
//       const key = getCategoryName(fmt.category) || 'Other';
//       if (!map[key]) map[key] = [];
//       map[key].push(fmt);
//     });
//     return map;
//   }, [formats]);

//   useEffect(() => {
//     if (!open) return;
//     setSelectedFormat('');
//     setSelectedPosition('');
//     setSelectedDays([]);
//     setSelectedCustomDimIdx(-1);
//   }, [newspaper?.id, open]);

//   useEffect(() => {
//     if (selectedFormat !== CUSTOM_SENTINEL) setSelectedCustomDimIdx(-1);
//   }, [selectedFormat]);

//   useEffect(() => {
//     const loadNewspaperDetails = async () => {
//       if (!newspaper || !open) return;
//       try {
//         setIsLoading(true);
//         const response = await newsAgencyAPI.getDetails(newspaper.id);
//         if (!response?.data) { toast.error('Failed to load details'); return; }
//         const details = response.data;
//         setNewspaperDetails(details);

//         let parsedFormats: AdFormat[] = [];
//         if (details.ad_formats) {
//           try {
//             const formatsStr = details.ad_formats;
//             if (typeof formatsStr === 'string') {
//               const jsonStr = formatsStr
//                 .replace(/'/g, '"')
//                 .replace(/None/g, 'null')
//                 .replace(/True/g, 'true')
//                 .replace(/False/g, 'false');
//               const formatsObj = JSON.parse(jsonStr);
//               parsedFormats = Object.values(formatsObj).flat() as AdFormat[];
//             } else if (typeof formatsStr === 'object') {
//               parsedFormats = Object.values(formatsStr).flat() as AdFormat[];
//             }
//             parsedFormats = parsedFormats.map((f) => ({ ...f, id: String(f.id) }));
//           } catch (error) {
//             console.error('Error parsing formats:', error);
//           }
//         }

//         // ── Enrich with global format data (images, tagline, etc.) ────────────
//         try {
//           const globalFormats = await adFormatsAPI.getAll();
//           console.log('🔍 Global formats loaded:', globalFormats.length);

//           // Build lookup maps — by ID and by name (fallback) for cross-endpoint ID mismatches
//           const globalById = new Map<string, APIAdFormat>();
//           const globalByName = new Map<string, APIAdFormat>();
//           globalFormats.forEach((gf) => {
//             globalById.set(String(gf.id), gf);
//             if (gf.name) globalByName.set(gf.name.trim().toLowerCase(), gf);
//           });

//           console.log('🗺️ Global format IDs:', [...globalById.keys()]);
//           console.log('🗺️ Parsed format IDs:', parsedFormats.map(f => String(f.id)));

//           const enrichedFormats = parsedFormats.map((fmt) => {
//             // Try ID match first, then name match as fallback
//             const global =
//               globalById.get(String(fmt.id)) ||
//               (fmt.name ? globalByName.get(fmt.name.trim().toLowerCase()) : undefined);

//             if (!global) {
//               console.warn(`⚠️ No global match for format id="${fmt.id}" name="${fmt.name}" — images will be missing`);
//               return fmt;
//             }

//             console.log(`✅ Matched fmt id="${fmt.id}" → global id="${global.id}" name="${global.name}"`);
//             console.log(`   raw global keys:`, Object.keys(global as any));
//             console.log(`   ad_format_image:`, (global as any).ad_format_image);
//             console.log(`   images:`, (global as any).images);
//             console.log(`   image:`, (global as any).image);

//             const images = getFormatImages(global);
//             const tagline = (global as APIAdFormat).tagline as string | undefined;
//             console.log(`📸 Format "${global.name || fmt.id}" — ${images.length} images resolved, tagline: "${tagline || 'none'}"`);

//             return {
//               ...fmt,
//               ...(global as any),  // bring ALL global fields (images, tagline, etc.)
//               id: String(fmt.id),  // always string for types/newspaper.AdFormat
//               images,
//               tagline: tagline ?? null,
//               image: images[0] || (global as any).image || fmt.image,
//             } as EnrichedAdFormat;
//           });

//           console.log('✅ Enriched formats:', enrichedFormats.length);
//           setFormats(enrichedFormats as EnrichedAdFormat[]);

//           const firstNonCustom = enrichedFormats.find((f) => !isCustomFmt(f));
//           const fallback =
//             firstNonCustom?.id ??
//             (enrichedFormats.some(isCustomFmt) ? CUSTOM_SENTINEL : '');
//           setSelectedFormat((prev) => prev || fallback);
//         } catch {
//           setFormats(parsedFormats);
//           const firstNonCustom = parsedFormats.find((f) => !isCustomFmt(f));
//           const fallback =
//             firstNonCustom?.id ??
//             (parsedFormats.some(isCustomFmt) ? CUSTOM_SENTINEL : '');
//           setSelectedFormat((prev) => prev || fallback);
//         }

//         // ── Positions ──────────────────────────────────────────────────────────
//         if (details.ad_position) {
//           try {
//             let parsedPositions: AdPosition[] = [];
//             const positionsStr = details.ad_position;
//             if (typeof positionsStr === 'string') {
//               parsedPositions = JSON.parse(
//                 positionsStr.replace(/'/g, '"').replace(/None/g, 'null')
//               );
//             } else if (Array.isArray(positionsStr)) {
//               parsedPositions = positionsStr;
//             }
//             setPositions(parsedPositions);
//             setSelectedPosition((prev) => prev || parsedPositions[0]?.id || '');
//           } catch (error) {
//             console.error('Error parsing positions:', error);
//           }
//         }

//         // ── Special days ───────────────────────────────────────────────────────
//         if ((details as any).ad_special_day_pricing) {
//           try {
//             const specialStr = (details as any).ad_special_day_pricing;
//             let parsedSpecial: AddSpecialDay[] = [];
//             if (typeof specialStr === 'string') {
//               parsedSpecial = JSON.parse(
//                 specialStr
//                   .replace(/'/g, '"')
//                   .replace(/None/g, 'null')
//                   .replace(/True/g, 'true')
//                   .replace(/False/g, 'false')
//               );
//             } else if (Array.isArray(specialStr)) {
//               parsedSpecial = specialStr;
//             }
//             setSpecialDays(parsedSpecial.filter((s) => s.is_active));
//           } catch (error) {
//             console.error('Error parsing special days:', error);
//           }
//         }

//         // ── Days ───────────────────────────────────────────────────────────────
//         if (details.ad_day_pricing) {
//           try {
//             let parsedDays: AdDay[] = [];
//             const daysStr = details.ad_day_pricing;
//             if (typeof daysStr === 'string') {
//               parsedDays = JSON.parse(
//                 daysStr.replace(/'/g, '"').replace(/None/g, 'null')
//               );
//             } else if (Array.isArray(daysStr)) {
//               parsedDays = daysStr;
//             }
//             setDailyPricing(parsedDays);
//             if (parsedDays.length > 0 && selectedDays.length === 0) {
//               const monday = parsedDays.find((d) => d.day === 'Monday');
//               setSelectedDays([monday ? 'Monday' : parsedDays[0].day]);
//             }
//           } catch (error) {
//             console.error('Error parsing daily pricing:', error);
//           }
//         }
//       } catch (error) {
//         console.error('Error loading details:', error);
//         toast.error('Failed to load details');
//       } finally {
//         setIsLoading(false);
//       }
//     };
//     loadNewspaperDetails();
//   }, [newspaper?.id, open]);

//   if (!open || !newspaper) return null;

//   const isCustomSelected = selectedFormat === CUSTOM_SENTINEL;
//   const selectedCustomDim =
//     selectedCustomDimIdx >= 0 ? allCustomDimensions[selectedCustomDimIdx] : null;
//   const selectedFormatData: EnrichedAdFormat | undefined = isCustomSelected
//     ? customSentinelFormat
//     : formats.find((f) => f.id === selectedFormat);
//   const selectedPositionData = positions.find((p) => p.id === selectedPosition);

//   const getFormatDisplayName = (format: AdFormat): string => {
//     if (format.id === CUSTOM_SENTINEL) return 'Custom Sized Ad';
//     if (format.name?.trim()) return format.name;
//     if (isCustomFmt(format)) return 'Custom Dimensions';
//     return getCategoryName(format.category) || 'Standard Format';
//   };

//   const getEffectiveBasePrice = (): number => {
//     if (isCustomSelected) {
//       if (!selectedCustomDim) return 0;
//       return typeof selectedCustomDim.price === 'string'
//         ? parseFloat(selectedCustomDim.price) || 0
//         : selectedCustomDim.price || 0;
//     }
//     if (!selectedFormatData) return 0;
//     return parseFloat(String(selectedFormatData.price)) || 0;
//   };

//   const calculateTotalPrice = () => {
//     const base = getEffectiveBasePrice();
//     if (!base) return 0;
//     const posMul = parseFloat(String(selectedPositionData?.price_multiplier)) || 1;
//     let total = 0;
//     selectedDays.forEach((dayName) => {
//       const dayMul =
//         parseFloat(String(dailyPricing.find((d) => d.day === dayName)?.price_multiplier)) || 1;
//       total += base * posMul * dayMul;
//     });
//     return Math.round(total);
//   };

//   const getDayPrice = (dayName: string) => {
//     const base = getEffectiveBasePrice();
//     if (!base) return { price: 0, multiplier: 1 };
//     const posMul = parseFloat(String(selectedPositionData?.price_multiplier)) || 1;
//     const dayMul =
//       parseFloat(String(dailyPricing.find((d) => d.day === dayName)?.price_multiplier)) || 1;
//     return { price: Math.round(base * posMul * dayMul), multiplier: dayMul };
//   };

//   const getShortDayName = (dayName: string): string => {
//     const map: Record<string, string> = {
//       Monday: 'Mon', Tuesday: 'Tue', Wednesday: 'Wed', Thursday: 'Thu',
//       Friday: 'Fri', Saturday: 'Sat', Sunday: 'Sun',
//     };
//     return map[dayName] || dayName.substring(0, 3);
//   };

//   const totalPrice = calculateTotalPrice();
//   const baseAmount = totalPrice;
//   const gstAmount = Math.round(baseAmount * 0.18);
//   const totalWithGst = baseAmount + gstAmount;

//   const handleDayToggle = (dayName: string) =>
//     setSelectedDays((prev) =>
//       prev.includes(dayName) ? prev.filter((d) => d !== dayName) : [...prev, dayName]
//     );

//   const handleCompareClick = () => {
//     if (newspaper) { addToCompare(newspaper as APINewsAgency); toast.success(`${newspaper.name} added to comparison`); }
//   };

//   const handleSaveClick = () => {
//     if (newspaper) { addToSaved(newsAgencyToSavedMedia(newspaper)); toast.success(`${newspaper.name} saved`); }
//   };

//   const handleAddToCart = async () => {
//     if (selectedDays.length === 0) { toast.error('Please select at least one day'); return; }
//     if (!selectedFormatData) { toast.error('Please select a format'); return; }
//     if (isCustomSelected && selectedCustomDimIdx < 0) { toast.error('Please select a dimension'); return; }
//     await addToCart({
//       newspaper_id: newspaper.id,
//       newspaper_name: newspaper.name,
//       newspaper_description: newspaper.description,
//       format: selectedFormat,
//       format_id: selectedCustomDim?._sourceFormatId ?? selectedFormat,
//       format_display: getFormatDisplayName(selectedFormatData),
//       position: selectedPosition,
//       position_id: selectedPosition,
//       position_display: selectedPositionData?.name || 'Standard',
//       selected_days: selectedDays.map(getShortDayName),
//       insertions: 1,
//       base_price: getEffectiveBasePrice(),
//     });
//     onClose();
//   };

//   const handleQuoteRequest = () => {
//     if (!projectName.trim() || !adRequirements.trim()) { toast.error('Please fill in all fields'); return; }
//     toast.success('Quote request submitted successfully!');
//     setShowQuoteModal(false);
//     setProjectName('');
//     setAdRequirements('');
//   };

//   const isBookDisabled =
//     !selectedFormatData ||
//     selectedDays.length === 0 ||
//     (isCustomSelected && selectedCustomDimIdx < 0);

//   // Images for the selected format (for the preview strip thumbnail panel)
//   const selectedFormatImages = getFormatImages(selectedFormatData);

//   return (
//     <>
//       <Sheet open={open} onOpenChange={onClose}>
//         <SheetContent className="w-full sm:max-w-[960px] p-0 gap-0 flex flex-col overflow-hidden [&>[data-radix-collection-item]]:hidden [&>button]:!hidden">

//           {/* ━━━ HEADER ━━━ */}
//           <div className="px-4 pt-3 pb-3 border-b border-border bg-white flex-shrink-0">
//             <SheetTitle className="sr-only">{newspaperDetails?.name || newspaper.name}</SheetTitle>
//             <SheetDescription className="sr-only">
//               View detailed advertising package information, customize ad formats, select page positions, and add to cart
//             </SheetDescription>
//             <div className="flex justify-between items-start gap-4">
//               <div className="flex-1 space-y-1.5 min-w-0">
//                 <h2 className="text-xl font-bold text-slate-900 leading-tight">
//                   {newspaperDetails?.name || newspaper.name}
//                 </h2>
//                 {(newspaperDetails?.description || (newspaper as any).description) && (
//                   <div className="pl-3 border-l-2 border-slate-300">
//                     <p className="text-[12px] text-slate-600 leading-relaxed line-clamp-2">
//                       {newspaperDetails?.description || (newspaper as any).description}
//                     </p>
//                   </div>
//                 )}
//                 <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 pt-0.5">
//                   {(() => {
//                     const lang = newspaperDetails?.language || (newspaper as any).language;
//                     const fmt = newspaperDetails?.format || (newspaper as any).format;
//                     const readers = newspaperDetails?.readership || (newspaper as any).readership;
//                     const circ = newspaperDetails?.circulation || (newspaper as any).circulation;
//                     const est = (newspaperDetails as any)?.established_year || (newspaper as any).established_year;
//                     const editions = (newspaperDetails as any)?.editions || (newspaper as any).editions;

//                     const badge = 'flex items-center gap-2 group';
//                     const icon = 'p-1 rounded-full bg-slate-100 group-hover:bg-[#4880FF]/10 transition-colors flex items-center justify-center';
//                     const ic = 'w-3.5 h-3.5 text-slate-500 group-hover:text-[#4880FF]';
//                     const lbl = 'text-[12px] font-semibold text-slate-700';

//                     return (
//                       <>
//                         {lang && <div className={badge}><div className={icon}><Languages className={ic} /></div><span className={lbl}>{lang}</span></div>}
//                         {fmt && <div className={badge}><div className={icon}><Clock className={ic} /></div><span className={lbl}>{fmt}</span></div>}
//                         {readers && <div className={badge}><div className={icon}><Users className={ic} /></div><span className={lbl}>{readers} Readership</span></div>}
//                         {circ && <div className={badge}><div className={icon}><NewspaperIcon className={ic} /></div><span className={lbl}>{circ} Circulation</span></div>}
//                         {editions && <div className={badge}><div className={icon}><Globe className={ic} /></div><span className={lbl}>{editions} Edition{Number(editions) !== 1 ? 's' : ''}</span></div>}
//                         {est && <div className={badge}><div className={icon}><Calendar className={ic} /></div><span className={lbl}>{est}</span></div>}
//                       </>
//                     );
//                   })()}
//                 </div>
//               </div>

//               <div className="flex items-center gap-1 pt-0.5 flex-shrink-0">
//                 <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-500 hover:text-[#4880FF] hover:bg-[#4880FF]/10" onClick={handleCompareClick} title="Compare">
//                   <GitCompare className="w-4 h-4" />
//                 </Button>
//                 <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-500 hover:text-[#4880FF] hover:bg-[#4880FF]/10" onClick={handleSaveClick} title="Save">
//                   <Bookmark className="w-4 h-4" />
//                 </Button>
//                 <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-500 hover:text-[#4880FF] hover:bg-[#4880FF]/10" title="Share">
//                   <Share2 className="w-4 h-4" />
//                 </Button>
//                 <div className="w-px h-5 bg-slate-200 mx-1.5" />
//                 <button
//                   onClick={onClose}
//                   title="Close"
//                   className="h-9 w-9 rounded-md flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
//                 >
//                   <X className="w-5 h-5" />
//                 </button>
//               </div>
//             </div>
//           </div>

//           {/* ━━━ BODY ━━━ */}
//           <div className="flex-1 flex min-h-0 overflow-hidden">

//             {/* ── LEFT SIDEBAR ── */}
//             <div className="w-[360px] shrink-0 flex flex-col border-r border-border">
//               <div className="px-4 py-3 border-b border-border bg-white flex-shrink-0">
//                 <h4 className="text-sm flex items-center gap-2.5 text-slate-900 font-semibold">
//                   <div className="flex items-center justify-center w-6 h-6 rounded bg-[#4880FF]/10 text-[#4880FF]">
//                     <Ruler className="w-3.5 h-3.5" />
//                   </div>
//                   Customize Ad
//                 </h4>
//               </div>

//               <ScrollArea className="flex-1 bg-slate-50/50">
//                 <div className="p-4 space-y-4 pb-6">
//                   {isLoading ? (
//                     <div className="flex items-center justify-center py-12">
//                       <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#4880FF]" />
//                     </div>
//                   ) : (
//                     <>
//                       {(() => {
//                         const groups: { label: string; items: ('custom' | AdFormat)[] }[] = [];
//                         const categoryMap = nonCustomByCategory;
//                         const allCategories = Object.keys(categoryMap);
//                         const standardKey =
//                           allCategories.find((k) => k.toLowerCase() === 'standard') || allCategories[0];

//                         allCategories.forEach((cat) => {
//                           const items: ('custom' | AdFormat)[] = [];
//                           if (cat === standardKey && allCustomDimensions.length > 0 && customSentinelFormat) {
//                             items.push('custom');
//                           }
//                           items.push(...categoryMap[cat]);
//                           groups.push({ label: cat, items });
//                         });

//                         if (!standardKey && allCustomDimensions.length > 0 && customSentinelFormat) {
//                           groups.unshift({ label: 'Standard', items: ['custom'] });
//                         }

//                         return groups.map(({ label, items }) => (
//                           <div key={label}>
//                             <div className="text-sm font-semibold text-slate-900 mb-3 flex items-center gap-2">
//                               <div className="w-1 h-4 bg-[#4880FF] rounded-full" />
//                               {label}
//                             </div>
//                             <div className="space-y-1.5">
//                               {items.map((item) => {
//                                 if (item === 'custom') {
//                                   return (
//                                     <button
//                                       key="__custom__"
//                                       onClick={() => setSelectedFormat(CUSTOM_SENTINEL)}
//                                       className={`w-full text-left px-3 py-3 rounded-md transition-all border ${
//                                         isCustomSelected
//                                           ? 'bg-[#4880FF]/5 text-[#4880FF] border-[#4880FF]/50 ring-1 ring-[#4880FF]/30 shadow-sm'
//                                           : 'bg-white text-slate-600 border-slate-200 hover:border-[#4880FF]/30 hover:bg-slate-50 hover:text-slate-900'
//                                       }`}
//                                     >
//                                       <div className="flex justify-between items-start gap-2">
//                                         <div className="flex-1 min-w-0">
//                                           <div className={`text-[14px] font-medium mb-0.5 ${isCustomSelected ? 'text-[#4880FF]' : 'text-slate-900'}`}>
//                                             Custom Sized Ad
//                                           </div>
//                                           <div className={`text-[12px] font-medium ${isCustomSelected ? 'text-[#4880FF]/70' : 'text-slate-800'}`}>
//                                             Flexible · {allCustomDimensions.length} sizes
//                                           </div>
//                                         </div>
//                                         <div className="text-right shrink-0">
//                                           <div className={`text-[14px] font-semibold ${isCustomSelected ? 'text-[#4880FF]' : 'text-slate-800'}`}>
//                                             {(() => {
//                                               const rates = formats
//                                                 .filter(isCustomFmt)
//                                                 .map((f) => parseFloat(String(f.price)) || 0)
//                                                 .filter((r) => r > 0);
//                                               return rates.length > 0
//                                                 ? `₹${Math.min(...rates).toLocaleString('en-IN')}`
//                                                 : '—';
//                                             })()}
//                                           </div>
//                                           <div className={`text-[12px] font-medium mt-0.5 ${isCustomSelected ? 'text-[#4880FF]/70' : 'text-slate-800'}`}>
//                                             per sq cm
//                                           </div>
//                                         </div>
//                                       </div>
//                                     </button>
//                                   );
//                                 }

//                                 const fmt = item as AdFormat;
//                                 const isSelected = selectedFormat === fmt.id;
//                                 const fmtTagline = (fmt as EnrichedAdFormat).tagline;
//                                 const fmtImages = getFormatImages(fmt as EnrichedAdFormat);

//                                 return (
//                                   <button
//                                     key={fmt.id}
//                                     onClick={() => setSelectedFormat(fmt.id)}
//                                     className={`w-full text-left px-3 py-3 rounded-md transition-all border ${
//                                       isSelected
//                                         ? 'bg-[#4880FF]/5 text-[#4880FF] border-[#4880FF]/50 ring-1 ring-[#4880FF]/30 shadow-sm'
//                                         : 'bg-white text-slate-600 border-slate-200 hover:border-[#4880FF]/30 hover:bg-slate-50 hover:text-slate-900'
//                                     }`}
//                                   >
//                                     <div className="flex gap-2.5 items-start">
//                                       {/* Thumbnail in sidebar */}
//                                       {/* {fmtImages.length > 0 && (
//                                         <div className="w-10 h-10 rounded border border-slate-200 overflow-hidden flex-shrink-0 bg-white">
//                                           <img
//                                             src={fmtImages[0]}
//                                             alt={fmt.name}
//                                             className="w-full h-full object-contain"
//                                           />
//                                         </div>
//                                       )} */}
//                                       <div className="flex-1 min-w-0">
//                                         <div className="flex justify-between items-start gap-2">
//                                           <div className="flex-1 min-w-0">
//                                             <div className={`text-[14px] font-medium mb-0.5 truncate ${isSelected ? 'text-[#4880FF]' : 'text-slate-900'}`}>
//                                               {getFormatDisplayName(fmt)}
//                                             </div>
//                                             {/* ✅ Tagline */}
                                         
//                                             {fmt.dimensions && (
//                                               <div className={`text-[12px] font-medium ${isSelected ? 'text-[#4880FF]/70' : 'text-slate-800'}`}>
//                                                 {formatDimStr(fmt.dimensions)}
//                                               </div>
//                                             )}
//                                             {/* Image count badge */}
//                                             {/* {fmtImages.length > 0 && (
//                                               <div className={`text-[10px] mt-0.5 ${isSelected ? 'text-[#4880FF]/60' : 'text-slate-400'}`}>
//                                                 {fmtImages.length} image{fmtImages.length > 1 ? 's' : ''}
//                                               </div>
//                                             )} */}
//                                           </div>
//                                           <div className="text-right shrink-0">
//                                             <div className={`text-[12px] font-semibold ${isSelected ? 'text-[#4880FF]' : 'text-slate-800'}`}>
//                                               ₹{Math.round(parseFloat(String(fmt.price)) || 0).toLocaleString('en-IN')}
//                                             </div>
                                            
//                                             {fmt.area_sq_cm && (
//                                               <div className={`text-[12px] font-medium mt-0.5 ${isSelected ? 'text-[#4880FF]/60' : 'text-slate-800'}`}>
//                                                 {fmt.area_sq_cm} sq cm
//                                               </div>
//                                             )}
                                            
//                                           </div>
                                          
//                                         </div>
//                                            {fmtTagline && (
//                                               <div className={`flex items-center gap-1 text-[12px] mb-0.5 ${isSelected ? 'text-[#4880FF]/70' : 'text-slate-800'}`}>
//                                                 {/* <Tag className="w-2.5 h-2.5 shrink-0" /> */}
//                                                 <span className="truncate">{fmtTagline}</span>
//                                               </div>
//                                             )}
//                                       </div>
//                                     </div>
//                                   </button>
//                                 );
//                               })}
//                             </div>
//                           </div>
//                         ));
//                       })()}

//                       {formats.length === 0 && (
//                         <div className="text-center py-8 text-xs text-slate-500">No formats available</div>
//                       )}
//                     </>
//                   )}
//                 </div>
//               </ScrollArea>
//             </div>

//             {/* ── RIGHT CONTENT ── */}
//             <div className="flex-1 flex flex-col min-w-0 bg-white">
//               {/* Preview strip */}
//               <div className="relative h-[220px] border-b border-border bg-slate-50/50 flex items-center justify-between p-2 flex-shrink-0 overflow-hidden">
//                 {/* Main preview */}
//                 <div className="flex-1 flex items-center justify-center h-full">
//                   <AdFormatPreview
//                     format={selectedFormatData}
//                     selectedCustomDim={selectedCustomDim}
//                     showEnlargeButton
//                   />
//                 </div>

//                 {/* Thumbnail strip (right panel) — only when images exist */}
//                 {selectedFormatImages.length > 0 && (
//                   <div className="w-[140px] border-l bg-white p-3 h-full overflow-y-auto space-y-2 flex flex-col">
//                     {selectedFormatImages.map((img, index) => (
//                       <div
//                         key={index}
//                         className="w-full rounded-lg overflow-hidden border border-slate-200 shadow-sm"
//                       >
//                         <img
//                           src={img}
//                           className="w-full h-[88px] object-contain bg-white"
//                           alt={`Preview ${index + 1}`}
//                         />
//                         <div className="text-center text-[9px] text-slate-400 py-0.5 bg-slate-50">
//                           {index + 1}/{selectedFormatImages.length}
//                         </div>
//                       </div>
//                     ))}
//                   </div>
//                 )}
//               </div>

//               {/* Configuration — scrollable */}
//               <div className="flex-1 overflow-y-auto">
//                 <div className="p-5 space-y-5 bg-slate-50 min-h-full">
//                   {isLoading ? (
//                     <div className="flex items-center justify-center py-16">
//                       <div className="text-center">
//                         <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#4880FF] mx-auto mb-3" />
//                         <p className="text-sm text-slate-600">Loading details...</p>
//                       </div>
//                     </div>
//                   ) : (
//                     <>
//                       {/* Selected format tagline + info strip */}
//                       {/* {selectedFormatData && selectedFormatData.id !== CUSTOM_SENTINEL && (
//                         (() => {
//                           const tagline = selectedFormatData.tagline;
//                           const dims = selectedFormatData.dimensions;
//                           const imgs = getFormatImages(selectedFormatData);
//                           if (!tagline && !dims && imgs.length === 0) return null;
//                           return (
//                             <div className="bg-white border border-[#4880FF]/15 rounded-lg px-3 py-2.5 flex items-center gap-3">
//                               {imgs.length > 0 && (
//                                 <div className="w-10 h-10 rounded border border-slate-200 overflow-hidden flex-shrink-0">
//                                   <img src={imgs[0]} className="w-full h-full object-contain bg-white" alt="" />
//                                 </div>
//                               )}
//                               <div className="flex-1 min-w-0">
//                                 <div className="text-[13px] font-semibold text-slate-900 truncate">
//                                   {getFormatDisplayName(selectedFormatData)}
//                                 </div>
//                                 {tagline && (
//                                   <div className="flex items-center gap-1 text-[11px] text-slate-500 mt-0.5">
//                                     <Tag className="w-2.5 h-2.5 shrink-0 text-[#4880FF]" />
//                                     <span className="truncate">{tagline}</span>
//                                   </div>
//                                 )}
//                                 {dims && (
//                                   <div className="text-[11px] text-slate-400 mt-0.5">{formatDimStr(dims)}</div>
//                                 )}
//                               </div>
//                               {imgs.length > 1 && (
//                                 <div className="text-[10px] text-[#4880FF] bg-[#4880FF]/10 px-2 py-0.5 rounded font-medium shrink-0">
//                                   {imgs.length} images
//                                 </div>
//                               )}
//                             </div>
//                           );
//                         })()
//                       )} */}

//                       {/* Ad Size & Pricing — custom */}
//                       {isCustomSelected && allCustomDimensions.length > 0 && (
//                         <div>
//                           <label className="text-[14px] font-bold text-slate-900 mb-3 flex items-center gap-1.5">
//                             <div className="w-1 h-3 bg-[#4880FF]" />
//                             Ad Size &amp; Pricing
//                           </label>
//                           <div className="grid grid-cols-2 gap-2 mb-2.5">
//                             {allCustomDimensions.map((dim, idx) => {
//                               const l = parseFloat(String(dim.length)) || 0;
//                               const w = parseFloat(String(dim.width)) || 0;
//                               const area = l && w ? l * w : 0;
//                               const dimPrice =
//                                 typeof dim.price === 'string'
//                                   ? parseFloat(dim.price)
//                                   : dim.price || 0;
//                               const isDimSel = selectedCustomDimIdx === idx;
//                               return (
//                                 <button
//                                   key={idx}
//                                   onClick={() => setSelectedCustomDimIdx(isDimSel ? -1 : idx)}
//                                   className={`px-3 py-2.5 rounded-md text-xs transition-all border flex items-center justify-between shadow-sm ${
//                                     isDimSel
//                                       ? 'bg-[#4880FF]/5 border-[#4880FF]/50 ring-1 ring-[#4880FF]/30'
//                                       : 'bg-white border-slate-200 hover:border-[#4880FF]/30 hover:bg-slate-50'
//                                   }`}
//                                 >
//                                   <div>
//                                     <div className={`font-medium text-[12px] leading-tight ${isDimSel ? 'text-[#4880FF]' : 'text-slate-800'}`}>
//                                       {l} × {w} cm
//                                     </div>
//                                     {area > 0 && (
//                                       <div className={`text-[10px] mt-0.5 ${isDimSel ? 'text-[#4880FF]/70' : 'text-slate-400'}`}>
//                                         {area} cm²
//                                       </div>
//                                     )}
//                                   </div>
//                                   <div className={`text-[11px] font-semibold ${isDimSel ? 'text-[#4880FF]' : 'text-slate-500'}`}>
//                                     {dimPrice > 0 ? `₹${Math.round(dimPrice).toLocaleString('en-IN')}` : '—'}
//                                   </div>
//                                 </button>
//                               );
//                             })}
//                           </div>
//                           {selectedCustomDim && (() => {
//                             const l = parseFloat(String(selectedCustomDim.length)) || 0;
//                             const w = parseFloat(String(selectedCustomDim.width)) || 0;
//                             const area = l * w;
//                             const rate = selectedCustomDim._sourcePricePerSqCm || 0;
//                             const dimPrice =
//                               typeof selectedCustomDim.price === 'string'
//                                 ? parseFloat(selectedCustomDim.price) || 0
//                                 : selectedCustomDim.price || 0;
//                             return (
//                               <div className="bg-white border border-[#4880FF]/20 rounded-md px-3 py-2 text-[11px] flex items-center justify-between shadow-sm">
//                                 <span className="text-[#4880FF]/70">
//                                   {rate > 0 ? `Rate: ₹${rate.toLocaleString('en-IN')}/cm² × ${area} cm²` : `${l} × ${w} cm = ${area} cm²`}
//                                 </span>
//                                 <span className="font-semibold text-[#4880FF]">₹{Math.round(dimPrice).toLocaleString('en-IN')}</span>
//                               </div>
//                             );
//                           })()}
//                         </div>
//                       )}

//                       {/* Special days note */}
//                       {specialDays.length > 0 && (
//                         <div className="bg-amber-50 border border-amber-200/80 rounded-lg px-3 py-2 text-xs text-amber-800 shadow-sm">
//                           <span className="font-semibold mr-1 text-[12px]">Note:</span>
//                           Prices may increase by{' '}
//                           <span className="font-normal text-[12px]">
//                             up to {Math.max(...specialDays.map((s) => Math.round((parseFloat(s.price_multiplier) - 1) * 100)))}%
//                           </span>{' '}
//                           during festival &amp; peak seasons (
//                           {specialDays.map((s, index) => (
//                             <span key={s.id}>{s.name}{index !== specialDays.length - 1 && ', '}</span>
//                           ))}).
//                         </div>
//                       )}

//                       <div className="grid grid-cols-2 gap-3 items-start">
//                         {/* Position */}
//                         <div>
//                           <label className="text-[14px] font-bold text-slate-900 mb-2 flex items-center gap-1.5">
//                             <div className="w-1 h-3 bg-[#4880FF]" />
//                             Position
//                           </label>
//                           <div className="space-y-1">
//                             {positions.map((pos) => {
//                               const isSelected = selectedPosition === pos.id;
//                               const multiplierPercent = Math.round(
//                                 ((parseFloat(String(pos.price_multiplier)) || 1) - 1) * 100
//                               );
//                               return (
//                                 <button
//                                   key={pos.id}
//                                   onClick={() => setSelectedPosition(pos.id)}
//                                   className={`w-full text-left px-3 py-2 rounded-none text-xs transition-all border flex items-center justify-between gap-2 shadow-sm group ${
//                                     isSelected
//                                       ? 'bg-[#4880FF]/5 border-[#4880FF]/40 text-[#4880FF] z-10 relative'
//                                       : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-50 font-medium'
//                                   }`}
//                                 >
//                                   <div className="flex items-center gap-2.5">
//                                     <div className={`w-3.5 h-3.5 rounded-full border shrink-0 flex items-center justify-center transition-all ${
//                                       isSelected ? 'border-[#4880FF] bg-[#4880FF]' : 'border-slate-300 bg-white group-hover:border-slate-400'
//                                     }`}>
//                                       {isSelected && <div className="w-1 h-1 rounded-full bg-white shadow-sm" />}
//                                     </div>
//                                     <span className="font-medium text-[14px] text-slate-900">{pos.name}</span>
//                                   </div>
//                                   <span className="text-[12px] font-semibold text-slate-800">
//                                     {multiplierPercent > 0 ? `+${multiplierPercent}%` : 'Std'}
//                                   </span>
//                                 </button>
//                               );
//                             })}
//                           </div>
//                         </div>

//                         {/* Days */}
//                         <div>
//                           <label className="text-[14px] font-bold text-slate-900 mb-2 flex items-center gap-1.5">
//                             <div className="w-1 h-3 bg-[#4880FF]" />
//                             Select Days{' '}
//                             <span className="text-[#4880FF] bg-[#4880FF]/10 px-1.5 py-0 rounded text-[9px] font-bold">
//                               ({selectedDays.length})
//                             </span>
//                           </label>
//                           <div className="space-y-1">
//                             {dailyPricing.length > 0 ? (
//                               dailyPricing.map((dayData) => {
//                                 const { price } = getDayPrice(dayData.day);
//                                 const isSelected = selectedDays.includes(dayData.day);
//                                 return (
//                                   <button
//                                     key={dayData.id}
//                                     onClick={() => handleDayToggle(dayData.day)}
//                                     className={`w-full text-left px-3 py-2 rounded-none text-xs transition-all border flex items-center justify-between gap-2 shadow-sm group ${
//                                       isSelected
//                                         ? 'bg-[#4880FF]/5 border-[#4880FF]/40 text-[#4880FF] z-10 relative'
//                                         : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-50 font-medium'
//                                     }`}
//                                   >
//                                     <div className="flex items-center gap-2.5">
//                                       <div className={`w-3.5 h-3.5 rounded-[3px] border shrink-0 flex items-center justify-center transition-all ${
//                                         isSelected ? 'bg-[#4880FF] border-[#4880FF]' : 'bg-white border-slate-300 group-hover:border-slate-400'
//                                       }`}>
//                                         {isSelected && (
//                                           <svg width="8" height="6" viewBox="0 0 8 6" fill="none">
//                                             <path d="M1 3L3 5L7 1" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
//                                           </svg>
//                                         )}
//                                       </div>
//                                       <span className="font-medium text-[14px] text-slate-900">{dayData.day}</span>
//                                     </div>
//                                     <span className={`text-[12px] font-semibold ${isSelected ? 'text-[#4880FF]' : 'text-slate-800'}`}>
//                                       ₹{Math.round(price).toLocaleString('en-IN')}
//                                     </span>
//                                   </button>
//                                 );
//                               })
//                             ) : (
//                               <div className="text-center py-4 text-xs text-slate-500">No days available</div>
//                             )}
//                           </div>
//                         </div>
//                       </div>

//                       {/* Calendar placeholder */}
//                       <Button
//                         variant="outline"
//                         size="sm"
//                         disabled
//                         className="w-full justify-between text-xs h-10 border bg-white border-[#4880FF]/20 text-slate-700 shadow-sm"
//                       >
//                         <span className="flex items-center gap-2">
//                           <div className="p-1 rounded-md bg-[#4880FF]/10 text-[#4880FF]">
//                             <Calendar className="w-3.5 h-3.5" />
//                           </div>
//                           <span className="font-medium tracking-wide">Check Availability</span>
//                         </span>
//                         <span className="text-[10px] text-amber-600 bg-amber-50 px-2 py-1 rounded font-medium">Coming Soon</span>
//                       </Button>

//                       {/* Price Summary */}
//                       {selectedDays.length > 0 && selectedFormatData && (!isCustomSelected || selectedCustomDim) && (
//                         <div className="bg-white rounded-xl border border-[#4880FF]/20 shadow-sm overflow-hidden relative">
//                           <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-[#4880FF] to-[#3870EF]" />
//                           <div className="p-3 space-y-3">
//                             <div className="flex flex-wrap gap-1.5">
//                               <div className="px-2 py-0.5 rounded text-[11px] font-medium bg-[#4880FF]/5 text-[#4880FF] border border-[#4880FF]/20">
//                                 {isCustomSelected && selectedCustomDim
//                                   ? `${parseFloat(String(selectedCustomDim.length)) || 0} × ${parseFloat(String(selectedCustomDim.width)) || 0} cm`
//                                   : getFormatDisplayName(selectedFormatData)}
//                               </div>
//                               <div className="px-2 py-0.5 rounded text-[11px] font-medium bg-[#4880FF]/5 text-[#4880FF] border border-[#4880FF]/20">
//                                 {selectedPositionData?.name || 'Main'}
//                               </div>
//                               <div className="px-2 py-0.5 rounded text-[11px] font-medium bg-[#4880FF]/5 text-[#4880FF] border border-[#4880FF]/20">
//                                 {selectedDays.length} {selectedDays.length === 1 ? 'day' : 'days'}
//                               </div>
//                             </div>
//                             <div className="space-y-1.5">
//                               <div className="flex items-center justify-between text-xs text-slate-500">
//                                 <span>Base Amount</span>
//                                 <span className="font-medium text-slate-700">₹{baseAmount.toLocaleString('en-IN')}</span>
//                               </div>
//                               <div className="flex items-center justify-between text-xs text-slate-500">
//                                 <span>GST (18%)</span>
//                                 <span className="font-medium text-slate-700">₹{gstAmount.toLocaleString('en-IN')}</span>
//                               </div>
//                             </div>
//                             <Separator className="bg-[#4880FF]/10" />
//                             <div className="flex items-center justify-between">
//                               <div className="space-y-0.5">
//                                 <p className="text-xs font-semibold text-slate-700 uppercase tracking-wide">Total Pay</p>
//                                 <p className="text-[10px] text-slate-400">Inc. of all taxes</p>
//                               </div>
//                               <div className="text-xl font-bold text-black tracking-tight">
//                                 ₹{totalWithGst.toLocaleString('en-IN')}
//                               </div>
//                             </div>
//                           </div>
//                         </div>
//                       )}

//                       {/* Action Buttons */}
//                       <div className="sticky bottom-0 bg-white pt-3 pb-5 -mx-5 px-5 border-t border-border mt-3 z-10 shadow-[0_-5px_15px_-10px_rgba(0,0,0,0.1)] space-y-3">
//                         <div className="grid grid-cols-2 gap-2 w-full">
//                           <DropdownMenu>
//                             <DropdownMenuTrigger asChild>
//                               <Button variant="outline" size="sm" className="border-slate-200 text-slate-700 hover:bg-slate-50 bg-white h-9">
//                                 <Plus className="w-4 h-4 mr-1.5" />
//                                 <span className="text-sm font-medium">Add to Budget List</span>
//                               </Button>
//                             </DropdownMenuTrigger>
//                             <DropdownMenuContent align="start" className="w-56">
//                               <DropdownMenuItem onClick={handleAddToCart} className="cursor-pointer">Budget List 1</DropdownMenuItem>
//                               <DropdownMenuItem onClick={handleAddToCart} className="cursor-pointer">Budget List 2</DropdownMenuItem>
//                               <DropdownMenuItem onClick={handleAddToCart} className="cursor-pointer">Budget List 3</DropdownMenuItem>
//                             </DropdownMenuContent>
//                           </DropdownMenu>
//                           <Button
//                             size="sm"
//                             onClick={handleAddToCart}
//                             disabled={isBookDisabled}
//                             className="bg-[#4880FF] hover:bg-[#3870EF] text-white h-9"
//                           >
//                             <span className="text-sm font-medium">
//                               Book Now • ₹{totalWithGst.toLocaleString('en-IN')}
//                             </span>
//                           </Button>
//                         </div>
//                         <div className="text-center">
//                           <span className="text-xs text-slate-500 mr-1.5">Need a custom Ads?</span>
//                           <button
//                             onClick={() => setShowQuoteModal(true)}
//                             className="text-xs font-semibold text-[#4880FF] hover:underline hover:text-[#3870EF] transition-colors"
//                           >
//                             Request Quote
//                           </button>
//                         </div>
//                       </div>
//                     </>
//                   )}
//                 </div>
//               </div>
//             </div>
//           </div>
//         </SheetContent>
//       </Sheet>

//       {/* ━━━ QUOTE MODAL ━━━ */}
//       <Dialog open={showQuoteModal} onOpenChange={setShowQuoteModal}>
//         <DialogContent className="sm:max-w-[700px] z-[9999]">
//           <DialogHeader>
//             <DialogTitle className="text-slate-900">Request Custom Quote</DialogTitle>
//             <DialogDescription className="text-slate-500">
//               Share your requirements for a custom ad package. Our team will contact you shortly.
//             </DialogDescription>
//           </DialogHeader>
//           <div className="grid gap-4 py-4">
//             <div className="space-y-2">
//               <label className="text-sm font-medium leading-none text-slate-700" htmlFor="project">Project/Film Name</label>
//               <input
//                 className="flex h-9 w-full rounded-md border border-slate-200 bg-transparent px-3 py-1 text-sm shadow-sm transition-colors placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#4880FF]"
//                 id="project"
//                 value={projectName}
//                 onChange={(e) => setProjectName(e.target.value)}
//                 placeholder="Enter project title"
//               />
//             </div>
//             <div className="space-y-2">
//               <label className="text-sm font-medium leading-none text-slate-700" htmlFor="requirements">Ad Requirements</label>
//               <textarea
//                 className="flex min-h-[80px] w-full rounded-md border border-slate-200 bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#4880FF] resize-none"
//                 id="requirements"
//                 value={adRequirements}
//                 onChange={(e) => setAdRequirements(e.target.value)}
//                 placeholder="Describe your ad needs (size, position, budget)..."
//               />
//             </div>
//           </div>
//           <div className="flex justify-end gap-3">
//             <Button variant="outline" onClick={() => setShowQuoteModal(false)}>Cancel</Button>
//             <Button onClick={handleQuoteRequest} className="bg-[#4880FF] hover:bg-[#3870EF] text-white">Send Request</Button>
//           </div>
//         </DialogContent>
//       </Dialog>
//     </>
//   );
// }


// components/newspaper/DetailsDrawer.tsx

'use client';

import { Sheet, SheetContent } from '@/components/ui/sheet';
import type { NewsAgency } from '@/types/newspaper';
import { useDetailsDrawer } from '../useDetailsDrawer';
import { DetailsDrawerHeader } from './detail-drawer/DetailsDrawerHeader';
import { AdFormatSidebar } from './detail-drawer/AdFormatSidebar';
import { PreviewPanel } from './detail-drawer/PreviewPanel';
import { DrawerConfigPanel } from './detail-drawer/DrawerConfigPanel';
import { QuoteModal } from './detail-drawer/QuoteModal';



interface DetailsDrawerProps {
  open: boolean;
  onClose: () => void;
  newspaper: NewsAgency | null;
}

export function DetailsDrawer({ open, onClose, newspaper }: DetailsDrawerProps) {
  const { state, actions } = useDetailsDrawer({ open, onClose, newspaper });

  if (!open || !newspaper) return null;

  return (
    <>
      <Sheet open={open} onOpenChange={onClose}>
        <SheetContent className="w-full sm:max-w-[960px] p-0 gap-0 flex flex-col overflow-hidden [&>[data-radix-collection-item]]:hidden [&>button]:!hidden">
          <DetailsDrawerHeader
            newspaper={newspaper}
            newspaperDetails={state.newspaperDetails}
            onClose={onClose}
            onCompare={actions.handleCompareClick}
            onSave={actions.handleSaveClick}
          />

          <div className="flex-1 flex min-h-0 overflow-hidden">
            <AdFormatSidebar
              isLoading={state.isLoading}
              formats={state.formats}
              nonCustomByCategory={state.nonCustomByCategory}
              allCustomDimensions={state.allCustomDimensions}
              customSentinelFormat={state.customSentinelFormat}
              selectedFormat={state.selectedFormat}
              isCustomSelected={state.isCustomSelected}
              onSelectFormat={actions.setSelectedFormat}
            />

            <div className="flex-1 flex flex-col min-w-0 bg-white">
              <PreviewPanel
                selectedFormatData={state.selectedFormatData}
                selectedCustomDim={state.selectedCustomDim}
                selectedFormatImages={state.selectedFormatImages}
              />

              <DrawerConfigPanel
              deadlines={state.deadlines}
                isLoading={state.isLoading}
                isCustomSelected={state.isCustomSelected}
                allCustomDimensions={state.allCustomDimensions}
                selectedCustomDim={state.selectedCustomDim}
                selectedCustomDimIdx={state.selectedCustomDimIdx}
                selectedFormatData={state.selectedFormatData}
                positions={state.positions}
                selectedPosition={state.selectedPosition}
                selectedPositionData={state.selectedPositionData}
                dailyPricing={state.dailyPricing}
                selectedDays={state.selectedDayLabels}
                specialDays={state.specialDays}
                priceSummary={state.priceSummary}
                isBookDisabled={state.isBookDisabled}
                onSelectCustomDim={actions.setSelectedCustomDimIdx}
                onSelectPosition={actions.setSelectedPosition}
                selectedBookingDates={state.selectedBookingDates}
onToggleBookingDate={actions.handleBookingDateToggle}
                getDayPrice={actions.getDayPrice}
                onAddToCart={actions.handleAddToCart}
                onRequestQuote={() => actions.setShowQuoteModal(true)}
                
              />
            </div>
          </div>
        </SheetContent>
      </Sheet>

      <QuoteModal
        open={state.showQuoteModal}
        projectName={state.projectName}
        adRequirements={state.adRequirements}
        onOpenChange={actions.setShowQuoteModal}
        onProjectNameChange={actions.setProjectName}
        onAdRequirementsChange={actions.setAdRequirements}
        onSubmit={actions.handleQuoteRequest}
      />
    </>
  );
}
