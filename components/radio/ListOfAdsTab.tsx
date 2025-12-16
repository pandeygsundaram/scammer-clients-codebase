// components/radio/ListOfAdsTab.tsx - FIXED VERSION
'use client';

import { useState, useEffect } from 'react';
import { Radio, Edit2, Trash2, Check, Search, Filter, Plus, X, Loader2 } from 'lucide-react';
import { radioAdFormatAPI } from '@/lib/api/radioAdFormat';
import toast from 'react-hot-toast';
import type { AdFormat } from '@/types/radio';

interface ListOfAdsTabProps {
  mediaId: string; // ✅ REQUIRED: Radio station ID
}

interface FormData {
  name: string;
  description: string;
  duration_option: 'fixed' | 'range' | 'flexible';
  duration_unit: 'second' | 'minute';
  min_duration: number;
  max_duration: number;
  base_duration: number;
  price: number;
  enable_immediately: boolean;
}

const initialFormData: FormData = {
  name: '',
  description: '',
  duration_option: 'fixed',
  duration_unit: 'second',
  min_duration: 30,
  max_duration: 60,
  base_duration: 30,
  price: 0,
  enable_immediately: true,
};

interface DurationPrice {
  duration: number;
  price: number;
}

export function ListOfAdsTab({ mediaId }: ListOfAdsTabProps) {
  const [loading, setLoading] = useState(true);
  const [adFormats, setAdFormats] = useState<AdFormat[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'inactive'>('all');
  
  // Modal states
  const [showModal, setShowModal] = useState(false);
  const [editingFormat, setEditingFormat] = useState<AdFormat | null>(null);
  const [formData, setFormData] = useState<FormData>(initialFormData);
  
  // For fixed duration pricing
  const [durationPrices, setDurationPrices] = useState<DurationPrice[]>([
    { duration: 30, price: 5000 }
  ]);

  useEffect(() => {
    if (mediaId) {
      loadAdFormats();
    }
  }, [mediaId]);

  const loadAdFormats = async () => {
    try {
      setLoading(true);
      const response = await radioAdFormatAPI.getAll();
      
      let formats: AdFormat[] = [];
      if (Array.isArray(response.data)) {
        formats = response.data;
      } else if (response.data && 'results' in response.data) {
        formats = response.data.results || [];
      }
      
      // Filter formats for this specific radio station
      const filteredFormats = formats.filter(f => f.media === mediaId);
      setAdFormats(filteredFormats);
    } catch (error) {
      console.error('Error loading ad formats:', error);
      toast.error('Failed to load ad formats');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!mediaId) {
      toast.error('Media ID is required');
      return;
    }

    try {
      const payload: any = {
        media: mediaId, // ✅ Include media ID
        name: formData.name,
        description: formData.description,
        duration_option: formData.duration_option,
        duration_unit: formData.duration_unit,
        enable_immediately: formData.enable_immediately,
      };

      if (formData.duration_option === 'range') {
        payload.min_duration = formData.min_duration;
        payload.max_duration = formData.max_duration;
        payload.base_duration = formData.base_duration;
        payload.price = formData.price;
      } else if (formData.duration_option === 'fixed') {
        payload.base_duration = durationPrices[0].duration;
        payload.price = durationPrices[0].price;
        payload.adformat_fixed_price = durationPrices.map(dp => ({
          duration: dp.duration,
          price: dp.price
        }));
      } else {
        // Flexible
        payload.base_duration = formData.base_duration;
        payload.price = formData.price;
      }

      if (editingFormat) {
        await radioAdFormatAPI.update(editingFormat.id, payload);
        toast.success('Ad format updated successfully');
      } else {
        await radioAdFormatAPI.create(payload);
        toast.success('Ad format created successfully');
      }

      await loadAdFormats();
      handleCloseModal();
    } catch (error: any) {
      console.error('Error saving ad format:', error);
      toast.error(error.message || 'Failed to save ad format');
    }
  };

  const handleEdit = (format: AdFormat) => {
    setEditingFormat(format);
    
    // Populate form with format data
    setFormData({
      name: format.name || '',
      description: format.description || '',
      duration_option: format.duration_option || 'fixed',
      duration_unit: format.duration_unit || 'second',
      min_duration: format.min_duration || 30,
      max_duration: format.max_duration || 60,
      base_duration: format.base_duration || 30,
      price: format.price || 0,
      enable_immediately: format.enable_immediately ?? true,
    });
    
    // Populate fixed durations if available
    if (format.duration_option === 'fixed' && format.adformat_fixed_price) {
      setDurationPrices(format.adformat_fixed_price.map(fp => ({
        duration: fp.duration,
        price: fp.price
      })));
    } else {
      setDurationPrices([{ duration: 30, price: 5000 }]);
    }
    
    setShowModal(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this ad format?')) return;

    try {
      await radioAdFormatAPI.delete(id);
      toast.success('Ad format deleted successfully');
      await loadAdFormats();
    } catch (error: any) {
      console.error('Error deleting ad format:', error);
      toast.error(error.message || 'Failed to delete ad format');
    }
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingFormat(null);
    setFormData(initialFormData);
    setDurationPrices([{ duration: 30, price: 5000 }]);
  };

  const toggleStatus = async (format: AdFormat) => {
    try {
      await radioAdFormatAPI.update(format.id, {
        media: mediaId, // Include media ID in update
        enable_immediately: !format.enable_immediately,
      });
      
      setAdFormats(prev =>
        prev.map(f =>
          f.id === format.id ? { ...f, enable_immediately: !f.enable_immediately } : f
        )
      );
      
      toast.success(`Ad format ${!format.enable_immediately ? 'activated' : 'deactivated'}`);
    } catch (error: any) {
      console.error('Error toggling status:', error);
      toast.error(error.message || 'Failed to update status');
    }
  };

  const addDurationPrice = () => {
    setDurationPrices([...durationPrices, { duration: 30, price: 5000 }]);
  };

  const removeDurationPrice = (index: number) => {
    if (durationPrices.length > 1) {
      setDurationPrices(durationPrices.filter((_, i) => i !== index));
    }
  };

  const updateDurationPrice = (index: number, field: 'duration' | 'price', value: number) => {
    const updated = [...durationPrices];
    updated[index][field] = value;
    setDurationPrices(updated);
  };

  const getDurationDisplay = (format: AdFormat): string => {
    if (format.duration_option === 'fixed') {
      if (format.adformat_fixed_price && format.adformat_fixed_price.length > 1) {
        return `${format.adformat_fixed_price.map(fp => 
          `${fp.duration}${format.duration_unit === 'second' ? 's' : 'm'}`
        ).join(', ')}`;
      }
      return `${format.base_duration}${format.duration_unit === 'second' ? 's' : 'm'}`;
    } else if (format.duration_option === 'range') {
      return `${format.min_duration}-${format.max_duration}${format.duration_unit === 'second' ? 's' : 'm'}`;
    } else {
      return 'Flexible';
    }
  };

  const getPriceDisplay = (format: AdFormat): string => {
    if (format.duration_option === 'fixed' && format.adformat_fixed_price && format.adformat_fixed_price.length > 0) {
      const prices = format.adformat_fixed_price.map(fp => `₹${fp.price.toLocaleString()}`);
      return prices.length > 1 ? prices.join(', ') : prices[0];
    }
    return `₹${(format.price || 0).toLocaleString()}`;
  };

  const filteredFormats = adFormats.filter(format => {
    const matchesSearch = format.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         format.description?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = filterStatus === 'all' || 
                         (filterStatus === 'active' && format.enable_immediately) ||
                         (filterStatus === 'inactive' && !format.enable_immediately);
    return matchesSearch && matchesFilter;
  });

  const activeCount = adFormats.filter(f => f.enable_immediately).length;

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <>
      <div className="flex gap-6">
        {/* Main Content */}
        <div className="flex-1 space-y-4">
          {/* Header with Search and Filter */}
          <div className="bg-white rounded-lg border border-gray-200 p-4">
            <div className="flex items-center justify-between mb-4">
              <div>
                <div className="flex items-center gap-3 mb-1">
                  <h2 className="text-lg font-bold text-gray-900">Ad Formats</h2>
                  <span className="px-2.5 py-0.5 bg-blue-50 text-blue-600 text-xs font-medium rounded-full">
                    {activeCount} Active
                  </span>
                </div>
                <p className="text-sm text-gray-600">
                  Manage different advertising formats and their pricing structures
                </p>
              </div>
              <button 
                onClick={() => setShowModal(true)}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
              >
                <Plus className="w-4 h-4" />
                Add Format
              </button>
            </div>

            {/* Search and Filter */}
            <div className="flex items-center gap-3">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search ad formats..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-gray-600" />
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value as any)}
                  className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">All Status</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
            </div>
          </div>

          {/* Table */}
          <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
            <table className="w-full">
              <thead className="border-b border-gray-200 bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Format Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Duration
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Price
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredFormats.length > 0 ? (
                  filteredFormats.map((format) => (
                    <tr key={format.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <div>
                          <p className="text-sm font-semibold text-gray-900">{format.name}</p>
                          <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">{format.description}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center px-2.5 py-1 bg-blue-50 text-blue-700 text-xs font-medium rounded-full">
                          {getDurationDisplay(format)}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-sm font-semibold text-gray-900">
                          {getPriceDisplay(format)}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <button
                          onClick={() => toggleStatus(format)}
                          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                            format.enable_immediately ? 'bg-gray-900' : 'bg-gray-200'
                          }`}
                        >
                          <span
                            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform shadow-sm ${
                              format.enable_immediately ? 'translate-x-6' : 'translate-x-1'
                            }`}
                          />
                        </button>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1">
                          <button 
                            onClick={() => handleEdit(format)}
                            className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => handleDelete(format.id)}
                            className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center">
                      <div className="flex flex-col items-center">
                        <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-3">
                          <Search className="w-6 h-6 text-gray-400" />
                        </div>
                        <h3 className="text-sm font-semibold text-gray-900 mb-1">No formats found</h3>
                        <p className="text-xs text-gray-600">
                          {searchQuery || filterStatus !== 'all' 
                            ? "Try adjusting your search or filter to find what you're looking for."
                            : "Click 'Add Format' to create your first ad format for this radio station."}
                        </p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Producer View Sidebar */}
        <div className="w-80 bg-white rounded-lg border border-gray-200 overflow-hidden flex-shrink-0">
          <div className="px-4 py-3 border-b border-gray-200 bg-gray-50">
            <h3 className="text-sm font-semibold text-gray-900">Producer view</h3>
            <p className="text-xs text-gray-600 mt-0.5">How ad formats appear to producers</p>
          </div>
          
          {/* Ad Format Header */}
          <div className="px-4 py-3 border-b border-gray-100 bg-white">
            <div className="flex items-center gap-2">
              <Radio className="w-4 h-4 text-red-500" />
              <span className="text-sm font-medium text-gray-900">Ad Format</span>
            </div>
          </div>

          {/* Producer Items List */}
          <div className="divide-y divide-gray-100 max-h-[600px] overflow-y-auto">
            {adFormats.filter(f => f.enable_immediately).map((format, index) => (
              <div
                key={format.id}
                className={`px-4 py-3 ${index === 0 ? 'bg-blue-50 border-l-2 border-l-blue-600' : ''}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="text-sm font-medium text-gray-900">{format.name}</p>
                      {index === 0 && (
                        <span className="w-4 h-4 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0">
                          <Check className="w-2.5 h-2.5 text-white" />
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-gray-500 line-clamp-2">{format.description}</p>
                  </div>
                  <span className="text-xs font-medium text-gray-500 flex-shrink-0 mt-0.5">
                    {format.duration_option === 'fixed' && format.adformat_fixed_price && format.adformat_fixed_price.length > 0
                      ? `₹${format.adformat_fixed_price[0].price.toLocaleString()}`
                      : `₹${(format.price || 0).toLocaleString()}`
                    }
                  </span>
                </div>
              </div>
            ))}
            {adFormats.filter(f => f.enable_immediately).length === 0 && (
              <div className="px-4 py-12 text-center text-sm text-gray-500">
                No active formats to display
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-900">
                {editingFormat ? 'Edit Ad Format' : 'Add New Ad Format'}
              </h2>
              <button
                onClick={handleCloseModal}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              {/* Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Format Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g., Sponsored Segments"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description *
                </label>
                <textarea
                  required
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                  placeholder="Describe the ad format..."
                />
              </div>

              {/* Duration Option */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Duration Option *
                </label>
                <select
                  value={formData.duration_option}
                  onChange={(e) => setFormData({ ...formData, duration_option: e.target.value as any })}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="fixed">Fixed Duration</option>
                  <option value="range">Duration Range</option>
                  <option value="flexible">Flexible</option>
                </select>
              </div>

              {/* Duration Unit */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Duration Unit *
                </label>
                <select
                  value={formData.duration_unit}
                  onChange={(e) => setFormData({ ...formData, duration_unit: e.target.value as any })}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="second">Seconds</option>
                  <option value="minute">Minutes</option>
                </select>
              </div>

              {/* Duration Fields - Different for each option */}
              {formData.duration_option === 'range' ? (
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Min Duration *
                    </label>
                    <input
                      type="number"
                      required
                      min="1"
                      value={formData.min_duration}
                      onChange={(e) => setFormData({ ...formData, min_duration: parseInt(e.target.value) || 0 })}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Max Duration *
                    </label>
                    <input
                      type="number"
                      required
                      min={formData.min_duration}
                      value={formData.max_duration}
                      onChange={(e) => setFormData({ ...formData, max_duration: parseInt(e.target.value) || 0 })}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Base Duration *
                    </label>
                    <input
                      type="number"
                      required
                      min={formData.min_duration}
                      max={formData.max_duration}
                      value={formData.base_duration}
                      onChange={(e) => setFormData({ ...formData, base_duration: parseInt(e.target.value) || 0 })}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
              ) : formData.duration_option === 'fixed' ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="block text-sm font-medium text-gray-700">
                      Duration & Price Options *
                    </label>
                    <button
                      type="button"
                      onClick={addDurationPrice}
                      className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                    >
                      + Add Option
                    </button>
                  </div>
                  {durationPrices.map((dp, index) => (
                    <div key={index} className="grid grid-cols-2 gap-3">
                      <div>
                        <input
                          type="number"
                          required
                          min="1"
                          value={dp.duration}
                          onChange={(e) => updateDurationPrice(index, 'duration', parseInt(e.target.value) || 0)}
                          className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                          placeholder="Duration"
                        />
                      </div>
                      <div className="flex gap-2">
                        <input
                          type="number"
                          required
                          min="0"
                          value={dp.price}
                          onChange={(e) => updateDurationPrice(index, 'price', parseInt(e.target.value) || 0)}
                          className="flex-1 px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                          placeholder="Price (₹)"
                        />
                        {durationPrices.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeDurationPrice(index)}
                            className="px-3 text-red-600 hover:bg-red-50 rounded-lg"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Base Duration *
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={formData.base_duration}
                    onChange={(e) => setFormData({ ...formData, base_duration: parseInt(e.target.value) || 0 })}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              )}

              {/* Price (only for range and flexible) */}
              {(formData.duration_option === 'range' || formData.duration_option === 'flexible') && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Base Price (₹) *
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    step="0.01"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) || 0 })}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="12000"
                  />
                </div>
              )}

              {/* Enable Immediately */}
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="enable_immediately"
                  checked={formData.enable_immediately}
                  onChange={(e) => setFormData({ ...formData, enable_immediately: e.target.checked })}
                  className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
                />
                <label htmlFor="enable_immediately" className="text-sm font-medium text-gray-700">
                  Enable this format immediately
                </label>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-200">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="px-5 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
                >
                  {editingFormat ? 'Update Format' : 'Create Format'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}