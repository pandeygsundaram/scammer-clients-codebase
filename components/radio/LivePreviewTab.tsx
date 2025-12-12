// components/radio/LivePreviewTab.tsx
'use client';

import { useState, useEffect } from 'react';
import { X, Radio, Check, Minus, Plus, Clock, Zap, Loader2 } from 'lucide-react';
import { radioLivePreviewAPI } from '@/lib/api/radioLivePreview';
import toast from 'react-hot-toast';
import type {
  AdFormat,
  TimeSlot,
} from '@/types/radio';
import type {
  LivePreviewField,
  LivePreviewDay,
  TimeSlotSelection,
} from '@/lib/api/radioLivePreview';

interface TimeSlotWithSelection extends TimeSlot {
  selected: boolean;
  selectedCount: number;
}

const durations = [
  { value: '10s', label: '10s', multiplier: '0.6x' },
  { value: '15s', label: '15s', multiplier: '0.8x' },
  { value: '30s', label: '30s', multiplier: '1x' },
  { value: '60s', label: '60s', multiplier: '1.8x' },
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

export function LivePreviewTab() {
  const [loading, setLoading] = useState(true);
  const [calculating, setCalculating] = useState(false);
  
  // Data from API
  const [stationData, setStationData] = useState<LivePreviewField | null>(null);
  const [adFormats, setAdFormats] = useState<AdFormat[]>([]);
  const [timeSlots, setTimeSlots] = useState<TimeSlotWithSelection[]>([]);
  const [availableDays, setAvailableDays] = useState<LivePreviewDay[]>([]);
  
  // User selections
  const [selectedFormat, setSelectedFormat] = useState<string | null>(null);
  const [selectedDuration, setSelectedDuration] = useState('30s');
  const [campaignDays, setCampaignDays] = useState(5);
  const [totalSlots, setTotalSlots] = useState(25);
  const [selectedDays, setSelectedDays] = useState<string[]>([]);
  
  // Pricing
  const [pricingData, setPricingData] = useState<any>(null);

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    try {
      setLoading(true);
      
      // Load live preview field and days in parallel
      const [previewRes, daysRes] = await Promise.all([
        radioLivePreviewAPI.getField(),
        radioLivePreviewAPI.getDays(),
      ]);

      console.log('📥 Preview Response:', previewRes);
      console.log('📥 Days Response:', daysRes);

      // Handle the nested response structure
      if (previewRes.data) {
        const responseData = previewRes.data as any;
        
        // Set station data from 'media' field
        if (responseData.media) {
          const media = responseData.media;
          setStationData({
            id: media.id,
            name: media.name || 'Unknown Station',
            description: media.description || '',
            frequency: media.freequency ? `${media.freequency} FM` : undefined,
            location: 'Chennai', // You may want to fetch city name from city ID via another API
            listeners: media.total_listeners ? `${media.total_listeners}M+` : undefined,
            language: media.primary_language || undefined,
            demographics: media.rating ? `Rating ${media.rating}/5` : undefined,
            peak_time: media.station_type ? media.station_type.charAt(0).toUpperCase() + media.station_type.slice(1) : undefined,
            base_rate: undefined, // Not in API response
            is_featured: false, // Not in API response
          });
        }

        // Set ad formats from 'ad_formats' field
        if (responseData.ad_formats && Array.isArray(responseData.ad_formats)) {
          const formats = responseData.ad_formats.map((format: any) => ({
            id: format.id,
            name: format.name,
            description: format.description,
            pricing_type: 'fixed' as const,
            base_duration: null,
            price: format.price,
          }));
          setAdFormats(formats);
          
          // Auto-select first format
          if (formats.length > 0 && formats[0].id) {
            setSelectedFormat(formats[0].id);
          }
        }

        // Set time slots from 'time_slot' field
        if (responseData.time_slot && Array.isArray(responseData.time_slot)) {
          const slotsWithSelection: TimeSlotWithSelection[] = responseData.time_slot.map((slot: any) => ({
            id: slot.id,
            name: slot.name,
            time_range: slot.time_range,
            description: slot.description,
            percentage_change: slot.percentage_change,
            is_active: true,
            selected: false,
            selectedCount: 0,
          }));
          setTimeSlots(slotsWithSelection);
        }
      }

      // Set available days with proper type handling
      const daysResponse = daysRes as any;
      let days: LivePreviewDay[] = [];
      
      if (Array.isArray(daysResponse.data)) {
        days = daysResponse.data;
      } else if (daysResponse.data && 'results' in daysResponse.data) {
        days = daysResponse.data.results || [];
      }
      
      console.log('✅ Days loaded:', days);
      setAvailableDays(days);
      
      // Auto-select some days (last 5 days)
      if (days.length > 0) {
        const defaultDays = days.slice(-5).map(d => d.short_name.toLowerCase());
        setSelectedDays(defaultDays);
        console.log('✅ Auto-selected days:', defaultDays);
      }

    } catch (error) {
      console.error('Error loading data:', error);
      toast.error('Failed to load preview data');
    } finally {
      setLoading(false);
    }
  };

  const selectFormat = (id: string) => {
    setSelectedFormat(id);
    setPricingData(null);
  };

  const toggleDay = (dayShortName: string) => {
    const dayLower = dayShortName.toLowerCase();
    setSelectedDays(prev =>
      prev.includes(dayLower) 
        ? prev.filter(d => d !== dayLower) 
        : [...prev, dayLower]
    );
    setPricingData(null);
  };

  const updateSlotCount = (slotId: string, delta: number) => {
    setTimeSlots(prev =>
      prev.map(slot =>
        slot.id === slotId
          ? {
              ...slot,
              selectedCount: Math.max(0, slot.selectedCount + delta),
              selected: slot.selectedCount + delta > 0,
            }
          : slot
      )
    );
    setPricingData(null);
  };

  const calculatePreview = async () => {
    if (!selectedFormat) {
      toast.error('Please select an ad format');
      return;
    }

    if (selectedDays.length === 0) {
      toast.error('Please select at least one day');
      return;
    }

    const selectedSlots = timeSlots.filter(s => s.selectedCount > 0);
    if (selectedSlots.length === 0) {
      toast.error('Please select at least one time slot');
      return;
    }

    try {
      setCalculating(true);

      const slots: TimeSlotSelection[] = selectedSlots.map(s => ({
        id: s.id,
        number: s.selectedCount,
      }));

      const response = await radioLivePreviewAPI.calculatePreview({
        media_type: 'radio',
        ad_format: selectedFormat,
        slots,
        days: selectedDays,
        campaign_duration: campaignDays,
        total_slots: totalSlots,
      });

      console.log('📊 Full API Response:', response);
      console.log('📊 Response.data:', response.data);
      
      if (response.data) {
        setPricingData(response.data);
        toast.success('Preview calculated successfully');
      } else if (response) {
        setPricingData(response);
        toast.success('Preview calculated successfully');
      } else {
        toast.error('No pricing data received from API');
      }
    } catch (error: any) {
      console.error('Error calculating preview:', error);
      toast.error(error.message || 'Failed to calculate preview');
    } finally {
      setCalculating(false);
    }
  };

  const perDaySlot = Math.ceil(totalSlots / campaignDays);
  const weekdays = availableDays.filter(d => !d.is_weekend);
  const weekends = availableDays.filter(d => d.is_weekend);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl overflow-hidden shadow-sm">
      {/* Station Header */}
      {stationData && (
        <div className="relative">
          {/* Background pattern */}
          <div className="absolute inset-0 bg-gradient-to-br from-gray-50 to-white" 
               style={{ 
                 backgroundImage: 'repeating-linear-gradient(45deg, transparent, transparent 10px, rgba(0,0,0,0.02) 10px, rgba(0,0,0,0.02) 20px)'
               }} 
          />
          
          <div className="relative p-6 border-b border-gray-200">
            <div className="flex items-start justify-between">
              <div className="flex items-start gap-4">
                <div className="w-16 h-16 bg-gradient-to-br from-amber-400 to-orange-500 rounded-xl flex items-center justify-center overflow-hidden shadow-lg">
                  {stationData.logo ? (
                    <img src={stationData.logo} alt={stationData.name} className="w-full h-full object-cover" />
                  ) : (
                    <Radio className="w-8 h-8 text-white" />
                  )}
                </div>
                <div>
                  <div className="flex items-center gap-3 mb-1">
                    <h2 className="text-xl font-bold text-gray-900">{stationData.name}</h2>
                  </div>
                  <div className="flex items-center gap-3 text-sm text-gray-600 mb-2">
                    {stationData.frequency && <span className="font-medium">{stationData.frequency}</span>}
                    {stationData.location && (
                      <span className="flex items-center gap-1">
                        <span className="w-1 h-1 bg-gray-400 rounded-full" />
                        Chennai
                      </span>
                    )}
                    {stationData.listeners && (
                      <span className="flex items-center gap-1">
                        <span className="w-1 h-1 bg-gray-400 rounded-full" />
                        {stationData.listeners} listeners
                      </span>
                    )}
                  </div>
                  {stationData.description && (
                    <p className="text-sm text-gray-600 max-w-2xl">
                      {stationData.description}
                    </p>
                  )}
                </div>
              </div>
              <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                <X className="w-5 h-5 text-gray-600" />
              </button>
            </div>

            {/* Stats */}
            <div className="flex items-center gap-3 mt-4">
              {stationData.language && (
                <div className="px-4 py-2 bg-white rounded-lg border border-gray-200 text-center">
                  <p className="text-xs text-gray-500 mb-0.5">Language</p>
                  <p className="text-sm font-semibold text-gray-900">{stationData.language}</p>
                </div>
              )}
              {stationData.peak_time && (
                <div className="px-4 py-2 bg-white rounded-lg border border-gray-200 text-center">
                  <p className="text-xs text-gray-500 mb-0.5">Station Type</p>
                  <p className="text-sm font-semibold text-gray-900">{stationData.peak_time}</p>
                </div>
              )}
              {stationData.demographics && (
                <div className="px-4 py-2 bg-white rounded-lg border border-gray-200 text-center">
                  <p className="text-xs text-gray-500 mb-0.5">Rating</p>
                  <p className="text-sm font-semibold text-gray-900">{stationData.demographics}</p>
                </div>
              )}
              {stationData.base_rate && (
                <div className="px-4 py-2 bg-white rounded-lg border border-gray-200 text-center">
                  <p className="text-xs text-gray-500 mb-0.5">Base rate</p>
                  <p className="text-sm font-semibold text-gray-900">₹{stationData.base_rate.toLocaleString()}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Content */}
      <div className="grid grid-cols-[240px_1fr]">
        {/* Left Sidebar - Ad Formats */}
        <div className="border-r border-gray-200 bg-gray-50">
          <div className="p-4">
            <div className="flex items-center gap-2 mb-4">
              <Radio className="w-4 h-4 text-red-500" />
              <span className="text-sm font-semibold text-gray-900">Ad Format</span>
            </div>
            <div className="space-y-2">
              {adFormats.map((format) => (
                <button
                  key={format.id}
                  onClick={() => selectFormat(format.id)}
                  className={`w-full text-left p-3 rounded-lg border-2 transition-all ${
                    selectedFormat === format.id
                      ? 'border-green-500 bg-white shadow-sm'
                      : 'border-transparent bg-white hover:border-gray-200'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-sm font-medium text-gray-900">{format.name}</span>
                        {selectedFormat === format.id && (
                          <Check className="w-4 h-4 text-green-500 flex-shrink-0" />
                        )}
                      </div>
                      <p className="text-xs text-gray-600 line-clamp-2 leading-relaxed">
                        {format.description}
                      </p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Panel - Configuration */}
        <div className="p-6 space-y-6">
          {/* Duration */}
          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Duration</h3>
            <div className="grid grid-cols-4 gap-3">
              {durations.map((dur) => (
                <button
                  key={dur.value}
                  onClick={() => {
                    setSelectedDuration(dur.value);
                    setPricingData(null);
                  }}
                  className={`px-3 py-2.5 rounded-lg border-2 text-center transition-all ${
                    selectedDuration === dur.value
                      ? 'border-green-500 bg-green-50'
                      : 'border-gray-200 bg-white hover:border-gray-300'
                  }`}
                >
                  <div className="text-sm font-semibold text-gray-900">{dur.label}</div>
                  <div className="text-xs text-gray-500 mt-0.5">{dur.multiplier}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Campaign Settings */}
          <div className="grid grid-cols-3 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Campaign duration in days
                <span className="block text-xs text-gray-500 font-normal mt-0.5">Max 7 days</span>
              </label>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    setCampaignDays(Math.max(1, campaignDays - 1));
                    setPricingData(null);
                  }}
                  className="w-9 h-9 flex items-center justify-center border-2 border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <Minus className="w-4 h-4 text-gray-600" />
                </button>
                <div className="flex-1 h-9 flex items-center justify-center bg-gray-50 border-2 border-gray-300 rounded-lg font-semibold text-gray-900">
                  {campaignDays}
                </div>
                <button
                  onClick={() => {
                    setCampaignDays(Math.min(30, campaignDays + 1));
                    setPricingData(null);
                  }}
                  className="w-9 h-9 flex items-center justify-center border-2 border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <Plus className="w-4 h-4 text-gray-600" />
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Total No.of Slots</label>
              <div className="flex items-center gap-2 mt-6">
                <button
                  onClick={() => {
                    setTotalSlots(Math.max(1, totalSlots - 1));
                    setPricingData(null);
                  }}
                  className="w-9 h-9 flex items-center justify-center border-2 border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <Minus className="w-4 h-4 text-gray-600" />
                </button>
                <div className="flex-1 h-9 flex items-center justify-center bg-gray-50 border-2 border-gray-300 rounded-lg font-semibold text-gray-900">
                  {totalSlots}
                </div>
                <button
                  onClick={() => {
                    setTotalSlots(totalSlots + 1);
                    setPricingData(null);
                  }}
                  className="w-9 h-9 flex items-center justify-center border-2 border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <Plus className="w-4 h-4 text-gray-600" />
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Per day Slot</label>
              <div className="flex items-center justify-center h-9 bg-gray-100 border-2 border-gray-300 rounded-lg font-semibold text-gray-900 mt-6">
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
            <div className="grid grid-cols-2 gap-6">
              <div>
                <p className="text-xs font-medium text-gray-600 mb-2">Weekdays</p>
                <div className="flex flex-wrap gap-2">
                  {weekdays.map((day) => (
                    <button
                      key={day.id}
                      onClick={() => toggleDay(day.short_name)}
                      className={`px-4 py-2 rounded-lg border-2 text-sm font-medium transition-all ${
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
                      className={`px-4 py-2 rounded-lg border-2 text-sm font-medium transition-all ${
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
          <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Format</h3>
            <div className="grid grid-cols-2 gap-x-8 gap-y-2 text-sm">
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
              {timeSlots.map((slot) => (
                <div
                  key={slot.id}
                  className={`flex items-center justify-between p-4 rounded-lg border-2 transition-all ${
                    slot.selected
                      ? 'bg-green-50 border-green-500'
                      : 'bg-gray-50 border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="text-sm font-medium text-gray-900">{slot.name}</h4>
                      {slot.percentage_change && slot.percentage_change > 0 && (
                        <span className="px-2 py-0.5 bg-green-100 text-green-700 text-xs font-medium rounded flex items-center gap-1">
                          <Zap className="w-3 h-3" /> +{slot.percentage_change}%
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-gray-600">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{formatTimeRange(slot.time_range)}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => updateSlotCount(slot.id, -1)}
                      disabled={slot.selectedCount === 0}
                      className="w-8 h-8 flex items-center justify-center border-2 border-gray-300 rounded-lg hover:bg-gray-100 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                    >
                      <Minus className="w-4 h-4 text-gray-600" />
                    </button>
                    <div className="w-12 h-8 flex items-center justify-center bg-white border-2 border-gray-300 rounded-lg font-semibold text-gray-900">
                      {slot.selectedCount}
                    </div>
                    <button
                      onClick={() => updateSlotCount(slot.id, 1)}
                      className="w-8 h-8 flex items-center justify-center border-2 border-gray-300 rounded-lg hover:bg-gray-100 transition-colors"
                    >
                      <Plus className="w-4 h-4 text-gray-600" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Calculate Button */}
          <div className="flex justify-center pt-4">
            <button
              onClick={calculatePreview}
              disabled={calculating}
              className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
            >
              {calculating ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Calculating...
                </>
              ) : (
                'Calculate Preview'
              )}
            </button>
          </div>

          {/* Pricing Results */}
          {pricingData && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 space-y-4">
              <h3 className="text-lg font-semibold text-gray-900">Pricing Breakdown</h3>
              
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Base Price:</span>
                  <span className="font-medium text-gray-900">
                    ₹{(pricingData.pricing?.base_price ?? 0).toLocaleString()}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Duration Multiplier:</span>
                  <span className="font-medium text-gray-900">
                    {pricingData.pricing?.duration_multiplier ?? 1}x
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Format Multiplier:</span>
                  <span className="font-medium text-gray-900">
                    {pricingData.pricing?.format_multiplier ?? 1}x
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Time Slot Multiplier:</span>
                  <span className="font-medium text-gray-900">
                    {pricingData.pricing?.time_slot_multiplier ?? 1}x
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Day Multiplier:</span>
                  <span className="font-medium text-gray-900">
                    {pricingData.pricing?.day_multiplier ?? 1}x
                  </span>
                </div>
                
                <div className="border-t-2 border-blue-200 pt-3 mt-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-gray-900">Subtotal:</span>
                    <span className="font-bold text-gray-900">
                      ₹{(pricingData.pricing?.subtotal ?? 0).toLocaleString()}
                    </span>
                  </div>
                </div>
                
                <div className="bg-white border-2 border-blue-300 rounded-lg p-4 mt-3">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-base font-bold text-gray-900">Total Campaign Cost:</span>
                    <span className="text-2xl font-bold text-blue-600">
                      ₹{(pricingData.pricing?.total ?? 0).toLocaleString()}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-600">Per slot price:</span>
                    <span className="text-sm font-semibold text-gray-900">
                      ₹{(pricingData.pricing?.per_slot_price ?? 0).toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>

              {/* Debug Info */}
              {process.env.NODE_ENV === 'development' && (
                <details className="pt-4 border-t border-blue-200">
                  <summary className="text-xs font-semibold text-gray-700 cursor-pointer hover:text-gray-900">
                    Debug: Raw API Response
                  </summary>
                  <pre className="mt-2 text-xs text-gray-600 bg-white p-3 rounded border border-gray-200 overflow-auto max-h-60">
                    {JSON.stringify(pricingData, null, 2)}
                  </pre>
                </details>
              )}

              {/* Campaign Details */}
              {pricingData.breakdown && (
                <div className="border-t border-blue-200 pt-4 mt-4">
                  <h4 className="text-sm font-semibold text-gray-900 mb-2">Campaign Details</h4>
                  <div className="space-y-1 text-sm text-gray-700">
                    {pricingData.breakdown.ad_format && (
                      <p>• Ad Format: <span className="font-medium">{pricingData.breakdown.ad_format}</span></p>
                    )}
                    {pricingData.breakdown.duration && (
                      <p>• Duration: <span className="font-medium">{pricingData.breakdown.duration}</span></p>
                    )}
                    {pricingData.breakdown.campaign_days !== undefined && (
                      <p>• Campaign Days: <span className="font-medium">{pricingData.breakdown.campaign_days}</span></p>
                    )}
                    {pricingData.breakdown.total_slots !== undefined && (
                      <p>• Total Slots: <span className="font-medium">{pricingData.breakdown.total_slots}</span></p>
                    )}
                    {pricingData.breakdown.selected_days && pricingData.breakdown.selected_days.length > 0 && (
                      <p>• Selected Days: <span className="font-medium">{pricingData.breakdown.selected_days.join(', ')}</span></p>
                    )}
                    
                    {pricingData.breakdown.time_slots && pricingData.breakdown.time_slots.length > 0 && (
                      <div className="mt-2">
                        <p className="font-semibold text-gray-900">Time Slots:</p>
                        {pricingData.breakdown.time_slots.map((ts: any, idx: number) => (
                          <p key={idx} className="ml-2">
                            • {ts.name} ({ts.time_range}): {ts.slots_allocated} slots - ₹{(ts.price ?? 0).toLocaleString()}
                          </p>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}