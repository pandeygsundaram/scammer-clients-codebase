import { Calendar, Eye, Pencil, Trash2 } from 'lucide-react';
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
import { LivePreviewDrawer } from './LivePreviewDrawer';

/* ---------------- ICON MAP ---------------- */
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

interface PackageCardProps {
  package_: Package;
  onEdit: (pkg: Package) => void;
  onDelete: (pkg: Package) => void;
}

export const PackageCard = ({
  package_,
  onEdit,
  onDelete,
}: PackageCardProps) => {
  // State for preview drawer
  const [previewOpen, setPreviewOpen] = useState(false);

  const formatPrice = (price: number) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(price);

  const getPlatformDetails = (
    platform: 'youtube' | 'meta' | 'twitter' | 'linkedin'
  ) => {
    switch (platform) {
      case 'youtube':
        return {
          count: `${package_.youtubeContent.totalCount} videos`,
          tags: ['Interview', 'Community', 'L-Bands'],
          bg: 'bg-red-50 border-red-100',
        };
      case 'meta':
        return {
          count: `${package_.metaContent.totalCount} posts`,
          tags: ['Stories', 'Reels', 'Posts'],
          bg: 'bg-blue-50 border-blue-100',
        };
      case 'twitter':
        return {
          count: `${package_.twitterContent.totalCount} tweets`,
          tags: ['Tweets', 'Threads', 'Spaces'],
          bg: 'bg-gray-50 border-gray-200',
        };
      case 'linkedin':
        return {
          count: `${package_.linkedInContent.totalCount} posts`,
          tags: ['Articles', 'Videos', 'Polls'],
          bg: 'bg-blue-50 border-blue-100',
        };
    }
  };

  const activePlatforms = Object.entries(package_.platforms)
    .filter(([_, enabled]) => enabled)
    .map(([platform]) => platform as PlatformType);

  return (
    <>
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm hover:shadow-md transition-all">
        <div className="p-5 space-y-4">
          {/* ---------- HEADER ---------- */}
          <div className="flex items-start justify-between">
            <div className="min-w-0">
              <h3 className="text-lg font-semibold text-gray-900 truncate">
                {package_.name}
              </h3>
              <p className="text-sm text-gray-500 truncate">
                {package_.description}
              </p>
            </div>

            <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold uppercase bg-green-50 text-green-700 border border-green-200">
              <Eye className="w-3.5 h-3.5" />
              <span className="w-1.5 h-1.5 rounded-full bg-green-600" />
              Active
            </span>
          </div>

          {/* ---------- PRICE ---------- */}
          <div className="text-2xl font-bold text-gray-900">
            {formatPrice(package_.price)}
          </div>

          {/* ---------- PLATFORM BLOCKS ---------- */}
          <div className="space-y-2">
            {activePlatforms.map((platform) => {
              const details = getPlatformDetails(platform);

              return (
                <div
                  key={platform}
                  className={`flex items-center justify-between px-3 py-2 rounded-xl border ${details.bg}`}
                >
                  <div className="flex items-center gap-2">
                    {platformIcons[platform]}
                    <div className="leading-tight">
                      <div className="text-sm font-semibold text-gray-900">
                        {platform === 'twitter'
                          ? 'X (Twitter)'
                          : platform.charAt(0).toUpperCase() +
                            platform.slice(1)}
                      </div>
                      <div className="text-xs text-gray-500">
                        {details.count}
                      </div>
                    </div>
                  </div>

                  <div className="text-xs text-gray-500 text-right">
                    {details.tags.join(', ')}
                  </div>
                </div>
              );
            })}
          </div>

          {/* ---------- ACTIONS ---------- */}
          <div className="flex items-center gap-2 pt-3 border-t border-gray-200">
            <button
              onClick={() => onEdit(package_)}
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
              onClick={() => onDelete(package_)}
              className="p-2 rounded-xl border border-red-200 hover:bg-red-50 transition-colors"
              title="Delete Package"
            >
              <Trash2 className="w-4 h-4 text-red-600" />
            </button>
          </div>

          {/* ---------- FOOTER ---------- */}
          <div className="flex items-center gap-1.5 text-xs text-gray-400">
            <Calendar className="w-3.5 h-3.5" />
            CREATED: {format(package_.createdAt, 'd MMM yyyy').toUpperCase()}
          </div>
        </div>
      </div>

      {/* LivePreview Drawer */}
      <LivePreviewDrawer
        open={previewOpen}
        onOpenChange={setPreviewOpen}
        package_={package_}
      />
    </>
  );
};