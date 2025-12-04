'use client';

import { X, Bookmark, GitCompare, Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import { NewsAgency, newsAgencyAPI } from '@/lib/api/newsAgency';
import { useEffect, useState } from 'react';
import { useSaved } from '@/contexts/SavedContext';
import { useCompare } from '@/contexts/CompareContext';
import { useCart } from '@/contexts/CartContext';
import { adFormatsAPI, AdFormat } from '@/lib/api/adFormats';
import { adPositionsAPI, AdPosition } from '@/lib/api/adPositions';
import { pricingRulesAPI, DailyPricing } from '@/lib/api/pricingRules';
import toast from 'react-hot-toast';

interface DetailsDrawerProps {
  open: boolean;
  onClose: () => void;
  newspaper: NewsAgency | null;
}

const DAYS_MAP = [
  { id: 'Monday', short: 'Mon' },
  { id: 'Tuesday', short: 'Tue' },
  { id: 'Wednesday', short: 'Wed' },
  { id: 'Thursday', short: 'Thu' },
  { id: 'Friday', short: 'Fri' },
  { id: 'Saturday', short: 'Sat' },
  { id: 'Sunday', short: 'Sun' },
];

export function DetailsDrawer({ open, onClose, newspaper }: DetailsDrawerProps) {
  // State
  const [selectedFormat, setSelectedFormat] = useState('');
  const [selectedPosition, setSelectedPosition] = useState('');
  const [selectedDays, setSelectedDays] = useState<string[]>(['Monday']);
  const [showCalendar, setShowCalendar] = useState(false);
  const [selectedDate, setSelectedDate] = useState<number | null>(27);

  // API Data
  const [formats, setFormats] = useState<AdFormat[]>([]);
  const [positions, setPositions] = useState<AdPosition[]>([]);
  const [dailyPricing, setDailyPricing] = useState<DailyPricing[]>([]);
  const [newspaperDetails, setNewspaperDetails] = useState<NewsAgency | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Contexts
  const { addToSaved, isSaved } = useSaved();
  const { addToCompare, isComparing } = useCompare();
  const { addToCart } = useCart();

  // Load data when drawer opens
  useEffect(() => {
    const loadData = async () => {
      if (!newspaper || !open) return;

      try {
        setIsLoading(true);
        console.log('📊 Loading details for:', newspaper.name);

        // Load all data in parallel
        const [formatsData, positionsData, pricingData, details] = await Promise.all([
          adFormatsAPI.getAll(),
          adPositionsAPI.getAll(),
          pricingRulesAPI.getDailyPricing(),
          newsAgencyAPI.getDetails(newspaper.id),
        ]);

        console.log('✅ Loaded data:', {
          formats: formatsData.length,
          positions: positionsData.length,
          pricing: pricingData.length,
        });

        setFormats(formatsData);
        setPositions(positionsData);
        setDailyPricing(pricingData);
        setNewspaperDetails(details);

        // Set defaults
        if (formatsData.length > 0 && !selectedFormat) {
          setSelectedFormat(formatsData[0].id.toString());
        }
        if (positionsData.length > 0 && !selectedPosition) {
          setSelectedPosition(positionsData[0].id.toString());
        }

      } catch (error) {
        console.error('❌ Error loading details:', error);
        toast.error('Failed to load details');
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, [newspaper, open]);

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

  const saved = isSaved(newspaper.id);
  const comparing = isComparing(newspaper.id);

  // Get selected data
  const selectedFormatData = formats.find((f) => f.id.toString() === selectedFormat);
  const selectedPositionData = positions.find((p) => p.id.toString() === selectedPosition);

  // Group formats by type
  const standardFormats = formats.filter((f) => f.format_type === 'standard');
  const customFormats = formats.filter((f) => f.format_type === 'custom');

  // Calculate total price
  const calculateTotalPrice = () => {
    if (!selectedFormatData) return 0;

    let total = 0;
    const basePrice = selectedFormatData.price || 0;
    const positionMultiplier = selectedPositionData?.price_multiplier || 1;

    selectedDays.forEach((day) => {
      const dayPricing = dailyPricing.find((d) => d.day_of_week === day);
      const dayMultiplier = dayPricing?.multiplier || 1;
      const dayPrice = basePrice * positionMultiplier * dayMultiplier;
      total += dayPrice;
    });

    return Math.round(total);
  };

  const totalPrice = calculateTotalPrice();

  // Get day price
  const getDayPrice = (dayId: string) => {
    if (!selectedFormatData) return { price: 0, multiplier: 1 };

    const basePrice = selectedFormatData.price || 0;
    const positionMultiplier = selectedPositionData?.price_multiplier || 1;
    const dayPricing = dailyPricing.find((d) => d.day_of_week === dayId);
    const dayMultiplier = dayPricing?.multiplier || 1;

    const price = Math.round(basePrice * positionMultiplier * dayMultiplier);
    return { price, multiplier: dayMultiplier };
  };

  // Handle day toggle
  const handleDayToggle = (dayId: string) => {
    setSelectedDays((prev) =>
      prev.includes(dayId) ? prev.filter((d) => d !== dayId) : [...prev, dayId]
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
      selected_days: selectedDays.map((d) => {
        const mapped = DAYS_MAP.find((dm) => dm.id === d);
        return mapped?.short || d;
      }),
      insertions: 1,
      base_price: selectedFormatData.price || 0,
    });

    onClose();
  };

  // Calendar data
  const daysInMonth = Array.from({ length: 30 }, (_, i) => i + 1);
  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <>
      <div className="fixed inset-0 bg-black/50 z-50" onClick={onClose} />

      <div className="fixed inset-y-0 right-0 w-full max-w-3xl bg-white shadow-2xl z-50 flex flex-col">
        {/* Header */}
        <div className="border-b border-gray-200 px-5 py-3.5">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <h2 className="text-base font-semibold text-gray-900 mb-1.5">
                {newspaperDetails?.name || newspaper.name}
              </h2>
              <div className="flex items-center gap-2.5 text-[11px] text-gray-600 mb-2">
                <span>📰 {newspaperDetails?.format || 'Daily Newspaper'}</span>
                <span>🌐 {newspaperDetails?.language || 'English, Hindi'}</span>
                <span>📊 {newspaperDetails?.circulation || '2.5L Circulation'}</span>
                <span>📚 {newspaperDetails?.location || 'Multiple Editions'}</span>
              </div>
              <p className="text-[11px] text-gray-600 leading-relaxed">
                {newspaperDetails?.description || newspaper.description}
              </p>
            </div>
            <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-lg ml-3">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-hidden flex">
          {/* Left Sidebar */}
          <div className="w-72 border-r border-gray-200 bg-white overflow-y-auto">
            <div className="p-4">
              {isLoading ? (
                <div className="flex items-center justify-center py-10">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                </div>
              ) : (
                <>
                  <h3 className="text-xs font-semibold text-gray-900 mb-3">📐 Select Ad Format</h3>

                  {/* Standard Formats */}
                  {standardFormats.length > 0 && (
                    <div className="mb-4">
                      <div className="text-[9px] font-semibold text-gray-500 uppercase tracking-wider mb-2">
                        STANDARD FORMATS
                      </div>
                      <div className="space-y-1.5">
                        {standardFormats.map((fmt) => (
                          <button
                            key={fmt.id}
                            onClick={() => setSelectedFormat(fmt.id.toString())}
                            className={`w-full p-2.5 rounded-md border text-left transition-all ${
                              selectedFormat === fmt.id.toString()
                                ? 'border-black bg-black text-white'
                                : 'border-gray-200 bg-white hover:border-gray-300'
                            }`}
                          >
                            <div className="flex justify-between items-start mb-0.5">
                              <span className="text-xs font-medium">
                                {fmt.name || fmt.category}
                              </span>
                              <span className="text-xs font-semibold">
                                ₹{fmt.price?.toLocaleString('en-IN')}
                              </span>
                            </div>
                            {fmt.dimensions && (
                              <div
                                className={`text-[10px] ${
                                  selectedFormat === fmt.id.toString()
                                    ? 'text-gray-300'
                                    : 'text-gray-500'
                                }`}
                              >
                                {fmt.dimensions}
                                {fmt.area_sq_cm && <><br />{fmt.area_sq_cm} sq cm</>}
                              </div>
                            )}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Custom Formats */}
                  {customFormats.length > 0 && (
                    <div className="mb-4">
                      <div className="text-[9px] font-semibold text-gray-500 uppercase tracking-wider mb-2">
                        CUSTOM FORMATS
                      </div>
                      <div className="space-y-1.5">
                        {customFormats.map((fmt) => (
                          <button
                            key={fmt.id}
                            onClick={() => setSelectedFormat(fmt.id.toString())}
                            className={`w-full p-2.5 rounded-md border text-left transition-all ${
                              selectedFormat === fmt.id.toString()
                                ? 'border-cyan-300 bg-cyan-200'
                                : 'border-cyan-200 bg-cyan-50 hover:border-cyan-300'
                            }`}
                          >
                            <div className="flex justify-between items-start mb-0.5">
                              <span className="text-xs font-medium text-gray-900">
                                {fmt.name || fmt.category}
                              </span>
                              <span className="text-xs font-semibold text-gray-900">
                                ₹{fmt.price?.toLocaleString('en-IN')}
                              </span>
                            </div>
                            {fmt.dimensions && (
                              <div className="text-[10px] text-gray-600">{fmt.dimensions}</div>
                            )}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {formats.length === 0 && !isLoading && (
                    <div className="text-center py-6 text-sm text-gray-500">
                      No formats available
                    </div>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Right Content */}
          <div className="flex-1 overflow-y-auto bg-gray-50">
            <div className="p-5">
              {isLoading ? (
                <div className="flex items-center justify-center py-20">
                  <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading details...</p>
                  </div>
                </div>
              ) : (
                <>
                  {/* Preview */}
                  <div className="bg-white rounded-lg border border-gray-200 p-6 mb-4 flex items-center justify-center h-56">
                    <div className="text-center">
                      <div className="w-28 h-40 border-[3px] border-purple-500 rounded-lg mx-auto mb-2.5 flex items-center justify-center bg-purple-50">
                        <svg className="w-9 h-9 text-purple-500" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M9 2a2 2 0 00-2 2v8a2 2 0 002 2h6a2 2 0 002-2V6.414A2 2 0 0016.414 5L14 2.586A2 2 0 0012.586 2H9z" />
                          <path d="M3 8a2 2 0 012-2v10h8a2 2 0 01-2 2H5a2 2 0 01-2-2V8z" />
                        </svg>
                      </div>
                      <div className="text-xs font-semibold text-purple-600">
                        {selectedFormatData?.name || selectedFormatData?.category || 'Select Format'}
                      </div>
                      {selectedFormatData?.dimensions && (
                        <div className="text-[10px] text-gray-500">{selectedFormatData.dimensions}</div>
                      )}
                    </div>
                  </div>

                  {/* Position & Days */}
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    {/* Position */}
                    <div>
                      <h4 className="text-[9px] font-semibold text-gray-600 uppercase tracking-wider mb-2">
                        POSITION
                      </h4>
                      <div className="space-y-1.5">
                        {positions.map((pos) => (
                          <button
                            key={pos.id}
                            onClick={() => setSelectedPosition(pos.id.toString())}
                            className={`w-full px-2.5 py-1.5 rounded-md text-left flex justify-between items-center transition-all ${
                              selectedPosition === pos.id.toString()
                                ? 'bg-gray-100 border-2 border-black'
                                : 'bg-white border border-gray-200 hover:border-gray-300'
                            }`}
                          >
                            <span className="text-[11px] font-medium text-gray-900">{pos.name}</span>
                            <span className="text-[10px] text-gray-600">
                              ×{pos.price_multiplier}
                            </span>
                          </button>
                        ))}
                        {positions.length === 0 && (
                          <div className="text-xs text-gray-500 text-center py-2">
                            No positions available
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Days */}
                    <div>
                      <h4 className="text-[9px] font-semibold text-gray-600 uppercase tracking-wider mb-2">
                        DAYS ({selectedDays.length})
                      </h4>
                      <div className="space-y-1.5">
                        {DAYS_MAP.map((day) => {
                          const { price } = getDayPrice(day.id);
                          return (
                            <button
                              key={day.id}
                              onClick={() => handleDayToggle(day.id)}
                              className={`w-full px-2.5 py-1.5 rounded-md text-left flex justify-between items-center transition-all ${
                                selectedDays.includes(day.id)
                                  ? 'bg-black text-white border-2 border-black'
                                  : 'bg-white border border-gray-200 hover:border-gray-300'
                              }`}
                            >
                              <div className="flex items-center gap-1.5">
                                <div
                                  className={`w-3 h-3 rounded border flex items-center justify-center ${
                                    selectedDays.includes(day.id)
                                      ? 'bg-white border-white'
                                      : 'bg-white border-gray-300'
                                  }`}
                                >
                                  {selectedDays.includes(day.id) && (
                                    <div className="w-1.5 h-1.5 bg-black rounded-sm" />
                                  )}
                                </div>
                                <span className="text-[11px] font-medium">{day.short}</span>
                              </div>
                              <span className="text-[10px] font-semibold">
                                ₹{(price / 1000).toFixed(0)}k
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Calendar */}
                  <div>
                    <button
                      onClick={() => setShowCalendar(!showCalendar)}
                      className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-left flex justify-between items-center hover:border-gray-300"
                    >
                      <span className="text-[11px] font-medium text-gray-900 flex items-center gap-2">
                        <Calendar className="w-3.5 h-3.5" />
                        Advance Booking Calendar
                      </span>
                      <span className="text-gray-400 text-xs">{showCalendar ? '▲' : '▼'}</span>
                    </button>

                    {showCalendar && (
                      <div className="mt-2 bg-white border border-gray-200 rounded-lg p-4">
                        {/* Calendar Header */}
                        <div className="flex items-center justify-between mb-3">
                          <button className="p-1 hover:bg-gray-100 rounded">
                            <ChevronLeft className="w-4 h-4" />
                          </button>
                          <span className="text-sm font-semibold">November 2025</span>
                          <button className="p-1 hover:bg-gray-100 rounded">
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        </div>

                        {/* Week Days */}
                        <div className="grid grid-cols-7 gap-1 mb-2">
                          {weekDays.map((day) => (
                            <div
                              key={day}
                              className="text-center text-[10px] font-medium text-gray-600 py-1"
                            >
                              {day}
                            </div>
                          ))}
                        </div>

                        {/* Calendar Grid */}
                        <div className="grid grid-cols-7 gap-1">
                          {[...Array(6)].map((_, i) => (
                            <div key={`empty-${i}`} className="aspect-square" />
                          ))}

                          {daysInMonth.map((day) => (
                            <button
                              key={day}
                              onClick={() => setSelectedDate(day)}
                              className={`aspect-square flex flex-col items-center justify-center rounded-lg text-[11px] transition-all ${
                                selectedDate === day
                                  ? 'bg-black text-white font-semibold'
                                  : 'hover:bg-gray-50 text-gray-700'
                              }`}
                            >
                              <span>{day}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Estimated Total Card */}
                  <div className="mt-4">
                    <div className="bg-[#1f1f1f] rounded-xl p-4 mb-3">
                      <div className="text-[9px] text-gray-400 uppercase tracking-wide mb-1 flex items-center gap-2">
                        🏆 ESTIMATED TOTAL
                        {selectedDays.length > 0 && (
                          <span className="bg-green-500 px-1.5 py-0.5 rounded-full text-[9px] font-semibold text-white">
                            {selectedDays.length} day{selectedDays.length > 1 ? 's' : ''}
                          </span>
                        )}
                      </div>
                      <div className="text-2xl font-bold text-white">
                        ₹{totalPrice.toLocaleString('en-IN')}
                      </div>
                      <div className="text-[9px] text-gray-400 mt-0.5">
                        {selectedFormatData?.name || 'Select format'} •{' '}
                        {selectedPositionData?.name || 'Select position'} •{' '}
                        {selectedDays.length} day{selectedDays.length > 1 ? 's' : ''}
                      </div>
                    </div>

                    {/* Buttons */}
                    <div className="flex gap-2">
                      <button
                        onClick={() => newspaper && addToCompare(newspaper)}
                        className="px-4 py-1.5 bg-white border border-black rounded-md text-[11px] font-medium flex items-center gap-1.5 text-black hover:bg-gray-50"
                      >
                        <GitCompare className="w-3 h-3" />
                        Compare
                      </button>
                      <button
                        onClick={() => newspaper && addToSaved(newspaper)}
                        className="px-4 py-1.5 bg-white border border-black rounded-md text-[11px] font-medium flex items-center gap-1.5 text-black hover:bg-gray-50"
                      >
                        <Bookmark className="w-3 h-3" />
                        Save
                      </button>
                      <button
                        onClick={handleAddToCart}
                        className="flex-1 py-1.5 bg-black border border-black text-white rounded-md text-[11px] font-bold hover:bg-gray-900"
                        disabled={!selectedFormatData || selectedDays.length === 0}
                      >
                        + Add ₹{totalPrice.toLocaleString('en-IN')}
                      </button>
                    </div>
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