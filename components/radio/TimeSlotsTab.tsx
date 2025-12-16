// components/radio/TimeSlotsTab.tsx
'use client';

import { useState, useEffect } from 'react';
import { Plus, TrendingUp, Edit2, Trash2, Info, Loader2, X, Radio } from 'lucide-react';
import { radioTimeSlotsAPI } from '@/lib/api/radioTimeSlots';
import { TimeSlot, CreateTimeSlotPayload } from '@/types/radio';
import { API_ENDPOINTS, getAuthToken } from '@/lib/api/config';
import toast from 'react-hot-toast';

interface PricingRow {
  duration: string;
  pricePerSec: number;
  morningDrive: number;
  midday: number;
  eveningDrive: number;
}

const mockPricing: PricingRow[] = [
  { duration: '10s', pricePerSec: 300.00, morningDrive: 3600, midday: 3000, eveningDrive: 3750 },
  { duration: '20s', pricePerSec: 225.00, morningDrive: 5400, midday: 4500, eveningDrive: 5625 },
  { duration: '30s', pricePerSec: 186.67, morningDrive: 6000, midday: 5000, eveningDrive: 6250 },
  { duration: '60s', pricePerSec: 133.33, morningDrive: 9600, midday: 8000, eveningDrive: 10000 },
];

interface RadioStation {
  id: string;
  name: string;
  freequency: string;
  city: { name: string };
}

// Helper function to convert 24-hour time to 12-hour format with AM/PM
const formatTimeTo12Hour = (time24: string): string => {
  if (!time24) return '';
  
  const [hours, minutes] = time24.split(':');
  let hour = parseInt(hours);
  const minute = minutes || '00';
  const ampm = hour >= 12 ? 'PM' : 'AM';
  
  hour = hour % 12;
  hour = hour ? hour : 12;
  
  return `${hour}:${minute} ${ampm}`;
};

// Helper function to format time range for display
const formatTimeRange = (timeRange: string | null): string => {
  if (!timeRange) return 'Not set';
  
  const parts = timeRange.split(' - ');
  if (parts.length !== 2) return timeRange;
  
  const startTime = formatTimeTo12Hour(parts[0].trim());
  const endTime = formatTimeTo12Hour(parts[1].trim());
  
  return `${startTime} - ${endTime}`;
};

export function TimeSlotsTab() {
  const [timeSlots, setTimeSlots] = useState<TimeSlot[]>([]);
  const [radioStations, setRadioStations] = useState<RadioStation[]>([]);
  const [selectedStation, setSelectedStation] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [loadingStations, setLoadingStations] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingSlot, setEditingSlot] = useState<TimeSlot | null>(null);
  const [togglingIds, setTogglingIds] = useState<Set<string>>(new Set());
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    start_time: '',
    end_time: '',
    percentage_change: 0,
    is_active: true,
  });

  // Fetch radio stations on mount
  useEffect(() => {
    fetchRadioStations();
  }, []);

  // Fetch time slots when station is selected
  useEffect(() => {
    if (selectedStation) {
      fetchTimeSlots();
    } else {
      setTimeSlots([]);
      setLoading(false);
    }
  }, [selectedStation]);

  const fetchRadioStations = async () => {
    try {
      setLoadingStations(true);
      const response = await fetch(API_ENDPOINTS.radio.listing, {
        headers: {
          'Authorization': `Bearer ${getAuthToken()}`,
          'Content-Type': 'application/json',
        }
      });

      if (!response.ok) {
        throw new Error('Failed to fetch radio stations');
      }

      const data = await response.json();
      const stations = data.data?.results || [];
      setRadioStations(stations);

      // Auto-select first station if available
      if (stations.length > 0 && !selectedStation) {
        setSelectedStation(stations[0].id);
      }
    } catch (error) {
      console.error('Error fetching radio stations:', error);
      toast.error('Failed to load radio stations');
    } finally {
      setLoadingStations(false);
    }
  };

  const fetchTimeSlots = async () => {
    if (!selectedStation) return;

    try {
      setLoading(true);
      const response = await radioTimeSlotsAPI.getAll();
      
      let slots: any[] = [];
      if (Array.isArray(response.data)) {
        slots = response.data;
      } else if (response.data && 'results' in response.data) {
        slots = response.data.results || [];
      } else if (response.data && 'time_slots' in response.data) {
        slots = response.data.time_slots || [];
      } else if (response.data) {
        slots = [response.data];
      }
      
      // Filter slots by selected station
      const filteredSlots = slots.filter(slot => {
        if (!slot.media) return true; // Show slots without media field (backward compatibility)
        return slot.media === selectedStation;
      });
      
      // Normalize the data
      const normalizedSlots: TimeSlot[] = filteredSlots.map((slot: any) => {
        const id = slot.id || slot._id || slot.uuid || slot.slot_id;
        return {
          ...slot,
          id: id,
        };
      });
      
      setTimeSlots(normalizedSlots);
    } catch (error) {
      console.error('Error fetching time slots:', error);
      toast.error('Failed to load time slots');
      setTimeSlots([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedStation) {
      toast.error('Please select a radio station first');
      return;
    }

    if (!formData.name.trim()) {
      toast.error('Please enter time slot name');
      return;
    }
    
    if (!formData.description.trim()) {
      toast.error('Please enter description');
      return;
    }
    
    if (!formData.start_time) {
      toast.error('Please select start time');
      return;
    }
    
    if (!formData.end_time) {
      toast.error('Please select end time');
      return;
    }
    
    try {
      const time_range = `${formData.start_time} - ${formData.end_time}`;
      
      const payload: CreateTimeSlotPayload = {
        media: selectedStation, // ✅ Include radio station ID
        name: formData.name,
        description: formData.description,
        time_range: time_range,
        percentage_change: formData.percentage_change ?? 0,
        is_active: formData.is_active,
      };
      
      console.log('📤 Submitting time slot payload:', payload);
      
      if (editingSlot) {
        await radioTimeSlotsAPI.update(editingSlot.id, payload);
        toast.success('Time slot updated successfully');
      } else {
        await radioTimeSlotsAPI.create(payload);
        toast.success('Time slot created successfully');
      }
      
      await fetchTimeSlots();
      handleCloseModal();
    } catch (error: any) {
      console.error('Error saving time slot:', error);
      toast.error(error.message || 'Failed to save time slot');
    }
  };

  const handleEdit = (slot: TimeSlot) => {
    if (!slot.id) {
      toast.error('Cannot edit this slot - missing ID');
      return;
    }
    
    let start_time = '';
    let end_time = '';
    
    if (slot.time_range) {
      const parts = slot.time_range.split(' - ');
      if (parts.length === 2) {
        start_time = parts[0].trim();
        end_time = parts[1].trim();
      }
    }
    
    setEditingSlot(slot);
    setFormData({
      name: slot.name || '',
      description: slot.description || '',
      start_time: start_time,
      end_time: end_time,
      percentage_change: slot.percentage_change ?? 0,
      is_active: slot.is_active ?? true,
    });
    setShowModal(true);
  };

  const handleDelete = async (id: string) => {
    if (!id) {
      toast.error('Cannot delete this slot - missing ID');
      return;
    }
    
    if (!confirm('Are you sure you want to delete this time slot?')) return;
    
    try {
      await radioTimeSlotsAPI.delete(id);
      toast.success('Time slot deleted successfully');
      await fetchTimeSlots();
    } catch (error: any) {
      console.error('Error deleting time slot:', error);
      toast.error(error.message || 'Failed to delete time slot');
    }
  };

  const toggleStatus = async (slot: TimeSlot) => {
    if (!slot.id) {
      toast.error('Cannot toggle this slot - missing ID');
      return;
    }
    
    if (togglingIds.has(slot.id)) {
      return;
    }

    try {
      const newStatus = !slot.is_active;
      
      setTogglingIds(prev => new Set(prev).add(slot.id));
      
      setTimeSlots(prevSlots =>
        prevSlots.map(s =>
          s.id === slot.id ? { ...s, is_active: newStatus } : s
        )
      );
      
      await radioTimeSlotsAPI.update(slot.id, {
        media: selectedStation,
        is_active: newStatus,
      });
      
      toast.success(`Time slot ${newStatus ? 'activated' : 'deactivated'}`);
      
    } catch (error: any) {
      console.error('Error toggling status:', error);
      toast.error(error.message || 'Failed to update status');
      
      setTimeSlots(prevSlots =>
        prevSlots.map(s =>
          s.id === slot.id ? { ...s, is_active: slot.is_active } : s
        )
      );
    } finally {
      setTogglingIds(prev => {
        const newSet = new Set(prev);
        newSet.delete(slot.id);
        return newSet;
      });
    }
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingSlot(null);
    setFormData({
      name: '',
      description: '',
      start_time: '',
      end_time: '',
      percentage_change: 0,
      is_active: true,
    });
  };

  const handlePercentageChange = (value: string) => {
    if (value === '' || value === '-') {
      setFormData({ ...formData, percentage_change: 0 });
      return;
    }
    const parsed = parseFloat(value);
    setFormData({ 
      ...formData, 
      percentage_change: isNaN(parsed) ? 0 : parsed 
    });
  };

  const activeCount = timeSlots.filter(slot => slot.is_active).length;
  const totalCount = timeSlots.length;
  const selectedStationData = radioStations.find(s => s.id === selectedStation);

  if (loadingStations) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
        <span className="ml-3 text-sm text-gray-600">Loading radio stations...</span>
      </div>
    );
  }

  if (radioStations.length === 0) {
    return (
      <div className="bg-white rounded-lg border border-yellow-200 p-8 text-center">
        <Radio className="w-12 h-12 text-yellow-500 mx-auto mb-3" />
        <h3 className="text-lg font-semibold text-gray-900 mb-2">No Radio Stations Found</h3>
        <p className="text-sm text-gray-600">
          Please add radio stations before managing time slots.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Radio Station Selector */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Select Radio Station
        </label>
        <select
          value={selectedStation}
          onChange={(e) => setSelectedStation(e.target.value)}
          className="w-full max-w-md px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">Select a radio station...</option>
          {radioStations.map((station) => (
            <option key={station.id} value={station.id}>
              {station.name} - {station.freequency} ({station.city?.name || 'N/A'})
            </option>
          ))}
        </select>
        {selectedStationData && (
          <p className="text-xs text-gray-500 mt-2">
            Managing time slots for: <span className="font-medium text-gray-700">{selectedStationData.name}</span>
          </p>
        )}
      </div>

      {!selectedStation ? (
        <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
          <Radio className="w-12 h-12 text-gray-400 mx-auto mb-3" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Select a Radio Station</h3>
          <p className="text-sm text-gray-600">
            Choose a radio station from the dropdown above to manage its time slots.
          </p>
        </div>
      ) : loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
        </div>
      ) : (
        <>
          {/* Header */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-start justify-between mb-6">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <h2 className="text-xl font-bold text-gray-900">Time Slot Multipliers</h2>
                  <span className="px-3 py-1 bg-blue-50 text-blue-600 text-xs font-medium rounded-full">
                    {activeCount} of {totalCount} Active
                  </span>
                </div>
                <p className="text-sm text-gray-600">
                  These multipliers will apply to all ad formats across different time periods
                </p>
              </div>
              <button 
                onClick={() => setShowModal(true)}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
              >
                <Plus className="w-4 h-4" />
                Add Slot
              </button>
            </div>

            {/* Info Banner */}
            <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg border border-gray-200">
              <TrendingUp className="w-5 h-5 text-gray-600 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-gray-700">
                Set percentage increase/decrease for time slots. 0% = base price, positive = premium, negative for discount.
              </p>
            </div>
          </div>

          {/* Time Slots Table */}
          <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Time Slot
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Time Range
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Percentage Change (%)
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {timeSlots.length > 0 ? (
                  timeSlots.map((slot, index) => {
                    const slotId = slot.id || `temp-${index}`;
                    const isToggling = togglingIds.has(slotId);
                    
                    return (
                      <tr key={`time-slot-${slotId}`} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4">
                          <div>
                            <p className="text-sm font-medium text-gray-900">
                              {slot.name || 'Unnamed Slot'}
                            </p>
                            <p className="text-xs text-gray-500 mt-0.5">
                              {slot.description || 'No description'}
                            </p>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="inline-flex items-center px-3 py-1.5 bg-blue-50 text-blue-600 text-sm rounded-md font-medium">
                            {formatTimeRange(slot.time_range)}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium text-gray-900">
                              {slot.percentage_change !== undefined && slot.percentage_change !== null
                                ? `${slot.percentage_change > 0 ? '+' : ''}${slot.percentage_change}%`
                                : '0%'
                              }
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => toggleStatus(slot)}
                              disabled={isToggling}
                              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                                isToggling ? 'opacity-50 cursor-not-allowed' : ''
                              } ${
                                slot.is_active ? 'bg-gray-900' : 'bg-gray-200'
                              }`}
                            >
                              <span
                                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                                  slot.is_active ? 'translate-x-6' : 'translate-x-1'
                                }`}
                              />
                            </button>
                            <span className={`text-xs font-medium ${
                              slot.is_active ? 'text-green-600' : 'text-gray-500'
                            }`}>
                              {isToggling ? 'Updating...' : (slot.is_active ? 'Active' : 'Inactive')}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <button 
                              onClick={() => handleEdit(slot)}
                              className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button 
                              onClick={() => handleDelete(slotId)}
                              className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center">
                      <div className="flex flex-col items-center">
                        <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-3">
                          <TrendingUp className="w-6 h-6 text-gray-400" />
                        </div>
                        <h3 className="text-sm font-semibold text-gray-900 mb-1">No time slots yet</h3>
                        <p className="text-xs text-gray-600 mb-4">
                          Create your first time slot for this radio station
                        </p>
                        <button 
                          onClick={() => setShowModal(true)}
                          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
                        >
                          <Plus className="w-4 h-4" />
                          Add Time Slot
                        </button>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Duration Pricing Section */}
          <div className="bg-white border border-gray-200 rounded-xl p-6">
            <div className="flex items-start gap-3 mb-6">
              <div className="w-6 h-6 rounded-full border-2 border-gray-700 flex items-center justify-center flex-shrink-0 mt-0.5">
                <Info className="w-3 h-3 text-gray-700" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-gray-900">How Duration Affects Pricing</h3>
                <p className="text-sm text-gray-600 mt-1">
                  Example pricing for Spot Ads across different durations and time slots
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="pb-3 text-left text-sm font-medium text-gray-600">Duration</th>
                    <th className="pb-3 text-left text-sm font-medium text-gray-600">Price/Sec</th>
                    <th className="pb-3 text-left text-sm font-medium text-gray-600">Morning Drive</th>
                    <th className="pb-3 text-left text-sm font-medium text-gray-600">Midday</th>
                    <th className="pb-3 text-left text-sm font-medium text-gray-600">Evening Drive</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {mockPricing.map((row, index) => (
                    <tr key={`pricing-row-${row.duration}-${index}`}>
                      <td className="py-3 text-sm text-gray-900">{row.duration}</td>
                      <td className="py-3 text-sm text-blue-600 font-medium">₹{row.pricePerSec.toFixed(2)}</td>
                      <td className="py-3 text-sm text-gray-900">₹{row.morningDrive.toLocaleString()}</td>
                      <td className="py-3 text-sm text-gray-900">₹{row.midday.toLocaleString()}</td>
                      <td className="py-3 text-sm text-gray-900">₹{row.eveningDrive.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p className="text-xs text-gray-500 mt-4 mb-4">
              Formula: Base Price × (1 + Percentage Change/100)
            </p>

            <div className="flex items-start gap-3 p-4 bg-blue-50 rounded-lg border border-blue-100">
              <div className="w-5 h-5 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                <Info className="w-3 h-3 text-blue-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">This format uses</p>
                <p className="text-sm font-semibold text-gray-900">Individual pricing</p>
                <p className="text-sm text-gray-600 mt-1">
                  for each duration option. Price per second varies based on the specific duration selected.
                </p>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900">
                {editingSlot ? 'Edit Time Slot' : 'Add Time Slot'}
              </h3>
              <button 
                onClick={handleCloseModal}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Name *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g., Morning Drive"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description *
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Description of the time slot"
                  rows={3}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Start Time *
                  </label>
                  <input
                    type="time"
                    value={formData.start_time}
                    onChange={(e) => setFormData({ ...formData, start_time: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                  {formData.start_time && (
                    <p className="text-xs text-gray-500 mt-1">
                      {formatTimeTo12Hour(formData.start_time)}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    End Time *
                  </label>
                  <input
                    type="time"
                    value={formData.end_time}
                    onChange={(e) => setFormData({ ...formData, end_time: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                  {formData.end_time && (
                    <p className="text-xs text-gray-500 mt-1">
                      {formatTimeTo12Hour(formData.end_time)}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Percentage Change (%) *
                </label>
                <input
                  type="number"
                  value={formData.percentage_change}
                  onChange={(e) => handlePercentageChange(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g., 20 for 20% increase, -10 for 10% decrease"
                  step="0.01"
                  required
                />
                <p className="text-xs text-gray-500 mt-1">
                  Positive for premium rates, negative for discounts, 0 for base price
                </p>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="is_active"
                  checked={formData.is_active}
                  onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                  className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <label htmlFor="is_active" className="text-sm text-gray-700">
                  Active
                </label>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  {editingSlot ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}