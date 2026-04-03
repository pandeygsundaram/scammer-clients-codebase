// components/workspace/webportals/DisplayAdReviewCard.tsx
'use client';

import { Eye, Calendar, Users, DollarSign, Clock, Monitor, Smartphone } from 'lucide-react';

export function DisplayAdReviewCard() {
  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Ad Product Summary</h3>
        <p className="text-sm text-gray-600">Review all details before finalizing this inventory</p>
      </div>

      {/* Portal Card */}
      <div className="bg-gray-50 rounded-xl overflow-hidden border border-gray-200 mb-6">
        <div className="grid grid-cols-2 gap-6">
          {/* Image Section */}
          <div className="relative h-64 bg-gradient-to-br from-purple-50 to-pink-50">
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                {/* Banner Preview */}
                <div className="mb-4">
                  <div className="w-48 h-12 bg-white/80 backdrop-blur-sm rounded-lg border-2 border-dashed border-purple-300 flex items-center justify-center mx-auto">
                    <span className="text-xs text-purple-600 font-semibold">970x90</span>
                  </div>
                </div>
                <div className="text-purple-400 text-sm font-medium">Leaderboard Banner</div>
              </div>
            </div>
            
            {/* Display Badge */}
            <div className="absolute top-4 left-4">
              <span className="px-3 py-1 bg-white/90 backdrop-blur-sm text-purple-600 text-xs font-semibold rounded-full border border-purple-200">
                Display
              </span>
            </div>
            
            {/* Info Bar */}
            <div className="absolute bottom-4 left-4 right-4">
              <div className="bg-white/95 backdrop-blur-sm rounded-lg p-3 border border-gray-200">
                <div className="flex items-center gap-2 text-xs text-gray-700">
                  <span className="flex items-center gap-1">
                    <Users className="w-3 h-3" />
                    English
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    Age: 25-40
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <Eye className="w-3 h-3" />
                    500k/day
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Details Section */}
          <div className="p-6">
            <div className="mb-4">
              <h4 className="text-xl font-bold text-gray-900 mb-1">Times of India</h4>
              <p className="text-sm text-gray-600">
                Premium display advertising space on India&apos;s leading news portal with extensive reach and high engagement rates. Perfect for brand awareness campaigns.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-6">
              <div>
                <div className="text-xs text-gray-600 mb-1">Language</div>
                <div className="text-sm font-semibold text-gray-900">English</div>
              </div>
              <div>
                <div className="text-xs text-gray-600 mb-1">Demographics</div>
                <div className="text-sm font-semibold text-gray-900">Age: 25-40</div>
              </div>
            </div>

            <div className="border-t border-gray-200 pt-4">
              <h5 className="text-sm font-semibold text-gray-900 mb-3">Configure display Ad</h5>
              
              {/* Select Banner Types */}
              <div className="space-y-3">
                <div>
                  <div className="text-xs font-medium text-gray-700 mb-2">📋 Select Banner Format(s)</div>
                  <div className="space-y-2">
                    <button className="w-full flex items-center justify-between px-3 py-2 text-xs bg-purple-100 text-purple-700 rounded-lg border border-purple-200">
                      <span className="flex items-center gap-2">
                        <Monitor className="w-3.5 h-3.5" />
                        Leaderboard (970x90)
                      </span>
                      <span className="font-semibold">₹250</span>
                    </button>
                    <button className="w-full flex items-center justify-between px-3 py-2 text-xs bg-gray-100 text-gray-700 rounded-lg border border-gray-200">
                      <span className="flex items-center gap-2">
                        <Monitor className="w-3.5 h-3.5" />
                        Rectangle (300x250)
                      </span>
                      <span className="font-semibold">₹180</span>
                    </button>
                    <button className="w-full flex items-center justify-between px-3 py-2 text-xs bg-gray-100 text-gray-700 rounded-lg border border-gray-200">
                      <span className="flex items-center gap-2">
                        <Smartphone className="w-3.5 h-3.5" />
                        Mobile (320x50)
                      </span>
                      <span className="font-semibold">₹100</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <div className="text-xs font-medium text-gray-700 mb-1">📊 Impressions</div>
                    <div className="text-sm text-gray-900">500k/day</div>
                  </div>
                  <div>
                    <div className="text-xs font-medium text-gray-700 mb-1">⏱️ Duration</div>
                    <div className="text-sm text-gray-900">24 hours</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Pricing Options */}
      <div className="space-y-4">
        {/* Campaign Duration */}
        <div className="bg-purple-50 rounded-lg border border-purple-200 p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-purple-600" />
              <h6 className="text-sm font-semibold text-gray-900">Campaign Duration</h6>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: '1d', active: true },
              { label: '3d', active: false },
              { label: '7d', active: false },
              { label: '14d', active: false },
              { label: '30d', active: false }
            ].map((duration) => (
              <button
                key={duration.label}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                  duration.active
                    ? 'bg-purple-600 text-white shadow-sm'
                    : 'bg-white text-gray-700 border border-gray-200 hover:border-purple-300'
                }`}
              >
                {duration.label}
              </button>
            ))}
          </div>
        </div>

        {/* Device Targeting */}
        <div className="bg-pink-50 rounded-lg border border-pink-200 p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Monitor className="w-4 h-4 text-pink-600" />
              <h6 className="text-sm font-semibold text-gray-900">Device Targeting</h6>
            </div>
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <input type="checkbox" id="desktop" className="rounded" defaultChecked />
                <label htmlFor="desktop" className="text-sm text-gray-700 flex items-center gap-2">
                  <Monitor className="w-4 h-4 text-gray-500" />
                  Desktop
                </label>
              </div>
              <div className="text-sm font-semibold text-gray-900">+0%</div>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <input type="checkbox" id="mobile" className="rounded" />
                <label htmlFor="mobile" className="text-sm text-gray-700 flex items-center gap-2">
                  <Smartphone className="w-4 h-4 text-gray-500" />
                  Mobile
                </label>
              </div>
              <div className="text-sm font-semibold text-gray-900">+10%</div>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <input type="checkbox" id="tablet" className="rounded" />
                <label htmlFor="tablet" className="text-sm text-gray-700 flex items-center gap-2">
                  <Monitor className="w-4 h-4 text-gray-500" />
                  Tablet
                </label>
              </div>
              <div className="text-sm font-semibold text-gray-900">+5%</div>
            </div>
          </div>
        </div>

        {/* Premium Add-ons */}
        <div className="bg-amber-50 rounded-lg border border-amber-200 p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-amber-600" />
              <h6 className="text-sm font-semibold text-gray-900">Premium Add-ons</h6>
            </div>
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <input type="checkbox" id="animation-support" className="rounded" />
                <label htmlFor="animation-support" className="text-sm text-gray-700">
                  Animation Support
                </label>
              </div>
              <div className="text-sm font-semibold text-gray-900">+5%</div>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <input type="checkbox" id="prime-placement" className="rounded" />
                <label htmlFor="prime-placement" className="text-sm text-gray-700">
                  Prime Placement
                </label>
              </div>
              <div className="text-sm font-semibold text-gray-900">+15%</div>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <input type="checkbox" id="retargeting" className="rounded" />
                <label htmlFor="retargeting" className="text-sm text-gray-700">
                  Retargeting Enabled
                </label>
              </div>
              <div className="text-sm font-semibold text-gray-900">+8%</div>
            </div>
          </div>
        </div>
      </div>

      {/* Configuration Summary */}
      <div className="mt-6 bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-6 border border-purple-200">
        <h6 className="text-sm font-semibold text-gray-900 mb-4">Configurable Summary</h6>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-700">Base Price (Desktop - 1 Day)</span>
            <span className="font-semibold text-gray-900">₹250.00</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-700">Campaign Duration (1 Day)</span>
            <span className="font-semibold text-gray-900">+0%</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-700">Device Targeting (Desktop)</span>
            <span className="font-semibold text-gray-900">+0%</span>
          </div>
          <div className="border-t border-purple-200 my-2"></div>
          <div className="flex justify-between text-base">
            <span className="font-bold text-gray-900">Total Price</span>
            <span className="font-bold text-purple-600">₹250.00</span>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="mt-6 flex items-center gap-3">
        <button className="flex-1 px-6 py-3 bg-white border-2 border-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-gray-50 transition-colors flex items-center justify-center gap-2">
          <Eye className="w-4 h-4" />
          Preview
        </button>
        <button className="flex-1 px-6 py-3 bg-purple-600 text-white font-semibold rounded-lg hover:bg-purple-700 transition-colors">
          + Add Web Pod
        </button>
      </div>
    </div>
  );
}
