// components/workspace/webportals/DisplayAdsTab.tsx
'use client';

import { useState } from 'react';
import { Plus, Edit2, Trash2, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { DisplayAdReviewCard } from './DisplayAdReviewCard';

export function DisplayAdsTab() {
  const [activeTab, setActiveTab] = useState<'details' | 'pricing' | 'review'>('details');
  const [showAddBannerForm, setShowAddBannerForm] = useState(false);
  const [showAddDurationForm, setShowAddDurationForm] = useState(false);
  const [showAddDeviceForm, setShowAddDeviceForm] = useState(false);
  const [contentRequirements, setContentRequirements] = useState<string[]>(['High-Profile releases (brand campaigns)']);

  // Mock data
  const bannerTypes = [
    {
      id: 1,
      name: 'Leaderboard Banner (970x90)',
      price: '₹250',
      impressions: '500k/day',
      duration: '24 hours'
    },
    {
      id: 2,
      name: 'Rectangle Ad (300x250)',
      price: '₹180',
      impressions: '400k/day',
      duration: '24 hours'
    },
    {
      id: 3,
      name: 'Skyscraper (160x600)',
      price: '₹220',
      impressions: '350k/day',
      duration: '24 hours'
    },
    {
      id: 4,
      name: 'Billboard (970x250)',
      price: '₹350',
      impressions: '600k/day',
      duration: '24 hours'
    },
    {
      id: 5,
      name: 'Mobile Banner (320x50)',
      price: '₹100',
      impressions: '800k/day',
      duration: '12 hours'
    }
  ];

  const campaignDurationOptions = [
    {
      id: 1,
      name: 'Standard (24 hours)',
      description: 'Regular campaign schedule',
      multiplier: '+0%'
    },
    {
      id: 2,
      name: 'Scheduled (+10%)',
      description: 'Choose specific date & time',
      multiplier: '+10%'
    },
    {
      id: 3,
      name: 'Express 24 hours (+30%)',
      description: 'Publish within 24 hours',
      multiplier: '+30%'
    }
  ];

  const deviceTargetingOptions = [
    {
      id: 1,
      name: 'Desktop',
      multiplier: '+0%'
    },
    {
      id: 2,
      name: 'Mobile',
      multiplier: '+10%'
    }
  ];

  const removeRequirement = (index: number) => {
    setContentRequirements(contentRequirements.filter((_, i) => i !== index));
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
                <h3 className="text-lg font-semibold text-gray-900">Manage Ad Banner type</h3>
                <p className="text-sm text-gray-600 mt-1">Add, edit, or delete sub-types for this category</p>
              </div>
              <button
                onClick={() => setShowAddBannerForm(!showAddBannerForm)}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
              >
                <Plus className="w-4 h-4" />
                Add Banner Type
              </button>
            </div>

            {/* Add Banner Form */}
            {showAddBannerForm && (
              <div className="mb-6 bg-gray-50 rounded-lg p-6 border border-gray-200">
                <h4 className="text-base font-semibold text-gray-900 mb-4">Add New Sub-Type</h4>
                
                <div className="space-y-4">
                  {/* Banner Name & Base Price */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Banner Name*
                      </label>
                      <input
                        type="text"
                        placeholder="eg., Trailer Launch Article"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Base Price (₹)*
                      </label>
                      <input
                        type="text"
                        placeholder="eg., 250"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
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
                        placeholder="eg., 1,25,000 impressions"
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
                      placeholder="Describe this sub-type..."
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
                      placeholder="eg., High-profile releases (brand campaigns), top-budget films, franchise movies"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                    />
                  </div>

                  {/* Content Requirements */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Content Requirements
                    </label>
                    <div className="space-y-2">
                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="eg., High-profile releases (brand campaigns), top-budget films, franchise movies"
                          className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                        />
                        <button className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium">
                          Add
                        </button>
                      </div>
                      {contentRequirements.length > 0 && (
                        <div className="flex gap-2">
                          <span className="px-3 py-1 bg-gray-200 text-gray-700 rounded text-sm flex items-center gap-2">
                            {contentRequirements[0]}
                            <button
                              onClick={() => removeRequirement(0)}
                              className="text-gray-500 hover:text-gray-700"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center gap-3 pt-2">
                    <button className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm font-medium">
                      + Add Sub-Type
                    </button>
                    <button
                      onClick={() => setShowAddBannerForm(false)}
                      className="px-6 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Banner Types List */}
            <div className="space-y-3">
              {bannerTypes.map((banner) => (
                <div
                  key={banner.id}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900 mb-1">{banner.name}</h4>
                    <p className="text-sm text-gray-600">
                      {banner.price} · {banner.impressions} impressions · {banner.duration}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button className="p-2 text-gray-400 hover:text-blue-600 transition-colors">
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button className="p-2 text-gray-400 hover:text-red-600 transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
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
              <div className="mb-6 bg-gray-50 rounded-lg p-6 border border-gray-200">
                <h4 className="text-base font-semibold text-gray-900 mb-4">Add New Duration Option</h4>
                
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Days*
                      </label>
                      <input
                        type="text"
                        placeholder="eg., Express 24 hours (+30%)"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Discount (%)*
                      </label>
                      <input
                        type="text"
                        placeholder="eg., 0"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-3 pt-2">
                    <button className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm font-medium">
                      + Add Sub-Type
                    </button>
                    <button
                      onClick={() => setShowAddDurationForm(false)}
                      className="px-6 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Duration Options List */}
            <div className="space-y-3">
              {campaignDurationOptions.map((option) => (
                <div
                  key={option.id}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
                >
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900 mb-1">{option.name}</h4>
                    <p className="text-sm text-gray-600">{option.description}</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-sm font-semibold text-gray-900">{option.multiplier}</span>
                    <div className="flex items-center gap-2">
                      <button className="p-2 text-gray-400 hover:text-blue-600 transition-colors">
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button className="p-2 text-gray-400 hover:text-red-600 transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Device Targeting */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Device Targeting</h3>
                <p className="text-sm text-gray-600 mt-1">Configure device type</p>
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
              <div className="mb-6 bg-gray-50 rounded-lg p-6 border border-gray-200">
                <h4 className="text-base font-semibold text-gray-900 mb-4">Add New Device Option</h4>
                
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Device Type*
                      </label>
                      <input
                        type="text"
                        placeholder="eg., Tablet"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Price Multiplier (%)*
                      </label>
                      <input
                        type="text"
                        placeholder="eg., 0"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-3 pt-2">
                    <button className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm font-medium">
                      + Add Option
                    </button>
                    <button
                      onClick={() => setShowAddDeviceForm(false)}
                      className="px-6 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Device Options List */}
            <div className="space-y-3">
              {deviceTargetingOptions.map((option) => (
                <div
                  key={option.id}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
                >
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900">{option.name}</h4>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-sm font-semibold text-gray-900">{option.multiplier}</span>
                    <div className="flex items-center gap-2">
                      <button className="p-2 text-gray-400 hover:text-blue-600 transition-colors">
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button className="p-2 text-gray-400 hover:text-red-600 transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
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