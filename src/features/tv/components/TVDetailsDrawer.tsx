// components/tv/TVDetailsDrawer.tsx
'use client';

import { X, Bookmark, GitCompare, Clock, Check, Minus, Plus, ChevronDown, Loader2 } from 'lucide-react';
import { useEffect, useState, useCallback } from 'react';
import Image from 'next/image';
import { useSavedStore } from '@/store/useSavedStore';
import { useTVStore } from '@/features/tv/store/useTVStore';
import { useCartStore } from '@/store/useCartStore';
import toast from 'react-hot-toast';
import { cn } from '@/lib/utils';
import { fetchTVStationDetails } from '@/features/tv/api/tv';
import type { TransformedTVStation, TVAdFormat } from '@/features/tv/api/tv';

interface TVDetailsDrawerProps {
  open: boolean;
  onClose: () => void;
  station: TransformedTVStation | null;
}

interface TimeSlot {
  id: string;
  name: string;
  time_range: string;
  description: string;
  percentage_change: number;
}

interface StationDetails {
  media_data: {
    id: string;
    name: string;
    channel_number?: string;
    city: { id: string; name: string };
    primary_language: string | null;
    station_type: string;
    total_viewers: string;
    description: string;
    image: string;
    rating: string;
    base_rate: number;
    total_slots: number;
  };
  ad_formats: TVAdFormat[];
  time_slot: TimeSlot[];
}

interface CartItem {
  newspaper_id: string;
  newspaper_name: string;
  newspaper_description: string;
  format: string;
  format_id: string;
  format_display: string;
  position: string;
  position_id: string;
  position_display: string;
  selected_days: string[];
  insertions: number;
  base_price: number;
}

const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
const weekends = ['Sat', 'Sun'];

export function TVDetailsDrawer({ open, onClose, station }: TVDetailsDrawerProps) {
  // Loading and data states
  const [isLoading, setIsLoading] = useState(false);
  const [details, setDetails] = useState<StationDetails | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Selection states
  const [selectedDuration, setSelectedDuration] = useState('30');
  const [campaignDays, setCampaignDays] = useState(5);
  const [totalSlots, setTotalSlots] = useState(25);
  const [perDaySlot, setPerDaySlot] = useState(5);
  const [selectedDays, setSelectedDays] = useState<string[]>(['Wed', 'Thu', 'Fri', 'Sat', 'Sun']);
  const [selectedFormat, setSelectedFormat] = useState<string>('');
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<string>('');
  const [imageError, setImageError] = useState<Record<string, boolean>>({});

  const { addToSaved, isSaved } = useSavedStore();
  const { addToCompare } = useTVStore();
  const { addToCart } = useCartStore();

  // Memoized loadStationDetails
  const loadStationDetails = useCallback(async () => {
    if (!station?.id) return;

    try {
      setIsLoading(true);
      setError(null);

      console.log('📡 Fetching TV station details for:', station.id);

      const response = await fetchTVStationDetails(station.id);

      if (response.status && response.data) {
        console.log('✅ TV station details loaded:', response.data);
        setDetails(response.data);

        // Auto-select first format and time slot
        if (response.data.ad_formats && response.data.ad_formats.length > 0) {
          setSelectedFormat(response.data.ad_formats[0].id);
          // Set default duration from first format
          if (response.data.ad_formats[0].base_duration) {
            setSelectedDuration(response.data.ad_formats[0].base_duration.toString());
          }
        }
        if (response.data.time_slot && response.data.time_slot.length > 0) {
          setSelectedTimeSlot(response.data.time_slot[0].id);
        }
      } else {
        throw new Error('Failed to load station details');
      }
    } catch (err) {
      const error = err as Error;
      console.error('❌ Error loading TV station details:', error);
      setError(error.message || 'Failed to load station details');
      toast.error('Failed to load station details');
    } finally {
      setIsLoading(false);
    }
  }, [station?.id]);

  // Fetch station details when drawer opens
  useEffect(() => {
    if (open && station?.id) {
      loadStationDetails();
    }
  }, [open, station?.id, loadStationDetails]);

  // Handle body scroll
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

  // Calculate per day slot
  useEffect(() => {
    if (campaignDays > 0) {
      setPerDaySlot(Math.ceil(totalSlots / campaignDays));
    }
  }, [totalSlots, campaignDays]);

  if (!open || !station) return null;

  const toggleDay = (day: string) => {
    setSelectedDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  };

  const handleAddToCart = async () => {
    if (selectedDays.length === 0) {
      toast.error('Please select at least one day');
      return;
    }

    if (!details || !selectedTimeSlot) {
      toast.error('Please select a time slot');
      return;
    }

    const selectedSlotData = details.time_slot.find(t => t.id === selectedTimeSlot);
    const selectedFormatData = details.ad_formats.find(f => f.id === selectedFormat);
    
    const cartItem: CartItem = {
      newspaper_id: station.id,
      newspaper_name: station.name,
      newspaper_description: station.description,
      format: selectedFormat,
      format_id: selectedFormat,
      format_display: selectedFormatData?.name || 'TV Ad',
      position: selectedSlotData?.name || 'Time Slot',
      position_id: selectedTimeSlot,
      position_display: selectedSlotData?.name || 'Time Slot',
      selected_days: selectedDays,
      insertions: totalSlots,
      base_price: selectedFormatData?.price || details.media_data.base_rate,
    };

    await addToCart(cartItem);

    toast.success('Added to cart successfully!');
    onClose();
  };

  const selectedFormatData = details?.ad_formats.find(f => f.id === selectedFormat);
  const totalPrice = (selectedFormatData?.price || details?.media_data.base_rate || 0) * totalSlots;

  // Get duration options from selected format
  const durationOptions = selectedFormatData?.duration_option || ['10', '15', '30', '60'];

  return (
    <>
      <div 
        className={cn(
          "fixed inset-0 bg-black/50 z-50 transition-opacity duration-300",
          open ? "opacity-100" : "opacity-0 pointer-events-none"
        )}
        onClick={onClose} 
      />

      <div 
        className={cn(
          "fixed inset-y-0 right-0 w-full max-w-4xl bg-white shadow-2xl z-50 flex flex-col transition-transform duration-300 ease-out",
          open ? "translate-x-0" : "translate-x-full"
        )}
      >
        {/* Header */}
        <div className="border-b border-gray-200 px-6 py-4 shrink-0">
          <div className="flex items-start justify-between mb-3">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <h2 className="text-lg font-bold text-gray-900">{station.name}</h2>
                {station.tags?.includes('Popular') && (
                  <span className="px-2 py-0.5 bg-green-100 text-green-700 text-xs font-medium rounded">
                    ✓ Featured
                  </span>
                )}
              </div>
              <div className="flex items-center gap-3 text-xs text-gray-600 mb-2">
                <span>📺 Ch. {station.channelNumber}</span>
                <span>📍 {station.city}</span>
                <span>👥 {station.reach}</span>
              </div>
              <p className="text-xs text-gray-600 leading-relaxed">
                {station.description}
              </p>
            </div>
            <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded shrink-0 ml-2">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-4 gap-3">
            <div className="px-3 py-2 bg-gray-50 rounded text-center">
              <p className="text-[10px] text-gray-500 mb-0.5">Language</p>
              <p className="text-xs font-semibold text-gray-900">{station.language}</p>
            </div>
            <div className="px-3 py-2 bg-gray-50 rounded text-center">
              <p className="text-[10px] text-gray-500 mb-0.5">Type</p>
              <p className="text-xs font-semibold text-gray-900 capitalize">{station.type}</p>
            </div>
            <div className="px-3 py-2 bg-gray-50 rounded text-center">
              <p className="text-[10px] text-gray-500 mb-0.5">Rating</p>
              <p className="text-xs font-semibold text-gray-900">⭐ {station.rating}</p>
            </div>
            <div className="px-3 py-2 bg-gray-50 rounded text-center">
              <p className="text-[10px] text-gray-500 mb-0.5 font-['Poppins']">Base rate</p>
              <p className="text-xs font-semibold text-gray-900 font-['Poppins']" suppressHydrationWarning>₹{station.price.toLocaleString('en-IN')}</p>
            </div>
          </div>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <Loader2 className="w-12 h-12 animate-spin text-blue-600 mx-auto mb-4" />
              <p className="text-gray-600">Loading station details...</p>
            </div>
          </div>
        )}

        {/* Error State */}
        {error && !isLoading && (
          <div className="flex-1 flex items-center justify-center p-6">
            <div className="text-center max-w-md">
              <div className="text-red-500 text-5xl mb-4">⚠️</div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Failed to Load Details</h3>
              <p className="text-gray-600 mb-4">{error}</p>
              <button
                onClick={loadStationDetails}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Try Again
              </button>
            </div>
          </div>
        )}

        {/* Body - Two Column Layout */}
        {!isLoading && !error && details && (
          <div className="flex-1 overflow-y-auto flex">
            {/* Left Column - Ad Format with Images */}
            <div className="w-64 border-r border-gray-200 px-4 py-5 flex-shrink-0 bg-white">
              <div className="flex items-center gap-1 mb-3">
                <span className="text-sm font-semibold text-gray-900">📺 Ad Format</span>
              </div>
              <div className="space-y-3">
                {details.ad_formats.length === 0 ? (
                  <p className="text-xs text-gray-500">No ad formats available</p>
                ) : (
                  details.ad_formats.map((format) => (
                    <button
                      key={format.id}
                      onClick={() => {
                        setSelectedFormat(format.id);
                        if (format.base_duration) {
                          setSelectedDuration(format.base_duration.toString());
                        }
                      }}
                      className={cn(
                        "w-full rounded-lg border-2 text-left transition-all relative overflow-hidden",
                        selectedFormat === format.id
                          ? "border-green-500 bg-white"
                          : "border-gray-200 hover:border-gray-300 bg-white"
                      )}
                    >
                      {/* Image Section */}
                      {format.image && !imageError[format.id] && (
                        <div className="relative w-full h-32 bg-gray-100">
                          <Image
                            src={format.image}
                            alt={format.name}
                            fill
                            className="object-cover"
                            onError={() => setImageError(prev => ({ ...prev, [format.id]: true }))}
                          />
                        </div>
                      )}
                      
                      {/* Content Section */}
                      <div className="p-3">
                        {selectedFormat === format.id && (
                          <div className="absolute top-2 right-2 w-4 h-4 bg-green-600 rounded-full flex items-center justify-center z-10">
                            <Check className="w-2.5 h-2.5 text-white" />
                          </div>
                        )}
                        <div className="flex items-baseline justify-between mb-1">
                          <span className="text-sm font-medium text-gray-900 font-['Poppins']">{format.name}</span>
                          <span className="text-xs text-gray-600 font-['Poppins']" suppressHydrationWarning>₹{format.price.toLocaleString('en-IN')}</span>
                        </div>
                        <p className="text-xs text-gray-600 leading-snug line-clamp-2 mb-2 font-['Poppins']">
                          {format.description}
                        </p>
                        {/* Duration info */}
                        <div className="text-xs text-gray-500">
                          {format.min_duration}s - {format.max_duration}s
                        </div>
                      </div>
                    </button>
                  ))
                )}
              </div>
            </div>

            {/* Right Column - All Other Content */}
            <div className="flex-1 overflow-y-auto px-6 py-5 bg-white">
              {/* Duration */}
              <div className="mb-6">
                <h4 className="text-sm font-semibold text-gray-900 mb-3">Duration (seconds)</h4>
                <div className="grid grid-cols-4 gap-3">
                  {durationOptions.map((dur) => (
                    <button
                      key={dur}
                      onClick={() => setSelectedDuration(dur)}
                      className={cn(
                        "px-4 py-2.5 rounded-lg border-2 text-center transition-all",
                        selectedDuration === dur
                          ? "border-green-500 bg-green-50"
                          : "border-gray-200 hover:border-gray-300 bg-white"
                      )}
                    >
                      <p className="text-sm font-semibold text-gray-900">{dur}s</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Campaign Settings */}
              <div className="mb-6">
                <div className="grid grid-cols-3 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-900 mb-1">
                      Campaign duration in days
                    </label>
                    <p className="text-xs text-gray-500 mb-3">Max 7 days</p>
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => setCampaignDays(Math.max(1, campaignDays - 1))} 
                        className="w-12 h-12 flex items-center justify-center border-2 border-gray-300 rounded-lg hover:bg-gray-50 transition-colors shrink-0"
                      >
                        <Minus className="w-4 h-4 text-gray-700" />
                      </button>
                      <div className="flex-1 h-12 flex items-center justify-center bg-gray-50 border-2 border-gray-300 rounded-lg text-base font-semibold text-gray-900">
                        {campaignDays}
                      </div>
                      <button 
                        onClick={() => setCampaignDays(Math.min(7, campaignDays + 1))} 
                        className="w-12 h-12 flex items-center justify-center border-2 border-gray-300 rounded-lg hover:bg-gray-50 transition-colors flex-shrink-0"
                      >
                        <Plus className="w-4 h-4 text-gray-700" />
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-900 mb-1">Total No.of Slots</label>
                    <p className="text-xs text-transparent mb-3">spacer</p>
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => setTotalSlots(Math.max(1, totalSlots - 1))} 
                        className="w-12 h-12 flex items-center justify-center border-2 border-gray-300 rounded-lg hover:bg-gray-50 transition-colors flex-shrink-0"
                      >
                        <Minus className="w-4 h-4 text-gray-700" />
                      </button>
                      <div className="flex-1 h-12 flex items-center justify-center bg-gray-50 border-2 border-gray-300 rounded-lg text-base font-semibold text-gray-900">
                        {totalSlots}
                      </div>
                      <button 
                        onClick={() => setTotalSlots(totalSlots + 1)} 
                        className="w-12 h-12 flex items-center justify-center border-2 border-gray-300 rounded-lg hover:bg-gray-50 transition-colors flex-shrink-0"
                      >
                        <Plus className="w-4 h-4 text-gray-700" />
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-900 mb-1">Per day Slot</label>
                    <p className="text-xs text-transparent mb-3">spacer</p>
                    <div className="h-12 flex items-center justify-center bg-gray-100 border-2 border-gray-300 rounded-lg text-base font-semibold text-gray-900">
                      {perDaySlot}
                    </div>
                  </div>
                </div>
              </div>

              {/* Select Days */}
              <div className="mb-6">
                <div className="flex items-center gap-2 mb-4">
                  <h4 className="text-sm font-semibold text-gray-900">Select days</h4>
                  <span className="px-2.5 py-0.5 bg-gray-100 text-xs font-medium text-gray-700 rounded-full">
                    {selectedDays.length} days
                  </span>
                </div>
                
                <div className="flex items-start gap-8">
                  <div>
                    <p className="text-xs font-medium text-gray-600 mb-2">Weekdays</p>
                    <div className="flex gap-2">
                      {weekdays.map((day) => (
                        <button
                          key={day}
                          onClick={() => toggleDay(day)}
                          className={cn(
                            "px-4 py-2.5 rounded-lg border-2 text-sm font-medium transition-all min-w-[60px]",
                            selectedDays.includes(day)
                              ? "bg-green-500 text-white border-green-500"
                              : "bg-white text-gray-700 border-gray-200 hover:border-gray-300"
                          )}
                        >
                          {day}
                        </button>
                      ))}
                    </div>
                  </div>
                  
                  <div>
                    <p className="text-xs font-medium text-gray-600 mb-2">Weekends</p>
                    <div className="flex gap-2">
                      {weekends.map((day) => (
                        <button
                          key={day}
                          onClick={() => toggleDay(day)}
                          className={cn(
                            "px-4 py-2.5 rounded-lg border-2 text-sm font-medium transition-all min-w-[60px]",
                            selectedDays.includes(day)
                              ? "bg-green-500 text-white border-green-500"
                              : "bg-white text-gray-700 border-gray-200 hover:border-gray-300"
                          )}
                        >
                          {day}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Format Summary */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                <h4 className="text-sm font-semibold text-gray-900 mb-3">Format</h4>
                <div className="grid grid-cols-2 gap-x-8 gap-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Duration:</span>
                    <span className="font-medium text-gray-900">{selectedDuration}s x {campaignDays}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-blue-600 font-medium">Campaign:</span>
                    <span className="font-semibold text-gray-900">{campaignDays} days</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Per day:</span>
                    <span className="font-medium text-gray-900">{perDaySlot} Slots</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-blue-600 font-medium">Total Slots:</span>
                    <span className="font-semibold text-gray-900">{totalSlots}</span>
                  </div>
                </div>
              </div>

              {/* Available Time Slots */}
              <div>
                <h4 className="text-sm font-semibold text-gray-900 mb-3">Available time slots</h4>
                {details.time_slot.length === 0 ? (
                  <p className="text-sm text-gray-500 py-4">No time slots available</p>
                ) : (
                  <div className="space-y-3">
                    {details.time_slot.map((slot) => {
                      const slotPrice = selectedFormatData?.price || details.media_data.base_rate;
                      const adjustedPrice = slotPrice * (1 + (slot.percentage_change / 100));
                      const isPrime = slot.percentage_change > 0;

                      return (
                        <button
                          key={slot.id}
                          onClick={() => setSelectedTimeSlot(slot.id)}
                          className={cn(
                            "w-full p-4 rounded-lg border transition-all text-left",
                            selectedTimeSlot === slot.id
                              ? "border-blue-500 bg-blue-50"
                              : "border-gray-200 hover:border-gray-300 bg-white"
                          )}
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <span className="text-sm font-medium text-gray-900 capitalize">{slot.name}</span>
                                {isPrime && (
                                  <span className="px-2 py-0.5 bg-orange-500 text-white text-[10px] font-medium rounded uppercase">
                                    ⚡ PRIME
                                  </span>
                                )}
                                {slot.percentage_change !== 0 && (
                                  <span className={cn(
                                    "text-[10px] font-medium",
                                    slot.percentage_change > 0 ? "text-orange-600" : "text-green-600"
                                  )}>
                                    {slot.percentage_change > 0 ? '+' : ''}{slot.percentage_change}%
                                  </span>
                                )}
                              </div>
                              <div className="flex items-center gap-2 text-xs text-gray-600">
                                <span className="flex items-center gap-1">
                                  <Clock className="w-3.5 h-3.5" />
                                  {slot.time_range}
                                </span>
                              </div>
                              {slot.description && (
                                <p className="text-xs text-gray-500 mt-1">{slot.description}</p>
                              )}
                            </div>
                            <div className="text-right ml-4">
                              <p className="text-base font-bold text-gray-900 font-['Poppins']" suppressHydrationWarning>₹{Math.round(adjustedPrice).toLocaleString('en-IN')}</p>
                              <p className="text-xs text-gray-500 font-['Poppins']">per slot</p>
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Footer */}
        {!isLoading && !error && details && (
          <div className="border-t border-gray-200 px-6 py-3 bg-white flex-shrink-0">
            <div className="flex items-center justify-end">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => station && addToSaved(station)}
                  className="flex items-center gap-1.5 px-4 py-2 border border-gray-300 rounded-lg text-xs font-medium text-gray-900 hover:bg-gray-50 transition-colors"
                >
                  <Bookmark className="w-3.5 h-3.5" />
                  Save
                </button>
                <button
                  onClick={() => station && addToCompare(station)}
                  className="flex items-center gap-1.5 px-4 py-2 border border-gray-300 rounded-lg text-xs font-medium text-gray-900 hover:bg-gray-50 transition-colors"
                >
                  <GitCompare className="w-3.5 h-3.5" />
                  Compare
                </button>
                <button
                  onClick={handleAddToCart}
                  disabled={selectedDays.length === 0 || !selectedTimeSlot || !selectedFormat}
                  className="px-5 py-2 bg-blue-600 text-white rounded-lg text-xs font-semibold hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Add  ₹{totalPrice.toLocaleString('en-IN')}
                </button>
                <button className="flex items-center gap-1 px-4 py-2 border border-gray-300 rounded-lg text-xs font-medium text-gray-900 hover:bg-gray-50 transition-colors">
                  Add to Budget
                  <ChevronDown className="w-3 h-3" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
