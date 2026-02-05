'use client';

import { NewsAgency } from '@/lib/api/newsAgency';
import { ArrowRight } from 'lucide-react';
import { useCompare } from '@/contexts/CompareContext';
import { useSaved } from '@/contexts/SavedContext';
import Image from 'next/image';
import { Poppins } from 'next/font/google';

const poppins = Poppins({
  weight: ['300', '400', '500', '600', '700'],
  subsets: ['latin'],
  display: 'swap',
});

interface NewsCardProps {
  newspaper: NewsAgency;
  onViewDetails: (newspaper: NewsAgency) => void;
  viewMode?: 'grid' | 'list';
}

const FALLBACK_IMAGES = [
  'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=800&q=80',
  'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?w=800&q=80',
  'https://images.unsplash.com/photo-1586339949916-3e9457bef6d3?w=800&q=80',
  'https://images.unsplash.com/photo-1495020689067-958852a7765e?w=800&q=80',
  'https://images.unsplash.com/photo-1523995462485-3d171b5c8fa9?w=800&q=80',
];

export function NewsCard({ newspaper, onViewDetails, viewMode = 'grid' }: NewsCardProps) {
  const { isComparing } = useCompare();
  const { isSaved } = useSaved();

  const saved = isSaved(String(newspaper.id));
  const comparing = isComparing(newspaper.id);

  // Debug: Log the entire newspaper object once
  console.log('📰 FULL Newspaper Object for', newspaper.name, ':', newspaper);
  console.log('📰 All keys:', Object.keys(newspaper));
  console.log('📰 Language field:', newspaper.language);
  console.log('📰 Languages field:', (newspaper as any).languages);
  console.log('📰 Languages array detail:', JSON.stringify((newspaper as any).languages));
  console.log('📰 Format field:', newspaper.format);
  console.log('📰 Schedule field:', (newspaper as any).schedule);
  console.log('📰 Media Type:', newspaper.media_type);

  const getImageUrl = () => {
    if (newspaper.image) {
      return newspaper.image;
    }
    const hash = newspaper.id.toString().split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return FALLBACK_IMAGES[hash % FALLBACK_IMAGES.length];
  };

  const getStartingPrice = () => {
    if (Array.isArray(newspaper.starting_price)) {
      return newspaper.starting_price[0] || 0;
    }
    return newspaper.starting_price || 0;
  };

  const safeString = (value: any, fallback: string = 'Not specified'): string => {
    if (typeof value === 'string' && value.trim() !== '') return value;
    if (typeof value === 'number') return value.toString();
    return fallback;
  };

  // Get language with extensive checking
  const getLanguageDisplay = (): string => {
    // Check languages array first (this has the actual data)
    if (newspaper.languages && Array.isArray(newspaper.languages) && newspaper.languages.length > 0) {
      const firstLang = newspaper.languages[0];
      // Object array
      if (typeof firstLang === 'object' && firstLang !== null) {
        const names = newspaper.languages
          .map((lang: any) => lang?.name)
          .filter(name => name && name !== 'Not specified');
        if (names.length > 0) return names.join(', ');
      }
      // String array
      if (typeof firstLang === 'string' && firstLang !== 'Not specified') {
        return newspaper.languages.filter((v: any) => v && v !== 'Not specified').join(', ');
      }
    }
    
    // Direct string field (but skip if it says "Not specified")
    if (newspaper.language && typeof newspaper.language === 'string' && newspaper.language.trim() !== '' && newspaper.language !== 'Not specified') {
      return newspaper.language;
    }
    
    return 'English'; // Better default than "Not specified"
  };

  // Get format with extensive checking
  const getFormatDisplay = (): string => {
    // Check schedule field FIRST (this has the actual data!)
    const schedule = (newspaper as any).schedule;
    if (schedule && typeof schedule === 'string' && schedule.trim() !== '' && schedule !== 'Not specified') {
      // Capitalize first letter
      return schedule.charAt(0).toUpperCase() + schedule.slice(1);
    }
    
    // Check format field (but skip if it says "Not specified")
    if (newspaper.format && typeof newspaper.format === 'string' && newspaper.format.trim() !== '' && newspaper.format !== 'Not specified') {
      return newspaper.format;
    }
    
    // Check media_type as last resort
    if (newspaper.media_type) {
      if (newspaper.media_type === 'newsagency') return 'Daily';
      if (typeof newspaper.media_type === 'string' && newspaper.media_type.trim() !== '') {
        return newspaper.media_type;
      }
    }
    
    return 'Daily'; // Better default
  };

  const imageUrl = getImageUrl();
  const startingPrice = getStartingPrice();
  const languageDisplay = getLanguageDisplay();
  const formatDisplay = getFormatDisplay();

  // LIST VIEW
  if (viewMode === 'list') {
    return (
      <div
        className={`${poppins.className} group bg-white dark:bg-card rounded-xl overflow-hidden border border-[rgba(0,0,0,0.1)] dark:border-border hover:shadow-[0_4px_12px_rgba(0,0,0,0.08)] transition-all duration-200 cursor-pointer`}
        onClick={() => onViewDetails(newspaper)}
      >
        <div className="flex gap-0 w-full">
          <div className="relative w-48 h-auto flex-shrink-0 bg-gradient-to-br from-[#ECECF0] to-[#E9EBEF] dark:from-[#1A1A2E] dark:to-[#030213]">
            <Image
              src={imageUrl}
              alt={newspaper.name}
              fill
              className="object-cover"
              sizes="192px"
              unoptimized={imageUrl.startsWith('http')}
            />
            {newspaper.features && newspaper.features.length > 0 && (
              <div className="absolute top-2 right-2 z-10">
                <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium shadow-lg ${
                  newspaper.features[0] === 'High Reach' ? 'bg-emerald-500 text-white' :
                  newspaper.features[0] === 'Negotiable' ? 'bg-amber-500 text-white' :
                  newspaper.features[0] === 'New' ? 'bg-purple-500 text-white' :
                  'bg-blue-500 text-white'
                }`}>
                  {newspaper.features[0]}
                </span>
              </div>
            )}
          </div>

          <div className="flex-1 p-4 flex items-center min-w-0">
            <div className="flex-1 min-w-0">
              <h3 className="text-[15px] font-semibold text-[#030213] dark:text-white mb-1 line-clamp-1">
                {newspaper.name}
              </h3>
              
              <p className="text-[12px] text-[#717182] dark:text-[#717182] mb-3 line-clamp-2 leading-relaxed font-normal">
                {newspaper.description || `${formatDisplay} publication with extensive reach`}
              </p>

              <div className="grid grid-cols-4 gap-3">
                <div>
                  <div className="text-[10px] text-[#717182] dark:text-[#717182] uppercase mb-0.5 tracking-wide font-normal">
                    Readership
                  </div>
                  <div className="text-[12px] font-medium text-[#030213] dark:text-white line-clamp-1">
                    {safeString(newspaper.readership, 'N/A')}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-[#717182] dark:text-[#717182] uppercase mb-0.5 tracking-wide font-normal">
                    Circulation
                  </div>
                  <div className="text-[12px] font-medium text-[#030213] dark:text-white line-clamp-1">
                    {safeString(newspaper.circulation, 'N/A')}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-[#717182] dark:text-[#717182] uppercase mb-0.5 tracking-wide font-normal">
                    Language
                  </div>
                  <div className="text-[12px] font-medium text-[#030213] dark:text-white line-clamp-1">
                    {languageDisplay}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-[#717182] dark:text-[#717182] uppercase mb-0.5 tracking-wide font-normal">
                    Format
                  </div>
                  <div className="text-[12px] font-medium text-[#030213] dark:text-white line-clamp-1">
                    {formatDisplay}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="w-[220px] flex-shrink-0 p-4 flex flex-col justify-center gap-4 border-l border-[rgba(0,0,0,0.1)] dark:border-border">
            <div className="text-right">
              <div className="text-[10px] text-[#717182] dark:text-[#717182] uppercase tracking-wide font-medium mb-1">
                Starting from
              </div>
              <div className="text-[17px] font-semibold text-[#030213] dark:text-white leading-none">
                ₹{startingPrice.toLocaleString('en-IN')}
              </div>
              <div className="text-[10px] text-[#717182] dark:text-[#717182] font-normal mt-1">
                per insertion
              </div>
            </div>

            <button
              onClick={(e) => {
                e.stopPropagation();
                onViewDetails(newspaper);
              }}
              className="w-full px-4 py-2.5 bg-[#4880FF] hover:bg-[#3d6fe6] text-white rounded-lg text-[12px] font-medium transition-colors flex items-center justify-center gap-1.5 shadow-sm"
            >
              View Details
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // GRID VIEW
  return (
    <div
      className={`${poppins.className} group bg-white dark:bg-card rounded-xl overflow-hidden border border-[rgba(0,0,0,0.1)] dark:border-border hover:shadow-[0_4px_12px_rgba(0,0,0,0.08)] transition-all duration-200 flex flex-col h-full cursor-pointer ${
        comparing ? 'ring-2 ring-[#030213] dark:ring-white border-transparent' : ''
      }`}
      onClick={() => onViewDetails(newspaper)}
    >
      <div className="relative h-40 overflow-hidden bg-gradient-to-br from-[#ECECF0] to-[#E9EBEF] dark:from-[#1A1A2E] dark:to-[#030213] flex-shrink-0">
        <Image
          src={imageUrl}
          alt={newspaper.name}
          fill
          className="object-cover transition-transform duration-500 group-hover:scale-105"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          unoptimized={imageUrl.startsWith('http')}
        />
        {newspaper.features && newspaper.features.length > 0 && (
          <div className="absolute top-2 right-2 z-10">
            <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium shadow-lg ${
              newspaper.features[0] === 'High Reach' ? 'bg-emerald-500 text-white' :
              newspaper.features[0] === 'Negotiable' ? 'bg-amber-500 text-white' :
              newspaper.features[0] === 'New' ? 'bg-purple-500 text-white' :
              'bg-blue-500 text-white'
            }`}>
              {newspaper.features[0]}
            </span>
          </div>
        )}
      </div>

      <div className="p-4 flex flex-col flex-1">
        <div className="mb-3">
          <h3 className="text-[15px] font-semibold text-[#030213] dark:text-white mb-1 line-clamp-1 leading-tight">
            {newspaper.name}
          </h3>
          <p className="text-[12px] text-[#717182] dark:text-[#717182] line-clamp-2 leading-relaxed font-normal">
            {newspaper.description || `${formatDisplay} publication with extensive reach`}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-x-3 gap-y-2.5 mb-3">
          <div className="flex flex-col min-w-0">
            <span className="text-[10px] text-[#717182] dark:text-[#717182] mb-0.5 uppercase tracking-wide font-normal">
              Readership
            </span>
            <span className="text-[12px] font-medium text-[#030213] dark:text-white leading-tight line-clamp-1">
              {safeString(newspaper.readership, 'N/A')}
            </span>
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-[10px] text-[#717182] dark:text-[#717182] mb-0.5 uppercase tracking-wide font-normal">
              Circulation
            </span>
            <span className="text-[12px] font-medium text-[#030213] dark:text-white leading-tight line-clamp-1">
              {safeString(newspaper.circulation, 'N/A')}
            </span>
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-[10px] text-[#717182] dark:text-[#717182] mb-0.5 uppercase tracking-wide font-normal">
              Language
            </span>
            <span className="text-[12px] font-medium text-[#030213] dark:text-white leading-tight line-clamp-1">
              {languageDisplay}
            </span>
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-[10px] text-[#717182] dark:text-[#717182] mb-0.5 uppercase tracking-wide font-normal">
              Format
            </span>
            <span className="text-[12px] font-medium text-[#030213] dark:text-white leading-tight line-clamp-1">
              {formatDisplay}
            </span>
          </div>
        </div>

        <div className="h-px w-full bg-[rgba(0,0,0,0.1)] dark:bg-border mb-3" />

        <div className="mt-auto flex items-end justify-between gap-2">
          <div className="flex flex-col gap-0.5 min-w-0">
            <span className="text-[10px] text-[#717182] dark:text-[#717182] font-medium uppercase tracking-wide">
              Starting from
            </span>
            <span className="text-[17px] font-semibold text-[#030213] dark:text-white leading-none">
              ₹{startingPrice.toLocaleString('en-IN')}
            </span>
            <span className="text-[10px] text-[#717182] dark:text-[#717182] font-normal">
              per insertion
            </span>
          </div>

          <button
            onClick={(e) => {
              e.stopPropagation();
              onViewDetails(newspaper);
            }}
            className="flex-shrink-0 px-4 py-2 bg-[#4880FF] hover:bg-[#3d6fe6] text-white rounded-lg text-[12px] font-medium transition-colors flex items-center gap-1.5 shadow-sm mb-2"
          >
            View Details
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}