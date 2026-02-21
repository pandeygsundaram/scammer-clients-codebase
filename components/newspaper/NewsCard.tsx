'use client';

import { NewsAgency } from '@/lib/api/newsAgency';
import { ArrowRight } from 'lucide-react';
import Image from 'next/image';
import { Poppins, Inter } from 'next/font/google';


const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});
const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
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
        className={`${poppins.className} group bg-card border border-border/50 rounded-xl overflow-hidden hover:shadow-md transition-all duration-300 flex w-full min-w-0 cursor-pointer`}
        onClick={() => onViewDetails(newspaper)}
      >
        {/* Image Area */}
        <div className="relative h-auto w-48 bg-muted overflow-hidden flex-shrink-0">
          <Image
            src={imageUrl}
            alt={newspaper.name}
            fill
            className="object-cover"
            sizes="192px"
            unoptimized={imageUrl.startsWith('http')}
          />
        </div>

        {/* Content Body */}
        <div className="p-4 flex flex-1 items-center gap-6 min-w-0 relative">
          {/* Main Info */}
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-[20px] leading-tight text-foreground mb-1 truncate" style={{ fontWeight: 600 }}>
              {newspaper.name}
            </h3>
            <p className="text-[14px] font-normal text-muted-foreground font-[#717182] line-clamp-1 mb-3" style={{ fontWeight: 400 }}>
              {newspaper.description || `${formatDisplay} publication with extensive reach`}
            </p>
            
            {/* Metrics */}
            <div className="flex flex-wrap gap-x-6 gap-y-2">
              <div className="flex flex-col min-w-0">
                <span className="text-muted-foreground text-[10px] font-normal uppercase tracking-wide">
                  Readership
                </span>
                <span className="text-foreground font-medium text-sm leading-tight">
                  {safeString(newspaper.readership, 'N/A')}
                </span>
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-muted-foreground text-[10px] font-normal uppercase tracking-wide">
                  Circulation
                </span>
                <span className="text-foreground font-medium text-sm leading-tight">
                  {safeString(newspaper.circulation, 'N/A')}
                </span>
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-muted-foreground text-[10px] font-normal uppercase tracking-wide">
                  Language
                </span>
                <span className="text-foreground font-medium text-sm leading-tight">
                  {languageDisplay}
                </span>
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-muted-foreground text-[10px] font-normal uppercase tracking-wide">
                  Format
                </span>
                <span className="text-foreground font-medium text-sm leading-tight">
                  {formatDisplay}
                </span>
              </div>
            </div>
          </div>

          {/* Price & Actions */}
          <div className="flex flex-col items-end gap-4 min-w-[140px] flex-shrink-0 justify-center pl-4 border-l border-border/50 my-2">
            <div className="text-right">
              <span className="text-muted-foreground text-[10px] font-medium uppercase tracking-wider block mb-1">
                Starting from
              </span>
             <span className="text-xl font-bold text-foreground leading-none block">
  <span className={inter.className}>₹</span>
  {startingPrice.toLocaleString("en-IN")}
</span>
              <span className="text-[10px] text-muted-foreground font-normal block mt-1">
                per insertion
              </span>
            </div>

            <button
              onClick={(e) => {
                e.stopPropagation();
                onViewDetails(newspaper);
              }}
              className="rounded-lg px-6 h-10 font-medium shadow-sm transition-all w-full bg-[#4880FF] hover:bg-[#3d6fe6] text-white flex items-center justify-center gap-2 text-xs whitespace-nowrap"
            >
              View Details <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // GRID VIEW
  return (
    <div
      className={`${poppins.className} group bg-card border border-border/50 rounded-2xl overflow-hidden hover:shadow-lg transition-all duration-300 flex flex-col h-full w-full min-w-0 cursor-pointer`}
      onClick={() => onViewDetails(newspaper)}
    >
      {/* Image Area */}
      <div className="relative h-40 w-full bg-muted overflow-hidden flex-shrink-0">
        <Image
          src={imageUrl}
          alt={newspaper.name}
          fill
          className="object-cover transition-transform duration-500 group-hover:scale-105"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          unoptimized={imageUrl.startsWith('http')}
        />
      </div>

      {/* Card Body */}
      <div className="p-4 flex flex-col flex-1 min-w-0">
        {/* Title Section */}
        <div className="mb-3">
          <h3 className="font-semibold text-base leading-tight text-foreground mb-0.5 line-clamp-1" style={{ fontWeight: 600 }}>
            {newspaper.name}
          </h3>
          <p className="text-slate-800 line-clamp-2 font-semibold leading-snug text-[12px]" style={{ fontWeight: 400 }}>
            {newspaper.description || `${formatDisplay} publication with extensive reach`}
          </p>
        </div>

        {/* Metrics Grid - 2 Columns */}
        <div className="grid grid-cols-2 gap-y-2.5 gap-x-3 mb-3">
          <div className="flex flex-col min-w-0">
            <span className="text-slate-700 text-[10px] mb-0.5 font-normal uppercase tracking-wide">
              Readership
            </span>
            <span className="text-foreground font-medium text-xs leading-tight line-clamp-1">
              {safeString(newspaper.readership, 'N/A')}
            </span>
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-slate-700 text-[10px] mb-0.5 font-normal uppercase tracking-wide">
              Circulation
            </span>
            <span className="text-foreground font-medium text-xs leading-tight line-clamp-1">
              {safeString(newspaper.circulation, 'N/A')}
            </span>
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-slate-700 text-[10px] mb-0.5 font-normal uppercase tracking-wide">
              Language
            </span>
            <span className="text-foreground font-medium text-xs leading-tight line-clamp-1">
              {languageDisplay}
            </span>
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-slate-700 text-[10px] mb-0.5 font-normal uppercase tracking-wide">
              Format
            </span>
            <span className="text-foreground font-medium text-xs leading-tight line-clamp-1">
              {formatDisplay}
            </span>
          </div>
        </div>

        {/* Separator */}
        <div className="h-px w-full bg-border/50 mb-3" />

        {/* Footer */}
        <div className="mt-auto flex items-end justify-between gap-2">
          <div className="flex flex-col gap-0.5 min-w-0">
            <span className="text-muted-foreground text-[10px] font-medium uppercase tracking-wide">
              Starting from
            </span>
           <span className="text-lg font-semibold text-foreground leading-none">
  <span className={inter.className}>₹</span>
  {startingPrice.toLocaleString("en-IN")}
</span>
            <span className="text-[10px] text-muted-foreground font-normal">
              per insertion
            </span>
          </div>
          
          <button 
            onClick={(e) => {
              e.stopPropagation();
              onViewDetails(newspaper);
            }}
            className="rounded-lg px-4 h-9 font-medium shadow-sm transition-all flex-shrink-0 mb-2 bg-[#4880FF] hover:bg-[#3d6fe6] text-white flex items-center gap-1.5 text-sm whitespace-nowrap text-[12px]"
          >
            View Details <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}