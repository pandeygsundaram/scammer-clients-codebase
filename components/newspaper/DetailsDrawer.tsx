'use client';

import { X, Bookmark, GitCompare, Calendar, ChevronLeft, ChevronRight, Share2, Ruler, Clock, Users, Newspaper as NewspaperIcon, Globe, ChevronDown, Layers, FileText, Award, Star } from 'lucide-react';
import { newsAgencyAPI, NewsAgency as APINewsAgency } from '@/lib/api/newsAgency';
import { NewsAgency, NewspaperDetails, AdFormat, AdPosition, AdDay, newsAgencyToSavedMedia } from '@/types/newspaper';
import { useEffect, useState } from 'react';
import { useSaved } from '@/contexts/SavedContext';
import { useCompare } from '@/contexts/CompareContext';
import { useCart } from '@/contexts/CartContext';
import toast from 'react-hot-toast';
import { Button } from '../ui/button';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '../ui/sheet';
import { ScrollArea } from '../ui/scroll-area';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog';

interface DetailsDrawerProps {
  open: boolean;
  onClose: () => void;
  newspaper: NewsAgency | null;
}

// Visual preview component for different ad formats
const AdFormatPreview = ({ format }: { format: AdFormat | undefined }) => {
  const renderPreview = () => {
    if (!format) {
      return (
        <div className="w-28 h-28 bg-slate-100 border-2 border-slate-300 rounded flex items-center justify-center">
          <div className="text-center text-xs text-slate-600 px-2">
            <FileText className="w-6 h-6 mx-auto mb-1" />
            <div className="text-[10px]">Select Format</div>
          </div>
        </div>
      );
    }

    const category = (format.category || '').toLowerCase();
    const name = (format.name || '').toLowerCase();

    // Custom sized ads
    if (category.includes('custom') || name.includes('custom') || format.format_type === 'custom' || format.custom_dimensions?.length) {
      return (
        <div 
          className="border-4 border-dashed border-blue-400 bg-blue-50 rounded flex items-center justify-center transition-all duration-300"
          style={{ width: '80px', height: '100px' }}
        >
          <div className="text-center px-2">
            <Ruler className="w-5 h-5 mx-auto mb-1 text-blue-600" />
            <div className="text-xs text-blue-700 font-medium">Custom</div>
            {format.custom_dimensions && (
              <div className="text-[10px] text-blue-600 mt-0.5">{format.custom_dimensions.length} sizes</div>
            )}
          </div>
        </div>
      );
    }

    // Quarter page
    if (category.includes('quarter') || name.includes('quarter')) {
      return (
        <div className="w-24 h-32 bg-white border-4 border-green-500 shadow-lg rounded flex items-center justify-center transition-all duration-300">
          <div className="text-center p-2">
            <Layers className="w-5 h-5 mx-auto mb-1 text-green-600" />
            <div className="text-xs text-slate-700 font-bold">Quarter</div>
            {format.dimensions && (
              <div className="text-[10px] text-slate-500">{format.dimensions}</div>
            )}
          </div>
        </div>
      );
    }

    // Half page
    if (category.includes('half') || name.includes('half')) {
      return (
        <div className="w-28 h-36 bg-white border-4 border-purple-500 shadow-lg rounded flex items-center justify-center transition-all duration-300">
          <div className="text-center p-2">
            <NewspaperIcon className="w-6 h-6 mx-auto mb-1 text-purple-600" />
            <div className="text-xs text-slate-700 font-bold">Half Page</div>
            {format.dimensions && (
              <div className="text-[10px] text-slate-500">{format.dimensions}</div>
            )}
          </div>
        </div>
      );
    }

    // Full page
    if (category.includes('full') || name.includes('full')) {
      return (
        <div className="w-28 h-40 bg-white border-4 border-orange-500 shadow-xl rounded flex items-center justify-center transition-all duration-300">
          <div className="text-center p-2">
            <FileText className="w-8 h-8 mx-auto mb-1 text-orange-600" />
            <div className="text-xs text-slate-700 font-bold">Full Page</div>
            {format.dimensions && (
              <div className="text-[10px] text-slate-500">{format.dimensions}</div>
            )}
          </div>
        </div>
      );
    }

    // Jacket Front
    if (name.includes('jacket') && name.includes('front')) {
      return (
        <div className="w-32 h-40 bg-gradient-to-br from-amber-400 to-yellow-500 border-4 border-yellow-600 shadow-xl rounded-lg flex items-center justify-center transition-all duration-300">
          <div className="text-center text-white px-2">
            <Award className="w-8 h-8 mx-auto mb-1" />
            <div className="font-bold text-xs">Jacket Front</div>
            <div className="text-[10px]">Premium Wrap</div>
          </div>
        </div>
      );
    }

    // Jacket Back
    if (name.includes('jacket') && name.includes('back')) {
      return (
        <div className="w-32 h-40 bg-gradient-to-br from-amber-300 to-yellow-400 border-4 border-yellow-500 shadow-xl rounded-lg flex items-center justify-center transition-all duration-300">
          <div className="text-center text-gray-800 px-2">
            <Star className="w-8 h-8 mx-auto mb-1" />
            <div className="font-bold text-xs">Jacket Back</div>
            <div className="text-[10px]">Back Cover</div>
          </div>
        </div>
      );
    }

    // Generic Jacket
    if (category.includes('jacket') || name.includes('jacket')) {
      return (
        <div className="w-32 h-40 bg-gradient-to-br from-amber-400 to-yellow-500 border-4 border-yellow-600 shadow-xl rounded-lg flex items-center justify-center transition-all duration-300">
          <div className="text-center text-white px-2">
            <Award className="w-8 h-8 mx-auto mb-1" />
            <div className="font-bold text-xs">{format.name || 'Jacket'}</div>
            <div className="text-[10px]">Premium</div>
          </div>
        </div>
      );
    }

    // Special formats
    if (category.includes('special') || category.includes('premium')) {
      return (
        <div className="w-32 h-36 bg-gradient-to-br from-purple-100 to-purple-200 border-4 border-purple-500 shadow-lg rounded-lg flex items-center justify-center transition-all duration-300">
          <div className="text-center px-2">
            <div className="text-3xl mb-1">✨</div>
            <div className="text-xs text-slate-900 font-bold">{format.name || 'Special'}</div>
            {format.dimensions && (
              <div className="text-[10px] text-slate-600">{format.dimensions}</div>
            )}
          </div>
        </div>
      );
    }

    // Bookmark
    if (name.includes('bookmark')) {
      return (
        <div className="w-16 h-40 bg-gradient-to-b from-violet-200 to-violet-300 border-3 border-violet-500 shadow-lg rounded flex items-center justify-center transition-all duration-300">
          <div className="text-center text-xs text-violet-800 px-1">
            <Bookmark className="w-5 h-5 mx-auto mb-1" />
            <div className="text-[10px]">Bookmark</div>
          </div>
        </div>
      );
    }

    // Default fallback
    return (
      <div className="w-28 h-36 bg-white border-4 border-slate-400 shadow-md rounded flex items-center justify-center transition-all duration-300">
        <div className="text-center p-2">
          <FileText className="w-6 h-6 mx-auto mb-1 text-slate-600" />
          <div className="text-xs text-slate-700 font-bold">{format.name || format.category}</div>
          {format.dimensions && (
            <div className="text-[10px] text-slate-500">{format.dimensions}</div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="w-full h-full flex items-center justify-center overflow-hidden">
      {renderPreview()}
    </div>
  );
};

export function DetailsDrawer({ open, onClose, newspaper }: DetailsDrawerProps) {
  // State
  const [selectedFormat, setSelectedFormat] = useState('');
  const [selectedPosition, setSelectedPosition] = useState('');
  const [selectedDays, setSelectedDays] = useState<string[]>([]);
  const [showCalendar, setShowCalendar] = useState(false);
  const [selectedDates, setSelectedDates] = useState<Date[]>([]);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [showQuoteModal, setShowQuoteModal] = useState(false);
  const [projectName, setProjectName] = useState('');
  const [adRequirements, setAdRequirements] = useState('');

  // Data states
  const [newspaperDetails, setNewspaperDetails] = useState<NewspaperDetails | null>(null);
  const [formats, setFormats] = useState<AdFormat[]>([]);
  const [positions, setPositions] = useState<AdPosition[]>([]);
  const [dailyPricing, setDailyPricing] = useState<AdDay[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Contexts
  const { addToSaved } = useSaved();
  const { addToCompare } = useCompare();
  const { addToCart } = useCart();

  // Load details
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

        // Parse ad_formats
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

            setFormats(parsedFormats);
            if (parsedFormats.length > 0 && !selectedFormat) {
              setSelectedFormat(parsedFormats[0].id);
            }
          } catch (error) {
            console.error('Error parsing formats:', error);
          }
        }

        // Parse ad_position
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
            if (parsedPositions.length > 0 && !selectedPosition) {
              setSelectedPosition(parsedPositions[0].id);
            }
          } catch (error) {
            console.error('Error parsing positions:', error);
          }
        }

        // Parse ad_day_pricing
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
            // Auto-select Monday by default
            if (parsedDays.length > 0 && selectedDays.length === 0) {
              const monday = parsedDays.find(d => d.day === 'Monday');
              if (monday) {
                setSelectedDays(['Monday']);
              } else {
                setSelectedDays([parsedDays[0].day]);
              }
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

  // Get selected data
  const selectedFormatData = formats.find((f) => f.id === selectedFormat);
  const selectedPositionData = positions.find((p) => p.id === selectedPosition);

  // ✅ FIXED: Helper to get format display name
  const getFormatDisplayName = (format: AdFormat): string => {
    // If format has a name, use it
    if (format.name && format.name.trim() !== '') {
      return format.name;
    }
    
    // Check if it's a custom format
    if (format.format_type === 'custom' || format.custom_dimensions?.length) {
      return 'Custom Dimensions';
    }
    
    return format.category || 'Standard Format';
  };

  // ✅ FIXED: Calculate total price for custom dimensions
  const calculateCustomDimensionsTotalPrice = (format: AdFormat): number => {
    if (!format.custom_dimensions || format.custom_dimensions.length === 0) {
      return 0;
    }
    // Sum all dimension prices (backend pre-calculates these)
    return format.custom_dimensions.reduce((total: number, dim: any) => {
      const dimPrice = typeof dim.price === 'string' ? parseFloat(dim.price) : (dim.price || 0);
      return total + dimPrice;
    }, 0);
  };

  // ✅ FIXED: Get format display price
  const getFormatDisplayPrice = (format: AdFormat): string => {
    if (format.format_type === 'custom' || format.custom_dimensions?.length) {
      const totalPrice = calculateCustomDimensionsTotalPrice(format);
      if (totalPrice === 0) {
        return `₹${format.price || 0}/sq cm`;
      }
      return `₹${Math.round(totalPrice).toLocaleString('en-IN')}`;
    } else {
      const price = parseFloat(String(format.price)) || 0;
      return `₹${Math.round(price).toLocaleString('en-IN')}`;
    }
  };

  // Group formats by category
  const formatsByCategory: Record<string, AdFormat[]> = {};
  formats.forEach((fmt) => {
    if (!formatsByCategory[fmt.category]) {
      formatsByCategory[fmt.category] = [];
    }
    formatsByCategory[fmt.category].push(fmt);
  });

  // ✅ FIXED: Calculate total price
  const calculateTotalPrice = () => {
    if (!selectedFormatData) return 0;
    let total = 0;
    
    // Different base price for custom vs standard formats
    let basePrice = 0;
    if (selectedFormatData.format_type === 'custom' || selectedFormatData.custom_dimensions?.length) {
      // For custom formats, sum all dimension prices
      basePrice = calculateCustomDimensionsTotalPrice(selectedFormatData);
    } else {
      // For standard formats, use price field
      basePrice = parseFloat(String(selectedFormatData.price)) || 0;
    }
    
    const positionMultiplier = parseFloat(String(selectedPositionData?.price_multiplier)) || 1;

    selectedDays.forEach((dayName) => {
      const dayPricing = dailyPricing.find((d) => d.day === dayName);
      const dayMultiplier = parseFloat(String(dayPricing?.price_multiplier)) || 1;
      total += basePrice * positionMultiplier * dayMultiplier;
    });

    return Math.round(total);
  };

  const totalPrice = calculateTotalPrice();

  // ✅ FIXED: Get day price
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
    const price = Math.round(basePrice * positionMultiplier * dayMultiplier);
    return { price, multiplier: dayMultiplier };
  };

  // Get short day name
  const getShortDayName = (dayName: string): string => {
    const dayMap: Record<string, string> = {
      'Monday': 'Mon', 'Tuesday': 'Tue', 'Wednesday': 'Wed', 'Thursday': 'Thu',
      'Friday': 'Fri', 'Saturday': 'Sat', 'Sunday': 'Sun',
      'Mon': 'Mon', 'Tue': 'Tue', 'Wed': 'Wed', 'Thu': 'Thu',
      'Fri': 'Fri', 'Sat': 'Sat', 'Sun': 'Sun',
    };
    return dayMap[dayName] || dayName.substring(0, 3);
  };

  // Handle day toggle
  const handleDayToggle = (dayName: string) => {
    setSelectedDays((prev) =>
      prev.includes(dayName) ? prev.filter((d) => d !== dayName) : [...prev, dayName]
    );
  };

  // Handle compare click
  const handleCompareClick = () => {
    if (newspaper) {
      addToCompare(newspaper as APINewsAgency);
      toast.success(`${newspaper.name} added to comparison`);
    }
  };

  // Handle save click
  const handleSaveClick = () => {
    if (newspaper) {
      addToSaved(newsAgencyToSavedMedia(newspaper));
      toast.success(`${newspaper.name} saved`);
    }
  };

  // ✅ FIXED: Handle add to cart
  const handleAddToCart = async () => {
    if (selectedDays.length === 0) {
      toast.error('Please select at least one day');
      return;
    }
    if (!selectedFormatData) {
      toast.error('Please select a format');
      return;
    }

    // ✅ FIXED: Use correct base price for cart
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
      format_display: getFormatDisplayName(selectedFormatData), // ✅ FIXED
      position: selectedPosition,
      position_id: selectedPosition,
      position_display: selectedPositionData?.name || 'Standard',
      selected_days: selectedDays.map(dayName => getShortDayName(dayName)),
      insertions: 1,
      base_price: basePrice, // ✅ FIXED
    });

    onClose();
  };

  // Handle quote request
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

  // Get base price and GST
  const baseAmount = totalPrice;
  const gstAmount = Math.round(baseAmount * 0.18);
  const totalWithGst = baseAmount + gstAmount;

  // Calendar helpers
  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const today = new Date();
  
  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();
    
    return { daysInMonth, startingDayOfWeek };
  };

  const { daysInMonth, startingDayOfWeek } = getDaysInMonth(currentMonth);

  const handlePrevMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));
  };

  const handleDateClick = (day: number) => {
    const clickedDate = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day);
    
    const isSelected = selectedDates.some(
      date => date.getDate() === day && 
              date.getMonth() === currentMonth.getMonth() && 
              date.getFullYear() === currentMonth.getFullYear()
    );

    if (isSelected) {
      setSelectedDates(selectedDates.filter(
        date => !(date.getDate() === day && 
                 date.getMonth() === currentMonth.getMonth() && 
                 date.getFullYear() === currentMonth.getFullYear())
      ));
    } else {
      setSelectedDates([...selectedDates, clickedDate]);
    }
  };

  const isDateSelected = (day: number) => {
    return selectedDates.some(
      date => date.getDate() === day && 
              date.getMonth() === currentMonth.getMonth() && 
              date.getFullYear() === currentMonth.getFullYear()
    );
  };

  const isToday = (day: number) => {
    return day === today.getDate() && 
           currentMonth.getMonth() === today.getMonth() && 
           currentMonth.getFullYear() === today.getFullYear();
  };

  return (
    <>
      <Sheet open={open} onOpenChange={onClose}>
        <SheetContent className="w-full sm:max-w-[960px] p-0 flex flex-col overflow-hidden">
          {/* Header */}
          <SheetHeader className="px-4 py-4 border-b border-slate-200 bg-white space-y-2">
            <div className="flex justify-between items-start gap-4">
              <div className="flex-1">
                <SheetTitle className="text-xl font-bold text-slate-900 mb-2">
                  {newspaperDetails?.name || newspaper.name}
                </SheetTitle>
                <SheetDescription className="sr-only">
                  View detailed advertising package information, customize ad formats, select positions, and add to cart
                </SheetDescription>
                
                {/* Info badges */}
                <div className="flex flex-wrap gap-2 mb-3">
                  <div className="inline-flex items-center gap-1.5 px-2 py-1 rounded bg-slate-50 border border-slate-200">
                    <Calendar className="w-3.5 h-3.5 text-slate-500" />
                    <span className="text-xs text-slate-700 font-medium">Est. 1930</span>
                  </div>
                  
                  <div className="inline-flex items-center gap-1.5 px-2 py-1 rounded bg-slate-50 border border-slate-200">
                    <Globe className="w-3.5 h-3.5 text-slate-500" />
                    <span className="text-xs text-slate-700 font-medium">{newspaperDetails?.language || newspaper.language || 'English, Hindi'}</span>
                  </div>

                  <div className="inline-flex items-center gap-1.5 px-2 py-1 rounded bg-slate-50 border border-slate-200">
                    <Clock className="w-3.5 h-3.5 text-slate-500" />
                    <span className="text-xs text-slate-700 font-medium">{newspaperDetails?.format || 'Daily'}</span>
                  </div>

                  <div className="inline-flex items-center gap-1.5 px-2 py-1 rounded bg-slate-50 border border-slate-200">
                    <Users className="w-3.5 h-3.5 text-slate-500" />
                    <span className="text-xs text-slate-700 font-medium">{newspaperDetails?.readership || newspaper.readership || '4.2M'} Readership</span>
                  </div>

                  <div className="inline-flex items-center gap-1.5 px-2 py-1 rounded bg-slate-50 border border-slate-200">
                    <NewspaperIcon className="w-3.5 h-3.5 text-slate-500" />
                    <span className="text-xs text-slate-700 font-medium">{newspaperDetails?.circulation || newspaper.circulation || '2.5L'} Circulation</span>
                  </div>
                </div>

                {/* Description */}
                <div className="pl-3 border-l-2 border-slate-300 py-1">
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {newspaperDetails?.description || newspaper.description || 'Leading national daily with strong readership across major metros. Premium positioning for brand visibility with verified circulation and ABC certified.'}
                  </p>
                </div>
              </div>

              <div className="flex gap-1 pt-1 flex-shrink-0">
                <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-500 hover:text-[#4880FF] hover:bg-[#4880FF]/10" onClick={handleCompareClick} title="Compare">
                  <GitCompare className="w-4 h-4" />
                </Button>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-500 hover:text-[#4880FF] hover:bg-[#4880FF]/10" onClick={handleSaveClick} title="Save to wishlist">
                  <Bookmark className="w-4 h-4" />
                </Button>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-500 hover:text-[#4880FF] hover:bg-[#4880FF]/10" title="Share">
                  <Share2 className="w-4 h-4" /> 
                </Button>
              </div>
            </div>
          </SheetHeader>

          {/* Body */}
          <div className="flex-1 overflow-hidden flex">
            {/* Left Sidebar */}
            <div className="w-[360px] border-r border-slate-200 flex flex-col overflow-hidden bg-white">
              <div className="px-4 py-3 border-b border-slate-200 bg-white flex-shrink-0">
                <h4 className="text-sm flex items-center gap-2.5 text-slate-900 font-semibold">
                  <div className="flex items-center justify-center w-6 h-6 rounded bg-[#4880FF]/10">
                    <Ruler className="w-3.5 h-3.5 text-[#4880FF]" />
                  </div>
                  Customize Ad
                </h4>
              </div>

              <ScrollArea className="flex-1 h-full bg-slate-50">
                <div className="p-4 space-y-4 pb-6">
                  {isLoading ? (
                    <div className="flex items-center justify-center py-12">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#4880FF]"></div>
                    </div>
                  ) : (
                    <>
                      {Object.entries(formatsByCategory).map(([category, categoryFormats]) => {
                        return (
                          <div key={category}>
                            <div className="text-sm font-semibold text-slate-900 mb-3 flex items-center gap-2">
                              <div className="w-1 h-4 bg-[#4880FF] rounded-full"></div>
                              {category}
                            </div>

                            <div className="space-y-1.5">
                              {categoryFormats.map((fmt) => {
                                const isSelected = selectedFormat === fmt.id;

                                return (
                                  <button
                                    key={fmt.id}
                                    onClick={() => setSelectedFormat(fmt.id)}
                                    className={`w-full text-left px-3 py-2.5 rounded-lg transition-all border ${
                                      isSelected
                                        ? 'bg-[#4880FF]/5 border-[#4880FF]/50 ring-1 ring-[#4880FF]/30 shadow-sm'
                                        : 'bg-white border-slate-200 hover:border-[#4880FF]/30 hover:bg-slate-50'
                                    }`}
                                  >
                                    <div className="flex justify-between items-start gap-2">
                                      <div className="flex-1 min-w-0">
                                        {/* ✅ FIXED: Format name display */}
                                        <div className={`text-xs font-medium mb-0.5 ${isSelected ? 'text-[#4880FF]' : 'text-slate-900'}`}>
                                          {getFormatDisplayName(fmt)}
                                        </div>
                                        {fmt.dimensions && (
                                          <div className={`text-[11px] ${isSelected ? 'text-[#4880FF]/80' : 'text-slate-600'}`}>
                                            {fmt.dimensions}
                                          </div>
                                        )}
                                        {fmt.area_sq_cm && (
                                          <div className={`text-[11px] ${isSelected ? 'text-[#4880FF]/80' : 'text-slate-600'}`}>
                                            {fmt.area_sq_cm} sq cm
                                          </div>
                                        )}
                                        {/* ✅ FIXED: Show custom dimensions count */}
                                        {(fmt.format_type === 'custom' || fmt.custom_dimensions?.length) && (
                                          <div className={`text-[11px] ${isSelected ? 'text-[#4880FF]/80' : 'text-slate-600'}`}>
                                            {fmt.custom_dimensions?.length || 0} custom sizes
                                          </div>
                                        )}
                                      </div>
                                      {/* ✅ FIXED: Price display */}
                                      <div className={`text-xs font-semibold text-right flex-shrink-0 ${isSelected ? 'text-[#4880FF]' : 'text-slate-900'}`}>
                                        {getFormatDisplayPrice(fmt)}
                                      </div>
                                    </div>
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}

                      {formats.length === 0 && (
                        <div className="text-center py-8 text-xs text-slate-500">
                          No formats available
                        </div>
                      )}
                    </>
                  )}
                </div>
              </ScrollArea>
            </div>

            {/* Right Content */}
            <div className="flex-1 overflow-y-auto bg-white">
              <ScrollArea className="h-full">
                <div className="p-5 space-y-5 bg-slate-50 min-h-full">
                  {isLoading ? (
                    <div className="flex items-center justify-center py-16">
                      <div className="text-center">
                        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#4880FF] mx-auto mb-3"></div>
                        <p className="text-sm text-slate-600">Loading details...</p>
                      </div>
                    </div>
                  ) : (
                    <>
                      {/* Preview Card - Dynamic based on selected format */}
                      <div className="h-[200px] border border-slate-200 bg-gradient-to-br from-slate-50 to-white rounded-lg flex items-center justify-center p-6 shadow-sm">
                        <AdFormatPreview format={selectedFormatData} />
                      </div>

                      {/* Position & Days Grid */}
                      <div className="grid grid-cols-2 gap-4">
                        {/* Position */}
                        <div>
                          <div className="text-sm font-semibold text-slate-900 mb-3 flex items-center gap-2">
                            <div className="w-1 h-4 bg-[#4880FF] rounded-full"></div>
                            Position
                          </div>
                          <div className="space-y-1.5">
                            {positions.map((pos) => {
                              const isSelected = selectedPosition === pos.id;
                              const multiplierPercent = Math.round(((parseFloat(String(pos.price_multiplier)) || 1) - 1) * 100);
                              return (
                                <label
                                  key={pos.id}
                                  className={`flex items-center justify-between p-2.5 rounded-lg border cursor-pointer transition-all ${
                                    isSelected
                                      ? 'bg-[#4880FF]/5 border-[#4880FF]/50 ring-1 ring-[#4880FF]/30 shadow-sm'
                                      : 'bg-white border-slate-200 hover:border-[#4880FF]/30 hover:bg-slate-50'
                                  }`}
                                >
                                  <div className="flex items-center gap-2">
                                    <input
                                      type="radio"
                                      checked={isSelected}
                                      onChange={() => setSelectedPosition(pos.id)}
                                      className="w-3.5 h-3.5 text-[#4880FF]"
                                    />
                                    <span className={`text-xs font-medium ${isSelected ? 'text-[#4880FF]' : 'text-slate-900'}`}>
                                      {pos.name}
                                    </span>
                                  </div>
                                  <span className="text-[10px] font-semibold text-slate-600">
                                    +{multiplierPercent}%
                                  </span>
                                </label>
                              );
                            })}
                          </div>
                        </div>

                        {/* Days */}
                        <div>
                          <div className="text-sm font-semibold text-slate-900 mb-3 flex items-center gap-2">
                            <div className="w-1 h-4 bg-[#4880FF] rounded-full"></div>
                            Select Days ({selectedDays.length})
                          </div>
                          <div className="space-y-2">
                            {dailyPricing.length > 0 ? (
                              dailyPricing.map((dayData) => {
                                const { price } = getDayPrice(dayData.day);
                                const isSelected = selectedDays.includes(dayData.day);

                                return (
                                  <label
                                    key={dayData.id}
                                    className={`flex items-center justify-between px-3 py-2.5 rounded-lg border-2 cursor-pointer transition-all ${
                                      isSelected
                                        ? 'bg-[#4880FF]/5 border-[#4880FF] shadow-sm'
                                        : 'bg-white border-slate-200 hover:border-slate-300'
                                    }`}
                                  >
                                    <div className="flex items-center gap-2.5">
                                      <input
                                        type="checkbox"
                                        checked={isSelected}
                                        onChange={() => handleDayToggle(dayData.day)}
                                        className="w-4 h-4 text-[#4880FF] border-slate-300 rounded focus:ring-[#4880FF] focus:ring-2"
                                      />
                                      <span className={`text-xs font-semibold ${isSelected ? 'text-[#4880FF]' : 'text-slate-900'}`}>
                                        {dayData.day}
                                      </span>
                                    </div>
                                    {/* ✅ FIXED: Price display */}
                                    <span className={`text-xs font-bold ${isSelected ? 'text-[#4880FF]' : 'text-slate-900'}`}>
                                      ₹{Math.round(price).toLocaleString('en-IN')}
                                    </span>
                                  </label>
                                );
                              })
                            ) : (
                              <div className="text-center py-4 text-xs text-slate-500">
                                No days available
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Calendar Section */}
                      <div>
                        <Button
                          onClick={() => setShowCalendar(true)}
                          variant="outline"
                          className="w-full flex items-center justify-between border-slate-200 hover:border-slate-300"
                        >
                          <div className="flex items-center gap-2">
                            <Calendar className="w-4 h-4 text-slate-400" />
                            <span className="text-xs font-semibold text-slate-900">Check Availability</span>
                          </div>
                          <span className="text-[10px] font-medium text-amber-600 bg-amber-50 px-2 py-1 rounded">Coming Soon</span>
                        </Button>
                      </div>

                      {/* Price Summary Card */}
                      {selectedDays.length > 0 && selectedFormatData && (
                        <div className="bg-gradient-to-br from-[#4880FF]/5 to-[#4880FF]/10 border-2 border-[#4880FF]/30 rounded-xl p-4 shadow-sm">
                          <div className="flex items-center gap-2 mb-3 flex-wrap">
                            {/* ✅ FIXED: Format display name */}
                            <span className="inline-flex items-center px-2.5 py-1 bg-white/80 text-[#4880FF] text-[10px] font-bold rounded-md border border-[#4880FF]/20 shadow-sm">
                              {getFormatDisplayName(selectedFormatData)}
                            </span>
                            <span className="inline-flex items-center px-2.5 py-1 bg-white/80 text-[#4880FF] text-[10px] font-bold rounded-md border border-[#4880FF]/20 shadow-sm">
                              {selectedPositionData?.name || 'Main'}
                            </span>
                            <span className="inline-flex items-center px-2.5 py-1 bg-white/80 text-[#4880FF] text-[10px] font-bold rounded-md border border-[#4880FF]/20 shadow-sm">
                              {selectedDays.length} {selectedDays.length === 1 ? 'day' : 'days'}
                            </span>
                          </div>

                          <div className="space-y-2">
                            <div className="flex justify-between items-center">
                              <span className="text-xs text-slate-700 font-medium">Base Amount</span>
                              <span className="text-sm font-semibold text-slate-900">₹{baseAmount.toLocaleString('en-IN')}</span>
                            </div>
                            <div className="flex justify-between items-center">
                              <span className="text-xs text-slate-700 font-medium">GST (18%)</span>
                              <span className="text-sm font-semibold text-slate-900">₹{gstAmount.toLocaleString('en-IN')}</span>
                            </div>
                            <div className="h-px bg-[#4880FF]/30 my-2"></div>
                            <div className="flex justify-between items-center pt-1">
                              <span className="text-xs font-bold text-slate-800 uppercase tracking-wide">Total Pay</span>
                              <div className="text-right">
                                <div className="text-2xl font-bold text-[#4880FF]">₹{totalWithGst.toLocaleString('en-IN')}</div>
                                <div className="text-[9px] text-slate-600 font-medium">Inc. of all taxes</div>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Action Buttons */}
                      <div className="flex items-center gap-3">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button 
                              variant="outline" 
                              className="flex-1 h-11 border-2 border-slate-300 hover:border-[#4880FF] text-slate-900 hover:bg-slate-50 font-semibold text-sm gap-2"
                            >
                              <span className="text-lg">+</span>
                              Add to Budget List
                              <ChevronDown className="w-4 h-4 ml-auto" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="start" className="w-56">
                            <DropdownMenuItem className="cursor-pointer font-medium">
                              Budget List 1
                            </DropdownMenuItem>
                            <DropdownMenuItem className="cursor-pointer font-medium">
                              Budget List 2
                            </DropdownMenuItem>
                            <DropdownMenuItem className="cursor-pointer font-medium">
                              Budget List 3
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>

                        <Button
                          onClick={handleAddToCart}
                          disabled={!selectedFormatData || selectedDays.length === 0}
                          className="flex-1 h-11 bg-[#4880FF] text-white hover:bg-[#4880FF]/90 font-bold text-sm shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          Book Now • ₹{totalWithGst.toLocaleString('en-IN')}
                        </Button>
                      </div>

                      {/* Request Quote Link */}
                      <div className="text-center pt-1">
                        <span className="text-xs text-slate-600">Need a custom ad? </span>
                        <button 
                          onClick={() => setShowQuoteModal(true)}
                          className="text-xs text-[#4880FF] font-semibold hover:underline transition-colors"
                        >
                          Request Quote
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </ScrollArea>
            </div>
          </div>
        </SheetContent>
      </Sheet>

      {/* Calendar Modal - Coming Soon */}
      <Dialog open={showCalendar} onOpenChange={setShowCalendar}>
        <DialogContent className="sm:max-w-[420px]">
          <DialogHeader>
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#4880FF]" />
              <DialogTitle className="text-sm font-bold text-slate-900">Advance Booking Calendar</DialogTitle>
            </div>
            <DialogDescription className="sr-only">
              Calendar feature coming soon
            </DialogDescription>
          </DialogHeader>

          {/* Coming Soon Content */}
          <div className="py-12 px-6 text-center">
            <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Calendar className="w-8 h-8 text-amber-600" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">Coming Soon</h3>
            <p className="text-sm text-slate-600 leading-relaxed mb-6">
              The advance booking calendar feature is currently under development. You can still proceed with booking by selecting your preferred days above.
            </p>
            <Button
              onClick={() => setShowCalendar(false)}
              className="bg-[#4880FF] text-white hover:bg-[#4880FF]/90 font-semibold px-6"
            >
              Got it
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Request Quote Modal */}
      <Dialog open={showQuoteModal} onOpenChange={setShowQuoteModal}>
        <DialogContent className="sm:max-w-[420px]">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-slate-900">Request Custom Quote</DialogTitle>
            <DialogDescription className="text-sm text-slate-600 mt-1">
              Fill in your project details and we&apos;ll get back to you shortly.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div>
              <label className="text-sm font-semibold text-slate-900 mb-2 block">
                Project/Film Name
              </label>
              <input
                type="text"
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                placeholder="Enter your project or film name"
                className="w-full px-3.5 py-2.5 border-2 border-slate-200 rounded-lg text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#4880FF]/30 focus:border-[#4880FF] transition-colors"
              />
            </div>

            <div>
              <label className="text-sm font-semibold text-slate-900 mb-2 block">
                Ad Requirements
              </label>
              <textarea
                value={adRequirements}
                onChange={(e) => setAdRequirements(e.target.value)}
                placeholder="Describe your advertisement requirements"
                rows={5}
                className="w-full px-3.5 py-2.5 border-2 border-slate-200 rounded-lg text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#4880FF]/30 focus:border-[#4880FF] resize-none transition-colors"
              />
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <Button
              onClick={() => {
                setShowQuoteModal(false);
                setProjectName('');
                setAdRequirements('');
              }}
              variant="outline"
              className="flex-1 h-10 border-2 font-semibold"
            >
              Cancel
            </Button>
            <Button
              onClick={handleQuoteRequest}
              className="flex-1 h-10 bg-[#4880FF] text-white hover:bg-[#4880FF]/90 font-semibold shadow-md"
            >
              Submit Request
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
