// components/radio/DayWiseRatesTab.tsx
'use client';

import { useState, useEffect } from 'react';
import { Info, Radio, Loader2, Save, ChevronDown, ChevronUp } from 'lucide-react';
import { radioAdFormatAPI } from '@/lib/api/radioAdFormat';
import { radioTimeSlotsAPI } from '@/lib/api/radioTimeSlots';
import { radioDayWiseRatesAPI } from '@/lib/api/radioDayWiseRates';
import toast from 'react-hot-toast';
import type { AdFormat, TimeSlot } from '@/types/radio';

interface DayRate {
  day: string;
  dayFull: string;
  percentage: number;
  saved: boolean;
}

const DAYS_MAP = [
  { short: 'mon', full: 'Monday', label: 'Mon' },
  { short: 'tue', full: 'Tuesday', label: 'Tue' },
  { short: 'wed', full: 'Wednesday', label: 'Wed' },
  { short: 'thu', full: 'Thursday', label: 'Thu' },
  { short: 'fri', full: 'Friday', label: 'Fri' },
  { short: 'sat', full: 'Saturday', label: 'Sat' },
  { short: 'sun', full: 'Sunday', label: 'Sun' },
];

const DURATIONS = [
  { value: '10s', seconds: 10, multiplier: 0.6 },
  { value: '15s', seconds: 15, multiplier: 0.8 },
  { value: '30s', seconds: 30, multiplier: 1 },
  { value: '60s', seconds: 60, multiplier: 1.8 },
  { value: '90s', seconds: 90, multiplier: 2.2 },
  { value: '120s', seconds: 120, multiplier: 2.5 },
];

const FormatIcon = ({ index }: { index: number }) => {
  const colors = [
    'from-blue-500 to-blue-600',
    'from-purple-500 to-purple-600',
    'from-pink-400 to-pink-500',
    'from-orange-400 to-orange-500',
    'from-green-400 to-green-500',
  ];
  
  return (
    <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-lg sm:rounded-xl flex items-center justify-center bg-gradient-to-br ${colors[index % colors.length]} shadow-sm`}>
      <Radio className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
    </div>
  );
};

interface AdFormatCardProps {
  format: AdFormat;
  timeSlots: TimeSlot[];
  selectedSlot: string | null;
  selectedDuration: string;
  dayRates: DayRate[];
  onSlotChange: (slotId: string) => void;
  onDurationChange: (duration: string) => void;
  onRateChange: (day: string, percentage: number) => void;
  onSave: () => void;
  onReset: () => void;
  saving: boolean;
  index: number;
}

const AdFormatCard = ({ 
  format, 
  timeSlots,
  selectedSlot,
  selectedDuration,
  dayRates, 
  onSlotChange, 
  onDurationChange,
  onRateChange, 
  onSave,
  onReset,
  saving,
  index 
}: AdFormatCardProps) => {
  const [isExpanded, setIsExpanded] = useState(true);
  
  const basePrice = format.price || 0;
  const selectedDurationData = DURATIONS.find(d => d.value === selectedDuration);
  const durationMultiplier = selectedDurationData?.multiplier || 1;
  const durationSeconds = selectedDurationData?.seconds || 30;
  
  const adjustedBasePrice = basePrice * durationMultiplier;
  const pricePerSecond = adjustedBasePrice / durationSeconds;
  
  const unsavedChanges = dayRates.some(r => !r.saved);

  return (
    <div className="bg-white rounded-lg sm:rounded-xl border border-gray-200 shadow-sm overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between p-3 sm:p-5 border-b border-gray-100 bg-gray-50">
        <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0">
          <FormatIcon index={index} />
          <div className="flex-1 min-w-0">
            <h3 className="text-sm sm:text-base font-semibold text-gray-900 truncate">{format.name}</h3>
            <p className="text-xs sm:text-sm text-gray-600 mt-0.5 truncate">
              Base: ₹{basePrice.toLocaleString()} @ 60s • Rate: ₹{(basePrice / 60).toFixed(2)}/sec
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={onReset}
            className="hidden sm:flex px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Reset All
          </button>
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="lg:hidden p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            {isExpanded ? (
              <ChevronUp className="w-5 h-5 text-gray-600" />
            ) : (
              <ChevronDown className="w-5 h-5 text-gray-600" />
            )}
          </button>
        </div>
      </div>

      {isExpanded && (
        <div className="p-3 sm:p-6">
          {/* Time Slot Selector */}
          <div className="mb-4 sm:mb-6">
            <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-2">
              Select Time Slot
            </label>
            <select
              value={selectedSlot || ''}
              onChange={(e) => onSlotChange(e.target.value)}
              className="w-full px-3 sm:px-4 py-2 sm:py-2.5 text-xs sm:text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
            >
              <option value="">Select a time slot...</option>
              {timeSlots.map((slot) => (
                <option key={slot.id} value={slot.id}>
                  {slot.name} ({slot.time_range})
                </option>
              ))}
            </select>
          </div>

          {!selectedSlot ? (
            <div className="text-center py-8 sm:py-12 text-gray-500 bg-gray-50 rounded-lg border-2 border-dashed border-gray-200">
              <p className="text-xs sm:text-sm font-medium px-4">Please select a time slot to configure day-wise rates</p>
            </div>
          ) : (
            <>
              {/* Duration Selector */}
              <div className="mb-4 sm:mb-6">
                <h4 className="text-xs sm:text-sm font-medium text-gray-900 mb-2 sm:mb-3">Preview Duration</h4>
                <div className="flex flex-wrap gap-1.5 sm:gap-2">
                  {DURATIONS.map((dur) => (
                    <button
                      key={dur.value}
                      onClick={() => onDurationChange(dur.value)}
                      className={`px-3 sm:px-5 py-1.5 sm:py-2.5 rounded-lg text-xs sm:text-sm font-medium transition-all ${
                        selectedDuration === dur.value
                          ? 'bg-blue-600 text-white shadow-sm'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {dur.value}
                    </button>
                  ))}
                </div>
                <p className="text-xs sm:text-sm text-blue-600 mt-2 sm:mt-3">
                  Showing prices for {selectedDuration} duration • ₹{pricePerSecond.toFixed(2)}/sec
                </p>
              </div>

              {/* Info Banner */}
              <div className="flex items-start gap-2 sm:gap-3 p-3 sm:p-4 bg-gray-50 rounded-lg mb-4 sm:mb-6 border border-gray-200">
                <div className="w-4 h-4 sm:w-5 sm:h-5 flex items-center justify-center bg-white rounded-full border border-gray-300 flex-shrink-0 mt-0.5">
                  <Info className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-gray-600" />
                </div>
                <div className="text-xs sm:text-sm text-gray-700">
                  <p className="font-medium">
                    Set percentage adjustments for each day. Base Price: ₹{Math.round(adjustedBasePrice).toLocaleString()} @ {selectedDuration}
                  </p>
                  <p className="mt-1">Final price = Base Price × (1 + Percentage/100)</p>
                </div>
              </div>

              {/* Mobile Reset Button */}
              <button 
                onClick={onReset}
                className="sm:hidden w-full mb-4 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Reset All to 0%
              </button>

              {/* Days Grid - Responsive */}
              <div className="mb-4 sm:mb-6">
                {/* Desktop: 7 columns */}
                <div className="hidden lg:grid lg:grid-cols-7 gap-3">
                  {dayRates.map((rate) => {
                    const finalPrice = adjustedBasePrice * (1 + rate.percentage / 100);
                    const finalPricePerSec = finalPrice / durationSeconds;
                    const priceAt10s = finalPricePerSec * 10;

                    return (
                      <div key={rate.day}>
                        <label className="block text-sm font-medium text-gray-700 mb-2 text-center">
                          {rate.day}
                        </label>
                        <div className="flex items-center justify-center gap-1 mb-3">
                          <input
                            type="number"
                            value={rate.percentage}
                            onChange={(e) => onRateChange(rate.day, parseFloat(e.target.value) || 0)}
                            className="w-14 h-9 text-center text-sm font-medium border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          />
                          <span className="text-sm text-gray-600 font-medium">%</span>
                        </div>
                        <div className="space-y-1.5">
                          <div className="px-2 py-2 bg-blue-50 rounded-lg text-center border border-blue-100">
                            <p className="text-sm font-bold text-gray-900">
                              ₹{Math.round(finalPrice).toLocaleString()}
                            </p>
                          </div>
                          <p className="text-xs text-blue-600 font-medium text-center">
                            ₹{finalPricePerSec.toFixed(2)}/sec
                          </p>
                          <p className="text-xs text-blue-600 font-medium text-center">
                            ₹{Math.round(priceAt10s).toLocaleString()} @10s
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Tablet: 4 columns (3 weekdays + 1 weekend) */}
                <div className="hidden md:grid lg:hidden md:grid-cols-4 gap-3">
                  {dayRates.map((rate) => {
                    const finalPrice = adjustedBasePrice * (1 + rate.percentage / 100);
                    const finalPricePerSec = finalPrice / durationSeconds;
                    const priceAt10s = finalPricePerSec * 10;

                    return (
                      <div key={rate.day}>
                        <label className="block text-sm font-medium text-gray-700 mb-2 text-center">
                          {rate.day}
                        </label>
                        <div className="flex items-center justify-center gap-1 mb-3">
                          <input
                            type="number"
                            value={rate.percentage}
                            onChange={(e) => onRateChange(rate.day, parseFloat(e.target.value) || 0)}
                            className="w-14 h-9 text-center text-sm font-medium border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          />
                          <span className="text-sm text-gray-600 font-medium">%</span>
                        </div>
                        <div className="space-y-1.5">
                          <div className="px-2 py-2 bg-blue-50 rounded-lg text-center border border-blue-100">
                            <p className="text-sm font-bold text-gray-900">
                              ₹{Math.round(finalPrice).toLocaleString()}
                            </p>
                          </div>
                          <p className="text-xs text-blue-600 font-medium text-center">
                            ₹{finalPricePerSec.toFixed(2)}/sec
                          </p>
                          <p className="text-xs text-blue-600 font-medium text-center">
                            ₹{Math.round(priceAt10s).toLocaleString()} @10s
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Mobile: List view */}
                <div className="md:hidden space-y-3">
                  {dayRates.map((rate) => {
                    const finalPrice = adjustedBasePrice * (1 + rate.percentage / 100);
                    const finalPricePerSec = finalPrice / durationSeconds;
                    const priceAt10s = finalPricePerSec * 10;

                    return (
                      <div key={rate.day} className="bg-gray-50 rounded-lg p-3 border border-gray-200">
                        <div className="flex items-center justify-between mb-2">
                          <label className="text-sm font-semibold text-gray-900">
                            {rate.day}
                          </label>
                          <div className="flex items-center gap-1">
                            <input
                              type="number"
                              value={rate.percentage}
                              onChange={(e) => onRateChange(rate.day, parseFloat(e.target.value) || 0)}
                              className="w-16 h-8 text-center text-sm font-medium border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            />
                            <span className="text-sm text-gray-600 font-medium">%</span>
                          </div>
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                          <div className="px-2 py-1.5 bg-blue-50 rounded border border-blue-100 text-center">
                            <p className="text-xs text-gray-600 mb-0.5">Total</p>
                            <p className="text-sm font-bold text-gray-900">
                              ₹{Math.round(finalPrice).toLocaleString()}
                            </p>
                          </div>
                          <div className="px-2 py-1.5 bg-white rounded border border-gray-200 text-center">
                            <p className="text-xs text-gray-600 mb-0.5">Per Sec</p>
                            <p className="text-sm font-semibold text-blue-600">
                              ₹{finalPricePerSec.toFixed(2)}
                            </p>
                          </div>
                          <div className="px-2 py-1.5 bg-white rounded border border-gray-200 text-center">
                            <p className="text-xs text-gray-600 mb-0.5">@10s</p>
                            <p className="text-sm font-semibold text-blue-600">
                              ₹{Math.round(priceAt10s).toLocaleString()}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Save Button */}
              <div className="flex justify-center pt-2 sm:pt-4">
                <button 
                  onClick={onSave}
                  disabled={saving || !unsavedChanges}
                  className="w-full sm:w-auto px-6 sm:px-8 py-2.5 sm:py-3 text-sm font-semibold text-white bg-gray-900 rounded-lg hover:bg-gray-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-sm"
                >
                  {saving ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4" />
                      Save Changes
                    </>
                  )}
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};

export function DayWiseRatesTab() {
  const [loading, setLoading] = useState(true);
  const [adFormats, setAdFormats] = useState<AdFormat[]>([]);
  const [timeSlots, setTimeSlots] = useState<TimeSlot[]>([]);
  const [saving, setSaving] = useState<Record<string, boolean>>({});
  
  const [formatStates, setFormatStates] = useState<Record<string, { 
    selectedSlot: string | null;
    selectedDuration: string;
    rates: DayRate[];
  }>>({});

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    try {
      setLoading(true);
      
      const [formatsRes, slotsRes] = await Promise.all([
        radioAdFormatAPI.getAll(),
        radioTimeSlotsAPI.getAll(),
      ]);

      let formats: AdFormat[] = [];
      if (Array.isArray(formatsRes.data)) {
        formats = formatsRes.data;
      } else if (formatsRes.data && 'results' in formatsRes.data) {
        formats = formatsRes.data.results || [];
      }
      setAdFormats(formats);

      let slots: any[] = [];
      if (Array.isArray(slotsRes.data)) {
        slots = slotsRes.data;
      } else if (slotsRes.data && 'results' in slotsRes.data) {
        slots = slotsRes.data.results || [];
      }
      
      const normalizedSlots = slots.map((slot: any) => {
        const id = slot.id || slot._id || slot.uuid || slot.slot_id;
        return { ...slot, id };
      });
      setTimeSlots(normalizedSlots);

      const initialStates: Record<string, any> = {};
      formats.forEach((format) => {
        initialStates[format.id] = {
          selectedSlot: null,
          selectedDuration: '60s',
          rates: DAYS_MAP.map(d => ({
            day: d.label,
            dayFull: d.short,
            percentage: 0,
            saved: true,
          })),
        };
      });
      setFormatStates(initialStates);

    } catch (error) {
      console.error('Error loading data:', error);
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleSlotChange = (formatId: string, slotId: string) => {
    setFormatStates(prev => ({
      ...prev,
      [formatId]: {
        ...prev[formatId],
        selectedSlot: slotId,
        rates: DAYS_MAP.map(d => ({
          day: d.label,
          dayFull: d.short,
          percentage: 0,
          saved: true,
        })),
      },
    }));
  };

  const handleDurationChange = (formatId: string, duration: string) => {
    setFormatStates(prev => ({
      ...prev,
      [formatId]: {
        ...prev[formatId],
        selectedDuration: duration,
      },
    }));
  };

  const handleRateChange = (formatId: string, day: string, percentage: number) => {
    setFormatStates(prev => ({
      ...prev,
      [formatId]: {
        ...prev[formatId],
        rates: prev[formatId].rates.map(r =>
          r.day === day ? { ...r, percentage, saved: false } : r
        ),
      },
    }));
  };

  const handleSave = async (formatId: string) => {
    const state = formatStates[formatId];
    
    if (!state.selectedSlot) {
      toast.error('Please select a time slot');
      return;
    }

    setSaving(prev => ({ ...prev, [formatId]: true }));

    try {
      const promises = state.rates.map(rate =>
        radioDayWiseRatesAPI.createOrUpdate({
          ad_format: formatId,
          day: rate.dayFull,
          slot: state.selectedSlot!,
          percentage_change: rate.percentage,
        })
      );

      await Promise.all(promises);

      setFormatStates(prev => ({
        ...prev,
        [formatId]: {
          ...prev[formatId],
          rates: prev[formatId].rates.map(r => ({ ...r, saved: true })),
        },
      }));

      toast.success('Day-wise rates saved successfully');
    } catch (error: any) {
      console.error('Error saving rates:', error);
      toast.error(error.message || 'Failed to save rates');
    } finally {
      setSaving(prev => ({ ...prev, [formatId]: false }));
    }
  };

  const handleReset = (formatId: string) => {
    setFormatStates(prev => ({
      ...prev,
      [formatId]: {
        ...prev[formatId],
        rates: DAYS_MAP.map(d => ({
          day: d.label,
          dayFull: d.short,
          percentage: 0,
          saved: false,
        })),
      },
    }));
    toast.success('Rates reset to 0%. Click "Save Changes" to apply.');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6 max-w-7xl px-4 sm:px-0">
      {/* Header */}
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900 mb-1 sm:mb-2">Day-Wise Pricing</h1>
        <p className="text-xs sm:text-sm text-gray-600">
          Set percentage adjustments for each day of the week. Base prices are multiplied by (1 + percentage/100).
        </p>
      </div>

      {/* Info Banner */}
      <div className="flex items-start gap-2 sm:gap-3 p-3 sm:p-4 bg-blue-50 rounded-lg border border-blue-200">
        <Info className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600 flex-shrink-0 mt-0.5" />
        <div className="text-xs sm:text-sm text-gray-700">
          <p className="font-semibold mb-1 sm:mb-1.5 text-gray-900">How it works:</p>
          <p>
            Enter positive values (e.g., +10%) to increase prices or negative values (e.g., -5%) to decrease prices. 
            Example: If base price is ₹5,000 and you enter +20%, the final price will be ₹6,000 (₹5,000 × 1.20).
          </p>
        </div>
      </div>

      {/* Ad Format Cards */}
      {adFormats.length === 0 ? (
        <div className="text-center py-12 sm:py-16 bg-gray-50 rounded-lg sm:rounded-xl border-2 border-dashed border-gray-200">
          <Radio className="w-10 h-10 sm:w-12 sm:h-12 text-gray-400 mx-auto mb-2 sm:mb-3" />
          <p className="text-sm sm:text-base font-medium text-gray-900 mb-1">No ad formats found</p>
          <p className="text-xs sm:text-sm text-gray-500 px-4">Create ad formats first to configure day-wise rates</p>
        </div>
      ) : (
        <div className="space-y-4 sm:space-y-6">
          {adFormats.map((format, index) => (
            <AdFormatCard
              key={format.id}
              format={format}
              timeSlots={timeSlots}
              selectedSlot={formatStates[format.id]?.selectedSlot || null}
              selectedDuration={formatStates[format.id]?.selectedDuration || '60s'}
              dayRates={formatStates[format.id]?.rates || []}
              onSlotChange={(slotId) => handleSlotChange(format.id, slotId)}
              onDurationChange={(duration) => handleDurationChange(format.id, duration)}
              onRateChange={(day, pct) => handleRateChange(format.id, day, pct)}
              onSave={() => handleSave(format.id)}
              onReset={() => handleReset(format.id)}
              saving={saving[format.id] || false}
              index={index}
            />
          ))}
        </div>
      )}
    </div>
  );
}