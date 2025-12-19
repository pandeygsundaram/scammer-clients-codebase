'use client';

import { X, Bookmark, GitCompare, Calendar, ChevronLeft, ChevronRight, ChevronDown } from 'lucide-react';
import { NewsAgency, newsAgencyAPI } from '@/lib/api/newsAgency';
import { newsAgencyToSavedMedia } from '@/types/newspaper';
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

// Types
interface AdFormat {
  id: string;
  name: string;
  category: string;
  dimensions?: string;
  area_sq_cm?: string | number;
  price: string | number;
  format_type?: string;
  custom_dimensions?: any[];
}

interface AdPosition {
  id: string;
  name: string;
  price_multiplier: string | number;
}

interface AdDay {
  id: string;
  day: string;
  price_multiplier: string | number;
}

interface NewspaperDetails {
  id?: string;
  name?: string;
  description?: string;
  language?: string;
  format?: string;
  circulation?: string;
  readership?: string;
  location?: string;
  ad_formats?: Record<string, AdFormat[]> | string;
  ad_position?: AdPosition[] | string;
  ad_day_pricing?: AdDay[] | string;
}

// Unique colors for each ad format (cycle through these)
const formatColors = [
  {
    bg: 'bg-blue-50',
    border: 'border-blue-300',
    text: 'text-blue-900',
    selectedBg: 'bg-blue-500',
    selectedBorder: 'border-blue-500',
    selectedText: 'text-white'
  },
  {
    bg: 'bg-cyan-50',
    border: 'border-cyan-300',
    text: 'text-cyan-900',
    selectedBg: 'bg-cyan-500',
    selectedBorder: 'border-cyan-500',
    selectedText: 'text-white'
  },
  {
    bg: 'bg-teal-50',
    border: 'border-teal-300',
    text: 'text-teal-900',
    selectedBg: 'bg-teal-500',
    selectedBorder: 'border-teal-500',
    selectedText: 'text-white'
  },
  {
    bg: 'bg-green-50',
    border: 'border-green-300',
    text: 'text-green-900',
    selectedBg: 'bg-green-500',
    selectedBorder: 'border-green-500',
    selectedText: 'text-white'
  },
  {
    bg: 'bg-yellow-50',
    border: 'border-yellow-300',
    text: 'text-yellow-900',
    selectedBg: 'bg-yellow-500',
    selectedBorder: 'border-yellow-500',
    selectedText: 'text-white'
  },
  {
    bg: 'bg-orange-50',
    border: 'border-orange-300',
    text: 'text-orange-900',
    selectedBg: 'bg-orange-500',
    selectedBorder: 'border-orange-500',
    selectedText: 'text-white'
  },
  {
    bg: 'bg-red-50',
    border: 'border-red-300',
    text: 'text-red-900',
    selectedBg: 'bg-red-500',
    selectedBorder: 'border-red-500',
    selectedText: 'text-white'
  },
  {
    bg: 'bg-pink-50',
    border: 'border-pink-300',
    text: 'text-pink-900',
    selectedBg: 'bg-pink-500',
    selectedBorder: 'border-pink-500',
    selectedText: 'text-white'
  },
  {
    bg: 'bg-purple-50',
    border: 'border-purple-300',
    text: 'text-purple-900',
    selectedBg: 'bg-purple-500',
    selectedBorder: 'border-purple-500',
    selectedText: 'text-white'
  },
  {
    bg: 'bg-indigo-50',
    border: 'border-indigo-300',
    text: 'text-indigo-900',
    selectedBg: 'bg-indigo-500',
    selectedBorder: 'border-indigo-500',
    selectedText: 'text-white'
  },
  {
    bg: 'bg-violet-50',
    border: 'border-violet-300',
    text: 'text-violet-900',
    selectedBg: 'bg-violet-500',
    selectedBorder: 'border-violet-500',
    selectedText: 'text-white'
  },
  {
    bg: 'bg-fuchsia-50',
    border: 'border-fuchsia-300',
    text: 'text-fuchsia-900',
    selectedBg: 'bg-fuchsia-500',
    selectedBorder: 'border-fuchsia-500',
    selectedText: 'text-white'
  },
];

export function DetailsDrawer({ open, onClose, newspaper }: DetailsDrawerProps) {
  // State
  const [selectedFormat, setSelectedFormat] = useState('');
  const [selectedPosition, setSelectedPosition] = useState('');
  const [selectedDays, setSelectedDays] = useState<string[]>([]);
  const [showCalendar, setShowCalendar] = useState(false);
  const [selectedDate, setSelectedDate] = useState<number | null>(27);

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

  // Get unique color for each format by index
  const getFormatColor = (index: number) => {
    return formatColors[index % formatColors.length];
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
            if (parsedDays.length > 0 && selectedDays.length === 0) {
              setSelectedDays([parsedDays[0].day]);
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
  const selectedFormatIndex = formats.findIndex((f) => f.id === selectedFormat);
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

  // Calendar data
  const daysInMonth = Array.from({ length: 30 }, (_, i) => i + 1);
  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  // Get selected format color
  const selectedCategoryColor = selectedFormatIndex >= 0 
    ? getFormatColor(selectedFormatIndex)
    : formatColors[0];

  return (
    <>
      <div className="fixed inset-0 bg-black/50 z-50" onClick={onClose} />

      {/* Wider drawer */}
      <div className="fixed inset-y-0 right-0 w-full max-w-5xl bg-white shadow-2xl z-50 flex flex-col">
        {/* Header */}
        <div className="border-b border-gray-200 px-6 py-4">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <h2 className="text-lg font-bold text-gray-900 mb-2">
                {newspaperDetails?.name || newspaper.name}
              </h2>
              <div className="flex items-center gap-3 text-xs text-gray-600 mb-2">
                <span>📰 {newspaperDetails?.format || newspaper.format || 'Magazine'}</span>
                <span>🌐 {newspaperDetails?.language || newspaper.language || 'English'}</span>
                <span>📊 {newspaperDetails?.circulation || newspaper.circulation || 'N/A'} Circulation</span>
                <span>📚 {newspaperDetails?.readership || newspaper.readership || 'N/A'} Readership</span>
              </div>
              <p className="text-xs text-gray-600 leading-relaxed">
                {newspaperDetails?.description || newspaper.description}
              </p>
            </div>
            <button onClick={onClose} className="p-1.5 hover:bg-gray-100 rounded-lg ml-4">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-hidden flex">
          {/* Left Sidebar - Each Format Has Unique Color */}
          <div className="w-80 border-r border-gray-200 bg-gray-50 overflow-y-auto">
            <div className="p-4">
              <div className="flex items-center gap-2 mb-4">
                <span className="text-sm font-bold text-gray-900">🏷️ Select Ad Format</span>
              </div>

              {isLoading ? (
                <div className="flex items-center justify-center py-10">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                </div>
              ) : (
                <>
                  {/* Render formats grouped by category, each with unique color */}
                  {Object.entries(formatsByCategory).map(([category, categoryFormats]) => {
                    return (
                      <div key={category} className="mb-5">
                        <div className="text-[10px] font-bold uppercase tracking-wider mb-2.5 px-2 py-1 rounded bg-gray-200 text-gray-700">
                          {category}
                        </div>
                        <div className="space-y-2">
                          {categoryFormats.map((fmt) => {
                            const isSelected = selectedFormat === fmt.id;
                            const formatIndex = formats.findIndex(f => f.id === fmt.id);
                            const colors = getFormatColor(formatIndex);
                            
                            return (
                              <button
                                key={fmt.id}
                                onClick={() => setSelectedFormat(fmt.id)}
                                className={`w-full p-3 rounded-lg border-2 text-left transition-all ${
                                  isSelected
                                    ? `${colors.selectedBg} ${colors.selectedBorder} ${colors.selectedText}`
                                    : `${colors.bg} ${colors.border} ${colors.text}`
                                }`}
                              >
                                <div className="flex justify-between items-start mb-1">
                                  <span className="text-sm font-semibold">
                                    {fmt.name}
                                  </span>
                                  <span className="text-sm font-bold">
                                    ₹{parseFloat(String(fmt.price)).toLocaleString('en-IN')}
                                  </span>
                                </div>
                                {fmt.dimensions && (
                                  <div className={`text-[11px] ${isSelected ? 'text-white/80' : 'text-gray-600'}`}>
                                    {fmt.dimensions}
                                    {fmt.area_sq_cm && <span className="ml-1">• {fmt.area_sq_cm} sq cm</span>}
                                  </div>
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}

                  {formats.length === 0 && !isLoading && (
                    <div className="text-center py-8 text-sm text-gray-500">
                      No formats available
                    </div>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Right Content */}
          <div className="flex-1 overflow-y-auto bg-white">
            <div className="p-6">
              {isLoading ? (
                <div className="flex items-center justify-center py-20">
                  <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading details...</p>
                  </div>
                </div>
              ) : (
                <>
                  {/* Preview with Dynamic Color based on selected format */}
                  <div className={`rounded-xl border-2 ${selectedCategoryColor.selectedBorder} p-8 mb-6 flex items-center justify-center h-64 ${selectedCategoryColor.bg}`}>
                    <div className="text-center">
                      <div className={`w-32 h-48 border-[3px] ${selectedCategoryColor.selectedBorder} rounded-xl mx-auto mb-3 flex items-center justify-center bg-white shadow-lg`}>
                        <svg className={`w-12 h-12 ${selectedCategoryColor.text}`} fill="currentColor" viewBox="0 0 20 20">
                          <path d="M9 2a2 2 0 00-2 2v8a2 2 0 002 2h6a2 2 0 002-2V6.414A2 2 0 0016.414 5L14 2.586A2 2 0 0012.586 2H9z" />
                          <path d="M3 8a2 2 0 012-2v10h8a2 2 0 01-2 2H5a2 2 0 01-2-2V8z" />
                        </svg>
                      </div>
                      <div className={`text-sm font-bold ${selectedCategoryColor.text} mb-1`}>
                        {selectedFormatData?.name || 'Select Format'}
                      </div>
                      {selectedFormatData?.dimensions && (
                        <div className="text-xs text-gray-600">{selectedFormatData.dimensions}</div>
                      )}
                    </div>
                  </div>

                  {/* Position & Days Grid */}
                  <div className="grid grid-cols-2 gap-6 mb-6">
                    {/* Position */}
                    <div>
                      <h4 className="text-xs font-bold text-gray-700 uppercase tracking-wider mb-3">
                        POSITION
                      </h4>
                      <div className="space-y-2">
                        {positions.map((pos) => (
                          <button
                            key={pos.id}
                            onClick={() => setSelectedPosition(pos.id)}
                            className={`w-full px-3 py-2 rounded-lg text-left flex justify-between items-center transition-all text-sm ${
                              selectedPosition === pos.id
                                ? 'bg-black text-white border-2 border-black font-medium'
                                : 'bg-gray-50 border border-gray-200 hover:border-gray-300'
                            }`}
                          >
                            <span>{pos.name}</span>
                            <span className={`text-xs font-semibold ${selectedPosition === pos.id ? 'text-gray-300' : 'text-gray-600'}`}>
                              ×{pos.price_multiplier}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Days */}
                    <div>
                      <h4 className="text-xs font-bold text-gray-700 uppercase tracking-wider mb-3">
                        DAYS ({selectedDays.length})
                      </h4>
                      <div className="space-y-2">
                        {dailyPricing.map((dayData) => {
                          const { price, multiplier } = getDayPrice(dayData.day);
                          const isSelected = selectedDays.includes(dayData.day);
                          
                          return (
                            <button
                              key={dayData.id}
                              onClick={() => handleDayToggle(dayData.day)}
                              className={`w-full px-3 py-2 rounded-lg text-left flex justify-between items-center transition-all text-sm ${
                                isSelected
                                  ? 'bg-black text-white border-2 border-black font-medium'
                                  : 'bg-gray-50 border border-gray-200 hover:border-gray-300'
                              }`}
                            >
                              <div className="flex items-center gap-2">
                                <div className={`w-4 h-4 rounded border-2 flex items-center justify-center ${
                                  isSelected ? 'bg-white border-white' : 'border-gray-300'
                                }`}>
                                  {isSelected && <div className="w-2 h-2 bg-black rounded-sm" />}
                                </div>
                                <span>{getShortDayName(dayData.day)}</span>
                                <span className={`text-[10px] ${isSelected ? 'text-gray-300' : 'text-gray-500'}`}>
                                  (×{multiplier})
                                </span>
                              </div>
                              <span className="text-xs font-bold">₹{(price / 1000).toFixed(0)}k</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Calendar */}
                  <div className="mb-6">
                    <button
                      onClick={() => setShowCalendar(!showCalendar)}
                      className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-left flex justify-between items-center hover:border-gray-300 transition-colors"
                    >
                      <span className="text-sm font-medium text-gray-900 flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        Advance Booking Calendar
                      </span>
                      <ChevronDown className={`w-4 h-4 text-gray-500 transition-transform ${showCalendar ? 'rotate-180' : ''}`} />
                    </button>

                    {showCalendar && (
                      <div className="mt-3 bg-white border border-gray-200 rounded-lg p-5">
                        <div className="flex items-center justify-between mb-4">
                          <button className="p-1.5 hover:bg-gray-100 rounded">
                            <ChevronLeft className="w-4 h-4" />
                          </button>
                          <span className="text-sm font-bold">November 2025</span>
                          <button className="p-1.5 hover:bg-gray-100 rounded">
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="grid grid-cols-7 gap-2 mb-2">
                          {weekDays.map((day) => (
                            <div key={day} className="text-center text-xs font-semibold text-gray-600 py-1">
                              {day}
                            </div>
                          ))}
                        </div>

                        <div className="grid grid-cols-7 gap-2">
                          {[...Array(6)].map((_, i) => (
                            <div key={`empty-${i}`} className="aspect-square" />
                          ))}

                          {daysInMonth.map((day) => (
                            <button
                              key={day}
                              onClick={() => setSelectedDate(day)}
                              className={`aspect-square flex items-center justify-center rounded-lg text-sm font-medium transition-all ${
                                selectedDate === day
                                  ? 'bg-black text-white'
                                  : 'hover:bg-gray-100 text-gray-700'
                              }`}
                            >
                              {day}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Estimated Total Card with dynamic color matching selected format */}
                  <div className={`rounded-xl p-5 mb-4 ${selectedCategoryColor.selectedBg}`}>
                    <div className="flex items-center gap-2 mb-2">
                      <div className="text-xs text-white/90 uppercase tracking-wide font-bold">
                        ESTIMATED TOTAL
                      </div>
                      {selectedDays.length > 0 && (
                        <span className="bg-white/20 px-2 py-0.5 rounded-full text-xs font-bold text-white">
                          {selectedDays.length} DAY
                        </span>
                      )}
                    </div>
                    <div className="text-3xl font-bold text-white mb-1">
                      ₹{totalPrice.toLocaleString('en-IN')}
                    </div>
                    <div className="text-xs text-white/80">
                      {selectedFormatData?.name || 'Select format'} • {selectedPositionData?.name || 'Position'} • {selectedDays.length} day{selectedDays.length > 1 ? 's' : ''}
                    </div>
                  </div>

                  {/* Action Buttons - Single Row, Smaller Size */}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => newspaper && addToCompare(newspaper)}
                      className="px-3 py-2 bg-white border-2 border-gray-300 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 text-gray-900 hover:bg-gray-50 transition-colors"
                    >
                      <GitCompare className="w-3.5 h-3.5" />
                      Compare
                    </button>
                    <button
                      onClick={() => newspaper && addToSaved(newsAgencyToSavedMedia(newspaper))}
                      className="px-3 py-2 bg-white border-2 border-gray-300 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 text-gray-900 hover:bg-gray-50 transition-colors"
                    >
                      <Bookmark className="w-3.5 h-3.5" />
                      Save
                    </button>
                    <button
                      onClick={handleAddToCart}
                      className="flex-1 px-3 py-2 bg-blue-600 text-white rounded-lg text-xs font-bold hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      disabled={!selectedFormatData || selectedDays.length === 0}
                    >
                      + Add ₹{totalPrice.toLocaleString('en-IN')}
                    </button>
                    <button
                      className="px-3 py-2 bg-white border-2 border-gray-300 rounded-lg text-xs font-semibold hover:bg-gray-50 transition-colors flex items-center justify-center gap-1.5"
                    >
                      Add to Budget
                      <ChevronDown className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}