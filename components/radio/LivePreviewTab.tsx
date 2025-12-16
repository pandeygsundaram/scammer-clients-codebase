// components/radio/LivePreviewTab.tsx
'use client';

import { useState, useEffect, useMemo } from 'react';
import { X, Radio, Check, Minus, Plus, Clock, Menu } from 'lucide-react';
import { radioLivePreviewAPI } from '@/lib/api/radioLivePreview';
import toast from 'react-hot-toast';

interface StationMedia {
  id: string;
  name: string;
  freequency?: string;
  city?: string;
  primary_language?: string;
  station_type?: string;
  total_listeners?: string;
  description?: string;
  rating?: string;
}
interface LivePreviewTabProps {
  mediaId: string;
}
interface AdFormat {
  id: string;
  name: string;
  description: string;
  price: number;
  adformat_fixed_price: Array<{
    duration: string;
    price: number;
  }>;
}

interface TimeSlot {
  id: string;
  name: string;
  time_range: string;
  description?: string;
  percentage_change?: number;
  available_slots?: number;
  base_price?: number;
}

interface Day {
  id: string;
  name: string;
  short_name: string;
  is_weekend: boolean;
}

interface DurationOption {
  value: string;
  label: string;
  seconds: number;
  multiplier: number;
}

const DURATIONS: DurationOption[] = [
  { value: '10s', label: '10s', seconds: 10, multiplier: 0.6 },
  { value: '15s', label: '15s', seconds: 15, multiplier: 0.8 },
  { value: '30s', label: '30s', seconds: 30, multiplier: 1 },
  { value: '60s', label: '60s', seconds: 60, multiplier: 1.8 },
];

// Helper function to format time range
const formatTimeRange = (timeRange: string | null): string => {
  if (!timeRange) return 'Not set';
  
  const parts = timeRange.split(' - ');
  if (parts.length !== 2) return timeRange;
  
  const formatTime = (time24: string): string => {
    if (!time24) return '';
    const [hours, minutes] = time24.split(':');
    let hour = parseInt(hours);
    const minute = minutes || '00';
    const ampm = hour >= 12 ? 'PM' : 'AM';
    hour = hour % 12;
    hour = hour ? hour : 12;
    return `${hour}:${minute} ${ampm}`;
  };
  
  const startTime = formatTime(parts[0].trim());
  const endTime = formatTime(parts[1].trim());
  
  return `${startTime} - ${endTime}`;
};

export function LivePreviewTab({mediaId}: LivePreviewTabProps) {
  const [loading, setLoading] = useState(true);
  const [showFormatsSidebar, setShowFormatsSidebar] = useState(false);
  
  // Data from API
  const [stationData, setStationData] = useState<StationMedia | null>(null);
  const [adFormats, setAdFormats] = useState<AdFormat[]>([]);
  const [timeSlots, setTimeSlots] = useState<TimeSlot[]>([]);
  const [availableDays, setAvailableDays] = useState<Day[]>([]);
  
  // User selections
  const [selectedFormat, setSelectedFormat] = useState<string | null>(null);
  const [selectedDuration, setSelectedDuration] = useState('30s');
  const [campaignDays, setCampaignDays] = useState(5);
  const [totalSlots, setTotalSlots] = useState(25);
  const [selectedDays, setSelectedDays] = useState<string[]>([]);
  const [selectedTimeSlots, setSelectedTimeSlots] = useState<Set<string>>(new Set());

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    try {
      setLoading(true);
      
      const [previewRes, daysRes] = await Promise.all([
        radioLivePreviewAPI.getField(),
        radioLivePreviewAPI.getDays(),
      ]);

      if (previewRes.data) {
        const responseData = previewRes.data as any;
        
        if (responseData.media) {
          setStationData(responseData.media);
        }

        if (responseData.ad_formats && Array.isArray(responseData.ad_formats)) {
          setAdFormats(responseData.ad_formats);
          
          if (responseData.ad_formats.length > 0) {
            setSelectedFormat(responseData.ad_formats[0].id);
          }
        }

        if (responseData.time_slot && Array.isArray(responseData.time_slot)) {
          setTimeSlots(responseData.time_slot);
        }
      }

      const daysResponse = daysRes as any;
      let days: Day[] = [];

      if (daysResponse.status && daysResponse.data) {
        if (Array.isArray(daysResponse.data)) {
          days = daysResponse.data.map((day: any) => ({
            id: day.id,
            name: day.name || day.day_name || '',
            short_name: day.short_name || day.name?.substring(0, 3).toUpperCase() || '',
            is_weekend: day.is_weekend || false,
          }));
        } else if (daysResponse.data.results) {
          days = daysResponse.data.results.map((day: any) => ({
            id: day.id,
            name: day.name || day.day_name || '',
            short_name: day.short_name || day.name?.substring(0, 3).toUpperCase() || '',
            is_weekend: day.is_weekend || false,
          }));
        }
      }

      if (days.length === 0) {
        days = [
          { id: '1', name: 'Monday', short_name: 'Mon', is_weekend: false },
          { id: '2', name: 'Tuesday', short_name: 'Tue', is_weekend: false },
          { id: '3', name: 'Wednesday', short_name: 'Wed', is_weekend: false },
          { id: '4', name: 'Thursday', short_name: 'Thu', is_weekend: false },
          { id: '5', name: 'Friday', short_name: 'Fri', is_weekend: false },
          { id: '6', name: 'Saturday', short_name: 'Sat', is_weekend: true },
          { id: '7', name: 'Sunday', short_name: 'Sun', is_weekend: true },
        ];
      }

      setAvailableDays(days);
      
      if (days.length > 0) {
        const defaultDays = days.slice(-5).map(d => d.short_name.toLowerCase());
        setSelectedDays(defaultDays);
      }

    } catch (error) {
      console.error('Error loading data:', error);
      toast.error('Failed to load preview data');
    } finally {
      setLoading(false);
    }
  };

  const toggleDay = (dayShortName: string) => {
    const dayLower = dayShortName.toLowerCase();
    setSelectedDays(prev =>
      prev.includes(dayLower) 
        ? prev.filter(d => d !== dayLower) 
        : [...prev, dayLower]
    );
  };

  const toggleTimeSlot = (slotId: string) => {
    setSelectedTimeSlots(prev => {
      const newSet = new Set(prev);
      if (newSet.has(slotId)) {
        newSet.delete(slotId);
      } else {
        newSet.add(slotId);
      }
      return newSet;
    });
  };

  const selectedFormatData = useMemo(() => {
    return adFormats.find(f => f.id === selectedFormat);
  }, [adFormats, selectedFormat]);

  const getDurationPrice = useMemo(() => {
    if (!selectedFormatData) return null;
    
    const duration = DURATIONS.find(d => d.value === selectedDuration);
    if (!duration) return null;

    const fixedPrice = selectedFormatData.adformat_fixed_price?.find(
      fp => fp.duration === selectedDuration || fp.duration === duration.seconds.toString()
    );

    if (fixedPrice) {
      return fixedPrice.price;
    }

    return selectedFormatData.price * duration.multiplier;
  }, [selectedFormatData, selectedDuration]);

  const totalPricing = useMemo(() => {
    if (!getDurationPrice || selectedTimeSlots.size === 0) {
      return {
        basePrice: 0,
        perSlot: 0,
        total: 0,
        perDay: 0,
      };
    }

    const selectedSlots = timeSlots.filter(slot => selectedTimeSlots.has(slot.id));
    const basePrice = getDurationPrice;
    
    let totalSlotPrice = 0;
    selectedSlots.forEach(slot => {
      const multiplier = slot.percentage_change ? (1 + slot.percentage_change / 100) : 1;
      totalSlotPrice += basePrice * multiplier;
    });

    const perSlotPrice = totalSlotPrice;
    const total = perSlotPrice * totalSlots * campaignDays;
    const perDayPrice = perSlotPrice * (totalSlots / campaignDays);

    return {
      basePrice,
      perSlot: perSlotPrice,
      total,
      perDay: perDayPrice,
    };
  }, [getDurationPrice, selectedTimeSlots, timeSlots, totalSlots, campaignDays]);

  const perDaySlot = Math.ceil(totalSlots / campaignDays);
  const weekdays = availableDays.filter(d => !d.is_weekend);
  const weekends = availableDays.filter(d => d.is_weekend);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-gray-600">Loading...</div>
      </div>
    );
  }

  // Ad Format Sidebar Component (for mobile)
  const FormatsSidebar = () => (
    <div className="p-4">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Radio className="w-4 h-4 text-red-500" />
          <span className="text-sm font-semibold text-gray-900">Ad Format</span>
        </div>
        <button
          onClick={() => setShowFormatsSidebar(false)}
          className="lg:hidden p-1 hover:bg-gray-100 rounded"
        >
          <X className="w-5 h-5" />
        </button>
      </div>
      <div className="space-y-2">
        {adFormats.map((format) => {
          const hasFixedPricing = format.adformat_fixed_price && format.adformat_fixed_price.length > 0;
          const multiplier = hasFixedPricing ? '1.5x' : '1x';
          
          return (
            <button
              key={format.id}
              onClick={() => {
                setSelectedFormat(format.id);
                setShowFormatsSidebar(false);
              }}
              className={`w-full text-left p-3 rounded-lg border-2 transition-all ${
                selectedFormat === format.id
                  ? 'border-green-500 bg-white shadow-sm'
                  : 'border-transparent bg-white hover:border-gray-200'
              }`}
            >
              <div className="flex items-start justify-between gap-2 mb-1">
                <span className="text-sm font-medium text-gray-900 flex-1">{format.name}</span>
                <div className="flex items-center gap-1">
                  <span className="text-xs font-semibold text-gray-700">{multiplier}</span>
                  {selectedFormat === format.id && (
                    <Check className="w-4 h-4 text-green-500 flex-shrink-0" />
                  )}
                </div>
              </div>
              <p className="text-xs text-gray-600 line-clamp-2 leading-relaxed">
                {format.description}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="bg-white rounded-xl overflow-hidden shadow-sm">
      {/* Station Header */}
      {stationData && (
        <div className="relative">
          <div className="absolute inset-0 bg-gradient-to-br from-gray-50 to-white" />
          
          <div className="relative p-4 sm:p-6 border-b border-gray-200">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3 sm:gap-4 flex-1 min-w-0">
                <div className="w-12 h-12 sm:w-16 sm:h-16 bg-gradient-to-br from-amber-400 to-orange-500 rounded-xl flex items-center justify-center shadow-lg flex-shrink-0">
                  <Radio className="w-6 h-6 sm:w-8 sm:h-8 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 sm:gap-3 mb-1 flex-wrap">
                    <h2 className="text-lg sm:text-xl font-bold text-gray-900">{stationData.name}</h2>
                    <span className="px-2 py-0.5 bg-green-100 text-green-700 text-xs font-medium rounded">Featured</span>
                  </div>
                  <div className="flex items-center gap-2 sm:gap-3 text-xs sm:text-sm text-gray-600 mb-2 flex-wrap">
                    {stationData.freequency && <span className="font-medium">{stationData.freequency} FM</span>}
                    <span className="flex items-center gap-1">
                      <span className="w-1 h-1 bg-gray-400 rounded-full" />
                      Chennai
                    </span>
                    {stationData.total_listeners && (
                      <span className="flex items-center gap-1">
                        <span className="w-1 h-1 bg-gray-400 rounded-full" />
                        {stationData.total_listeners}M+ listeners
                      </span>
                    )}
                  </div>
                  {stationData.description && (
                    <p className="text-xs sm:text-sm text-gray-600">
                      {stationData.description}
                    </p>
                  )}
                </div>
              </div>
              <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors flex-shrink-0">
                <X className="w-4 h-4 sm:w-5 sm:h-5 text-gray-600" />
              </button>
            </div>

            {/* Stats */}
            <div className="flex items-center gap-2 sm:gap-3 mt-4 overflow-x-auto scrollbar-hide pb-2">
              {stationData.primary_language && (
                <div className="px-3 sm:px-4 py-2 bg-white rounded-lg border border-gray-200 text-center flex-shrink-0">
                  <p className="text-xs text-gray-500 mb-0.5">Language</p>
                  <p className="text-xs sm:text-sm font-semibold text-gray-900">{stationData.primary_language}</p>
                </div>
              )}
              {stationData.station_type && (
                <div className="px-3 sm:px-4 py-2 bg-white rounded-lg border border-gray-200 text-center flex-shrink-0">
                  <p className="text-xs text-gray-500 mb-0.5">Station Type</p>
                  <p className="text-xs sm:text-sm font-semibold text-gray-900 capitalize">{stationData.station_type}</p>
                </div>
              )}
              {stationData.rating && (
                <div className="px-3 sm:px-4 py-2 bg-white rounded-lg border border-gray-200 text-center flex-shrink-0">
                  <p className="text-xs text-gray-500 mb-0.5">Rating</p>
                  <p className="text-xs sm:text-sm font-semibold text-gray-900">Rating {stationData.rating}/5</p>
                </div>
              )}
              <div className="px-3 sm:px-4 py-2 bg-white rounded-lg border border-gray-200 text-center flex-shrink-0">
                <p className="text-xs text-gray-500 mb-0.5">Base rate</p>
                <p className="text-xs sm:text-sm font-semibold text-gray-900">
                  ₹{getDurationPrice ? Math.round(getDurationPrice).toLocaleString() : '0'}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Content */}
      <div className="lg:grid lg:grid-cols-[240px_1fr]">
        {/* Mobile Format Selection Button */}
        <button
          onClick={() => setShowFormatsSidebar(true)}
          className="lg:hidden w-full p-4 flex items-center justify-between bg-gray-50 border-b border-gray-200"
        >
          <div className="flex items-center gap-2">
            <Menu className="w-4 h-4 text-gray-600" />
            <span className="text-sm font-medium text-gray-900">
              {selectedFormatData?.name || 'Select Ad Format'}
            </span>
          </div>
          <span className="text-xs text-gray-500">Change</span>
        </button>

        {/* Mobile Sidebar Overlay */}
        {showFormatsSidebar && (
          <div className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-50" onClick={() => setShowFormatsSidebar(false)}>
            <div className="absolute left-0 top-0 bottom-0 w-80 max-w-[85vw] bg-gray-50 overflow-y-auto" onClick={(e) => e.stopPropagation()}>
              <FormatsSidebar />
            </div>
          </div>
        )}

        {/* Desktop Sidebar */}
        <div className="hidden lg:block border-r border-gray-200 bg-gray-50">
          <FormatsSidebar />
        </div>

        {/* Right Panel - Configuration */}
        <div className="p-4 sm:p-6 space-y-4 sm:space-y-6">
          {/* Duration */}
          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Duration</h3>
            <div className="grid grid-cols-4 gap-2">
              {DURATIONS.map((dur) => {
                return (
                  <button
                    key={dur.value}
                    onClick={() => setSelectedDuration(dur.value)}
                    className={`px-2 py-2 rounded-lg border-2 text-center transition-all ${
                      selectedDuration === dur.value
                        ? 'border-green-500 bg-green-50'
                        : 'border-gray-200 bg-white hover:border-gray-300'
                    }`}
                  >
                    <div className="text-xs sm:text-sm font-semibold text-gray-900">{dur.label}</div>
                    <div className="text-xs text-gray-500">{dur.multiplier}x</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Campaign Settings */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-2">
                Campaign duration in days
                <span className="block text-xs text-gray-500 font-normal mt-0.5">Max 7 days</span>
              </label>
              <div className="flex items-center gap-1.5 justify-center sm:justify-start">
                <button
                  onClick={() => setCampaignDays(Math.max(1, campaignDays - 1))}
                  className="w-8 h-8 flex items-center justify-center border-2 border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <Minus className="w-4 h-4 text-gray-600" />
                </button>
                <div className="w-16 h-8 flex items-center justify-center bg-gray-50 border-2 border-gray-300 rounded-lg font-semibold text-sm text-gray-900">
                  {campaignDays}
                </div>
                <button
                  onClick={() => setCampaignDays(Math.min(30, campaignDays + 1))}
                  className="w-8 h-8 flex items-center justify-center border-2 border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <Plus className="w-4 h-4 text-gray-600" />
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-2">Total No.of Slots</label>
              <div className="flex items-center gap-1.5 mt-0 sm:mt-6 justify-center sm:justify-start">
                <button
                  onClick={() => setTotalSlots(Math.max(1, totalSlots - 1))}
                  className="w-8 h-8 flex items-center justify-center border-2 border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <Minus className="w-4 h-4 text-gray-600" />
                </button>
                <div className="w-16 h-8 flex items-center justify-center bg-gray-50 border-2 border-gray-300 rounded-lg font-semibold text-sm text-gray-900">
                  {totalSlots}
                </div>
                <button
                  onClick={() => setTotalSlots(totalSlots + 1)}
                  className="w-8 h-8 flex items-center justify-center border-2 border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <Plus className="w-4 h-4 text-gray-600" />
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-2">Per day Slot</label>
              <div className="flex items-center justify-center w-16 h-8 bg-gray-100 border-2 border-gray-300 rounded-lg font-semibold text-sm text-gray-900 mt-0 sm:mt-6 mx-auto sm:mx-0">
                {perDaySlot}
              </div>
            </div>
          </div>

          {/* Select Days */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <h3 className="text-sm font-semibold text-gray-900">Select days</h3>
              <span className="px-2 py-0.5 bg-gray-100 text-xs font-medium text-gray-700 rounded">
                {selectedDays.length} days
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <p className="text-xs font-medium text-gray-600 mb-2">Weekdays</p>
                <div className="flex flex-wrap gap-2">
                  {weekdays.map((day) => (
                    <button
                      key={day.id}
                      onClick={() => toggleDay(day.short_name)}
                      className={`px-3 sm:px-4 py-2 rounded-lg border-2 text-xs sm:text-sm font-medium transition-all ${
                        selectedDays.includes(day.short_name.toLowerCase())
                          ? 'border-green-500 bg-white text-gray-900'
                          : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300'
                      }`}
                    >
                      {day.short_name}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-xs font-medium text-gray-600 mb-2">Weekends</p>
                <div className="flex flex-wrap gap-2">
                  {weekends.map((day) => (
                    <button
                      key={day.id}
                      onClick={() => toggleDay(day.short_name)}
                      className={`px-3 sm:px-4 py-2 rounded-lg border-2 text-xs sm:text-sm font-medium transition-all ${
                        selectedDays.includes(day.short_name.toLowerCase())
                          ? 'border-green-500 bg-white text-gray-900'
                          : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300'
                      }`}
                    >
                      {day.short_name}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Format Summary */}
          <div className="bg-orange-50 border border-orange-200 rounded-lg p-3 sm:p-4">
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Format</h3>
            <div className="grid grid-cols-2 gap-x-4 sm:gap-x-8 gap-y-2 text-xs sm:text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Duration:</span>
                <span className="font-medium text-gray-900">{selectedDuration} x {campaignDays}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-orange-600 font-medium">Campaign:</span>
                <span className="font-semibold text-gray-900">{campaignDays} days</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Per day:</span>
                <span className="font-medium text-gray-900">{perDaySlot} Slots</span>
              </div>
              <div className="flex justify-between">
                <span className="text-orange-600 font-medium">Total Slots:</span>
                <span className="font-semibold text-gray-900">{totalSlots}</span>
              </div>
            </div>
          </div>

          {/* Available Time Slots */}
          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Available time slots</h3>
            <div className="space-y-3">
              {timeSlots.map((slot) => {
                const isSelected = selectedTimeSlots.has(slot.id);
                const slotMultiplier = slot.percentage_change ? (1 + slot.percentage_change / 100) : 1;
                const slotPrice = getDurationPrice ? Math.round(getDurationPrice * slotMultiplier) : 0;
                
                return (
                  <button
                    key={slot.id}
                    onClick={() => toggleTimeSlot(slot.id)}
                    className={`w-full flex items-center justify-between p-3 sm:p-4 rounded-lg border-2 transition-all ${
                      isSelected
                        ? 'bg-green-50 border-green-500'
                        : 'bg-gray-50 border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="text-left flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <h4 className="text-xs sm:text-sm font-medium text-gray-900">{slot.name}</h4>
                        {slot.percentage_change && slot.percentage_change > 0 && (
                          <span className="px-2 py-0.5 bg-orange-100 text-orange-700 text-xs font-medium rounded">
                            ↗ Prime
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 sm:gap-3 text-xs text-gray-600 flex-wrap">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                          {formatTimeRange(slot.time_range)}
                        </span>
                        <span className="hidden sm:inline">•</span>
                        <span>{slot.available_slots || 11} Available</span>
                      </div>
                    </div>
                    <div className="text-right ml-3 flex-shrink-0">
                      <div className="text-base sm:text-lg font-bold text-gray-900">
                        ₹{slotPrice.toLocaleString()}
                      </div>
                      <div className="text-xs text-gray-600">Campaign</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Total Price Display */}
          {selectedTimeSlots.size > 0 && (
            <div className="bg-blue-50 border-2 border-blue-300 rounded-lg p-3 sm:p-4 sticky bottom-0">
              <div className="flex items-center justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <p className="text-xs sm:text-sm text-gray-600">Total Campaign Cost</p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {selectedTimeSlots.size} slot{selectedTimeSlots.size > 1 ? 's' : ''} × {totalSlots} ads × {campaignDays} days
                  </p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-xl sm:text-2xl font-bold text-blue-600">
                    ₹{Math.round(totalPricing.total).toLocaleString()}
                  </p>
                  <p className="text-xs text-gray-600">
                    ₹{Math.round(totalPricing.perSlot).toLocaleString()}/slot
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}