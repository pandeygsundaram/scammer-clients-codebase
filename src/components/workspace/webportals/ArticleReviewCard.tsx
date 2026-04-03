// components/workspace/webportals/ArticleReviewCard.tsx
'use client';

import { Eye, Calendar, FileText, Users, DollarSign, Clock } from 'lucide-react';

export function ArticleReviewCard() {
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
          <div className="relative h-64 bg-gradient-to-br from-blue-50 to-indigo-50">
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <FileText className="w-16 h-16 text-blue-300 mx-auto mb-2" />
                <div className="text-blue-400 text-sm font-medium">Article Preview</div>
              </div>
            </div>
            <div className="absolute top-4 left-4">
              <span className="px-3 py-1 bg-white/90 backdrop-blur-sm text-blue-600 text-xs font-semibold rounded-full border border-blue-200">
                Featured
              </span>
            </div>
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
                    Demographics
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
                India&apos;s most-read English-language news channel with fastest breaking news coverage. Dominates news consumption with aggressive reporting and engaging editorials.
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
              <h5 className="text-sm font-semibold text-gray-900 mb-3">Configure Article Ad</h5>
              
              {/* Select Types */}
              <div className="space-y-3">
                <div>
                  <div className="text-xs font-medium text-gray-700 mb-2">📋 Select Type(s)</div>
                  <div className="flex flex-wrap gap-2">
                    <button className="px-3 py-1 text-xs bg-blue-100 text-blue-700 rounded-full border border-blue-200">
                      Trailer embed
                    </button>
                    <button className="px-3 py-1 text-xs bg-gray-100 text-gray-700 rounded-full border border-gray-200">
                      Cast quotes
                    </button>
                    <button className="px-3 py-1 text-xs bg-gray-100 text-gray-700 rounded-full border border-gray-200">
                      Story teaser
                    </button>
                    <button className="px-3 py-1 text-xs bg-gray-100 text-gray-700 rounded-full border border-gray-200">
                      3-5 images
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <div className="text-xs font-medium text-gray-700 mb-1">📊 Word Count</div>
                    <div className="text-sm text-gray-900">400-1000 words</div>
                  </div>
                  <div>
                    <div className="text-xs font-medium text-gray-700 mb-1">⏱️ Duration</div>
                    <div className="text-sm text-gray-900">48 hours</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Pricing Options */}
      <div className="space-y-4">
        {/* Publication Timing */}
        <div className="bg-purple-50 rounded-lg border border-purple-200 p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-purple-600" />
              <h6 className="text-sm font-semibold text-gray-900">Campaign Duration</h6>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {['1d', '3d', '7d', '14d', '30d'].map((duration, idx) => (
              <button
                key={duration}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                  idx === 0
                    ? 'bg-purple-600 text-white shadow-sm'
                    : 'bg-white text-gray-700 border border-gray-200 hover:border-purple-300'
                }`}
              >
                {duration}
              </button>
            ))}
          </div>
        </div>

        {/* Day Part Targeting */}
        <div className="bg-pink-50 rounded-lg border border-pink-200 p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-pink-600" />
              <h6 className="text-sm font-semibold text-gray-900">Day Part Targeting</h6>
            </div>
          </div>
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <input type="checkbox" id="all-day" className="rounded" defaultChecked />
              <label htmlFor="all-day" className="text-sm text-gray-700">All Day (24 hours)</label>
            </div>
            <div className="text-sm font-semibold text-gray-900">-0%</div>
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
                <input type="checkbox" id="animation" className="rounded" />
                <label htmlFor="animation" className="text-sm text-gray-700">Animation Support</label>
              </div>
              <div className="text-sm font-semibold text-gray-900">+5%</div>
            </div>
            <div className="flex items-center justify-between">
              <input type="checkbox" id="retargeting" className="rounded" />
              <label htmlFor="retargeting" className="text-sm text-gray-700">Selected Banners (3)</label>
              <div className="text-sm font-semibold text-gray-900">+8%</div>
            </div>
          </div>
        </div>
      </div>

      {/* Configuration Summary */}
      <div className="mt-6 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-6 border border-blue-200">
        <h6 className="text-sm font-semibold text-gray-900 mb-4">Configurable Summary</h6>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-700">Base Price (1 version)</span>
            <span className="font-semibold text-gray-900">₹2250.0K</span>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="mt-6 flex items-center gap-3">
        <button className="flex-1 px-6 py-3 bg-white border-2 border-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-gray-50 transition-colors">
          Preview
        </button>
        <button className="flex-1 px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors">
          + Add Web Pod
        </button>
      </div>
    </div>
  );
}


// components/workspace/webportals/DisplayAdReviewCard.tsx
export function DisplayAdReviewCard() {
  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Ad Product Summary</h3>
        <p className="text-sm text-gray-600">Review all details before finalizing this inventory</p>
      </div>

      {/* Similar structure to ArticleReviewCard but with Display Ad specific content */}
      <div className="bg-gray-50 rounded-xl overflow-hidden border border-gray-200 mb-6">
        <div className="grid grid-cols-2 gap-6">
          {/* Image Section */}
          <div className="relative h-64 bg-gradient-to-br from-purple-50 to-pink-50">
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <div className="w-40 h-20 bg-white/80 backdrop-blur-sm rounded-lg border-2 border-dashed border-purple-300 flex items-center justify-center mb-2">
                  <span className="text-xs text-purple-600 font-medium">970x90</span>
                </div>
                <div className="text-purple-400 text-sm font-medium">Display Banner</div>
              </div>
            </div>
            <div className="absolute top-4 left-4">
              <span className="px-3 py-1 bg-white/90 backdrop-blur-sm text-purple-600 text-xs font-semibold rounded-full border border-purple-200">
                Display
              </span>
            </div>
          </div>

          {/* Details Section */}
          <div className="p-6">
            <div className="mb-4">
              <h4 className="text-xl font-bold text-gray-900 mb-1">Times of India</h4>
              <p className="text-sm text-gray-600">
                Premium display advertising space on India&apos;s leading news portal with extensive reach and engagement.
              </p>
            </div>

            <div className="border-t border-gray-200 pt-4">
              <h5 className="text-sm font-semibold text-gray-900 mb-3">Configure display Ad</h5>
              
              <div className="space-y-3">
                <div>
                  <div className="text-xs font-medium text-gray-700 mb-2">📋 Select Banner Format(s)</div>
                  <div className="space-y-2">
                    {['Leaderboard (970x90)', 'Rectangle (300x250)', 'Mobile (320x50)'].map((format, idx) => (
                      <button
                        key={format}
                        className={`w-full text-left px-3 py-2 rounded-lg text-xs transition-all ${
                          idx === 0
                            ? 'bg-purple-100 text-purple-700 border border-purple-200'
                            : 'bg-white text-gray-700 border border-gray-200'
                        }`}
                      >
                        {format}
                      </button>
                    ))}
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

      {/* Pricing Options - Same structure as Article */}
      <div className="space-y-4">
        <div className="bg-purple-50 rounded-lg border border-purple-200 p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-purple-600" />
              <h6 className="text-sm font-semibold text-gray-900">Campaign Duration</h6>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {['1d', '3d', '7d', '14d', '30d'].map((duration, idx) => (
              <button
                key={duration}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                  idx === 0
                    ? 'bg-purple-600 text-white shadow-sm'
                    : 'bg-white text-gray-700 border border-gray-200 hover:border-purple-300'
                }`}
              >
                {duration}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-pink-50 rounded-lg border border-pink-200 p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-pink-600" />
              <h6 className="text-sm font-semibold text-gray-900">Device Targeting</h6>
            </div>
          </div>
          <div className="space-y-2">
            {['Desktop', 'Mobile', 'Tablet'].map((device, idx) => (
              <div key={device} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <input type="checkbox" id={device} className="rounded" defaultChecked={idx === 0} />
                  <label htmlFor={device} className="text-sm text-gray-700">{device}</label>
                </div>
                <div className="text-sm font-semibold text-gray-900">+{idx * 5}%</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-6 bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-6 border border-purple-200">
        <h6 className="text-sm font-semibold text-gray-900 mb-4">Configurable Summary</h6>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-700">Base Price (Desktop - 1 Day)</span>
            <span className="font-semibold text-gray-900">₹250.00</span>
          </div>
        </div>
      </div>

      <div className="mt-6 flex items-center gap-3">
        <button className="flex-1 px-6 py-3 bg-white border-2 border-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-gray-50 transition-colors">
          Preview
        </button>
        <button className="flex-1 px-6 py-3 bg-purple-600 text-white font-semibold rounded-lg hover:bg-purple-700 transition-colors">
          + Add Web Pod
        </button>
      </div>
    </div>
  );
}
