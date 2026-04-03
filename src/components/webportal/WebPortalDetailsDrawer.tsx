// components/webportal/WebPortalDetailsDrawer.tsx
'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, MapPin, Star, Users, Calendar, Globe, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

interface WebPortal {
  id: string;
  name: string;
  type: 'News' | 'Entertainment' | 'Sports';
  location: string;
  rating: number;
  viewers: string;
  description: string;
  language: string;
  demographics: string;
  image: string;
  featured?: boolean;
}

interface WebPortalDetailsDrawerProps {
  open: boolean;
  onClose: () => void;
  portal: WebPortal | null;
}

export function WebPortalDetailsDrawer({ open, onClose, portal }: WebPortalDetailsDrawerProps) {
  const [activeTab, setActiveTab] = useState<'articles' | 'display'>('display');
  const [selectedArticle, setSelectedArticle] = useState<string | null>(null);
  const [selectedDisplayType, setSelectedDisplayType] = useState<string | null>(null);

  // Article Ad Options
  const articleOptions = [
    {
      id: 'exclusive-trailer',
      title: 'Exclusive Trailer Launch Coverage',
      description: 'Comprehensive article covering your film trailer launch with embedded video, cast interviews, and storyline teasers',
      requiredAssets: ['Trailer embed', 'Cast quotes', 'Story teaser', '3-5 images'],
      wordCount: '800-1000 words',
      basePrice: 85000,
    },
    {
      id: 'first-look-teaser',
      title: 'First Look Teaser Reveal',
      description: 'Comprehensive article covering your film trailer launch with embedded video, cast interviews, and storyline teasers',
      requiredAssets: ['High-res poster', 'Design analysis', 'Release date', 'Gallery'],
      wordCount: '600-800 words',
      basePrice: 75000,
    },
    {
      id: 'official-poster',
      title: 'Official Poster Launch',
      description: 'Eye-catching article featuring your film poster with design analysis, symbolism breakdown, and release date announcement',
      requiredAssets: ['High-res poster', 'Design analysis', 'Release date', 'Gallery'],
      wordCount: '500-700 words',
      basePrice: 65000,
    },
  ];

  // Display Ad Options
  const displayOptions = [
    {
      id: 'premium-top',
      title: 'Premium Top-of-Page Dominance',
      description: 'The first thing visitors see - massive banner spanning the entire width of the homepage, positioned above all content for maximum visibility',
      useCases: ['Big ticket launches', 'release week push', 'major announcements'],
      requiredAssets: ['970×90 (970×250) banners', 'landing URL', 'campaign dates'],
      dimensions: '970×90 / 970×250',
      basePrice: 250000,
    },
    {
      id: 'complete-section',
      title: 'Complete Section Domination',
      description: 'Take over an entire section or category with multiple ad placements appearing simultaneously across all pages within the entertainment section',
      useCases: ['Multi-city 040 festival season campaigns', 'franchise launches'],
      requiredAssets: ['Multiple banner sizes', 'unified creative theme', 'landing pages'],
      dimensions: 'Multiple (970×250 + 300×250 + 728×90)',
      basePrice: 450000,
    },
    {
      id: 'full-page-background',
      title: 'Full-Page Background Branding',
      description: 'Ultimate brand immersion - custom branded background wrapping the entire page, creating an immersive cinema-like experience for visitors',
      useCases: ['Mega releases', 'tentpole event films', 'festival season dominance'],
      requiredAssets: ['1920×1080+ background', 'creative matching site theme', 'mobile version'],
      dimensions: '1920×1080 (full background)',
      basePrice: 850000,
    },
  ];

  // Display Ad Configuration State
  const [campaignDuration, setCampaignDuration] = useState('1d');
  const [deviceTargeting, setDeviceTargeting] = useState({
    desktop: true,
    mobile: false,
    tablet: false,
  });
  const [dayPartTargeting, setDayPartTargeting] = useState('all-day');
  const [animationSupport, setAnimationSupport] = useState(false);
  const [seoOptimization, setSeoOptimization] = useState(false);
  const [socialMediaSharing, setSocialMediaSharing] = useState(false);

  // Article Ad Configuration State
  const [publicationTiming, setPublicationTiming] = useState('standard');
  const [contentPriority, setContentPriority] = useState('normal');

  if (!portal) return null;

  const calculatePrice = () => {
    if (activeTab === 'articles' && selectedArticle) {
      const article = articleOptions.find(a => a.id === selectedArticle);
      let price = article?.basePrice || 0;
      
      if (publicationTiming === 'priority') price *= 1.5;
      if (contentPriority === 'featured') price *= 1.3;
      if (seoOptimization) price *= 1.25;
      if (socialMediaSharing) price *= 1.25;
      
      return Math.round(price);
    }
    
    if (activeTab === 'display' && selectedDisplayType) {
      const display = displayOptions.find(d => d.id === selectedDisplayType);
      let price = display?.basePrice || 0;
      
      const durationMultiplier = {
        '1d': 1,
        '3d': 2.7,
        '5d': 4.2,
        '7d': 5.5,
        '14d': 10,
        '21d': 14,
        '30d': 18,
      }[campaignDuration] || 1;
      
      price *= durationMultiplier;
      
    const deviceCount = Object.values(deviceTargeting).filter(Boolean).length;
      if (deviceCount > 1) price *= (1 + (deviceCount - 1) * 0.3);
      
      if (animationSupport) price *= 1.1;
      
      return Math.round(price);
    }
    
    return 0;
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50"
            onClick={onClose}
          />

          {/* Drawer */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="fixed inset-y-0 right-0 w-full sm:w-[600px] lg:w-[800px] bg-white shadow-2xl z-50 overflow-hidden flex flex-col"
          >
            {/* Header */}
            <div className="flex-shrink-0 bg-white border-b border-gray-200 p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h2 className="text-2xl font-bold text-gray-900">{portal.name}</h2>
                    {portal.featured && (
                      <span className="px-2 py-1 bg-emerald-100 text-emerald-700 text-xs font-semibold rounded">
                        ✓ Featured
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
                    <div className="flex items-center gap-1">
                      <span className="font-medium">{portal.type}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <MapPin className="w-4 h-4" />
                      {portal.location}
                    </div>
                    <div className="flex items-center gap-1">
                      <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                      {portal.rating}
                    </div>
                    <div className="flex items-center gap-1">
                      <Users className="w-4 h-4" />
                      {portal.viewers}
                    </div>
                  </div>
                  <p className="text-sm text-gray-700 mb-3">{portal.description}</p>
                  <div className="flex items-center gap-4">
                    <div className="px-3 py-1.5 bg-gray-100 rounded-lg">
                      <div className="text-xs text-gray-600 mb-0.5">Language</div>
                      <div className="text-sm font-semibold text-gray-900">{portal.language}</div>
                    </div>
                    <div className="px-3 py-1.5 bg-gray-100 rounded-lg">
                      <div className="text-xs text-gray-600 mb-0.5">Demographics</div>
                      <div className="text-sm font-semibold text-gray-900">{portal.demographics}</div>
                    </div>
                  </div>
                </div>
                <button
                  onClick={onClose}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5 text-gray-600" />
                </button>
              </div>

              {/* Tabs */}
              <div className="flex items-center gap-2 border-b border-gray-200">
                <button
                  onClick={() => setActiveTab('articles')}
                  className={cn(
                    "px-4 py-2 text-sm font-semibold transition-colors relative",
                    activeTab === 'articles'
                      ? "text-blue-600"
                      : "text-gray-600 hover:text-gray-900"
                  )}
                >
                  <div className="flex items-center gap-2">
                    <span>📄</span>
                    Articles
                  </div>
                  {activeTab === 'articles' && (
                    <motion.div
                      layoutId="activeTab"
                      className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600"
                    />
                  )}
                </button>
                <button
                  onClick={() => setActiveTab('display')}
                  className={cn(
                    "px-4 py-2 text-sm font-semibold transition-colors relative",
                    activeTab === 'display'
                      ? "text-blue-600"
                      : "text-gray-600 hover:text-gray-900"
                  )}
                >
                  <div className="flex items-center gap-2">
                    <span>🎨</span>
                    Display Ads
                  </div>
                  {activeTab === 'display' && (
                    <motion.div
                      layoutId="activeTab"
                      className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600"
                    />
                  )}
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-6">
              <AnimatePresence mode="wait">
                {activeTab === 'display' && (
                  <DisplayAdContent
                    options={displayOptions}
                    selectedType={selectedDisplayType}
                    onSelectType={setSelectedDisplayType}
                    campaignDuration={campaignDuration}
                    onCampaignDurationChange={setCampaignDuration}
                    deviceTargeting={deviceTargeting}
                    onDeviceTargetingChange={setDeviceTargeting}
                    dayPartTargeting={dayPartTargeting}
                    onDayPartTargetingChange={setDayPartTargeting}
                    animationSupport={animationSupport}
                    onAnimationSupportChange={setAnimationSupport}
                  />
                )}

                {activeTab === 'articles' && (
                  <ArticleAdContent
                    options={articleOptions}
                    selectedArticle={selectedArticle}
                    onSelectArticle={setSelectedArticle}
                    publicationTiming={publicationTiming}
                    onPublicationTimingChange={setPublicationTiming}
                    contentPriority={contentPriority}
                    onContentPriorityChange={setContentPriority}
                    seoOptimization={seoOptimization}
                    onSeoOptimizationChange={setSeoOptimization}
                    socialMediaSharing={socialMediaSharing}
                    onSocialMediaSharingChange={setSocialMediaSharing}
                  />
                )}
              </AnimatePresence>
            </div>

            {/* Footer */}
            {(selectedDisplayType || selectedArticle) && (
              <div className="flex-shrink-0 bg-gray-50 border-t border-gray-200 p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <div className="text-sm text-gray-600 mb-1">Configuration Summary</div>
                    <div className="text-xs text-gray-500">
                      Base ({activeTab === 'articles' ? '1 article' : '1 unit'})
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm text-gray-600 mb-1">Calculated</div>
                    <div className="text-2xl font-bold text-gray-900">
                      ₹{calculatePrice().toLocaleString('en-IN')}
                    </div>
                  </div>
                </div>
                <button className="w-full py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors">
                  Add to Cart
                </button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

// Display Ad Content Component
interface DisplayAdContentProps {
  options: any[];
  selectedType: string | null;
  onSelectType: (type: string) => void;
  campaignDuration: string;
  onCampaignDurationChange: (duration: string) => void;
  deviceTargeting: any;
  onDeviceTargetingChange: (targeting: any) => void;
  dayPartTargeting: string;
  onDayPartTargetingChange: (targeting: string) => void;
  animationSupport: boolean;
  onAnimationSupportChange: (support: boolean) => void;
}

function DisplayAdContent({
  options,
  selectedType,
  onSelectType,
  campaignDuration,
  onCampaignDurationChange,
  deviceTargeting,
  onDeviceTargetingChange,
  dayPartTargeting,
  onDayPartTargetingChange,
  animationSupport,
  onAnimationSupportChange,
}: DisplayAdContentProps) {
  const [expandedOption, setExpandedOption] = useState<string | null>(null);

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-6"
    >
      {/* Banner Types Selection */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <div className="w-2 h-2 bg-red-500 rounded-full" />
          <h3 className="text-sm font-semibold text-gray-900">Select banner types</h3>
        </div>

        <div className="space-y-3">
          {options.map((option) => (
            <div key={option.id} className="border border-gray-200 rounded-lg overflow-hidden">
              <button
                onClick={() => {
                  if (expandedOption === option.id) {
                    setExpandedOption(null);
                  } else {
                    setExpandedOption(option.id);
                    onSelectType(option.id);
                  }
                }}
                className={cn(
                  "w-full p-4 text-left transition-colors",
                  selectedType === option.id ? "bg-blue-50" : "bg-white hover:bg-gray-50"
                )}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h4 className="text-sm font-semibold text-gray-900 mb-1">{option.title}</h4>
                    <p className="text-xs text-gray-600 mb-2">{option.description}</p>
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-xs text-gray-500 mb-0.5">Dimensions</div>
                        <div className="text-xs font-medium text-gray-900">{option.dimensions}</div>
                      </div>
                      <div className="text-right">
                        <div className="text-xs text-gray-500 mb-0.5">Base Price / Day</div>
                        <div className="text-sm font-bold text-gray-900">
                          ₹{option.basePrice.toLocaleString('en-IN')}
                        </div>
                      </div>
                    </div>
                  </div>
                  <ChevronDown
                    className={cn(
                      "w-5 h-5 text-gray-400 ml-3 transition-transform",
                      expandedOption === option.id && "rotate-180"
                    )}
                  />
                </div>
              </button>

              <AnimatePresence>
                {expandedOption === option.id && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="border-t border-gray-200 bg-gray-50 p-4"
                  >
                    <div className="space-y-3">
                      <div>
                        <div className="text-xs font-semibold text-gray-700 mb-2">💡 Use Cases:</div>
                        <ul className="text-xs text-gray-600 space-y-1">
                          {option.useCases.map((useCase: string, idx: number) => (
                            <li key={idx} className="flex items-start gap-2">
                              <span className="text-blue-600">•</span>
                              <span>{useCase}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <div className="text-xs font-semibold text-gray-700 mb-2">📋 Required Assets:</div>
                        <div className="flex flex-wrap gap-2">
                          {option.requiredAssets.map((asset: string, idx: number) => (
                            <span
                              key={idx}
                              className="px-2 py-1 bg-white border border-gray-200 rounded text-xs text-gray-700"
                            >
                              {asset}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </div>

      {/* Campaign Duration */}
      {selectedType && (
        <>
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Calendar className="w-4 h-4 text-purple-600" />
              <h3 className="text-sm font-semibold text-gray-900">Campaign Duration</h3>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {['1d', '3d', '5d', '7d'].map((duration) => (
                <button
                  key={duration}
                  onClick={() => onCampaignDurationChange(duration)}
                  className={cn(
                    "px-3 py-2 text-xs font-medium rounded-lg border transition-colors",
                    campaignDuration === duration
                      ? "bg-purple-600 text-white border-purple-600"
                      : "bg-white text-gray-700 border-gray-200 hover:border-purple-300"
                  )}
                >
                  {duration}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-3 gap-2 mt-2">
              {['14d', '21d', '30d'].map((duration) => (
                <button
                  key={duration}
                  onClick={() => onCampaignDurationChange(duration)}
                  className={cn(
                    "px-3 py-2 text-xs font-medium rounded-lg border transition-colors",
                    campaignDuration === duration
                      ? "bg-purple-600 text-white border-purple-600"
                      : "bg-white text-gray-700 border-gray-200 hover:border-purple-300"
                  )}
                >
                  {duration}
                </button>
              ))}
            </div>
          </div>

          {/* Device Targeting */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Globe className="w-4 h-4 text-purple-600" />
              <h3 className="text-sm font-semibold text-gray-900">Device Targeting</h3>
            </div>
            <div className="space-y-2">
              {Object.entries(deviceTargeting).map(([device, enabled]) => (
                <label key={device} className="flex items-center justify-between p-3 bg-white border border-gray-200 rounded-lg cursor-pointer hover:border-purple-300">
                  <span className="text-sm font-medium text-gray-900 capitalize">{device}</span>
                  <input
                    type="checkbox"
                    checked={enabled as boolean}
                    onChange={(e) => onDeviceTargetingChange({ ...deviceTargeting, [device]: e.target.checked })}
                    className="w-4 h-4 text-purple-600 rounded"
                  />
                </label>
              ))}
            </div>
            <p className="text-xs text-blue-600 mt-2 flex items-start gap-1">
              <span>💡</span>
              <span>Select one or more devices. Mobile has higher engagement rates.</span>
            </p>
          </div>

          {/* Day Part Targeting */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Clock className="w-4 h-4 text-purple-600" />
              <h3 className="text-sm font-semibold text-gray-900">Day Part Targeting</h3>
            </div>
            <select
              value={dayPartTargeting}
              onChange={(e) => onDayPartTargetingChange(e.target.value)}
              className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              <option value="all-day">All Day (24 hours)</option>
              <option value="morning">Morning (6am-12pm)</option>
              <option value="afternoon">Afternoon (12pm-6pm)</option>
              <option value="evening">Evening (6pm-12am)</option>
              <option value="night">Night (12am-6am)</option>
            </select>
            <p className="text-xs text-gray-600 mt-2">Select time targeting to reach specific audience segments</p>
          </div>

          {/* Premium Add-ons */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="text-purple-600">⚡</span>
              <h3 className="text-sm font-semibold text-gray-900">Premium Add-ons</h3>
            </div>
            <div className="space-y-2">
              <label className="flex items-center justify-between p-3 bg-white border border-gray-200 rounded-lg cursor-pointer hover:border-purple-300">
                <div>
                  <div className="text-sm font-medium text-gray-900">Animation Support</div>
                  <div className="text-xs text-gray-600">Animated GIF/HTML5 banners for better engagement</div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-green-600 font-medium">+10%</span>
                  <input
                    type="checkbox"
                    checked={animationSupport}
                    onChange={(e) => onAnimationSupportChange(e.target.checked)}
                    className="w-4 h-4 text-purple-600 rounded"
                  />
                </div>
              </label>
            </div>
          </div>
        </>
      )}
    </motion.div>
  );
}

// Article Ad Content Component
interface ArticleAdContentProps {
  options: any[];
  selectedArticle: string | null;
  onSelectArticle: (article: string) => void;
  publicationTiming: string;
  onPublicationTimingChange: (timing: string) => void;
  contentPriority: string;
  onContentPriorityChange: (priority: string) => void;
  seoOptimization: boolean;
  onSeoOptimizationChange: (optimization: boolean) => void;
  socialMediaSharing: boolean;
  onSocialMediaSharingChange: (sharing: boolean) => void;
}

function ArticleAdContent({
  options,
  selectedArticle,
  onSelectArticle,
  publicationTiming,
  onPublicationTimingChange,
  contentPriority,
  onContentPriorityChange,
  seoOptimization,
  onSeoOptimizationChange,
  socialMediaSharing,
  onSocialMediaSharingChange,
}: ArticleAdContentProps) {
  const [expandedOption, setExpandedOption] = useState<string | null>(null);

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-6"
    >
      {/* Article Types Selection */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <div className="w-2 h-2 bg-red-500 rounded-full" />
          <h3 className="text-sm font-semibold text-gray-900">Select type</h3>
        </div>

        <div className="space-y-3">
          {options.map((option) => (
            <div key={option.id} className="border border-gray-200 rounded-lg overflow-hidden">
              <button
                onClick={() => {
                  if (expandedOption === option.id) {
                    setExpandedOption(null);
                  } else {
                    setExpandedOption(option.id);
                    onSelectArticle(option.id);
                  }
                }}
                className={cn(
                  "w-full p-4 text-left transition-colors",
                  selectedArticle === option.id ? "bg-blue-50" : "bg-white hover:bg-gray-50"
                )}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h4 className="text-sm font-semibold text-gray-900 mb-1">{option.title}</h4>
                    <p className="text-xs text-gray-600 mb-3">{option.description}</p>
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-xs text-gray-500 mb-0.5">Word Count</div>
                        <div className="text-xs font-medium text-gray-900">{option.wordCount}</div>
                      </div>
                      <div className="text-right">
                        <div className="text-xs text-gray-500 mb-0.5">Base Price</div>
                        <div className="text-sm font-bold text-gray-900">
                          ₹{option.basePrice.toLocaleString('en-IN')}
                        </div>
                      </div>
                    </div>
                  </div>
                  <ChevronDown
                    className={cn(
                      "w-5 h-5 text-gray-400 ml-3 transition-transform",
                      expandedOption === option.id && "rotate-180"
                    )}
                  />
                </div>
              </button>

              <AnimatePresence>
                {expandedOption === option.id && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="border-t border-gray-200 bg-gray-50 p-4"
                  >
                    <div>
                      <div className="text-xs font-semibold text-gray-700 mb-2">📋 Required Assets:</div>
                      <div className="flex flex-wrap gap-2">
                        {option.requiredAssets.map((asset: string, idx: number) => (
                          <span
                            key={idx}
                            className="px-2 py-1 bg-white border border-gray-200 rounded text-xs text-gray-700"
                          >
                            {asset}
                          </span>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </div>

      {/* Publication Timing */}
      {selectedArticle && (
        <>
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Clock className="w-4 h-4 text-purple-600" />
              <h3 className="text-sm font-semibold text-gray-900">Publication Timing</h3>
            </div>
            <select
              value={publicationTiming}
              onChange={(e) => onPublicationTimingChange(e.target.value)}
              className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              <option value="standard">Standard (48-72 hours)</option>
              <option value="priority">Priority (24-48 hours) +50%</option>
              <option value="express">Express (12-24 hours) +100%</option>
            </select>
            <p className="text-xs text-gray-600 mt-2">Regular publication schedule</p>
          </div>

          {/* Content Priority */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="text-purple-600">⭐</span>
              <h3 className="text-sm font-semibold text-gray-900">Content Priority</h3>
            </div>
            <select
              value={contentPriority}
              onChange={(e) => onContentPriorityChange(e.target.value)}
              className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              <option value="normal">Normal Priority</option>
              <option value="featured">Featured Priority +30%</option>
            </select>
            <p className="text-xs text-gray-600 mt-2">Standard section placement</p>
          </div>

          {/* Premium Add-ons */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="text-purple-600">⚡</span>
              <h3 className="text-sm font-semibold text-gray-900">Premium Add-ons</h3>
            </div>
            <div className="space-y-2">
              <label className="flex items-center justify-between p-3 bg-white border border-gray-200 rounded-lg cursor-pointer hover:border-purple-300">
                <div>
                  <div className="text-sm font-medium text-gray-900">SEO Optimization</div>
                  <div className="text-xs text-gray-600">Enhanced keywords, meta tags, structured data</div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-green-600 font-medium">+25%</span>
                  <input
                    type="checkbox"
                    checked={seoOptimization}
                    onChange={(e) => onSeoOptimizationChange(e.target.checked)}
                    className="w-4 h-4 text-purple-600 rounded"
                  />
                </div>
              </label>

              <label className="flex items-center justify-between p-3 bg-white border border-gray-200 rounded-lg cursor-pointer hover:border-purple-300">
                <div>
                  <div className="text-sm font-medium text-gray-900">Social Media Sharing</div>
                  <div className="text-xs text-gray-600">Share on portal&apos;s social media channels</div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-green-600 font-medium">+25%</span>
                  <input
                    type="checkbox"
                    checked={socialMediaSharing}
                    onChange={(e) => onSocialMediaSharingChange(e.target.checked)}
                    className="w-4 h-4 text-purple-600 rounded"
                  />
                </div>
              </label>
            </div>
          </div>

          {/* Selected Banners */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-gray-900">Selected Banners (1)</h3>
            </div>
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-center justify-between">
              <span className="text-sm text-gray-900">Trailer Launch Article</span>
              <button className="text-red-600 hover:text-red-700">
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </>
      )}
    </motion.div>
  );
}

// Clock icon component
function Clock({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
      />
    </svg>
  );
}
