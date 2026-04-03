// components/social-media/SocialMediaDetailsDrawer.tsx
'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Clock, MapPin, ShoppingCart, Phone, Mail } from 'lucide-react';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import type { SocialMediaInfluencer } from './SocialMediaCard';
import { FaYoutube, FaInstagram, FaFacebook, FaTwitter, FaLinkedin } from 'react-icons/fa';

interface SocialMediaDetailsDrawerProps {
  open: boolean;
  onClose: () => void;
  influencer: SocialMediaInfluencer | null;
}

const rateCards = [
  { id: '1', name: 'Single Post/Video', description: 'One dedicated promotional post or video', price: 95000 },
  { id: '2', name: 'Story Mention', description: '24-hour story with swipe-up link', price: 38000 },
  { id: '3', name: 'Reel/Short Video', description: '30-60 second engaging reel', price: 123500 },
  { id: '4', name: 'Dedicated Review Video', description: 'Full-length review video with honest opinion', price: 171000 },
];

const mockReviews = [
  {
    id: '1',
    name: 'Sarah Jenkins',
    role: 'Marketing Director, Studio X',
    avatar: 'SJ',
    rating: 5,
    date: '2 weeks ago',
    review: 'Absolute pleasure to work with. The content was delivered on time and the quality exceeded our expectations. The engagement on the post was fantastic!'
  },
  {
    id: '2',
    name: 'Rajesh Kumar',
    role: 'Producer, Indie Films',
    avatar: 'RK',
    rating: 4,
    date: '1 month ago',
    review: 'Professional approach and good communication. The reach was good, though we expected slightly higher conversion. overall a solid campaign.'
  },
  {
    id: '3',
    name: 'Elena Rodriguez',
    role: 'Brand Manager',
    avatar: 'ER',
    rating: 5,
    date: '2 months ago',
    review: 'One of the best influencers in this niche. Highly recommended for any film promotion campaigns.'
  },
];

export function SocialMediaDetailsDrawer({ open, onClose, influencer }: SocialMediaDetailsDrawerProps) {
  const [activeTab, setActiveTab] = useState<'ads' | 'profile' | 'reviews' | 'contact'>('ads');
  const [activePlatform, setActivePlatform] = useState<'youtube' | 'meta' | 'x' | 'linkedin'>('youtube');
  const [selectedRateCard, setSelectedRateCard] = useState('1');
  const [showPhone, setShowPhone] = useState(false);
  const [showEmail, setShowEmail] = useState(false);

  if (!influencer) return null;

  const selectedRate = rateCards.find(r => r.id === selectedRateCard) || rateCards[0];
  const baseRate = selectedRate.price;
  const contentCreation = 4750;
  const platformFee = 7600;
  const subtotal = baseRate + contentCreation + platformFee;
  const gst = subtotal * 0.18;
  const totalCost = subtotal + gst;

  const renderStars = (rating: number) => {
    return (
      <div className="flex gap-0.5">
        {[...Array(5)].map((_, i) => (
          <span key={i} className={cn("text-base", i < rating ? "text-yellow-500" : "text-gray-300")}>★</span>
        ))}
      </div>
    );
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 z-50"
          />

          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="fixed inset-y-0 right-0 w-full sm:w-[95%] lg:w-[1100px] bg-white shadow-2xl z-50 flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">Influencer Profile</h2>
                <p className="text-sm text-gray-500 mt-0.5">View detailed information about the influencer</p>
              </div>
              <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto">
              <div className="grid grid-cols-[1fr_420px]">
                {/* Left Column */}
                <div className="p-6 border-r border-gray-200">
                  {/* Profile Header */}
                  <div className="flex items-start gap-4 mb-10">
                    <div className="relative flex-shrink-0">
                      <div className="w-20 h-20 rounded-full overflow-hidden bg-gray-200">
                        <Image src={influencer.image} alt={influencer.name} width={80} height={80} className="object-cover" />
                      </div>
                      {influencer.verified && (
                        <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center border-2 border-white">
                          <svg className="w-3.5 h-3.5 text-white" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                        </div>
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <h3 className="text-2xl font-bold text-gray-900 mb-2 break-words">{influencer.name}</h3>
                      <p className="text-sm text-gray-600 mb-4 break-words">{influencer.description}</p>
                      <div className="flex items-center gap-6 text-sm text-gray-600 flex-wrap">
                        <div className="flex items-center gap-1.5 whitespace-nowrap">
                          <Clock className="w-4 h-4 flex-shrink-0" />
                          <span>Response: 6-8 hours</span>
                        </div>
                        <div className="flex items-center gap-1.5 whitespace-nowrap">
                          <MapPin className="w-4 h-4 flex-shrink-0" />
                          <span>{influencer.city}, {influencer.state}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Info Grid */}
                  <div className="space-y-5 mb-8 pb-8 border-b border-gray-200">
                    <div className="flex items-start gap-12">
                      <div className="text-sm font-medium text-gray-500 whitespace-nowrap min-w-[160px]">
                        Role Niche
                      </div>
                      <div className="text-sm text-gray-900 flex-1">
                        Entertainer | Educator | Influencer | Service Provider
                      </div>
                    </div>
                    
                    <div className="flex items-start gap-12">
                      <div className="text-sm font-medium text-gray-500 whitespace-nowrap min-w-[160px]">
                        Industry Alignment
                      </div>
                      <div className="text-sm text-gray-900 flex-1">
                        Film | OTT | Food | Vlogger | Startup | Education | Lifestyle
                      </div>
                    </div>
                    
                    <div className="flex items-start gap-12">
                      <div className="text-sm font-medium text-gray-500 whitespace-nowrap min-w-[160px]">
                        Language Stack
                      </div>
                      <div className="text-sm text-gray-900 flex-1">
                        <span className="font-bold">English</span> + Hindi
                      </div>
                    </div>
                  </div>

                  {/* Tabs */}
                  <div className="flex items-center gap-8 border-b border-gray-200 mb-6">
                    {(['ads', 'profile', 'reviews', 'contact'] as const).map((tab) => (
                      <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={cn("pb-3 text-sm font-medium capitalize relative whitespace-nowrap", activeTab === tab ? "text-blue-600" : "text-gray-600")}
                      >
                        {tab === 'ads' ? 'Ads Specification' : tab === 'profile' ? 'Profile & Insights' : tab}
                        {activeTab === tab && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600" />}
                      </button>
                    ))}
                  </div>

                  {/* Tab Content */}
                  {activeTab === 'ads' && (
                    <div className="border border-gray-200 rounded-xl p-6">
                      {/* Platform Tabs */}
                      <div className="flex items-center gap-0 mb-6 border-b border-gray-200 -mx-6 px-6 overflow-x-auto">
                        {([
                          { id: 'youtube', icon: <FaYoutube className="w-4 h-4" />, label: 'YouTube' },
                          { id: 'meta', icon: <><FaFacebook className="w-3.5 h-3.5" /><FaInstagram className="w-3.5 h-3.5 ml-0.5" /></>, label: 'Meta' },
                          { id: 'x', icon: <FaTwitter className="w-4 h-4" />, label: 'X' },
                          { id: 'linkedin', icon: <FaLinkedin className="w-4 h-4" />, label: 'LinkedIn' },
                        ] as const).map((platform) => (
                          <button
                            key={platform.id}
                            onClick={() => setActivePlatform(platform.id)}
                            className={cn("flex items-center gap-2 px-4 py-3 text-sm font-medium relative whitespace-nowrap", activePlatform === platform.id ? "text-blue-600" : "text-gray-600")}
                          >
                            {platform.icon}
                            {platform.label}
                            {activePlatform === platform.id && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600" />}
                          </button>
                        ))}
                      </div>

                      <div className="flex items-center justify-between mb-3">
                        <h4 className="text-xl font-bold text-gray-900">Single Post/Video</h4>
                        <span className="px-3 py-1 bg-green-50 text-green-700 text-xs font-semibold uppercase rounded whitespace-nowrap">Active Plan</span>
                      </div>
                      <p className="text-sm text-gray-600 mb-6">One dedicated promotional post or video</p>

                      {/* YouTube Deliverables */}
                      <div className="mb-6">
                        <div className="flex items-center justify-between mb-5">
                          <div className="flex items-center gap-2">
                            <FaYoutube className="w-5 h-5 text-red-600 flex-shrink-0" />
                            <h5 className="font-bold text-base text-gray-900">YouTube Deliverables</h5>
                          </div>
                          <button className="px-3 py-1.5 border border-gray-300 rounded-lg text-xs font-medium text-gray-700 hover:bg-gray-50 flex items-center gap-1.5 whitespace-nowrap">
                            <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                            </svg>
                            Core Assets
                          </button>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-x-8 gap-y-6">
                          <div className="flex items-start gap-3">
                            <span className="text-3xl flex-shrink-0">📹</span>
                            <div className="min-w-0">
                              <div className="text-base font-semibold text-gray-900">Unlimited video</div>
                              <div className="text-sm text-gray-600 mt-1">Flexible count</div>
                            </div>
                          </div>
                          
                          <div className="flex items-start gap-3">
                            <span className="text-3xl flex-shrink-0">💬</span>
                            <div className="min-w-0">
                              <div className="text-base font-semibold text-gray-900">3 Interviews</div>
                              <div className="text-sm text-gray-600 mt-1">40-50 min • 5-10 cast</div>
                            </div>
                          </div>
                          
                          <div className="flex items-start gap-3">
                            <span className="text-3xl flex-shrink-0">📻</span>
                            <div className="min-w-0">
                              <div className="text-base font-semibold text-gray-900">8 L-Bands</div>
                              <div className="text-sm text-gray-600 mt-1">Broadcast graphics</div>
                            </div>
                          </div>
                          
                          <div className="flex items-start gap-3">
                            <span className="text-3xl flex-shrink-0">📄</span>
                            <div className="min-w-0">
                              <div className="text-base font-semibold text-gray-900">15 Posts</div>
                              <div className="text-sm text-gray-600 mt-1">Community engagement</div>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Package Inclusions */}
                      <div>
                        <div className="flex items-center gap-2 mb-5">
                          <span className="text-xl">⚡</span>
                          <h5 className="font-bold text-base text-gray-900">Package Inclusions</h5>
                        </div>
                        <div className="grid grid-cols-2 gap-x-8 gap-y-4">
                          <div className="flex items-start gap-3">
                            <svg className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                            </svg>
                            <span className="text-sm text-gray-700 break-words">One dedicated post/video on chosen platform</span>
                          </div>
                          
                          <div className="flex items-start gap-3">
                            <svg className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                            </svg>
                            <span className="text-sm text-gray-700 break-words">Film name, release date, and cast mention</span>
                          </div>
                          
                          <div className="flex items-start gap-3">
                            <svg className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                            </svg>
                            <span className="text-sm text-gray-700 break-words">Link to booking platforms or official channels</span>
                          </div>
                          
                          <div className="flex items-start gap-3">
                            <svg className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                            </svg>
                            <span className="text-sm text-gray-700 break-words">Post will remain on profile permanently</span>
                          </div>
                          
                          <div className="flex items-start gap-3">
                            <svg className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                            </svg>
                            <span className="text-sm text-gray-700 break-words">Video duration: 60-90 seconds (for video content)</span>
                          </div>
                          
                          <div className="flex items-start gap-3">
                            <svg className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                            </svg>
                            <span className="text-sm text-gray-700 break-words">Basic analytics report after 48 hours</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Profile & Insights Tab */}
                  {activeTab === 'profile' && (
                    <div className="space-y-6">
                      {/* Platform Performance */}
                      <div className="border border-gray-200 rounded-xl p-6">
                        <div className="flex items-center gap-2 mb-6">
                          <svg className="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                          </svg>
                          <h4 className="font-bold text-lg text-gray-900">Platform Performance</h4>
                        </div>

                        <div className="space-y-6">
                          {/* YouTube */}
                          <div>
                            <div className="flex items-center justify-between mb-3">
                              <div className="flex items-center gap-2">
                                <FaYoutube className="w-5 h-5 text-red-600" />
                                <span className="font-semibold text-gray-900">YouTube</span>
                                <span className="text-sm text-gray-500">@@TheFilmPodcast</span>
                              </div>
                              <span className="text-sm font-semibold text-gray-900">ENGAGEMENT<br/>11.3%</span>
                            </div>
                            <div className="bg-gray-100 rounded-lg p-4 flex items-center justify-center text-gray-500 text-sm">
                              <div className="text-center">
                                <svg className="w-8 h-8 mx-auto mb-2 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M3 3a1 1 0 000 2v8a2 2 0 002 2h2.586l-1.293 1.293a1 1 0 101.414 1.414L10 15.414l2.293 2.293a1 1 0 001.414-1.414L12.414 15H15a2 2 0 002-2V5a1 1 0 100-2H3zm11.707 4.707a1 1 0 00-1.414-1.414L10 9.586 8.707 8.293a1 1 0 00-1.414 0l-2 2a1 1 0 101.414 1.414L8 10.414l1.293 1.293a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                </svg>
                                Detailed insights not available
                              </div>
                            </div>
                          </div>

                          {/* Instagram */}
                          <div>
                            <div className="flex items-center justify-between mb-3">
                              <div className="flex items-center gap-2">
                                <FaInstagram className="w-5 h-5 text-pink-600" />
                                <span className="font-semibold text-gray-900">Instagram</span>
                                <span className="text-sm text-gray-500">@@thefilmpodcast</span>
                              </div>
                              <span className="text-sm font-semibold text-gray-900">ENGAGEMENT<br/>9.7%</span>
                            </div>
                            <div className="bg-gray-100 rounded-lg p-4 flex items-center justify-center text-gray-500 text-sm">
                              <div className="text-center">
                                <svg className="w-8 h-8 mx-auto mb-2 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M3 3a1 1 0 000 2v8a2 2 0 002 2h2.586l-1.293 1.293a1 1 0 101.414 1.414L10 15.414l2.293 2.293a1 1 0 001.414-1.414L12.414 15H15a2 2 0 002-2V5a1 1 0 100-2H3zm11.707 4.707a1 1 0 00-1.414-1.414L10 9.586 8.707 8.293a1 1 0 00-1.414 0l-2 2a1 1 0 101.414 1.414L8 10.414l1.293 1.293a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                </svg>
                                Detailed insights not available
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Content Timeline */}
                      <div className="border border-gray-200 rounded-xl p-6">
                        <h4 className="font-bold text-base text-gray-900 mb-6">Pre-Release</h4>
                        <div className="space-y-3">
                          {['Director Interview Episode', 'Cast Conversation Series', 'Music Composer Feature', "Writer's Room Discussion"].map((item, idx) => (
                            <div key={idx} className="flex items-center gap-3">
                              <svg className="w-5 h-5 text-green-600 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                              </svg>
                              <span className="text-sm text-gray-700">{item}</span>
                            </div>
                          ))}
                        </div>

                        <h4 className="font-bold text-base text-gray-900 mt-8 mb-4">Release Day</h4>
                        <div className="space-y-3">
                          {['Day 1 Reactions Episode', 'Audience Feedback Discussion'].map((item, idx) => (
                            <div key={idx} className="flex items-center gap-3">
                              <svg className="w-5 h-5 text-green-600 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                              </svg>
                              <span className="text-sm text-gray-700">{item}</span>
                            </div>
                          ))}
                        </div>

                        <h4 className="font-bold text-base text-gray-900 mt-8 mb-4">Post-Release</h4>
                        <div className="space-y-3">
                          {['Success Story Episode', 'Making Of Deep Dive', 'VFX Team Interview', 'Legacy Discussion'].map((item, idx) => (
                            <div key={idx} className="flex items-center gap-3">
                              <svg className="w-5 h-5 text-green-600 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                              </svg>
                              <span className="text-sm text-gray-700">{item}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Reviews Tab */}
                  {activeTab === 'reviews' && (
                    <div className="border border-gray-200 rounded-xl p-6">
                      <div className="flex items-center gap-2 mb-6">
                        <span className="text-xl">⭐</span>
                        <h4 className="font-bold text-lg text-gray-900">Ratings & Reviews</h4>
                      </div>

                      <div className="flex items-start gap-4 mb-8">
                        <div>
                          <div className="text-5xl font-bold text-gray-900">4.9</div>
                          <div className="text-sm text-gray-500 mt-1">/ 5.0</div>
                        </div>
                        <div>
                          {renderStars(5)}
                          <p className="text-sm text-gray-600 mt-1">Based on 128 verified reviews</p>
                        </div>
                      </div>

                      <div className="space-y-6">
                        {mockReviews.map((review) => (
                          <div key={review.id} className="border-b border-gray-200 pb-6 last:border-0">
                            <div className="flex items-start gap-3 mb-3">
                              <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center font-semibold text-gray-700 text-sm flex-shrink-0">
                                {review.avatar}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-start justify-between mb-1">
                                  <div>
                                    <h5 className="font-semibold text-gray-900">{review.name}</h5>
                                    <p className="text-xs text-gray-600">{review.role}</p>
                                  </div>
                                  <span className="text-xs text-gray-500">{review.date}</span>
                                </div>
                                {renderStars(review.rating)}
                                <p className="text-sm text-gray-700 mt-2">{review.review}</p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>

                      <button className="w-full mt-6 py-3 border border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50">
                        View All Reviews
                      </button>
                    </div>
                  )}

                  {/* Contact Tab */}
                  {activeTab === 'contact' && (
                    <div className="space-y-6">
                      <div className="border border-gray-200 rounded-xl p-6">
                        <div className="flex items-center gap-3 mb-4">
                          <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
                            <Mail className="w-5 h-5 text-blue-600" />
                          </div>
                          <div>
                            <h4 className="font-bold text-lg text-gray-900">Contact {influencer.name}</h4>
                            <p className="text-sm text-gray-600">Send a direct message to discuss collaboration</p>
                          </div>
                        </div>

                        <div className="space-y-4 mt-6">
                          <div>
                            <label className="block text-sm font-semibold text-gray-900 mb-2">Your Name</label>
                            <input
                              type="text"
                              placeholder="Enter your name"
                              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            />
                          </div>
                          
                          <div>
                            <label className="block text-sm font-semibold text-gray-900 mb-2">Email Address</label>
                            <input
                              type="email"
                              placeholder="name@company.com"
                              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            />
                          </div>
                          
                          <div>
                            <label className="block text-sm font-semibold text-gray-900 mb-2">Subject</label>
                            <input
                              type="text"
                              placeholder="Collaboration Proposal: [Project Name]"
                              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            />
                          </div>
                          
                          <div>
                            <label className="block text-sm font-semibold text-gray-900 mb-2">Message</label>
                            <textarea
                              rows={6}
                              placeholder="Hi, I'd like to discuss a potential collaboration for my upcoming film..."
                              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                            />
                          </div>

                          <button className="w-full py-3 bg-gray-900 text-white rounded-lg text-sm font-semibold hover:bg-gray-800">
                            Send Message
                          </button>
                        </div>
                      </div>

                      <div className="border border-gray-200 rounded-xl p-6">
                        <h4 className="font-bold text-base text-gray-900 mb-4">Direct Contact Info</h4>
                        
                        <div className="space-y-4">
                          <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                            <div className="flex items-center gap-3">
                              <Phone className="w-5 h-5 text-green-600" />
                              <div>
                                <div className="text-xs text-gray-600 mb-0.5">Phone</div>
                                <div className="text-sm font-medium text-gray-900">
                                  {showPhone ? '+91 98*** *****' : '+91 98*** *****'}
                                </div>
                              </div>
                            </div>
                            <button
                              onClick={() => setShowPhone(!showPhone)}
                              className="px-3 py-1.5 text-xs font-medium text-blue-600 hover:bg-blue-50 rounded"
                            >
                              Reveal
                            </button>
                          </div>

                          <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                            <div className="flex items-center gap-3">
                              <Mail className="w-5 h-5 text-blue-600" />
                              <div>
                                <div className="text-xs text-gray-600 mb-0.5">Email</div>
                                <div className="text-sm font-medium text-gray-900">
                                  {showEmail ? 'contact@***.com' : 'contact@***.com'}
                                </div>
                              </div>
                            </div>
                            <button
                              onClick={() => setShowEmail(!showEmail)}
                              className="px-3 py-1.5 text-xs font-medium text-blue-600 hover:bg-blue-50 rounded"
                            >
                              Reveal
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Right Column - Rate Cards */}
                <div className="p-6 bg-gray-50">
                  <div className="sticky top-6">
                    <div className="flex items-center gap-3 mb-5">
                      <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center shadow-sm flex-shrink-0">
                        <svg className="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                        </svg>
                      </div>
                      <h4 className="text-lg font-bold text-gray-900">Commercial Rate Cards</h4>
                    </div>

                    <div className="flex items-center justify-between mb-4">
                      <span className="text-sm font-bold text-gray-900">Standard Commercials</span>
                      <span className="text-sm font-bold text-gray-900 whitespace-nowrap">From ₹23,750</span>
                    </div>

                    {/* Rate Cards */}
                    <div className="space-y-3 mb-6">
                      {rateCards.map((card) => (
                        <button
                          key={card.id}
                          onClick={() => setSelectedRateCard(card.id)}
                          className={cn("w-full p-4 rounded-xl text-left transition-all border-2", selectedRateCard === card.id ? "border-gray-900 bg-gray-100" : "border-gray-200 bg-white hover:border-gray-300")}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-3">
                              <div className={cn("w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0", selectedRateCard === card.id ? "border-gray-900" : "border-gray-300")}>
                                {selectedRateCard === card.id && <div className="w-3 h-3 rounded-full bg-gray-900" />}
                              </div>
                              <span className="text-sm font-bold text-gray-900">{card.name}</span>
                            </div>
                            <span className="text-base font-bold text-gray-900 whitespace-nowrap">₹{card.price.toLocaleString('en-IN')}</span>
                          </div>
                          <p className="text-xs text-gray-600 ml-8 break-words">{card.description}</p>
                        </button>
                      ))}
                    </div>

                    {/* Price Breakdown */}
                    <div className="p-4 bg-white rounded-xl border border-gray-200 mb-4">
                      <h5 className="text-sm font-bold text-gray-900 uppercase mb-4">Price Breakdown</h5>
                      <div className="space-y-3 text-sm">
                        <div className="flex justify-between gap-4"><span className="text-gray-600">Format:</span><span className="font-medium text-right">{selectedRate.name}</span></div>
                        <div className="flex justify-between gap-4"><span className="text-gray-600">Base Rate:</span><span className="font-medium whitespace-nowrap">₹{baseRate.toLocaleString('en-IN')}</span></div>
                        <div className="flex justify-between gap-4"><span className="text-gray-600">Content Creation:</span><span className="font-medium whitespace-nowrap">₹{contentCreation.toLocaleString('en-IN')}</span></div>
                        <div className="flex justify-between gap-4"><span className="text-gray-600">Platform Fee:</span><span className="font-medium whitespace-nowrap">₹{platformFee.toLocaleString('en-IN')}</span></div>
                        <div className="border-t border-gray-200 pt-3 mt-3">
                          <div className="flex justify-between gap-4"><span className="text-gray-600">GST (18%):</span><span className="font-medium whitespace-nowrap">₹{Math.round(gst).toLocaleString('en-IN')}</span></div>
                        </div>
                      </div>
                    </div>

                    {/* Total */}
                    <div className="p-5 bg-white rounded-xl border-2 border-gray-900 mb-6">
                      <div className="flex justify-between items-center mb-2 gap-4">
                        <span className="text-sm text-gray-600">Total Campaign Cost</span>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <svg className="w-4 h-4 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                          <span className="text-xs text-green-600 font-semibold whitespace-nowrap">All Inclusive</span>
                        </div>
                      </div>
                      <div className="text-4xl font-bold text-gray-900 mb-3">₹{Math.round(totalCost).toLocaleString('en-IN')}</div>
                      <div className="flex justify-between text-xs text-gray-600">
                        <span className="whitespace-nowrap">Includes 18% GST</span>
                        <span className="whitespace-nowrap">Includes Production</span>
                      </div>
                    </div>

                    {/* Buttons */}
                    <div className="space-y-3">
                      <button className="w-full py-3 border-2 border-dashed border-gray-300 text-gray-700 rounded-lg text-sm font-semibold hover:bg-white flex items-center justify-center gap-2">
                        <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                        <span className="whitespace-nowrap">Add to Budget List</span>
                      </button>
                      <div className="grid grid-cols-2 gap-3">
                        <button className="py-3 border border-blue-600 text-blue-600 rounded-lg text-sm font-semibold hover:bg-blue-50 flex items-center justify-center gap-2">
                          <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
                          <span className="whitespace-nowrap">Add to Campaign</span>
                        </button>
                        <button className="py-3 border border-gray-300 text-gray-700 rounded-lg text-sm font-semibold hover:bg-gray-50 flex items-center justify-center gap-2">
                          <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                          <span className="whitespace-nowrap">Custom Quote</span>
                        </button>
                      </div>
                      <button className="w-full py-3.5 bg-gray-900 text-white rounded-lg text-sm font-semibold hover:bg-gray-800 flex items-center justify-center gap-2">
                        <ShoppingCart className="w-5 h-5 flex-shrink-0" />
                        <span className="whitespace-nowrap">Add to Cart</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
