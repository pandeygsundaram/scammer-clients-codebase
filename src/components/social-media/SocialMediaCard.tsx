// components/social-media/SocialMediaCard.tsx
'use client';

import { MapPin, Clock, Tag } from 'lucide-react';
import Image from 'next/image';
import { FaYoutube, FaInstagram, FaTwitter } from 'react-icons/fa';
import { SiThreads, SiTiktok } from 'react-icons/si';
import type { SMAgency, SMAdPackageListItem } from '@/lib/api/socialMediaListing';

export interface SocialMediaInfluencer {
  id: string;
  type: string;
  name: string;
  role_type: string;
  category: string;
  location: string;
  city: string;
  state: string;
  description: string;
  followers: {
    youtube?: string;
    meta?: string;
    tiktok?: string;
    twitter?: string;
    threads?: string;
  };
  price_starts_from: string;
  focus_area: string;
  focus_details: string;
  languages: string[];
  response_time: string;
  verified: boolean;
  image: string;

  // Hidden fields populated from real API data — used by the drawer
  _agencyId?: string;
  _packages?: SMAdPackageListItem[];
  _rawAgency?: SMAgency;
}

interface SocialMediaCardProps {
  influencer: SocialMediaInfluencer;
  onViewProfile: (influencer: SocialMediaInfluencer) => void;
}

export function SocialMediaCard({ influencer, onViewProfile }: SocialMediaCardProps) {
  return (
    <div className="w-full bg-white rounded-2xl border border-gray-200 p-5 hover:shadow-lg transition-all duration-300">
      {/* Header */}
      <div className="flex items-start gap-3 mb-4">
        <div className="relative flex-shrink-0">
          <div className="w-14 h-14 rounded-full overflow-hidden bg-gray-200">
            <Image
              src={influencer.image}
              alt={influencer.name}
              width={56}
              height={56}
              className="object-cover"
              unoptimized={influencer.image.startsWith('https://ui-avatars.com')}
            />
          </div>
          {influencer.verified && (
            <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center border-2 border-white">
              <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <h3 className="font-bold text-base text-gray-900 mb-1 truncate">{influencer.name}</h3>
          <div className="flex items-center gap-2 mb-2">
            <span className="px-2 py-0.5 bg-gray-100 text-gray-700 text-[11px] font-medium rounded capitalize">
              {influencer.role_type}
            </span>
            {influencer.category && (
              <span className="px-2 py-0.5 bg-blue-50 text-blue-700 text-[11px] font-medium rounded">
                {influencer.category}
              </span>
            )}
          </div>
          <div className="flex items-center gap-1 text-gray-500 text-xs">
            <MapPin className="w-3 h-3 flex-shrink-0" />
            <span>
              {influencer.city}
              {influencer.state ? `, ${influencer.state}` : ''}
            </span>
          </div>
        </div>
      </div>

      {/* Description */}
      <p className="text-sm text-gray-600 mb-4 line-clamp-2 leading-relaxed">
        {influencer.description || 'Social media promotion agency'}
      </p>

      {/* Tags */}
      {influencer.focus_details && (
        <div className="flex items-center gap-2 mb-4 flex-wrap">
          <Tag className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
          {influencer.focus_details
            .split(',')
            .filter(Boolean)
            .slice(0, 4)
            .map((tag, idx) => (
              <span
                key={idx}
                className="px-2 py-1 bg-gray-50 text-gray-700 text-xs rounded border border-gray-200"
              >
                {tag.trim()}
              </span>
            ))}
        </div>
      )}

      {/* Languages & Response Time */}
      <div className="flex items-center gap-4 mb-4 text-xs text-gray-600">
        {influencer.languages.length > 0 && (
          <div className="flex items-center gap-1">
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129" />
            </svg>
            <span>{influencer.languages.join(', ')}</span>
          </div>
        )}
        {influencer.response_time && (
          <div className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" />
            <span>&lt; {influencer.response_time}</span>
          </div>
        )}
      </div>

      {/* Social Media Stats — only shown when we have real follower data */}
      {Object.values(influencer.followers).some(Boolean) && (
        <div className="mb-4 pb-4 border-b border-gray-100">
          <div className="text-xs text-gray-500 uppercase font-semibold mb-2 tracking-wide">
            Social Media
          </div>
          <div className="grid grid-cols-2 gap-3">
            {influencer.followers.youtube && (
              <div className="flex items-center gap-2">
                <FaYoutube className="w-4 h-4 text-red-600 flex-shrink-0" />
                <div className="flex flex-col">
                  <span className="text-xs font-bold text-gray-900">{influencer.followers.youtube}</span>
                  <span className="text-[10px] text-gray-500">YouTube</span>
                </div>
              </div>
            )}
            {influencer.followers.meta && (
              <div className="flex items-center gap-2">
                <FaInstagram className="w-4 h-4 text-pink-600 flex-shrink-0" />
                <div className="flex flex-col">
                  <span className="text-xs font-bold text-gray-900">{influencer.followers.meta}</span>
                  <span className="text-[10px] text-gray-500">Instagram</span>
                </div>
              </div>
            )}
            {influencer.followers.twitter && (
              <div className="flex items-center gap-2">
                <FaTwitter className="w-4 h-4 text-blue-500 flex-shrink-0" />
                <div className="flex flex-col">
                  <span className="text-xs font-bold text-gray-900">{influencer.followers.twitter}</span>
                  <span className="text-[10px] text-gray-500">X (Twitter)</span>
                </div>
              </div>
            )}
            {influencer.followers.threads && (
              <div className="flex items-center gap-2">
                <SiThreads className="w-4 h-4 text-gray-900 flex-shrink-0" />
                <div className="flex flex-col">
                  <span className="text-xs font-bold text-gray-900">{influencer.followers.threads}</span>
                  <span className="text-[10px] text-gray-500">Threads</span>
                </div>
              </div>
            )}
            {influencer.followers.tiktok && (
              <div className="flex items-center gap-2">
                <SiTiktok className="w-4 h-4 text-gray-900 flex-shrink-0" />
                <div className="flex flex-col">
                  <span className="text-xs font-bold text-gray-900">{influencer.followers.tiktok}</span>
                  <span className="text-[10px] text-gray-500">TikTok</span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Coverage cities */}
      {influencer._rawAgency?.coverage_city &&
        influencer._rawAgency.coverage_city.length > 0 && (
          <div className="flex items-center gap-1 mb-4 text-xs text-gray-500">
            <MapPin className="w-3 h-3 flex-shrink-0 text-gray-400" />
            <span className="line-clamp-1">
              {influencer._rawAgency.coverage_city.map((c) => c.name).join(', ')}
            </span>
          </div>
        )}

      {/* Package count badge */}
      {influencer._packages && influencer._packages.length > 0 && (
        <div className="flex items-center gap-1.5 mb-4">
          <span className="px-2.5 py-1 bg-blue-50 text-blue-700 text-[11px] font-semibold rounded-full">
            {influencer._packages.length} Package{influencer._packages.length !== 1 ? 's' : ''} Available
          </span>
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between">
        <div>
          <div className="text-[10px] text-gray-500 uppercase font-semibold mb-1 tracking-wide">
            Starts From
          </div>
          <div className="text-xl font-bold text-gray-900">{influencer.price_starts_from}</div>
        </div>
        <button
          onClick={() => onViewProfile(influencer)}
          className="px-5 py-2.5 bg-blue-600 text-white text-sm font-semibold rounded-lg hover:bg-blue-700 active:bg-blue-800 transition-colors"
        >
          View Details
        </button>
      </div>
    </div>
  );
}
