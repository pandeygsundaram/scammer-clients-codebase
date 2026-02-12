// components/newspaper/DetailsDrawer.tsx

'use client';

import {
  X, Bookmark, GitCompare, Calendar, Share2, Ruler, Clock, Users,
  Newspaper as NewspaperIcon, Globe, Layers, FileText, Award, Star,
  Plus, ChevronLeft, ChevronRight
} from 'lucide-react';
import { newsAgencyAPI, NewsAgency as APINewsAgency } from '@/lib/api/newsAgency';
import { adFormatsAPI } from '@/lib/api/adFormats';
import {
  NewsAgency, NewspaperDetails, AdFormat, AdPosition, AdDay,
  newsAgencyToSavedMedia
} from '@/types/newspaper';
import { useEffect, useState } from 'react';
import { useSaved } from '@/contexts/SavedContext';
import { useCompare } from '@/contexts/CompareContext';
import { useCart } from '@/contexts/CartContext';
import toast from 'react-hot-toast';
import { Button } from '../ui/button';
import {
  Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle,
} from '../ui/sheet';
import { ScrollArea } from '../ui/scroll-area';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from '../ui/dropdown-menu';
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle,
} from '../ui/dialog';
import { Separator } from '../ui/separator';

/* ───────────────────────────── Types ───────────────────────────── */

interface DetailsDrawerProps {
  open: boolean;
  onClose: () => void;
  newspaper: NewsAgency | null;
}

/* ──────────────────────────── Helpers ──────────────────────────── */

const getCategoryName = (category: any): string => {
  if (!category) return "";
  if (typeof category === "string") return category;
  if (typeof category === "object") return category.name || category.label || category.title || "";
  return String(category);
};

const getCategoryLower = (category: any): string => getCategoryName(category).toLowerCase();

/* ─────────────────────── Ad Format Preview ─────────────────────── */

const AdFormatPreview = ({ format }: { format: AdFormat | undefined }) => {
  if (!format) {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <div className="w-28 h-28 bg-slate-100 border-[3px] border-slate-300 rounded flex items-center justify-center">
          <div className="text-center text-xs text-slate-600 px-2 font-['Poppins']">
            <FileText className="w-6 h-6 mx-auto mb-1" />
            <div className="text-[10px]">Select Format</div>
          </div>
        </div>
      </div>
    );
  }

  // Priority 1: Show uploaded image
  if (format.image && format.image.trim() !== '') {
    return (
      <div className="w-full h-full flex items-center justify-center overflow-hidden">
        <div className="relative w-full h-full max-w-[280px] max-h-[200px] mx-auto rounded-lg overflow-hidden shadow-lg border-2 border-slate-200">
          <img
            src={format.image}
            alt={format.name || 'Ad format preview'}
            className="w-full h-full object-contain bg-white p-2"
            onError={(e) => { e.currentTarget.style.display = 'none'; }}
          />
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-2">
            <div className="text-white text-xs font-medium font-['Poppins']">
              {format.name || getCategoryName(format.category)}
            </div>
            {format.dimensions && (
              <div className="text-white/80 text-[10px]">{format.dimensions}</div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Priority 2: Icon-based preview
  const category = getCategoryLower(format.category);
  const name = (format.name || '').toLowerCase();

  let previewContent: React.ReactNode;

  if (category.includes('custom') || name.includes('custom') || format.format_type === 'custom' || format.custom_dimensions?.length) {
    previewContent = (
      <div className="border-4 border-dashed border-blue-400 bg-blue-50 rounded flex items-center justify-center" style={{ width: '80px', height: '100px' }}>
        <div className="text-center px-2 font-['Poppins']">
          <Ruler className="w-5 h-5 mx-auto mb-1 text-blue-600" />
          <div className="text-xs text-blue-700 font-medium">Custom</div>
          {format.custom_dimensions && <div className="text-[10px] text-blue-600 mt-0.5">{format.custom_dimensions.length} sizes</div>}
        </div>
      </div>
    );
  } else if (category.includes('quarter') || name.includes('quarter')) {
    previewContent = (
      <div className="w-24 h-32 bg-white border-4 border-green-500 shadow-lg rounded flex items-center justify-center">
        <div className="text-center p-2 font-['Poppins']">
          <Layers className="w-5 h-5 mx-auto mb-1 text-green-600" />
          <div className="text-xs text-slate-700 font-bold">Quarter</div>
          {format.dimensions && <div className="text-[10px] text-slate-500">{format.dimensions}</div>}
        </div>
      </div>
    );
  } else if (category.includes('half') || name.includes('half')) {
    previewContent = (
      <div className="w-28 h-36 bg-white border-4 border-purple-500 shadow-lg rounded flex items-center justify-center">
        <div className="text-center p-2 font-['Poppins']">
          <NewspaperIcon className="w-6 h-6 mx-auto mb-1 text-purple-600" />
          <div className="text-xs text-slate-700 font-bold">Half Page</div>
          {format.dimensions && <div className="text-[10px] text-slate-500">{format.dimensions}</div>}
        </div>
      </div>
    );
  } else if (category.includes('full') || name.includes('full')) {
    previewContent = (
      <div className="w-28 h-40 bg-white border-4 border-orange-500 shadow-xl rounded flex items-center justify-center">
        <div className="text-center p-2 font-['Poppins']">
          <FileText className="w-8 h-8 mx-auto mb-1 text-orange-600" />
          <div className="text-xs text-slate-700 font-bold">Full Page</div>
          {format.dimensions && <div className="text-[10px] text-slate-500">{format.dimensions}</div>}
        </div>
      </div>
    );
  } else if (name.includes('jacket') && name.includes('front')) {
    previewContent = (
      <div className="w-32 h-40 bg-gradient-to-br from-amber-400 to-yellow-500 border-4 border-yellow-600 shadow-xl rounded-lg flex items-center justify-center">
        <div className="text-center text-white px-2 font-['Poppins']">
          <Award className="w-8 h-8 mx-auto mb-1" />
          <div className="font-bold text-xs">Jacket Front</div>
          <div className="text-[10px]">Premium Wrap</div>
        </div>
      </div>
    );
  } else if (name.includes('jacket') && name.includes('back')) {
    previewContent = (
      <div className="w-32 h-40 bg-gradient-to-br from-amber-300 to-yellow-400 border-4 border-yellow-500 shadow-xl rounded-lg flex items-center justify-center">
        <div className="text-center text-gray-800 px-2 font-['Poppins']">
          <Star className="w-8 h-8 mx-auto mb-1" />
          <div className="font-bold text-xs">Jacket Back</div>
          <div className="text-[10px]">Back Cover</div>
        </div>
      </div>
    );
  } else if (category.includes('jacket') || name.includes('jacket')) {
    previewContent = (
      <div className="w-32 h-40 bg-gradient-to-br from-amber-400 to-yellow-500 border-4 border-yellow-600 shadow-xl rounded-lg flex items-center justify-center">
        <div className="text-center text-white px-2 font-['Poppins']">
          <Award className="w-8 h-8 mx-auto mb-1" />
          <div className="font-bold text-xs">{format.name || 'Jacket'}</div>
          <div className="text-[10px]">Premium</div>
        </div>
      </div>
    );
  } else if (category.includes('special') || category.includes('premium')) {
    previewContent = (
      <div className="w-32 h-36 bg-gradient-to-br from-purple-100 to-purple-200 border-4 border-purple-500 shadow-lg rounded-lg flex items-center justify-center">
        <div className="text-center px-2 font-['Poppins']">
          <div className="text-3xl mb-1">✨</div>
          <div className="text-xs text-slate-900 font-bold">{format.name || 'Special'}</div>
          {format.dimensions && <div className="text-[10px] opacity-70 text-slate-600">{format.dimensions}</div>}
        </div>
      </div>
    );
  } else if (name.includes('bookmark')) {
    previewContent = (
      <div className="w-16 h-40 bg-gradient-to-b from-violet-200 to-violet-300 border-[3px] border-violet-500 shadow-lg rounded flex items-center justify-center">
        <div className="text-center text-xs text-violet-800 px-1 font-['Poppins']">
          <Bookmark className="w-5 h-5 mx-auto mb-1" />
          <div className="text-[10px]">Bookmark</div>
        </div>
      </div>
    );
  } else {
    previewContent = (
      <div className="w-28 h-36 bg-white border-4 border-slate-400 shadow-md rounded flex items-center justify-center">
        <div className="text-center p-2 font-['Poppins']">
          <FileText className="w-6 h-6 mx-auto mb-1 text-slate-600" />
          <div className="text-xs text-slate-700 font-bold">{format.name || getCategoryName(format.category) || "Ad Format"}</div>
          {format.dimensions && <div className="text-[10px] text-slate-500">{format.dimensions}</div>}
        </div>
      </div>
    );
  }

  return <div className="w-full h-full flex items-center justify-center overflow-hidden">{previewContent}</div>;
};

/* ────────────────────── Main Component ────────────────────────── */

export function DetailsDrawer({ open, onClose, newspaper }: DetailsDrawerProps) {
  // ── State ──
  const [selectedFormat, setSelectedFormat] = useState('');
  const [selectedPosition, setSelectedPosition] = useState('');
  const [selectedDays, setSelectedDays] = useState<string[]>([]);
  const [showQuoteModal, setShowQuoteModal] = useState(false);
  const [projectName, setProjectName] = useState('');
  const [adRequirements, setAdRequirements] = useState('');

  // ── Data states ──
  const [newspaperDetails, setNewspaperDetails] = useState<NewspaperDetails | null>(null);
  const [formats, setFormats] = useState<AdFormat[]>([]);
  const [positions, setPositions] = useState<AdPosition[]>([]);
  const [dailyPricing, setDailyPricing] = useState<AdDay[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // ── Contexts ──
  const { addToSaved } = useSaved();
  const { addToCompare } = useCompare();
  const { addToCart } = useCart();

  const isPremiumLikeFormat = (fmt: AdFormat) => {
    const category = getCategoryLower(fmt.category);
    const name = (fmt.name || '').toLowerCase();
    return (
      category.includes('premium') || category.includes('special') ||
      category.includes('jacket') || name.includes('premium') ||
      name.includes('special') || name.includes('jacket')
    );
  };

  // Reset selections when newspaper changes
  useEffect(() => {
    if (!open) return;
    setSelectedFormat('');
    setSelectedPosition('');
    setSelectedDays([]);
  }, [newspaper?.id, open]);

  // ── Load details ──
  useEffect(() => {
    const loadNewspaperDetails = async () => {
      if (!newspaper || !open) return;

      try {
        setIsLoading(true);
        const response = await newsAgencyAPI.getDetails(newspaper.id);

        if (!response || !response.data) {
          toast.error('Failed to load details');
          return;
        }

        const details = response.data;
        setNewspaperDetails(details);

        // Parse formats
        let parsedFormats: AdFormat[] = [];
        if (details.ad_formats) {
          try {
            const formatsStr = details.ad_formats;
            if (typeof formatsStr === 'string') {
              const jsonStr = formatsStr
                .replace(/'/g, '"')
                .replace(/None/g, 'null')
                .replace(/True/g, 'true')
                .replace(/False/g, 'false');
              const formatsObj = JSON.parse(jsonStr);
              parsedFormats = Object.values(formatsObj).flat() as AdFormat[];
            } else if (typeof formatsStr === 'object') {
              parsedFormats = Object.values(formatsStr).flat() as AdFormat[];
            }
            parsedFormats = parsedFormats.map(f => ({ ...f, id: String(f.id) }));
          } catch (error) {
            console.error('Error parsing formats:', error);
          }
        }

        // Enrich with images from global formats
        try {
          const globalFormats = await adFormatsAPI.getAll();
          const imageMap = new Map<string, string>();
          globalFormats.forEach(gf => {
            if (gf.image) imageMap.set(String(gf.id), gf.image);
          });
          const enrichedFormats = parsedFormats.map(fmt => {
            const imageUrl = imageMap.get(String(fmt.id));
            return imageUrl ? { ...fmt, image: imageUrl } : fmt;
          });
          setFormats(enrichedFormats);
          setSelectedFormat((prev) => prev || (enrichedFormats[0]?.id ? String(enrichedFormats[0].id) : ""));
        } catch (error) {
          setFormats(parsedFormats);
          setSelectedFormat((prev) => prev || (parsedFormats[0]?.id ? String(parsedFormats[0].id) : ""));
        }

        // Parse positions
        let parsedPositions: AdPosition[] = [];
        if (details.ad_position) {
          try {
            const positionsStr = details.ad_position;
            if (typeof positionsStr === 'string') {
              parsedPositions = JSON.parse(positionsStr.replace(/'/g, '"').replace(/None/g, 'null'));
            } else if (Array.isArray(positionsStr)) {
              parsedPositions = positionsStr;
            }
            setPositions(parsedPositions);
            setSelectedPosition((prev) => prev || parsedPositions[0]?.id || "");
          } catch (error) {
            console.error('Error parsing positions:', error);
          }
        }

        // Parse daily pricing
        let parsedDays: AdDay[] = [];
        if (details.ad_day_pricing) {
          try {
            const daysStr = details.ad_day_pricing;
            if (typeof daysStr === 'string') {
              parsedDays = JSON.parse(daysStr.replace(/'/g, '"').replace(/None/g, 'null'));
            } else if (Array.isArray(daysStr)) {
              parsedDays = daysStr;
            }
            setDailyPricing(parsedDays);
            if (parsedDays.length > 0 && selectedDays.length === 0) {
              const monday = parsedDays.find(d => d.day === 'Monday');
              setSelectedDays([monday ? 'Monday' : parsedDays[0].day]);
            }
          } catch (error) {
            console.error('Error parsing daily pricing:', error);
          }
        }
      } catch (error) {
        console.error('Error loading details:', error);
        toast.error('Failed to load details');
      } finally {
        setIsLoading(false);
      }
    };

    loadNewspaperDetails();
  }, [newspaper?.id, open]);

  if (!open || !newspaper) return null;

  // ── Derived Data ──
  const selectedFormatData = formats.find((f) => f.id === selectedFormat);
  const selectedPositionData = positions.find((p) => p.id === selectedPosition);

  // Group formats by category
  const formatsByCategory: Record<string, AdFormat[]> = {};
  formats.forEach((fmt) => {
    const key = getCategoryName(fmt.category) || "Other";
    if (!formatsByCategory[key]) formatsByCategory[key] = [];
    formatsByCategory[key].push(fmt);
  });

  // ── Price Helpers ──
  const getFormatDisplayName = (format: AdFormat): string => {
    if (format.name && format.name.trim() !== '') return format.name;
    if (format.format_type === 'custom' || format.custom_dimensions?.length) return 'Custom Dimensions';
    return getCategoryName(format.category) || "Standard Format";
  };

  const calculateCustomDimensionsTotalPrice = (format: AdFormat): number => {
    if (!format.custom_dimensions || format.custom_dimensions.length === 0) return 0;
    return format.custom_dimensions.reduce((total: number, dim: any) => {
      const dimPrice = typeof dim.price === 'string' ? parseFloat(dim.price) : (dim.price || 0);
      return total + dimPrice;
    }, 0);
  };

  const getFormatDisplayPrice = (format: AdFormat): string => {
    if (format.format_type === 'custom' || format.custom_dimensions?.length) {
      const totalPrice = calculateCustomDimensionsTotalPrice(format);
      if (totalPrice === 0) return `₹${format.price || 0}/sq cm`;
      return `₹${Math.round(totalPrice).toLocaleString('en-IN')}`;
    }
    const price = parseFloat(String(format.price)) || 0;
    return `₹${Math.round(price).toLocaleString('en-IN')}`;
  };

  const calculateTotalPrice = () => {
    if (!selectedFormatData) return 0;
    let basePrice = 0;
    if (selectedFormatData.format_type === 'custom' || selectedFormatData.custom_dimensions?.length) {
      basePrice = calculateCustomDimensionsTotalPrice(selectedFormatData);
    } else {
      basePrice = parseFloat(String(selectedFormatData.price)) || 0;
    }
    const positionMultiplier = parseFloat(String(selectedPositionData?.price_multiplier)) || 1;
    let total = 0;
    selectedDays.forEach((dayName) => {
      const dayPricing = dailyPricing.find((d) => d.day === dayName);
      const dayMultiplier = parseFloat(String(dayPricing?.price_multiplier)) || 1;
      total += basePrice * positionMultiplier * dayMultiplier;
    });
    return Math.round(total);
  };

  const getDayPrice = (dayName: string) => {
    if (!selectedFormatData) return { price: 0, multiplier: 1 };
    let basePrice = 0;
    if (selectedFormatData.format_type === 'custom' || selectedFormatData.custom_dimensions?.length) {
      basePrice = calculateCustomDimensionsTotalPrice(selectedFormatData);
    } else {
      basePrice = parseFloat(String(selectedFormatData.price)) || 0;
    }
    const positionMultiplier = parseFloat(String(selectedPositionData?.price_multiplier)) || 1;
    const dayPricing = dailyPricing.find((d) => d.day === dayName);
    const dayMultiplier = parseFloat(String(dayPricing?.price_multiplier)) || 1;
    return { price: Math.round(basePrice * positionMultiplier * dayMultiplier), multiplier: dayMultiplier };
  };

  const getShortDayName = (dayName: string): string => {
    const map: Record<string, string> = {
      'Monday': 'Mon', 'Tuesday': 'Tue', 'Wednesday': 'Wed', 'Thursday': 'Thu',
      'Friday': 'Fri', 'Saturday': 'Sat', 'Sunday': 'Sun',
    };
    return map[dayName] || dayName.substring(0, 3);
  };

  const totalPrice = calculateTotalPrice();
  const baseAmount = totalPrice;
  const gstAmount = Math.round(baseAmount * 0.18);
  const totalWithGst = baseAmount + gstAmount;

  // ── Handlers ──
  const handleDayToggle = (dayName: string) => {
    setSelectedDays((prev) =>
      prev.includes(dayName) ? prev.filter((d) => d !== dayName) : [...prev, dayName]
    );
  };

  const handleCompareClick = () => {
    if (newspaper) {
      addToCompare(newspaper as APINewsAgency);
      toast.success(`${newspaper.name} added to comparison`);
    }
  };

  const handleSaveClick = () => {
    if (newspaper) {
      addToSaved(newsAgencyToSavedMedia(newspaper));
      toast.success(`${newspaper.name} saved`);
    }
  };

  const handleAddToCart = async () => {
    if (selectedDays.length === 0) { toast.error('Please select at least one day'); return; }
    if (!selectedFormatData) { toast.error('Please select a format'); return; }

    let basePrice = 0;
    if (selectedFormatData.format_type === 'custom' || selectedFormatData.custom_dimensions?.length) {
      basePrice = calculateCustomDimensionsTotalPrice(selectedFormatData);
    } else {
      basePrice = parseFloat(String(selectedFormatData.price)) || 0;
    }

    await addToCart({
      newspaper_id: newspaper.id,
      newspaper_name: newspaper.name,
      newspaper_description: newspaper.description,
      format: selectedFormat,
      format_id: selectedFormat,
      format_display: getFormatDisplayName(selectedFormatData),
      position: selectedPosition,
      position_id: selectedPosition,
      position_display: selectedPositionData?.name || 'Standard',
      selected_days: selectedDays.map(dayName => getShortDayName(dayName)),
      insertions: 1,
      base_price: basePrice,
    });
    onClose();
  };

  const handleQuoteRequest = () => {
    if (!projectName.trim() || !adRequirements.trim()) {
      toast.error('Please fill in all fields');
      return;
    }
    toast.success('Quote request submitted successfully!');
    setShowQuoteModal(false);
    setProjectName('');
    setAdRequirements('');
  };

  /* ════════════════════════════════════════════════════════════════
     ██  R E N D E R   —   F I G M A   D E S I G N
     ════════════════════════════════════════════════════════════════ */

  return (
    <>
      <Sheet open={open} onOpenChange={onClose}>
        <SheetContent className="w-full sm:max-w-[960px] p-0 flex flex-col overflow-hidden font-['Poppins']">

          {/* ━━━━━━━━━━━━ HEADER ━━━━━━━━━━━━ */}
          <SheetHeader className="px-4 py-4 border-b border-border bg-white space-y-2">
            <div className="flex justify-between items-start gap-4">
              <div className="flex-1">
                {/* Title — 24px bold */}
                <SheetTitle className="text-2xl font-bold text-slate-900 mb-2 font-['Poppins']">
                  {newspaperDetails?.name || newspaper.name}
                </SheetTitle>
                <SheetDescription className="sr-only">
                  View detailed advertising package information, customize ad formats, select page positions, and add to cart
                </SheetDescription>

                {/* Info badges — xs text, slate-100 bg, slate-200 border */}
                <div className="flex flex-wrap gap-2">
                  <div className="flex items-center gap-1.5 px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-700 text-xs font-medium border border-slate-200">
                    <Calendar className="w-3.5 h-3.5 text-slate-500" />
                    Est. 1930
                  </div>
                  <div className="flex items-center gap-1.5 px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-700 text-xs font-medium border border-slate-200">
                    <Globe className="w-3.5 h-3.5 text-slate-500" />
                    {newspaperDetails?.language || newspaper.language || 'English, Hindi'}
                  </div>
                  <div className="flex items-center gap-1.5 px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-700 text-xs font-medium border border-slate-200">
                    <Clock className="w-3.5 h-3.5 text-slate-500" />
                    {newspaperDetails?.format || 'Daily'}
                  </div>
                  <div className="flex items-center gap-1.5 px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-700 text-xs font-medium border border-slate-200">
                    <Users className="w-3.5 h-3.5 text-slate-500" />
                    {newspaperDetails?.readership || newspaper.readership || '4.2M'} Readership
                  </div>
                  <div className="flex items-center gap-1.5 px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-700 text-xs font-medium border border-slate-200">
                    <NewspaperIcon className="w-3.5 h-3.5 text-slate-500" />
                    {newspaperDetails?.circulation || newspaper.circulation || '2.5L'} Circulation
                  </div>
                </div>
              </div>

              {/* Action icons — 8×8 ghost buttons, mr-8 to avoid close btn */}
              <div className="flex gap-1 pt-1 flex-shrink-0 mr-8">
                <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-500 hover:text-[#4880FF] hover:bg-[#4880FF]/10" onClick={handleCompareClick} title="Compare">
                  <GitCompare className="w-4 h-4" />
                </Button>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-500 hover:text-[#4880FF] hover:bg-[#4880FF]/10" onClick={handleSaveClick} title="Save">
                  <Bookmark className="w-4 h-4" />
                </Button>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-500 hover:text-[#4880FF] hover:bg-[#4880FF]/10" title="Share">
                  <Share2 className="w-4 h-4" />
                </Button>
              </div>
            </div>

            {/* Description — 12px, left border accent */}
            <div className="pl-3 border-l-2 border-slate-300 py-0.5">
              <p className="text-[12px] text-slate-600 leading-relaxed font-['Poppins']">
                {newspaperDetails?.description || newspaper.description || 'Leading national daily with strong readership across major metros. Premium positioning for brand visibility with verified circulation and ABC certified. Ideal for corporate announcements, product launches, and mass-market campaigns.'}
              </p>
            </div>
          </SheetHeader>

          {/* ━━━━━━━━━━━━ BODY ━━━━━━━━━━━━ */}
          <div className="flex-1 overflow-hidden flex">

            {/* ──── LEFT SIDEBAR: Ad Format Selection (360px) ──── */}
            <div className="w-[360px] border-r border-border flex flex-col overflow-hidden">
              {/* Sidebar header */}
              <div className="px-4 py-3 border-b border-border bg-white flex-shrink-0">
                <h4 className="text-sm flex items-center gap-2.5 text-slate-900 font-semibold">
                  <div className="flex items-center justify-center w-6 h-6 rounded bg-[#4880FF]/10 text-[#4880FF]">
                    <Ruler className="w-3.5 h-3.5" />
                  </div>
                  Customize Ad
                </h4>
              </div>

              <ScrollArea className="flex-1 h-full bg-slate-50/50">
                <div className="p-4 space-y-4 pb-6 font-['Poppins']">
                  {isLoading ? (
                    <div className="flex items-center justify-center py-12">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#4880FF]" />
                    </div>
                  ) : (
                    <>
                      {Object.entries(formatsByCategory).map(([category, categoryFormats]) => (
                        <div key={category}>
                          {/* Category heading — 14px semibold, blue bar accent */}
                          <div className="text-sm font-semibold text-slate-900 mb-3 flex items-center gap-2">
                            <div className="w-1 h-4 bg-[#4880FF] rounded-full" />
                            {category}
                          </div>

                          {/* Format cards — 1.5 spacing */}
                          <div className="space-y-1.5">
                            {categoryFormats.map((fmt) => {
                              const isSelected = selectedFormat === fmt.id;
                              const isPremium = isPremiumLikeFormat(fmt);

                              return (
                                <button
                                  key={fmt.id}
                                  onClick={() => setSelectedFormat(fmt.id)}
                                  // AFTER — same blue border style for ALL (standard + premium + special):
className={`w-full text-left px-3 py-2.5 rounded-lg text-xs transition-all border ${
  isSelected
    ? "bg-[#4880FF]/5 text-[#4880FF] border-[#4880FF]/50 ring-1 ring-[#4880FF]/30 shadow-sm"
    : "bg-white text-slate-600 border-slate-200 hover:border-[#4880FF]/30 hover:bg-slate-50 hover:text-slate-900"
}`}
                                >
                                  <div className="flex justify-between items-start gap-2">
                                    <div className="flex-1 min-w-0">
  <div className={`font-medium mb-0.5 ${
    isSelected ? 'text-[#4880FF]' : 'text-slate-900'
  }`}>
    {getFormatDisplayName(fmt)}
  </div>
  {fmt.dimensions && (
    <div className={`text-[11px] ${
      isSelected ? 'text-[#4880FF]/70' : 'text-slate-500'
    }`}>
      {fmt.dimensions}
    </div>
  )}
  {fmt.area_sq_cm && (
    <div className={`text-[11px] ${
      isSelected ? 'text-[#4880FF]/70' : 'text-slate-500'
    }`}>
      {fmt.area_sq_cm} sq cm
    </div>
  )}
</div>
<div className={`font-medium text-right ${
  isSelected ? 'text-[#4880FF]' : 'text-slate-600'
}`}>
  {getFormatDisplayPrice(fmt)}
</div>
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      ))}

                      {formats.length === 0 && (
                        <div className="text-center py-8 text-xs text-slate-500">No formats available</div>
                      )}
                    </>
                  )}
                </div>
              </ScrollArea>
            </div>

            {/* ──── RIGHT CONTENT: Preview + Config ──── */}
            <div className="flex-1 flex flex-col overflow-hidden bg-white">
              {/* Preview — 200px height, slate-50 bg */}
              <div className="h-[200px] border-b border-border bg-slate-50/50 flex items-center justify-center p-2 flex-shrink-0 overflow-hidden">
                <AdFormatPreview format={selectedFormatData} />
              </div>

              {/* Configuration — scrollable */}
              <div className="flex-1 overflow-y-auto">
                <div className="p-5 space-y-5 bg-slate-50 min-h-full font-['Poppins']">
                  {isLoading ? (
                    <div className="flex items-center justify-center py-16">
                      <div className="text-center">
                        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#4880FF] mx-auto mb-3" />
                        <p className="text-sm text-slate-600">Loading details...</p>
                      </div>
                    </div>
                  ) : (
                    <>
                      {/* ── Position & Days: 2-col grid, gap-3 ── */}
                      <div className="grid grid-cols-2 gap-3 items-start">

                        {/* Position column */}
                        <div>
                          <label className="text-[14px] font-bold text-slate-900 mb-2 flex items-center gap-1.5 font-['Poppins']">
                            <div className="w-1 h-3 bg-[#4880FF]" />
                            Position
                          </label>
                          <div className="space-y-1">
                            {positions.map((pos) => {
                              const isSelected = selectedPosition === pos.id;
                              const multiplierPercent = Math.round(((parseFloat(String(pos.price_multiplier)) || 1) - 1) * 100);

                              return (
                                <button
                                  key={pos.id}
                                  onClick={() => setSelectedPosition(pos.id)}
                                  className={`w-full text-left px-3 py-2 rounded-none text-xs transition-all border flex items-center justify-between gap-2 shadow-sm group ${
                                    isSelected
                                      ? 'bg-[#4880FF]/5 border-[#4880FF]/40 text-[#4880FF] z-10 relative'
                                      : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-50 font-medium'
                                  }`}
                                >
                                  <div className="flex items-center gap-2.5">
                                    <div className={`w-3.5 h-3.5 rounded-full border shrink-0 flex items-center justify-center transition-all ${
                                      isSelected
                                        ? "border-[#4880FF] bg-[#4880FF]"
                                        : "border-slate-300 bg-white group-hover:border-slate-400"
                                    }`}>
                                      {isSelected && <div className="w-1 h-1 rounded-full bg-white shadow-sm" />}
                                    </div>
                                    <span className="font-medium text-[12px] font-['Poppins'] text-slate-900">{pos.name}</span>
                                  </div>
                                  <span className="text-[12px] font-semibold text-slate-900 font-['Poppins']">
                                    {multiplierPercent > 0 ? `+${multiplierPercent}%` : 'Std'}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* Days column */}
                        <div>
                          <label className="text-[14px] font-bold text-slate-900 mb-2 flex items-center gap-1.5 font-['Poppins']">
                            <div className="w-1 h-3 bg-[#4880FF]" />
                            Select Days{' '}
                            <span className="text-[#4880FF] bg-[#4880FF]/10 px-1.5 py-0 rounded text-[9px] font-bold">
                              ({selectedDays.length})
                            </span>
                          </label>
                          <div className="space-y-1">
                            {dailyPricing.length > 0 ? (
                              dailyPricing.map((dayData) => {
                                const { price } = getDayPrice(dayData.day);
                                const isSelected = selectedDays.includes(dayData.day);

                                return (
                                  <button
                                    key={dayData.id}
                                    onClick={() => handleDayToggle(dayData.day)}
                                    className={`w-full text-left px-3 py-2 rounded-none text-xs transition-all border flex items-center justify-between gap-2 shadow-sm group ${
                                      isSelected
                                        ? 'bg-[#4880FF]/5 border-[#4880FF]/40 text-[#4880FF] z-10 relative'
                                        : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-50 font-medium'
                                    }`}
                                  >
                                    <div className="flex items-center gap-2.5">
                                      <div className={`w-3.5 h-3.5 rounded-[3px] border shrink-0 flex items-center justify-center transition-all ${
                                        isSelected
                                          ? "bg-[#4880FF] border-[#4880FF]"
                                          : "bg-white border-slate-300 group-hover:border-slate-400"
                                      }`}>
                                        {isSelected && (
                                          <svg width="8" height="6" viewBox="0 0 8 6" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <path d="M1 3L3 5L7 1" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                                          </svg>
                                        )}
                                      </div>
                                      <span className="font-medium text-[12px] font-['Poppins'] text-slate-900">{dayData.day}</span>
                                    </div>
                                    <span className={`text-[11px] font-semibold font-['Poppins'] ${
                                      isSelected ? 'text-[#4880FF]' : 'text-slate-500'
                                    }`}>
                                      ₹{Math.round(price).toLocaleString('en-IN')}
                                    </span>
                                  </button>
                                );
                              })
                            ) : (
                              <div className="text-center py-4 text-xs text-slate-500">No days available</div>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* ── Calendar placeholder ── */}
                      <Button
                        variant="outline"
                        size="sm"
                        disabled
                        className="w-full justify-between text-xs h-10 border bg-white border-[#4880FF]/20 text-slate-700 shadow-sm"
                      >
                        <span className="flex items-center gap-2">
                          <div className="p-1 rounded-md bg-[#4880FF]/10 text-[#4880FF]">
                            <Calendar className="w-3.5 h-3.5" />
                          </div>
                          <span className="font-medium tracking-wide">Check Availability</span>
                        </span>
                        <span className="text-[10px] text-amber-600 bg-amber-50 px-2 py-1 rounded font-medium">Coming Soon</span>
                      </Button>

                      {/* ── Price Summary ── */}
                      {selectedDays.length > 0 && selectedFormatData && (
                        <div className="bg-white rounded-xl border border-[#4880FF]/20 shadow-sm overflow-hidden relative">
                          <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-[#4880FF] to-[#3870EF]" />

                          <div className="p-3 space-y-3 font-['Poppins']">
                            {/* Selection tags */}
                            <div className="flex flex-wrap gap-1.5">
                              <div className="px-2 py-0.5 rounded text-[11px] font-medium bg-[#4880FF]/5 text-[#4880FF] border border-[#4880FF]/20">
                                {getFormatDisplayName(selectedFormatData)}
                              </div>
                              <div className="px-2 py-0.5 rounded text-[11px] font-medium bg-[#4880FF]/5 text-[#4880FF] border border-[#4880FF]/20">
                                {selectedPositionData?.name || 'Main'}
                              </div>
                              <div className="px-2 py-0.5 rounded text-[11px] font-medium bg-[#4880FF]/5 text-[#4880FF] border border-[#4880FF]/20">
                                {selectedDays.length} {selectedDays.length === 1 ? 'day' : 'days'}
                              </div>
                            </div>

                            {/* Breakdown */}
                            <div className="space-y-1.5">
                              <div className="flex items-center justify-between text-xs text-slate-500">
                                <span>Base Amount</span>
                                <span className="font-medium text-slate-700">₹{baseAmount.toLocaleString('en-IN')}</span>
                              </div>
                              <div className="flex items-center justify-between text-xs text-slate-500">
                                <span>GST (18%)</span>
                                <span className="font-medium text-slate-700">₹{gstAmount.toLocaleString('en-IN')}</span>
                              </div>
                            </div>

                            <Separator className="bg-[#4880FF]/10" />

                            {/* Total */}
                            <div className="flex items-center justify-between">
                              <div className="space-y-0.5">
                                <p className="text-xs font-semibold text-slate-700 uppercase tracking-wide">Total Pay</p>
                                <p className="text-[10px] text-slate-400">Inc. of all taxes</p>
                              </div>
                              <div className="text-xl font-bold text-black tracking-tight">
                                ₹{totalWithGst.toLocaleString('en-IN')}
                              </div>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* ── Action Buttons — sticky bottom ── */}
                      <div className="sticky bottom-0 bg-white pt-3 pb-5 -mx-5 px-5 border-t border-border mt-3 z-10 shadow-[0_-5px_15px_-10px_rgba(0,0,0,0.1)] space-y-3">
                        <div className="grid grid-cols-2 gap-2 w-full">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button
                                variant="outline"
                                size="sm"
                                className="border-slate-200 text-slate-700 hover:bg-slate-50 bg-white h-9"
                              >
                                <Plus className="w-4 h-4 mr-1.5" />
                                <span className="text-sm font-medium">Add to Budget List</span>
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="start" className="w-56 font-['Poppins']">
                              <DropdownMenuItem onClick={handleAddToCart} className="cursor-pointer">Budget List 1</DropdownMenuItem>
                              <DropdownMenuItem onClick={handleAddToCart} className="cursor-pointer">Budget List 2</DropdownMenuItem>
                              <DropdownMenuItem onClick={handleAddToCart} className="cursor-pointer">Budget List 3</DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>

                          <Button
                            size="sm"
                            onClick={handleAddToCart}
                            disabled={!selectedFormatData || selectedDays.length === 0}
                            className="bg-[#4880FF] hover:bg-[#3870EF] text-white h-9"
                          >
                            <span className="text-sm font-medium">
                              Book Now • ₹{totalWithGst.toLocaleString('en-IN')}
                            </span>
                          </Button>
                        </div>

                        {/* Quote link */}
                        <div className="text-center">
                          <span className="text-xs text-slate-500 mr-1.5 font-['Poppins']">Need a custom Ads?</span>
                          <button
                            onClick={() => setShowQuoteModal(true)}
                            className="text-xs font-semibold text-[#4880FF] hover:underline font-['Poppins'] hover:text-[#3870EF] transition-colors"
                          >
                            Request Quote
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </SheetContent>
      </Sheet>

      {/* ━━━━━━━━━━━━ QUOTE MODAL ━━━━━━━━━━━━ */}
      <Dialog open={showQuoteModal} onOpenChange={setShowQuoteModal}>
        <DialogContent className="sm:max-w-[425px] font-['Poppins'] z-[9999]">
          <DialogHeader>
            <DialogTitle className="text-slate-900">Request Custom Quote</DialogTitle>
            <DialogDescription className="text-slate-500">
              Share your requirements for a custom ad package. Our team will contact you shortly.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium leading-none text-slate-700" htmlFor="project">
                Project/Film Name
              </label>
              <input
                className="flex h-9 w-full rounded-md border border-slate-200 bg-transparent px-3 py-1 text-sm shadow-sm transition-colors placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#4880FF]"
                id="project"
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                placeholder="Enter project title"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium leading-none text-slate-700" htmlFor="requirements">
                Ad Requirements
              </label>
              <textarea
                className="flex min-h-[80px] w-full rounded-md border border-slate-200 bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#4880FF] resize-none"
                id="requirements"
                value={adRequirements}
                onChange={(e) => setAdRequirements(e.target.value)}
                placeholder="Describe your ad needs (size, position, budget)..."
              />
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={() => setShowQuoteModal(false)}>Cancel</Button>
            <Button onClick={handleQuoteRequest} className="bg-[#4880FF] hover:bg-[#3870EF] text-white">
              Send Request
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}