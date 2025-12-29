// app/script/[id]/social-media/SocialMediaPageClient.tsx
'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { SlidersHorizontal, Check } from 'lucide-react';
import { Sidebar } from '@/components/layout/SideBar';
import { TopBar } from '@/components/layout/TopBar';
import { SocialMediaCard, type SocialMediaInfluencer } from '@/components/social-media/SocialMediaCard';
import { SocialMediaDetailsDrawer } from '@/components/social-media/SocialMediaDetailsDrawer';
import { LayoutProvider } from '@/contexts/LayoutContext';
import { CartProvider } from '@/contexts/CartContext';
import { cn } from '@/lib/utils';

interface SocialMediaPageClientProps {
  movieId: string;
  movieName: string;
  userName?: string;
  userEmail?: string;
}

const platformOptions = [
  { id: 'youtube', label: 'YouTube' },
  { id: 'instagram', label: 'Instagram' },
  { id: 'facebook', label: 'Facebook' },
  { id: 'twitter', label: 'Twitter' },
  { id: 'tiktok', label: 'TikTok' },
  { id: 'linkedin', label: 'LinkedIn' },
];

const typeOptions = [
  { id: 'creator', label: 'Creator' },
  { id: 'business', label: 'Business' },
];

function SocialMediaPageContent({ movieId, movieName, userName, userEmail }: SocialMediaPageClientProps) {
  const [sidebarExpanded, setSidebarExpanded] = useState(false);
  const [allInfluencers, setAllInfluencers] = useState<SocialMediaInfluencer[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [selectedInfluencer, setSelectedInfluencer] = useState<SocialMediaInfluencer | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);

  // Filter states
  const [platformsOpen, setPlatformsOpen] = useState(false);
  const [typeOpen, setTypeOpen] = useState(false);
  const [priceOpen, setPriceOpen] = useState(false);
  const [ratingOpen, setRatingOpen] = useState(false);
  const [verifiedOnly, setVerifiedOnly] = useState(false);

  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>([]);
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [priceRange, setPriceRange] = useState([0, 2000000]);
  const [minRating, setMinRating] = useState(0);

  useEffect(() => {
    const fetchInfluencers = async () => {
      setLoading(true);
      
      const mockInfluencers: SocialMediaInfluencer[] = [
        {
          id: '1',
          type: 'business',
          name: 'The Film Podcast',
          role_type: 'Business',
          category: 'Podcast',
          location: 'Mumbai',
          city: 'Mumbai',
          state: 'Maharashtra',
          description: 'Leading Indian cinema podcast featuring in-depth conversations with filmmakers, actors, and technicians. Known for quality long-form content.',
          followers: {
            youtube: '520K',
            meta: '280K',
            twitter: '85K',
            threads: '45K',
          },
          price_starts_from: '₹95k',
          focus_area: 'Educator',
          focus_details: 'Podcast, Long-form Content',
          languages: ['English', 'Hindi'],
          response_time: '8h',
          verified: true,
          image: 'https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?w=400',
        },
        {
          id: '2',
          type: 'creator',
          name: 'Priya Sharma',
          role_type: 'Creator',
          category: 'Viral Content',
          location: 'Hyderabad',
          city: 'Hyderabad',
          state: 'Telangana',
          description: 'Entertainment influencer specializing in viral reels, trending content, and brand collaborations.',
          followers: {
            meta: '1.4M',
            youtube: '680K',
            tiktok: '920K',
          },
          price_starts_from: '₹120k',
          focus_area: 'Entertainer',
          focus_details: 'Viral Content, Dance Content',
          languages: ['English', 'Hindi'],
          response_time: '1h',
          verified: true,
          image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400',
        },
        {
          id: '3',
          type: 'business',
          name: 'Kannada Pichhar',
          role_type: 'Business',
          category: 'Paparazzi',
          location: 'Bengaluru',
          city: 'Bengaluru',
          state: 'Karnataka',
          description: 'Premier Kannada entertainment paparazzi channel. Fastest in breaking celebrity news and exclusive content.',
          followers: {
            youtube: '2.1M',
            meta: '1.2M',
          },
          price_starts_from: '₹180k',
          focus_area: 'Entertainer',
          focus_details: 'Paparazzi Channel, Viral Content',
          languages: ['English', 'Hindi'],
          response_time: '2h',
          verified: true,
          image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400',
        },
        {
          id: '4',
          type: 'creator',
          name: 'Rajesh Kumar',
          role_type: 'Creator',
          category: 'Honest Reviews',
          location: 'Mysuru',
          city: 'Mysuru',
          state: 'Karnataka',
          description: 'Popular film reviewer and content creator focusing on honest reviews and in-depth analysis.',
          followers: {
            youtube: '850K',
            meta: '620K',
          },
          price_starts_from: '₹85k',
          focus_area: 'Vlogger',
          focus_details: 'Honest Reviews, High Production',
          languages: ['English', 'Hindi'],
          response_time: '2h',
          verified: true,
          image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400',
        },
        {
          id: '5',
          type: 'creator',
          name: 'Cinema Vlogger Ar',
          role_type: 'Creator',
          category: 'Vlogger',
          location: 'Chennai',
          city: 'Chennai',
          state: 'Tamil Nadu',
          description: 'Film industry vlogger providing exclusive behind-the-scenes access and interviews.',
          followers: {
            youtube: '740K',
            meta: '490K',
          },
          price_starts_from: '₹98k',
          focus_area: 'Vlogger',
          focus_details: 'Vlogger, Exclusive Access',
          languages: ['English', 'Hindi'],
          response_time: '3h',
          verified: true,
          image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400',
        },
      ];

      setAllInfluencers(mockInfluencers);
      setLoading(false);
    };

    fetchInfluencers();
  }, []);

  const handleViewProfile = (influencer: SocialMediaInfluencer) => {
    setSelectedInfluencer(influencer);
    setDetailsOpen(true);
  };

  const handleSidebarToggle = (isOpen: boolean) => {
    setSidebarExpanded(isOpen);
  };

  const togglePlatform = (platformId: string) => {
    setSelectedPlatforms(prev => 
      prev.includes(platformId) ? prev.filter(p => p !== platformId) : [...prev, platformId]
    );
  };

  const toggleType = (typeId: string) => {
    setSelectedTypes(prev => 
      prev.includes(typeId) ? prev.filter(t => t !== typeId) : [...prev, typeId]
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar movieId={movieId} onDepartmentToggle={handleSidebarToggle} />

      <TopBar 
        sidebarExpanded={sidebarExpanded}
        userName={userName}
        userEmail={userEmail}
        movieName={movieName}
        pageName="Social Media"
        showFilters={false}
        showRevisionToggle={false}
      />

      <motion.div
        className="min-h-screen"
        animate={{ 
          marginLeft: sidebarExpanded ? 480 : 130
        }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      >
        <div className="pt-[120px]">
          <main className="px-6 py-8 max-w-[1600px] mx-auto">
          {/* Header */}
          <div className="mb-6">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Social Media Talent</h1>
            <p className="text-sm text-gray-600">
              Connect with top-tier creators to amplify your film&apos;s reach.
            </p>
          </div>

          {/* Filters */}
          <div className="flex items-center gap-3 mb-8 flex-wrap">
            <button className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg bg-white hover:bg-gray-50 transition-colors">
              <SlidersHorizontal className="w-4 h-4" />
              <span className="text-sm font-medium">Filters</span>
            </button>

            {/* Platforms */}
            <div className="relative">
              <button
                onClick={() => {
                  setPlatformsOpen(!platformsOpen);
                  setTypeOpen(false);
                  setPriceOpen(false);
                  setRatingOpen(false);
                }}
                className={cn(
                  "px-4 py-2 border rounded-lg bg-white hover:bg-gray-50 transition-colors text-sm font-medium",
                  selectedPlatforms.length > 0 ? "border-blue-600 text-blue-600" : "border-gray-300 text-gray-700"
                )}
              >
                Platforms
              </button>
              {platformsOpen && (
                <div className="absolute top-full left-0 mt-2 w-56 bg-white border border-gray-200 rounded-lg shadow-lg z-20 p-3">
                  <div className="space-y-2">
                    {platformOptions.map(platform => (
                      <label key={platform.id} className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 p-2 rounded">
                        <input
                          type="checkbox"
                          checked={selectedPlatforms.includes(platform.id)}
                          onChange={() => togglePlatform(platform.id)}
                          className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                        />
                        <span className="text-sm text-gray-700">{platform.label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Type */}
            <div className="relative">
              <button
                onClick={() => {
                  setTypeOpen(!typeOpen);
                  setPlatformsOpen(false);
                  setPriceOpen(false);
                  setRatingOpen(false);
                }}
                className={cn(
                  "px-4 py-2 border rounded-lg bg-white hover:bg-gray-50 transition-colors text-sm font-medium",
                  selectedTypes.length > 0 ? "border-blue-600 text-blue-600" : "border-gray-300 text-gray-700"
                )}
              >
                Type
              </button>
              {typeOpen && (
                <div className="absolute top-full left-0 mt-2 w-48 bg-white border border-gray-200 rounded-lg shadow-lg z-20 p-3">
                  <div className="space-y-2">
                    {typeOptions.map(type => (
                      <label key={type.id} className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 p-2 rounded">
                        <input
                          type="checkbox"
                          checked={selectedTypes.includes(type.id)}
                          onChange={() => toggleType(type.id)}
                          className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                        />
                        <span className="text-sm text-gray-700">{type.label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Price */}
            <div className="relative">
              <button
                onClick={() => {
                  setPriceOpen(!priceOpen);
                  setPlatformsOpen(false);
                  setTypeOpen(false);
                  setRatingOpen(false);
                }}
                className="px-4 py-2 border border-gray-300 rounded-lg bg-white hover:bg-gray-50 transition-colors text-sm font-medium text-gray-700"
              >
                Price
              </button>
              {priceOpen && (
                <div className="absolute top-full left-0 mt-2 w-80 bg-white border border-gray-200 rounded-lg shadow-lg z-20 p-4">
                  <div className="mb-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-semibold text-gray-900">Price Range</span>
                      <span className="text-xs text-gray-500">PER POST</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="2000000"
                      step="10000"
                      value={priceRange[1]}
                      onChange={(e) => setPriceRange([0, parseInt(e.target.value)])}
                      className="w-full"
                    />
                    <div className="flex items-center justify-between mt-3">
                      <input
                        type="text"
                        value="₹0.0L"
                        readOnly
                        className="w-24 px-3 py-2 border border-gray-300 rounded-lg text-sm text-center"
                      />
                      <span className="text-gray-400">-</span>
                      <input
                        type="text"
                        value={`₹${(priceRange[1] / 100000).toFixed(1)}L`}
                        readOnly
                        className="w-24 px-3 py-2 border border-gray-300 rounded-lg text-sm text-center"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Rating */}
            <div className="relative">
              <button
                onClick={() => {
                  setRatingOpen(!ratingOpen);
                  setPlatformsOpen(false);
                  setTypeOpen(false);
                  setPriceOpen(false);
                }}
                className="px-4 py-2 border border-gray-300 rounded-lg bg-white hover:bg-gray-50 transition-colors text-sm font-medium text-gray-700"
              >
                Rating
              </button>
              {ratingOpen && (
                <div className="absolute top-full left-0 mt-2 w-64 bg-white border border-gray-200 rounded-lg shadow-lg z-20 p-4">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm font-semibold text-gray-900">Min Rating</span>
                    <span className="text-sm font-bold text-yellow-600">{minRating.toFixed(1)} stars</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="5"
                    step="0.5"
                    value={minRating}
                    onChange={(e) => setMinRating(parseFloat(e.target.value))}
                    className="w-full"
                  />
                </div>
              )}
            </div>

            {/* Verified Only */}
            <label className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg bg-white hover:bg-gray-50 transition-colors cursor-pointer">
              <input
                type="checkbox"
                checked={verifiedOnly}
                onChange={(e) => setVerifiedOnly(e.target.checked)}
                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
              />
              <span className="text-sm font-medium text-gray-700">Verified Only</span>
            </label>
          </div>

          {/* Influencers Grid */}
          {loading ? (
            <div className="flex items-center justify-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-5">
              {allInfluencers.map((influencer) => (
                <SocialMediaCard
                  key={influencer.id}
                  influencer={influencer}
                  onViewProfile={handleViewProfile}
                />
              ))}
            </div>
          )}
        </main>
        </div>
      </motion.div>

      <SocialMediaDetailsDrawer
        open={detailsOpen}
        onClose={() => setDetailsOpen(false)}
        influencer={selectedInfluencer}
      />
    </div>
  );
}

export default function SocialMediaPageClient(props: SocialMediaPageClientProps) {
  return (
    <LayoutProvider>
      <CartProvider>
        <SocialMediaPageContent {...props} />
      </CartProvider>
    </LayoutProvider>
  );
}