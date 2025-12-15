// components/radio/DetailsDrawer.tsx
'use client';

import { X, Bookmark, GitCompare, Clock, Check, Minus, Plus, ChevronDown } from 'lucide-react';
import { RadioStation } from '@/lib/data/mockRadioData';
import { useEffect, useState } from 'react';
import { useSaved } from '@/contexts/SavedContext';
import { useRadioCompare } from '@/contexts/RadioCompareContext';
import { useCart } from '@/contexts/CartContext';
import toast from 'react-hot-toast';
import { cn } from '@/lib/utils';

interface DetailsDrawerProps {
  open: boolean;
  onClose: () => void;
  station: RadioStation | null;
}

const adFormats = [
  { id: 'spot-ads', name: 'Spot Ads', description: 'Pre-produced ads aired during breaks for marketing, launches, and...' },
  { id: 'sponsored-segments', name: 'Sponsored segments', description: 'Brand integration in regular segments like traffic or weather for s...', rate: '1.5x' },
];

const timeSlots = [
  { id: 1, name: 'Sunrise Special', time: '6:30 AM - 9:30 AM', available: 11, price: 17500, isPrime: true },
  { id: 2, name: 'Afternoon Classic', time: '12 PM - 3:00 PM', available: 20, price: 30000, isPrime: false },
  { id: 3, name: 'Evening Rush', time: '5:00 PM - 8:00 PM', available: 8, price: 39000, isPrime: true },
  { id: 4, name: 'Night Show', time: '9:00 PM - 12:00 AM', available: 25, price: 17500, isPrime: false },
];

const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
const weekends = ['Sat', 'Sun'];

export function DetailsDrawer({ open, onClose, station }: DetailsDrawerProps) {
  const [selectedDuration, setSelectedDuration] = useState('30s');
  const [campaignDays, setCampaignDays] = useState(5);
  const [totalSlots, setTotalSlots] = useState(25);
  const [perDaySlot, setPerDaySlot] = useState(5);
  const [selectedDays, setSelectedDays] = useState(['Wed', 'Thu', 'Fri', 'Sat', 'Sun']);
  const [selectedFormat, setSelectedFormat] = useState('spot-ads');
  const [selectedTimeSlot, setSelectedTimeSlot] = useState(3);

  const { addToSaved } = useSaved();
  const { addToCompare } = useRadioCompare();
  const { addToCart } = useCart();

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

  if (!open || !station) return null;

  const toggleDay = (day: string) => {
    setSelectedDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  };

  const durations = [
    { value: '10s', label: '10s', rate: '0.6x' },
    { value: '15s', label: '15s', rate: '0.8x' },
    { value: '30s', label: '30s', rate: '1x' },
    { value: '60s', label: '60s', rate: '1.8x' },
  ];

  const handleAddToCart = async () => {
    if (selectedDays.length === 0) {
      toast.error('Please select at least one day');
      return;
    }

    const selectedSlot = timeSlots.find(t => t.id === selectedTimeSlot);
    
    await addToCart({
      newspaper_id: station.id,
      newspaper_name: station.name,
      newspaper_description: station.description || `${station.type} - ${station.city}`,
      format: selectedFormat,
      format_id: selectedFormat,
      format_display: adFormats.find(f => f.id === selectedFormat)?.name || 'Spot Ads',
      position: selectedSlot?.name || 'Morning Drive',
      position_id: String(selectedTimeSlot),
      position_display: selectedSlot?.name || 'Morning Drive',
      selected_days: selectedDays,
      insertions: 1,
      base_price: selectedSlot?.price || station.price,
    } as any);

    onClose();
  };

  const selectedSlot = timeSlots.find(t => t.id === selectedTimeSlot);
  const totalPrice = selectedSlot?.price || 17500;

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
        <div className="border-b border-gray-200 px-6 py-4 flex-shrink-0">
          <div className="flex items-start justify-between mb-3">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <h2 className="text-lg font-bold text-gray-900">{station.name}</h2>
                <span className="px-2 py-0.5 bg-green-100 text-green-700 text-xs font-medium rounded">
                  ✓ Featured
                </span>
              </div>
              <div className="flex items-center gap-3 text-xs text-gray-600 mb-2">
                <span>📻 {station.frequency}</span>
                <span>📍 {station.city}</span>
                <span>👥 {station.listeners}M+ listeners</span>
              </div>
              <p className="text-xs text-gray-600 leading-relaxed">
                {station.description || "Chennai's most loved Bollywood music station. Connects with urban millennials through trending hits, celebrity interviews, and engaging entertainment"}
              </p>
            </div>
            <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded flex-shrink-0 ml-2">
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
              <p className="text-[10px] text-gray-500 mb-0.5">Demographics</p>
              <p className="text-xs font-semibold text-gray-900">Age 22-40</p>
            </div>
            <div className="px-3 py-2 bg-gray-50 rounded text-center">
              <p className="text-[10px] text-gray-500 mb-0.5">Peak Listeners</p>
              <p className="text-xs font-semibold text-gray-900">7:30 AM - 9:30 AM</p>
            </div>
            <div className="px-3 py-2 bg-gray-50 rounded text-center">
              <p className="text-[10px] text-gray-500 mb-0.5">Base rate</p>
              <p className="text-xs font-semibold text-gray-900">₹13,500</p>
            </div>
          </div>
        </div>

        {/* Body - Two Column Layout */}
        <div className="flex-1 overflow-y-auto flex">
          {/* Left Column - Ad Format Only */}
          <div className="w-56 border-r border-gray-200 px-4 py-5 flex-shrink-0 bg-white">
            <div className="flex items-center gap-1 mb-3">
              <span className="text-sm font-semibold text-gray-900">📻 Ad Format</span>
            </div>
            <div className="space-y-3">
              {adFormats.map((format) => (
                <button
                  key={format.id}
                  onClick={() => setSelectedFormat(format.id)}
                  className={cn(
                    "w-full p-3 rounded-lg border-2 text-left transition-all relative",
                    selectedFormat === format.id
                      ? "border-green-500 bg-white"
                      : "border-gray-200 hover:border-gray-300 bg-white"
                  )}
                >
                  {selectedFormat === format.id && (
                    <div className="absolute top-2.5 right-2.5 w-4 h-4 bg-green-600 rounded-full flex items-center justify-center">
                      <Check className="w-2.5 h-2.5 text-white" />
                    </div>
                  )}
                  <div className="pr-7">
                    <div className="flex items-baseline justify-between mb-1">
                      <span className="text-sm font-medium text-gray-900">{format.name}</span>
                      {format.rate && (
                        <span className="text-xs text-gray-600">{format.rate}</span>
                      )}
                    </div>
                    <p className="text-xs text-gray-600 leading-snug line-clamp-2">
                      {format.description}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Right Column - All Other Content */}
          <div className="flex-1 overflow-y-auto px-6 py-5 bg-white">
            {/* Duration */}
            <div className="mb-6">
              <h4 className="text-sm font-semibold text-gray-900 mb-3">Duration</h4>
              <div className="grid grid-cols-4 gap-3">
                {durations.map((dur) => (
                  <button
                    key={dur.value}
                    onClick={() => setSelectedDuration(dur.value)}
                    className={cn(
                      "px-4 py-2.5 rounded-lg border-2 text-center transition-all",
                      selectedDuration === dur.value
                        ? "border-green-500 bg-green-50"
                        : "border-gray-200 hover:border-gray-300 bg-white"
                    )}
                  >
                    <p className="text-sm font-semibold text-gray-900">{dur.label}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{dur.rate}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Campaign Settings - Proper Layout */}
            <div className="mb-6">
              <div className="grid grid-cols-3 gap-6">
                {/* Campaign Duration */}
                <div>
                  <label className="block text-sm font-medium text-gray-900 mb-1">
                    Campaign duration in days
                  </label>
                  <p className="text-xs text-gray-500 mb-3">Max 7 days</p>
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => setCampaignDays(Math.max(1, campaignDays - 1))} 
                      className="w-12 h-12 flex items-center justify-center border-2 border-gray-300 rounded-lg hover:bg-gray-50 transition-colors flex-shrink-0"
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

                {/* Total Slots */}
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

                {/* Per Day Slot */}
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
                {/* Weekdays */}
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
                
                {/* Weekends */}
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
                  <span className="font-medium text-gray-900">{selectedDuration} x {campaignDays}</span>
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
              <div className="space-y-3">
                {timeSlots.map((slot) => (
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
                          <span className="text-sm font-medium text-gray-900">{slot.name}</span>
                          {slot.isPrime && (
                            <span className="px-2 py-0.5 bg-orange-500 text-white text-[10px] font-medium rounded uppercase">
                              ⚡ PRIME
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 text-xs text-gray-600">
                          <span className="flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5" />
                            {slot.time}
                          </span>
                          <span>•</span>
                          <span>{slot.available} Available</span>
                        </div>
                      </div>
                      <div className="text-right ml-4">
                        <p className="text-base font-bold text-gray-900">₹{slot.price.toLocaleString()}</p>
                        <p className="text-xs text-gray-500">Campaign</p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-gray-200 px-6 py-3 bg-white flex-shrink-0">
          <div className="flex items-center justify-end">
            <div className="flex items-center gap-2">
              <button
                onClick={() => station && addToSaved(station as any)}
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
                disabled={selectedDays.length === 0}
                className="px-5 py-2 bg-blue-600 text-white rounded-lg text-xs font-semibold hover:bg-blue-700 transition-colors disabled:opacity-50"
              >
                Add  ₹{totalPrice.toLocaleString()}
              </button>
              <button className="flex items-center gap-1 px-4 py-2 border border-gray-300 rounded-lg text-xs font-medium text-gray-900 hover:bg-gray-50 transition-colors">
                Add to Budget
                <ChevronDown className="w-3 h-3" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}