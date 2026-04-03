// components/workspace/webportals/DisplayAdsTab.tsx - COMPLETE WITH BACKEND INTEGRATION

'use client';

import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { DisplayAdReviewCard } from './DisplayAdReviewCard';
import { 
  adTypeAPI, 
  campaignDurationAPI, 
  targetingAPI 
} from '@/lib/api/webPortal';
import { AdType, CampaignDuration, Targeting } from '@/types/webPortal';
import toast from 'react-hot-toast';

export function DisplayAdsTab() {
  const [activeTab, setActiveTab] = useState<'details' | 'pricing' | 'review'>('details');
  const [showAddBannerForm, setShowAddBannerForm] = useState(false);
  const [showAddDurationForm, setShowAddDurationForm] = useState(false);
  const [showAddDeviceForm, setShowAddDeviceForm] = useState(false);
  const [editingItem, setEditingItem] = useState<string | null>(null);

  // Data states
  const [bannerTypes, setBannerTypes] = useState<AdType[]>([]);
  const [campaignDurationOptions, setCampaignDurationOptions] = useState<CampaignDuration[]>([]);
  const [deviceTargetingOptions, setDeviceTargetingOptions] = useState<Targeting[]>([]);

  // Loading states
  const [isLoadingBanners, setIsLoadingBanners] = useState(true);
  const [isLoadingDurations, setIsLoadingDurations] = useState(true);
  const [isLoadingDevices, setIsLoadingDevices] = useState(true);

  // Form states for Banner Type
  const [bannerForm, setBannerForm] = useState({
    name: '',
    description: '',
    dimensions: '',
    duration: '',
    estimate_reach: '',
    base_price: '',
    features: '',
    use_case: '',
  });

  // Form states for Campaign Duration
  const [durationForm, setDurationForm] = useState({
    days: '',
    discount: '',
  });

  // Form states for Device Targeting
  const [deviceForm, setDeviceForm] = useState({
    name: '',
    price_multiplier: '',
    description: '',
  });

  // Load all data on mount
  useEffect(() => {
    loadBannerTypes();
    loadCampaignDurations();
    loadDeviceTargeting();
  }, []);

  // ============================================
  // LOAD FUNCTIONS
  // ============================================

  const loadBannerTypes = async () => {
    try {
      setIsLoadingBanners(true);
      const response = await adTypeAPI.getAll('display_ads');
      setBannerTypes(response.data.results || []);
    } catch (error) {
      console.error('Error loading banner types:', error);
      toast.error('Failed to load banner types');
    } finally {
      setIsLoadingBanners(false);
    }
  };

  const loadCampaignDurations = async () => {
    try {
      setIsLoadingDurations(true);
      const response = await campaignDurationAPI.getAll('display_ads');
      const data = response.data;
      const items = Array.isArray(data) ? data : (data.results || []);
      setCampaignDurationOptions(items);
    } catch (error) {
      console.error('Error loading campaign durations:', error);
      toast.error('Failed to load campaign durations');
    } finally {
      setIsLoadingDurations(false);
    }
  };

  const loadDeviceTargeting = async () => {
    try {
      setIsLoadingDevices(true);
      const response = await targetingAPI.getAll('display_ads', 'device');
      const data = response.data;
      const items = Array.isArray(data) ? data : (data.results || []);
      setDeviceTargetingOptions(items);
    } catch (error) {
      console.error('Error loading device targeting:', error);
      toast.error('Failed to load device targeting options');
    } finally {
      setIsLoadingDevices(false);
    }
  };

  // ============================================
  // BANNER TYPE (AD TYPE) CRUD
  // ============================================

  const handleCreateBannerType = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!bannerForm.name.trim() || !bannerForm.base_price) {
      toast.error('Please fill in required fields');
      return;
    }

    try {
      await adTypeAPI.create({
        name: bannerForm.name,
        category: 'display_ads',
        description: bannerForm.description,
        dimensions: bannerForm.dimensions,
        duration: bannerForm.duration,
        estimate_reach: bannerForm.estimate_reach,
        base_price: bannerForm.base_price,
        features: bannerForm.features,
        use_case: bannerForm.use_case,
      });

      toast.success('Banner type created successfully');
      setShowAddBannerForm(false);
      resetBannerForm();
      loadBannerTypes();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to create banner type';
      toast.error(errorMessage);
    }
  };

  const handleUpdateBannerType = async (id: string) => {
    if (!bannerForm.name.trim() || !bannerForm.base_price) {
      toast.error('Please fill in required fields');
      return;
    }

    try {
      await adTypeAPI.update(id, {
        name: bannerForm.name,
        description: bannerForm.description,
        dimensions: bannerForm.dimensions,
        duration: bannerForm.duration,
        estimate_reach: bannerForm.estimate_reach,
        base_price: bannerForm.base_price,
        features: bannerForm.features,
        use_case: bannerForm.use_case,
      });

      toast.success('Banner type updated successfully');
      setEditingItem(null);
      resetBannerForm();
      loadBannerTypes();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to update banner type';
      toast.error(errorMessage);
    }
  };

  const handleDeleteBannerType = async (id: string, name: string) => {
    if (!confirm(`Delete "${name}"?`)) return;

    try {
      await adTypeAPI.delete(id);
      toast.success('Banner type deleted successfully');
      loadBannerTypes();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to delete banner type';
      toast.error(errorMessage);
    }
  };

  const handleEditBannerType = (banner: AdType) => {
    setEditingItem(banner.id);
    setBannerForm({
      name: banner.name,
      description: banner.description,
      dimensions: banner.dimensions || '',
      duration: banner.duration || '',
      estimate_reach: banner.estimate_reach || '',
      base_price: banner.base_price,
      features: banner.features || '',
      use_case: banner.use_case || '',
    });
    setShowAddBannerForm(true);
  };

  const resetBannerForm = () => {
    setBannerForm({
      name: '',
      description: '',
      dimensions: '',
      duration: '',
      estimate_reach: '',
      base_price: '',
      features: '',
      use_case: '',
    });
  };

  // ============================================
  // CAMPAIGN DURATION CRUD
  // ============================================

  const handleCreateDuration = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!durationForm.days || !durationForm.discount) {
      toast.error('Please fill in required fields');
      return;
    }

    try {
      await campaignDurationAPI.create({
        category: 'display_ads',
        days: parseInt(durationForm.days),
        discount: durationForm.discount,
      });

      toast.success('Campaign duration option created successfully');
      setShowAddDurationForm(false);
      resetDurationForm();
      loadCampaignDurations();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to create duration option';
      toast.error(errorMessage);
    }
  };

  const handleDeleteDuration = async (id: string) => {
    if (!confirm('Delete this duration option?')) return;

    try {
      await campaignDurationAPI.delete(id);
      toast.success('Duration option deleted successfully');
      loadCampaignDurations();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to delete duration option';
      toast.error(errorMessage);
    }
  };

  const resetDurationForm = () => {
    setDurationForm({
      days: '',
      discount: '',
    });
  };

  // ============================================
  // DEVICE TARGETING CRUD
  // ============================================

  const handleCreateDevice = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!deviceForm.name.trim() || !deviceForm.price_multiplier) {
      toast.error('Please fill in required fields');
      return;
    }

    try {
      await targetingAPI.create({
        name: deviceForm.name,
        targeting_type: 'device',
        category: 'display_ads',
        price_multiplier: deviceForm.price_multiplier,
        description: deviceForm.description,
      });

      toast.success('Device targeting option created successfully');
      setShowAddDeviceForm(false);
      resetDeviceForm();
      loadDeviceTargeting();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to create device option';
      toast.error(errorMessage);
    }
  };

  const handleDeleteDevice = async (id: string, name: string) => {
    if (!confirm(`Delete "${name}"?`)) return;

    try {
      await targetingAPI.delete(id);
      toast.success('Device option deleted successfully');
      loadDeviceTargeting();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to delete device option';
      toast.error(errorMessage);
    }
  };

  const resetDeviceForm = () => {
    setDeviceForm({
      name: '',
      price_multiplier: '',
      description: '',
    });
  };

  return (
    <div>
      {/* Navigation Tabs */}
      <div className="bg-white border-b border-gray-200 mb-6">
        <div className="flex gap-8 px-6">
          <button
            onClick={() => setActiveTab('details')}
            className={cn(
              "py-3 text-sm font-medium border-b-2 transition-colors",
              activeTab === 'details'
                ? "text-blue-600 border-blue-600"
                : "text-gray-500 border-transparent hover:text-gray-700"
            )}
          >
            Banner Details
          </button>
          <button
            onClick={() => setActiveTab('pricing')}
            className={cn(
              "py-3 text-sm font-medium border-b-2 transition-colors",
              activeTab === 'pricing'
                ? "text-blue-600 border-blue-600"
                : "text-gray-500 border-transparent hover:text-gray-700"
            )}
          >
            Pricing
          </button>
          <button
            onClick={() => setActiveTab('review')}
            className={cn(
              "py-3 text-sm font-medium border-b-2 transition-colors",
              activeTab === 'review'
                ? "text-blue-600 border-blue-600"
                : "text-gray-500 border-transparent hover:text-gray-700"
            )}
          >
            Review
          </button>
        </div>
      </div>

      {/* Banner Details Tab */}
      {activeTab === 'details' && (
        <div className="space-y-6">
          {/* Manage Ad Banner Type */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Manage Ad Banner Type</h3>
                <p className="text-sm text-gray-600 mt-1">Add, edit, or delete sub-types for this category</p>
              </div>
              <button
                onClick={() => {
                  setShowAddBannerForm(!showAddBannerForm);
                  setEditingItem(null);
                  resetBannerForm();
                }}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
              >
                <Plus className="w-4 h-4" />
                Add Banner Type
              </button>
            </div>

            {/* Add/Edit Banner Form */}
            {showAddBannerForm && (
              <form onSubmit={editingItem ? (e) => { e.preventDefault(); handleUpdateBannerType(editingItem); } : handleCreateBannerType} className="mb-6 bg-gray-50 rounded-lg p-6 border border-gray-200">
                <h4 className="text-base font-semibold text-gray-900 mb-4">
                  {editingItem ? 'Edit Banner Type' : 'Add New Banner Type'}
                </h4>
                
                <div className="space-y-4">
                  {/* Banner Name & Base Price */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Banner Name*
                      </label>
                      <input
                        type="text"
                        value={bannerForm.name}
                        onChange={(e) => setBannerForm({ ...bannerForm, name: e.target.value })}
                        placeholder="eg., Leaderboard Banner (970x90)"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Base Price (₹)*
                      </label>
                      <input
                        type="number"
                        value={bannerForm.base_price}
                        onChange={(e) => setBannerForm({ ...bannerForm, base_price: e.target.value })}
                        placeholder="eg., 250"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                        required
                      />
                    </div>
                  </div>

                  {/* Duration & Estimated Reach */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Duration
                      </label>
                      <input
                        type="text"
                        value={bannerForm.duration}
                        onChange={(e) => setBannerForm({ ...bannerForm, duration: e.target.value })}
                        placeholder="eg., 24 hours"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Estimated Reach
                      </label>
                      <input
                        type="text"
                        value={bannerForm.estimate_reach}
                        onChange={(e) => setBannerForm({ ...bannerForm, estimate_reach: e.target.value })}
                        placeholder="eg., 500k/day"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                      />
                    </div>
                  </div>

                  {/* Dimension */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Dimension
                    </label>
                    <input
                      type="text"
                      value={bannerForm.dimensions}
                      onChange={(e) => setBannerForm({ ...bannerForm, dimensions: e.target.value })}
                      placeholder="eg., 970x90"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                    />
                  </div>

                  {/* Features */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Features
                    </label>
                    <input
                      type="text"
                      value={bannerForm.features}
                      onChange={(e) => setBannerForm({ ...bannerForm, features: e.target.value })}
                      placeholder="eg., Above the fold, Auto refresh"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                    />
                  </div>

                  {/* Description */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Description
                    </label>
                    <textarea
                      rows={3}
                      value={bannerForm.description}
                      onChange={(e) => setBannerForm({ ...bannerForm, description: e.target.value })}
                      placeholder="Describe this banner type..."
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none text-sm"
                    />
                  </div>

                  {/* Use Case */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Use Case
                    </label>
                    <input
                      type="text"
                      value={bannerForm.use_case}
                      onChange={(e) => setBannerForm({ ...bannerForm, use_case: e.target.value })}
                      placeholder="eg., High-profile releases, brand campaigns"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                    />
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center gap-3 pt-2">
                    <button 
                      type="submit"
                      className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm font-medium"
                    >
                      {editingItem ? 'Update Banner Type' : '+ Add Banner Type'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowAddBannerForm(false);
                        setEditingItem(null);
                        resetBannerForm();
                      }}
                      className="px-6 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </form>
            )}

            {/* Banner Types List */}
            {isLoadingBanners ? (
              <div className="space-y-3">
                {[1, 2, 3].map(i => (
                  <div key={i} className="h-20 bg-gray-100 rounded-lg animate-pulse"></div>
                ))}
              </div>
            ) : bannerTypes.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                No banner types yet. Create your first one!
              </div>
            ) : (
              <div className="space-y-3">
                {bannerTypes.map((banner) => (
                  <div
                    key={banner.id}
                    className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900 mb-1">{banner.name}</h4>
                      <p className="text-sm text-gray-600">
                        ₹{banner.base_price} · {banner.estimate_reach} impressions · {banner.duration}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => handleEditBannerType(banner)}
                        className="p-2 text-gray-400 hover:text-blue-600 transition-colors"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => handleDeleteBannerType(banner.id, banner.name)}
                        className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Pricing Tab */}
      {activeTab === 'pricing' && (
        <div className="space-y-6">
          {/* Campaign Duration Options */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Campaign Duration Options</h3>
                <p className="text-sm text-gray-600 mt-1">Configure duration choices with discounts</p>
              </div>
              <button
                onClick={() => setShowAddDurationForm(!showAddDurationForm)}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
              >
                <Plus className="w-4 h-4" />
                Add Option
              </button>
            </div>

            {/* Add Duration Form */}
            {showAddDurationForm && (
              <form onSubmit={handleCreateDuration} className="mb-6 bg-gray-50 rounded-lg p-6 border border-gray-200">
                <h4 className="text-base font-semibold text-gray-900 mb-4">Add New Duration Option</h4>
                
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Days*
                      </label>
                      <input
                        type="number"
                        value={durationForm.days}
                        onChange={(e) => setDurationForm({ ...durationForm, days: e.target.value })}
                        placeholder="eg., 7"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Discount (%)*
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        value={durationForm.discount}
                        onChange={(e) => setDurationForm({ ...durationForm, discount: e.target.value })}
                        placeholder="eg., 10"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                        required
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-3 pt-2">
                    <button 
                      type="submit"
                      className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm font-medium"
                    >
                      + Add Option
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowAddDurationForm(false);
                        resetDurationForm();
                      }}
                      className="px-6 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </form>
            )}

            {/* Duration Options List */}
            {isLoadingDurations ? (
              <div className="space-y-3">
                {[1, 2, 3].map(i => (
                  <div key={i} className="h-16 bg-gray-100 rounded-lg animate-pulse"></div>
                ))}
              </div>
            ) : campaignDurationOptions.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                No duration options yet. Create your first one!
              </div>
            ) : (
              <div className="space-y-3">
                {campaignDurationOptions.map((option) => (
                  <div
                    key={option.id}
                    className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
                  >
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900 mb-1">{option.days} Days</h4>
                      <p className="text-sm text-gray-600">Campaign duration option</p>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-sm font-semibold text-gray-900">{option.discount}% off</span>
                      <div className="flex items-center gap-2">
                        <button className="p-2 text-gray-400 hover:text-blue-600 transition-colors">
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => handleDeleteDuration(option.id)}
                          className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Device Targeting */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Device Targeting</h3>
                <p className="text-sm text-gray-600 mt-1">Configure device type targeting options</p>
              </div>
              <button
                onClick={() => setShowAddDeviceForm(!showAddDeviceForm)}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
              >
                <Plus className="w-4 h-4" />
                Add Option
              </button>
            </div>

            {/* Add Device Form */}
            {showAddDeviceForm && (
              <form onSubmit={handleCreateDevice} className="mb-6 bg-gray-50 rounded-lg p-6 border border-gray-200">
                <h4 className="text-base font-semibold text-gray-900 mb-4">Add New Device Option</h4>
                
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Device Type*
                      </label>
                      <input
                        type="text"
                        value={deviceForm.name}
                        onChange={(e) => setDeviceForm({ ...deviceForm, name: e.target.value })}
                        placeholder="eg., Tablet"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Price Multiplier (%)*
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        value={deviceForm.price_multiplier}
                        onChange={(e) => setDeviceForm({ ...deviceForm, price_multiplier: e.target.value })}
                        placeholder="eg., 5"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Description
                    </label>
                    <input
                      type="text"
                      value={deviceForm.description}
                      onChange={(e) => setDeviceForm({ ...deviceForm, description: e.target.value })}
                      placeholder="eg., Optimized for tablet screens"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                    />
                  </div>

                  <div className="flex items-center gap-3 pt-2">
                    <button 
                      type="submit"
                      className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm font-medium"
                    >
                      + Add Option
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowAddDeviceForm(false);
                        resetDeviceForm();
                      }}
                      className="px-6 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </form>
            )}

            {/* Device Options List */}
            {isLoadingDevices ? (
              <div className="space-y-3">
                {[1, 2].map(i => (
                  <div key={i} className="h-16 bg-gray-100 rounded-lg animate-pulse"></div>
                ))}
              </div>
            ) : deviceTargetingOptions.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                No device options yet. Create your first one!
              </div>
            ) : (
              <div className="space-y-3">
                {deviceTargetingOptions.map((option) => (
                  <div
                    key={option.id}
                    className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
                  >
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900 mb-1">{option.name}</h4>
                      {option.description && (
                        <p className="text-sm text-gray-600">{option.description}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-sm font-semibold text-gray-900">+{option.price_multiplier}%</span>
                      <div className="flex items-center gap-2">
                        <button className="p-2 text-gray-400 hover:text-blue-600 transition-colors">
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => handleDeleteDevice(option.id, option.name)}
                          className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Review Tab */}
      {activeTab === 'review' && (
        <DisplayAdReviewCard />
      )}
    </div>
  );
}
