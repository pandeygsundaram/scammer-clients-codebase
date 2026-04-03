// components/workspace/social-media/PackageCard.tsx
// Design: exact match of Doc 5 (integrated PackageCard mock)
// Icons: react-icons/fi exactly as in mock

import { Calendar, Eye, EyeOff, Pencil, Trash2 } from 'lucide-react';
import { Package, PlatformType } from '@/types/package';
import { format } from 'date-fns';
import { JSX, useState } from 'react';
import {
  FiYoutube,
  FiFacebook,
  FiInstagram,
  FiTwitter,
  FiLinkedin,
} from 'react-icons/fi';
import { motion } from 'framer-motion';
import { LivePreviewDrawer } from './LivePreviewDrawer';

/* ── Platform icon map — exact from Doc 5 ─────────────────────────────────── */
const platformIcons: Record<PlatformType, JSX.Element> = {
  youtube: <FiYoutube className="w-4 h-4 text-red-600" />,
  meta: (
    <span className="flex items-center gap-1 text-blue-600">
      <FiFacebook className="w-4 h-4" />
      <FiInstagram className="w-4 h-4" />
    </span>
  ),
  twitter: <FiTwitter className="w-4 h-4 text-black" />,
  linkedin: <FiLinkedin className="w-4 h-4 text-blue-700" />,
};

/* ── Platform block bg/border — from Doc 11 ───────────────────────────────── */
const platformBlock: Record<PlatformType, { bg: string; label: string }> = {
  youtube:  { bg: 'bg-red-50 border-red-100',   label: 'YouTube'     },
  meta:     { bg: 'bg-blue-50 border-blue-100',  label: 'Meta'        },
  twitter:  { bg: 'bg-slate-100 border-slate-200', label: 'X (Twitter)' },
  linkedin: { bg: 'bg-blue-50 border-blue-100',  label: 'LinkedIn'    },
};

interface PackageCardProps {
  package_: Package;
  onEdit: (pkg: Package) => void;
  onDelete: (pkg: Package) => void;
}

function getCount(pkg: Package, p: PlatformType): string {
  if (p === 'youtube')  return pkg.youtubeContent.onDemand  ? 'Unlimited videos' : `${pkg.youtubeContent.totalCount} videos`;
  if (p === 'meta')     return pkg.metaContent.onDemand     ? 'Posts on demand'  : `${pkg.metaContent.totalCount} posts`;
  if (p === 'twitter')  return pkg.twitterContent.onDemand  ? 'Tweets on demand' : `${pkg.twitterContent.totalCount} tweets`;
  return pkg.linkedInContent.onDemand ? 'Posts on demand' : `${pkg.linkedInContent.totalCount} posts`;
}

function getTags(pkg: Package, p: PlatformType): string {
  if (p === 'youtube') return [
    pkg.youtubeContent.interviews > 0     && 'Interview',
    pkg.youtubeContent.communityPosts > 0 && 'Community',
    pkg.youtubeContent.lBands > 0         && 'L-Bands',
  ].filter(Boolean).join(', ') || 'Basic';
  if (p === 'meta') return [
    pkg.metaContent.stories   > 0 && 'Stories',
    pkg.metaContent.reels     > 0 && 'Reels',
    pkg.metaContent.feedPosts > 0 && 'Posts',
    pkg.metaContent.carousels > 0 && 'Carousel',
  ].filter(Boolean).join(', ') || 'Basic';
  if (p === 'twitter') return [
    pkg.twitterContent.tweets  > 0 && 'Tweets',
    pkg.twitterContent.threads > 0 && 'Threads',
    pkg.twitterContent.spaces  > 0 && 'Spaces',
  ].filter(Boolean).join(', ') || 'Basic';
  return [
    pkg.linkedInContent.articles > 0 && 'Articles',
    pkg.linkedInContent.polls    > 0 && 'Polls',
  ].filter(Boolean).join(', ') || 'Basic';
}

export const PackageCard = ({ package_: pkg, onEdit, onDelete }: PackageCardProps) => {
  const [previewOpen, setPreviewOpen] = useState(false);
  const isActive = pkg.status === 'active';

  const formatPrice = (price: number) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(price);

  const activePlatforms = (Object.entries(pkg.platforms) as [PlatformType, boolean][])
    .filter(([, enabled]) => enabled)
    .map(([p]) => p);

  return (
    <>
      <motion.div
        layout
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        transition={{ duration: 0.2 }}
        className={`relative p-5 rounded-2xl border transition-all hover:shadow-lg ${
          isActive ? 'bg-white border-slate-200' : 'bg-slate-50 border-slate-200 opacity-60'
        }`}
      >
        {/* Active/Hidden badge — absolute top-right (Doc 11) */}
        <div className="absolute top-4 right-4">
          <span className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
            isActive
              ? 'bg-green-50 text-green-600 border-green-200'
              : 'bg-slate-100 text-slate-500 border-slate-200'
          }`}>
            {isActive ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
            <span className="w-1.5 h-1.5 rounded-full bg-current" />
            {isActive ? 'Active' : 'Hidden'}
          </span>
        </div>

        {/* Name + description (Doc 5) */}
        <div className="mb-3 pr-20">
          <h3 className="text-lg font-semibold text-gray-900 truncate">{pkg.name}</h3>
          <p className="text-sm text-gray-500 truncate">{pkg.description}</p>
        </div>

        {/* Price (Doc 5: text-2xl font-bold) */}
        <div className="text-2xl font-bold text-gray-900 mb-4">
          {formatPrice(pkg.price)}
        </div>

        {/* Platform blocks (Doc 11 exact) */}
        <div className="space-y-2 mb-4">
          {activePlatforms.map((platform) => (
            <div
              key={platform}
              className={`flex items-center justify-between px-3 py-2 rounded-xl border ${platformBlock[platform].bg}`}
            >
              <div className="flex items-center gap-2">
                {platformIcons[platform]}
                <div className="leading-tight">
                  <div className="text-sm font-semibold text-gray-900">{platformBlock[platform].label}</div>
                  <div className="text-xs text-gray-500">{getCount(pkg, platform)}</div>
                </div>
              </div>
              <div className="text-xs text-gray-500 text-right">{getTags(pkg, platform)}</div>
            </div>
          ))}

          {activePlatforms.length === 0 && (
            <div className="flex items-center justify-center p-4 rounded-xl border-2 border-dashed border-slate-200 bg-slate-50/50">
              <p className="text-xs text-slate-400 font-medium">No platforms enabled</p>
            </div>
          )}
        </div>

        {/* Actions (Doc 5 exactly) */}
        <div className="flex items-center gap-2 pt-3 border-t border-gray-200">
          <button
            onClick={() => onEdit(pkg)}
            className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 text-sm font-medium border border-gray-300 rounded-xl hover:bg-gray-50 transition-colors"
          >
            <Pencil className="w-4 h-4" />
            Edit
          </button>
          <button
            onClick={() => setPreviewOpen(true)}
            className="p-2 rounded-xl border border-gray-300 hover:bg-gray-50 transition-colors"
            title="View Package"
          >
            <Eye className="w-4 h-4 text-gray-600" />
          </button>
          <button
            onClick={() => onDelete(pkg)}
            className="p-2 rounded-xl border border-red-200 hover:bg-red-50 transition-colors"
            title="Delete Package"
          >
            <Trash2 className="w-4 h-4 text-red-600" />
          </button>
        </div>

        {/* Footer date (Doc 5) */}
        <div className="flex items-center gap-1.5 text-xs text-gray-400 mt-3">
          <Calendar className="w-3.5 h-3.5" />
          CREATED: {format(new Date(pkg.createdAt), 'd MMM yyyy').toUpperCase()}
        </div>
      </motion.div>

      <LivePreviewDrawer
        open={previewOpen}
        onOpenChange={setPreviewOpen}
        package_={pkg}
      />
    </>
  );
};
