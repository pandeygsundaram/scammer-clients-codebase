'use client';

import { X, Bookmark, GitCompare, Calendar, ChevronLeft, ChevronRight, Share2 } from 'lucide-react';
import { newsAgencyAPI, NewsAgency as APINewsAgency } from '@/lib/api/newsAgency';
import { NewsAgency, NewspaperDetails, AdFormat, AdPosition, AdDay, newsAgencyToSavedMedia } from '@/types/newspaper';
import { useEffect, useState } from 'react';
import { useSaved } from '@/contexts/SavedContext';
import { useCompare } from '@/contexts/CompareContext';
import { useCart } from '@/contexts/CartContext';
import toast from 'react-hot-toast';

interface DetailsDrawerProps {
  open: boolean;
  onClose: () => void;
  newspaper: NewsAgency | null;
}

export function DetailsDrawer({ open, onClose, newspaper }: DetailsDrawerProps) {
  // State
  const [selectedFormat, setSelectedFormat] = useState('');
  const [selectedPosition, setSelectedPosition] = useState('');
  const [selectedDays, setSelectedDays] = useState<string[]>([]);
  const [showCalendar, setShowCalendar] = useState(false);
  const [selectedDates, setSelectedDates] = useState<Date[]>([]);
  const [currentMonth, setCurrentMonth] = useState(new Date());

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

  // Get color based on category
  const getCategoryColor = (category: string) => {
    const cat = category.toLowerCase();
    if (cat.includes('custom')) {
      return {
        border: 'border-gray-300',
        bg: 'bg-white',
        selectedBg: 'bg-blue-50',
        selectedBorder: 'border-blue-400',
        text: 'text-gray-700',
        selectedText: 'text-blue-600',
        previewBorder: 'border-blue-500',
        previewBg: 'bg-blue-50',
        previewIcon: '📐'
      };
    }
    if (cat.includes('quarter') || cat.includes('half') || cat.includes('full')) {
      return {
        border: 'border-gray-300',
        bg: 'bg-white',
        selectedBg: 'bg-blue-50',
        selectedBorder: 'border-blue-400',
        text: 'text-gray-700',
        selectedText: 'text-blue-600',
        previewBorder: 'border-orange-500',
        previewBg: 'bg-white',
        previewIcon: '📄'
      };
    }
    if (cat.includes('jacket')) {
      return {
        border: 'border-gray-300',
        bg: 'bg-white',
        selectedBg: 'bg-blue-50',
        selectedBorder: 'border-blue-400',
        text: 'text-gray-700',
        selectedText: 'text-blue-600',
        previewBorder: 'border-yellow-500',
        previewBg: 'bg-yellow-400',
        previewIcon: '⭐'
      };
    }
    if (cat.includes('special')) {
      return {
        border: 'border-gray-300',
        bg: 'bg-white',
        selectedBg: 'bg-blue-50',
        selectedBorder: 'border-blue-400',
        text: 'text-gray-700',
        selectedText: 'text-blue-600',
        previewBorder: 'border-purple-500',
        previewBg: 'bg-purple-50',
        previewIcon: '✨'
      };
    }
    return {
      border: 'border-gray-300',
      bg: 'bg-white',
      selectedBg: 'bg-blue-50',
      selectedBorder: 'border-blue-400',
      text: 'text-gray-700',
      selectedText: 'text-blue-600',
      previewBorder: 'border-gray-500',
      previewBg: 'bg-gray-50',
      previewIcon: '📰'
    };
  };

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

  // Body scroll control
  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [open]);

  if (!open || !newspaper) return null;

  // Get selected data
  const selectedFormatData = formats.find((f) => f.id === selectedFormat);
  const selectedPositionData = positions.find((p) => p.id === selectedPosition);

  // Group formats by category
  const formatsByCategory: Record<string, AdFormat[]> = {};
  formats.forEach((fmt) => {
    if (!formatsByCategory[fmt.category]) {
      formatsByCategory[fmt.category] = [];
    }
    formatsByCategory[fmt.category].push(fmt);
  });

  // Calculate total price
  const calculateTotalPrice = () => {
    if (!selectedFormatData) return 0;
    let total = 0;
    const basePrice = parseFloat(String(selectedFormatData.price)) || 0;
    const positionMultiplier = parseFloat(String(selectedPositionData?.price_multiplier)) || 1;

    selectedDays.forEach((dayName) => {
      const dayPricing = dailyPricing.find((d) => d.day === dayName);
      const dayMultiplier = parseFloat(String(dayPricing?.price_multiplier)) || 1;
      total += basePrice * positionMultiplier * dayMultiplier;
    });

    return Math.round(total);
  };

  const totalPrice = calculateTotalPrice();

  // Get day price
  const getDayPrice = (dayName: string) => {
    if (!selectedFormatData) return { price: 0, multiplier: 1 };
    const basePrice = parseFloat(String(selectedFormatData.price)) || 0;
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

  // Handle add to cart
  const handleAddToCart = async () => {
    if (selectedDays.length === 0) {
      toast.error('Please select at least one day');
      return;
    }
    if (!selectedFormatData) {
      toast.error('Please select a format');
      return;
    }

    await addToCart({
      newspaper_id: newspaper.id,
      newspaper_name: newspaper.name,
      newspaper_description: newspaper.description,
      format: selectedFormat,
      format_id: selectedFormat,
      format_display: selectedFormatData.name || selectedFormatData.category,
      position: selectedPosition,
      position_id: selectedPosition,
      position_display: selectedPositionData?.name || 'Standard',
      selected_days: selectedDays.map(dayName => getShortDayName(dayName)),
      insertions: 1,
      base_price: parseFloat(String(selectedFormatData.price)) || 0,
    });

    onClose();
  };

  // Get base price and GST
  const baseAmount = totalPrice;
  const gstAmount = Math.round(baseAmount * 0.18);
  const totalWithGst = baseAmount + gstAmount;

  // Get selected format color
  const selectedCategoryColor = selectedFormatData
    ? getCategoryColor(selectedFormatData.category)
    : getCategoryColor('default');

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
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black/60 z-50" onClick={onClose} />

      {/* Drawer */}
      <div className="fixed inset-y-0 right-0 w-full sm:w-[520px] lg:w-[900px] bg-white z-50 flex flex-col shadow-2xl">
        {/* Header */}
        {/* Header */}
<div className="border-b border-gray-200 bg-white px-6 py-4">
  <div className="flex items-start justify-between mb-2">
    <div className="flex-1 pr-4">
      <h1 className="text-xl font-bold text-gray-900 mb-2">
        {newspaperDetails?.name || newspaper.name}
      </h1>
      {/* ✅ ADDED: Description - Same as NewsCard */}
      <p className="text-sm text-gray-600 dark:text-muted-foreground mb-3 leading-relaxed">
        {newspaperDetails?.description || newspaper.description || 'Leading national daily with strong readership across major metros. Premium positioning for brand visibility with verified circulation and ABC certified.'}
      </p>
    </div>
    <div className="flex items-center gap-1 flex-shrink-0">
      <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
        <Share2 className="w-4 h-4 text-gray-600" />
      </button>
      <button 
        onClick={handleSaveClick}
        className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
      >
        <Bookmark className="w-4 h-4 text-gray-600" />
      </button>
      <button 
        onClick={handleCompareClick}
        className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
      >
        <GitCompare className="w-4 h-4 text-gray-600" />
      </button>
      <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
        <X className="w-4 h-4 text-gray-600" />
      </button>
    </div>
  </div>

  {/* Info badges */}

          {/* Info badges */}
          <div className="flex items-center gap-2 flex-wrap text-xs text-gray-600 mb-2">
            <span className="flex items-center gap-1 px-2 py-1 bg-gray-50 rounded border border-gray-200">
              📅 Est. 1930
            </span>
            <span className="flex items-center gap-1 px-2 py-1 bg-gray-50 rounded border border-gray-200">
              🌐 {newspaperDetails?.language || newspaper.language || 'English, Hindi'}
            </span>
            <span className="flex items-center gap-1 px-2 py-1 bg-gray-50 rounded border border-gray-200">
              ⏰ {newspaperDetails?.format || 'Daily'}
            </span>
            <span className="flex items-center gap-1 px-2 py-1 bg-gray-50 rounded border border-gray-200">
              👥 {newspaperDetails?.readership || newspaper.readership || '4.2M'} Readership
            </span>
            <span className="flex items-center gap-1 px-2 py-1 bg-gray-50 rounded border border-gray-200">
              📰 {newspaperDetails?.circulation || newspaper.circulation || '2.5L'} Circulation
            </span>
          </div>

          {/* Description */}
          {/* <p className="text-xs text-gray-600 leading-relaxed">
            {newspaperDetails?.description || newspaper.description || 'Leading national daily with strong readership across major metros. Premium positioning for brand visibility with verified circulation and ABC certified. Ideal for corporate announcements, product launches, and mass-market campaigns.'}
          </p> */}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-hidden flex">
          {/* Left Sidebar */}
          <div className="w-[340px] border-r border-gray-200 bg-white overflow-y-auto">
            <div className="p-4">
              <div className="flex items-center gap-2 mb-4">
                <span className="text-blue-600 text-base">🔧</span>
                <span className="text-sm font-bold text-gray-900">Customize Ad</span>
              </div>

              {isLoading ? (
                <div className="flex items-center justify-center py-12">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                </div>
              ) : (
                <>
                  {Object.entries(formatsByCategory).map(([category, categoryFormats]) => {
                    return (
                      <div key={category} className="mb-4">
                        <div className="mb-2">
                          <h4 className="text-xs font-bold text-gray-700">{category}</h4>
                        </div>

                        <div className="space-y-2">
                          {categoryFormats.map((fmt) => {
                            const isSelected = selectedFormat === fmt.id;
                            const formatPrice = parseFloat(String(fmt.price));
                            const colors = getCategoryColor(fmt.category);

                            return (
                              <button
                                key={fmt.id}
                                onClick={() => setSelectedFormat(fmt.id)}
                                className={`w-full p-2.5 rounded-lg text-left transition-all border-2 ${
                                  isSelected
                                    ? `${colors.selectedBg} ${colors.selectedBorder} shadow-sm`
                                    : `${colors.bg} ${colors.border} hover:border-gray-400`
                                }`}
                              >
                                <div className="flex justify-between items-start mb-0.5">
                                  <span className={`text-xs font-semibold ${isSelected ? colors.selectedText : colors.text}`}>
                                    {fmt.name}
                                  </span>
                                  <span className={`text-xs font-bold ${isSelected ? colors.selectedText : 'text-gray-900'}`}>
                                    ₹{formatPrice.toLocaleString('en-IN')}
                                  </span>
                                </div>
                                {fmt.dimensions && (
                                  <div className="text-[10px] text-gray-500">
                                    {fmt.dimensions}
                                  </div>
                                )}
                                {fmt.area_sq_cm && (
                                  <div className="text-[10px] text-gray-500">
                                    {fmt.area_sq_cm} sq cm
                                  </div>
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}

                  {formats.length === 0 && (
                    <div className="text-center py-8 text-xs text-gray-500">
                      No formats available
                    </div>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Right Content */}
          <div className="flex-1 overflow-y-auto bg-white">
            <div className="p-5">
              {isLoading ? (
                <div className="flex items-center justify-center py-16">
                  <div className="text-center">
                    <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600 mx-auto mb-3"></div>
                    <p className="text-sm text-gray-600">Loading details...</p>
                  </div>
                </div>
              ) : (
                <>
                  {/* Preview Card */}
                  <div className="p-6 mb-5 flex items-center justify-center min-h-[180px]">
                    <div className="text-center">
                      <div className={`w-28 h-36 ${selectedCategoryColor.previewBg} border-4 ${selectedCategoryColor.previewBorder} rounded-lg mx-auto mb-2 flex items-center justify-center shadow-md`}>
                        <div className="text-center p-3">
                          <div className="text-3xl mb-1.5 text-orange-500">{selectedCategoryColor.previewIcon}</div>
                          <div className="text-xs font-bold text-gray-900 mb-0.5">
                            {selectedFormatData?.name || 'Select Format'}
                          </div>
                          {selectedFormatData?.dimensions && (
                            <div className="text-[9px] text-gray-600">{selectedFormatData.dimensions}</div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Position & Days Grid */}
                  <div className="grid grid-cols-2 gap-4 mb-5">
                    {/* Position */}
                    <div>
                      <div className="flex items-center gap-1.5 mb-2 px-0.5">
                        <div className="w-1 h-3 bg-blue-600 rounded-full"></div>
                        <h4 className="text-xs font-bold text-gray-900">Position</h4>
                      </div>
                      <div className="space-y-1.5">
                        {positions.map((pos) => {
                          const isSelected = selectedPosition === pos.id;
                          return (
                            <label
                              key={pos.id}
                              className={`flex items-center justify-between p-2.5 rounded-lg border-2 cursor-pointer transition-all ${
                                isSelected
                                  ? 'bg-white border-blue-500 shadow-sm'
                                  : 'bg-white border-gray-200 hover:border-gray-300'
                              }`}
                            >
                              <div className="flex items-center gap-2">
                                <input
                                  type="radio"
                                  checked={isSelected}
                                  onChange={() => setSelectedPosition(pos.id)}
                                  className="w-3.5 h-3.5 text-blue-600"
                                />
                                <span className="text-xs font-medium text-gray-900">{pos.name}</span>
                              </div>
                              <span className="text-[10px] font-semibold text-gray-600">+{pos.price_multiplier}%</span>
                            </label>
                          );
                        })}
                      </div>
                    </div>

                    {/* Days */}
                    <div>
                      <div className="flex items-center justify-between mb-2 px-0.5">
                        <div className="flex items-center gap-1.5">
                          <div className="w-1 h-3 bg-blue-600 rounded-full"></div>
                          <h4 className="text-xs font-bold text-gray-900">Select Days ({selectedDays.length})</h4>
                        </div>
                        <button className="text-[10px] text-blue-600 font-semibold">ℹ️</button>
                      </div>
                      <div className="space-y-1.5">
                        {dailyPricing.length > 0 ? (
                          dailyPricing.map((dayData) => {
                            const { price, multiplier } = getDayPrice(dayData.day);
                            const isSelected = selectedDays.includes(dayData.day);
                            const formattedPrice = (price / 1000).toFixed(0);

                            return (
                              <label
                                key={dayData.id}
                                className={`flex items-center justify-between p-2.5 rounded-lg border-2 cursor-pointer transition-all ${
                                  isSelected
                                    ? 'bg-blue-50 border-blue-500 shadow-sm'
                                    : 'bg-white border-gray-200 hover:border-gray-300'
                                }`}
                              >
                                <div className="flex items-center gap-2">
                                  <input
                                    type="checkbox"
                                    checked={isSelected}
                                    onChange={() => handleDayToggle(dayData.day)}
                                    className="w-3.5 h-3.5 text-blue-600 rounded"
                                  />
                                  <span className={`text-xs font-medium ${isSelected ? 'text-blue-900' : 'text-gray-900'}`}>
                                    {dayData.day}
                                  </span>
                                </div>
                                <span className={`text-xs font-bold ${isSelected ? 'text-blue-600' : 'text-gray-900'}`}>
                                  ₹{formattedPrice}k
                                </span>
                              </label>
                            );
                          })
                        ) : (
                          <div className="text-center py-4 text-xs text-gray-500">
                            No days available
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Calendar Section */}
                  <div className="mb-5">
                    <button
                      onClick={() => setShowCalendar(!showCalendar)}
                      className="w-full flex items-center justify-between p-3 bg-white border-2 border-gray-200 rounded-lg hover:border-gray-300 transition-colors"
                    >
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-blue-600" />
                        <span className="text-xs font-semibold text-gray-900">Check Availability</span>
                      </div>
                      <span className="text-[10px] font-medium text-blue-600">View Calendar</span>
                    </button>
                  </div>

                  {/* Price Summary Card */}
                  {selectedDays.length > 0 && selectedFormatData && (
                    <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-4 mb-4">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="px-2 py-0.5 bg-blue-100 text-blue-600 text-[10px] font-bold rounded">
                          {selectedFormatData.name}
                        </span>
                        <span className="px-2 py-0.5 bg-blue-100 text-blue-600 text-[10px] font-bold rounded">
                          {selectedPositionData?.name || 'Main'}
                        </span>
                        <span className="px-2 py-0.5 bg-blue-100 text-blue-600 text-[10px] font-bold rounded">
                          {selectedDays.length} day
                        </span>
                      </div>

                      <div className="space-y-1.5 mb-2">
                        <div className="flex justify-between text-xs">
                          <span className="text-gray-700">Base Amount</span>
                          <span className="font-semibold text-gray-900">₹{baseAmount.toLocaleString('en-IN')}</span>
                        </div>
                        <div className="flex justify-between text-xs">
                          <span className="text-gray-700">GST (18%)</span>
                          <span className="font-semibold text-gray-900">₹{gstAmount.toLocaleString('en-IN')}</span>
                        </div>
                        <div className="h-px bg-blue-200 my-1.5"></div>
                        <div className="flex justify-between items-baseline">
                          <span className="text-[10px] font-semibold text-gray-700 uppercase">Total Pay</span>
                          <div className="text-right">
                            <div className="text-xl font-bold text-blue-600">₹{totalWithGst.toLocaleString('en-IN')}</div>
                            <div className="text-[9px] text-gray-600">Inc. of all taxes</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="flex items-center gap-2">
                    <button className="flex-1 px-3 py-2.5 bg-white border-2 border-gray-300 rounded-lg text-xs font-semibold text-gray-700 hover:bg-gray-50 transition-colors flex items-center justify-center gap-1.5">
                      <span className="text-base">+</span>
                      Add to Budget List
                    </button>
                    <button
                      onClick={handleAddToCart}
                      disabled={!selectedFormatData || selectedDays.length === 0}
                      className="flex-1 px-3 py-2.5 bg-blue-600 text-white rounded-lg text-xs font-bold hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-md"
                    >
                      Book Now • ₹{totalWithGst.toLocaleString('en-IN')}
                    </button>
                  </div>

                  {/* Need Custom Ads Link */}
                  <div className="text-center mt-3">
                    <span className="text-[10px] text-gray-600">Need a custom Ads? </span>
                    <button className="text-[10px] text-blue-600 font-semibold hover:underline">
                      Request Quote
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Calendar Popup Modal */}
      {showCalendar && (
        <>
          <div className="fixed inset-0 bg-black/40 z-[60]" onClick={() => setShowCalendar(false)} />
          <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[420px] bg-white rounded-xl shadow-2xl z-[70] p-5">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-blue-600" />
                <h3 className="text-sm font-bold text-gray-900">Advance Booking Calendar</h3>
              </div>
              <button onClick={() => setShowCalendar(false)} className="p-1 hover:bg-gray-100 rounded-lg">
                <X className="w-4 h-4 text-gray-600" />
              </button>
            </div>

            {/* Month Navigation */}
            <div className="flex items-center justify-between mb-4">
              <button onClick={handlePrevMonth} className="p-1.5 hover:bg-gray-100 rounded-lg">
                <ChevronLeft className="w-4 h-4 text-gray-600" />
              </button>
              <span className="text-sm font-bold text-gray-900">
                {monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear()}
              </span>
              <button onClick={handleNextMonth} className="p-1.5 hover:bg-gray-100 rounded-lg">
                <ChevronRight className="w-4 h-4 text-gray-600" />
              </button>
            </div>

            {/* Weekday Headers */}
            <div className="grid grid-cols-7 gap-1.5 mb-2">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
                <div key={day} className="text-center text-[10px] font-semibold text-gray-600 py-1">
                  {day}
                </div>
              ))}
            </div>

            {/* Calendar Grid */}
            <div className="grid grid-cols-7 gap-1.5">
              {/* Empty cells for offset */}
              {[...Array(startingDayOfWeek)].map((_, i) => (
                <div key={`empty-${i}`} className="aspect-square" />
              ))}

              {/* Days */}
              {[...Array(daysInMonth)].map((_, i) => {
                const day = i + 1;
                const selected = isDateSelected(day);
                const todayDate = isToday(day);

                return (
                  <button
                    key={day}
                    onClick={() => handleDateClick(day)}
                    className={`aspect-square flex flex-col items-center justify-center rounded-lg text-xs font-medium transition-all ${
                      selected
                        ? 'bg-blue-600 text-white shadow-md'
                        : todayDate
                        ? 'bg-blue-50 text-blue-600 border-2 border-blue-600 font-bold'
                        : 'hover:bg-gray-100 text-gray-700'
                    }`}
                  >
                    <span>{day}</span>
                  </button>
                );
              })}
            </div>

            {/* Legend */}
            <div className="flex items-center gap-3 mt-4 pt-3 border-t border-gray-200 text-[10px]">
              <div className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full bg-white border-2 border-gray-300"></div>
                <span className="text-gray-600">Available</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full bg-blue-50 border-2 border-blue-600"></div>
                <span className="text-gray-600">Today</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full bg-blue-600"></div>
                <span className="text-gray-600">Selected</span>
              </div>
            </div>
          </div>
        </>
      )}
    </>
  );
}