// components/workspace/webportals/SponsoredArticlesTab.tsx
'use client';

import { useState } from 'react';
import { Plus, Edit2, Trash2, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ArticleReviewCard } from './ArticleReviewCard';

export function SponsoredArticlesTab() {
  const [activeTab, setActiveTab] = useState<'details' | 'pricing' | 'review'>('details');
  const [showAddArticleForm, setShowAddArticleForm] = useState(false);
  const [showAddTimingForm, setShowAddTimingForm] = useState(false);
  const [showAddPriorityForm, setShowAddPriorityForm] = useState(false);
  const [contentRequirements, setContentRequirements] = useState<string[]>(['Trailer embed']);

  // Mock data
  const articleTypes = [
    {
      id: 1,
      name: 'Trailer Launch Article',
      price: '₹45,000',
      impressions: '24 hours',
      wordCount: '400-1000 words'
    },
    {
      id: 2,
      name: 'Teaser Release Article',
      price: '₹22,000',
      impressions: '24 hours',
      wordCount: '201-500 words'
    },
    {
      id: 3,
      name: 'Poster Reveal Article',
      price: '₹18,000',
      impressions: '24 hours',
      wordCount: '201-500 words'
    },
    {
      id: 4,
      name: 'Song Release Article',
      price: '₹22,000',
      impressions: '24 hours',
      wordCount: '201-500 words'
    },
    {
      id: 5,
      name: 'Press Meet Coverage',
      price: '₹35,000',
      impressions: '48 hours',
      wordCount: '600-1000 words'
    },
    {
      id: 6,
      name: 'Interview Feature',
      price: '₹45,000',
      impressions: '48 hours',
      wordCount: '601-1000 words'
    },
    {
      id: 7,
      name: 'Behind-the-scenes Article',
      price: '₹40,000',
      impressions: '48 hours',
      wordCount: '601-1000 words'
    },
    {
      id: 8,
      name: 'Movie Release Announcement',
      price: '₹50,000',
      impressions: '24 hours',
      wordCount: '1000-1500 words'
    }
  ];

  const publicationTimingOptions = [
    {
      id: 1,
      name: 'Standard (78-72 hours)',
      description: 'Regular publication schedule',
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

  const contentPriorityOptions = [
    {
      id: 1,
      name: 'Normal Priority',
      description: 'Standard section placement',
      multiplier: '+0%'
    },
    {
      id: 2,
      name: 'Featured Priority (+25%)',
      description: 'Highlighted in section',
      multiplier: '+25%'
    }
  ];

  const addRequirement = () => {
    setContentRequirements([...contentRequirements, '']);
  };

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
            Type & Details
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

      {/* Type & Details Tab */}
      {activeTab === 'details' && (
        <div className="space-y-6">
          {/* Manage Ad Article Types */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Manage Ad ArticleTypes</h3>
                <p className="text-sm text-gray-600 mt-1">Add, edit, or delete sub-types for this category</p>
              </div>
              <button
                onClick={() => setShowAddArticleForm(!showAddArticleForm)}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
              >
                <Plus className="w-4 h-4" />
                Add Article Type
              </button>
            </div>

            {/* Add Article Form */}
            {showAddArticleForm && (
              <div className="mb-6 bg-gray-50 rounded-lg p-6 border border-gray-200">
                <h4 className="text-base font-semibold text-gray-900 mb-4">Add New Sub-Type</h4>
                
                <div className="space-y-4">
                  {/* Article Name & Base Price */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Article Name*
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
                        placeholder="eg., 45000"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                      />
                    </div>
                  </div>

                  {/* Word Count */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Word Count
                    </label>
                    <input
                      type="text"
                      placeholder="eg., 45000"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                    />
                  </div>

                  {/* Duration & Estimated Reach */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Duration
                      </label>
                      <input
                        type="text"
                        placeholder="eg., 72 hours"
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

                  {/* Content Requirements */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Content Requirements
                    </label>
                    <div className="space-y-2">
                      {contentRequirements.map((req, index) => (
                        <div key={index} className="flex gap-2">
                          <input
                            type="text"
                            value={req}
                            onChange={(e) => {
                              const newReqs = [...contentRequirements];
                              newReqs[index] = e.target.value;
                              setContentRequirements(newReqs);
                            }}
                            placeholder="eg., Trailer embed, Cast quotes, Story teaser, 3-5 images"
                            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                          />
                          {index === 0 && (
                            <button
                              onClick={addRequirement}
                              className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium"
                            >
                              Add
                            </button>
                          )}
                          {index > 0 && (
                            <button
                              onClick={() => removeRequirement(index)}
                              className="px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      ))}
                      {contentRequirements[0] && (
                        <div className="flex gap-2">
                          <span className="px-3 py-1 bg-gray-200 text-gray-700 rounded text-sm">
                            {contentRequirements[0]}
                            <button
                              onClick={() => setContentRequirements(contentRequirements.filter((_, i) => i !== 0))}
                              className="ml-2 text-gray-500 hover:text-gray-700"
                            >
                              <X className="w-3 h-3 inline" />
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
                      onClick={() => setShowAddArticleForm(false)}
                      className="px-6 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Article Types List */}
            <div className="space-y-3">
              {articleTypes.map((article) => (
                <div
                  key={article.id}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900 mb-1">{article.name}</h4>
                    <p className="text-sm text-gray-600">
                      {article.price} · {article.impressions} · {article.wordCount}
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
          {/* Publication Timing Options */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Publication Timing Options</h3>
                <p className="text-sm text-gray-600 mt-1">Configure timing choices with price multipliers</p>
              </div>
              <button
                onClick={() => setShowAddTimingForm(!showAddTimingForm)}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
              >
                <Plus className="w-4 h-4" />
                Add Option
              </button>
            </div>

            {/* Add Timing Form */}
            {showAddTimingForm && (
              <div className="mb-6 bg-gray-50 rounded-lg p-6 border border-gray-200">
                <h4 className="text-base font-semibold text-gray-900 mb-4">Add New Timing Option</h4>
                
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Option Name*
                      </label>
                      <input
                        type="text"
                        placeholder="eg., Express 24 hours (+30%)"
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

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Description
                    </label>
                    <input
                      type="text"
                      placeholder="eg., publish within 24 hours"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                    />
                  </div>

                  <div className="flex items-center gap-3 pt-2">
                    <button className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm font-medium">
                      + Add Sub-Type
                    </button>
                    <button
                      onClick={() => setShowAddTimingForm(false)}
                      className="px-6 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Timing Options List */}
            <div className="space-y-3">
              {publicationTimingOptions.map((option) => (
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

          {/* Content Priority Options */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Content Priority Options</h3>
                <p className="text-sm text-gray-600 mt-1">Configure priority levels with price multipliers</p>
              </div>
              <button
                onClick={() => setShowAddPriorityForm(!showAddPriorityForm)}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
              >
                <Plus className="w-4 h-4" />
                Add Option
              </button>
            </div>

            {/* Add Priority Form */}
            {showAddPriorityForm && (
              <div className="mb-6 bg-gray-50 rounded-lg p-6 border border-gray-200">
                <h4 className="text-base font-semibold text-gray-900 mb-4">Add New Content Priority Option</h4>
                
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Option Name*
                      </label>
                      <input
                        type="text"
                        placeholder="eg., Featured Priority"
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

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Description
                    </label>
                    <input
                      type="text"
                      placeholder="eg., Highlighted in section"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                    />
                  </div>

                  <div className="flex items-center gap-3 pt-2">
                    <button className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm font-medium">
                      + Add Sub-Type
                    </button>
                    <button
                      onClick={() => setShowAddPriorityForm(false)}
                      className="px-6 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Priority Options List */}
            <div className="space-y-3">
              {contentPriorityOptions.map((option) => (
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
        </div>
      )}

      {/* Review Tab */}
      {activeTab === 'review' && (
        <ArticleReviewCard />
      )}
    </div>
  );
}