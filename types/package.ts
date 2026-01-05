export type PlatformType = 'youtube' | 'meta' | 'twitter' | 'linkedin';

export interface PlatformContent {
  enabled: boolean;
  totalCount: number;
  onDemand: boolean;
  description: string;
}

export interface YouTubeContent extends PlatformContent {
  interviews: number;
  lBands: number;
  communityPosts: number;
}

export interface MetaContent extends PlatformContent {
  stories: number;
  feedPosts: number;
  carousels: number;
  reels: number;
  reelDuration: number;
}

export interface TwitterContent extends PlatformContent {
  tweets: number;
  threads: number;
  spaces: number;
  spaceDuration: number;
}

export interface LinkedInContent extends PlatformContent {
  articles: number;
  posts: number;
  polls: number;
}

export interface EventSection {
  id: string;
  name: string;
  events: EventItem[];
}

export interface EventItem {
  id: string;
  name: string;
  enabled: boolean;
}

export interface Package {
  id: string;
  name: string;
  price: number;
  status: 'active' | 'paused';
  description: string;
  platforms: {
    youtube: boolean;
    meta: boolean;
    twitter: boolean;
    linkedin: boolean;
  };
  youtubeContent: YouTubeContent;
  metaContent: MetaContent;
  twitterContent: TwitterContent;
  linkedInContent: LinkedInContent;
  eventSections: EventSection[];
  createdAt: Date;
  updatedAt: Date;
}

export const defaultYouTubeContent: YouTubeContent = {
  enabled: true,
  totalCount: 10,
  onDemand: true,
  description: 'Interview content and promotional videos',
  interviews: 3,
  lBands: 8,
  communityPosts: 15,
};

export const defaultMetaContent: MetaContent = {
  enabled: true,
  totalCount: 25,
  onDemand: true,
  description: 'High-quality feed posts with professional imagery',
  stories: 20,
  feedPosts: 12,
  carousels: 6,
  reels: 8,
  reelDuration: 45,
};

export const defaultTwitterContent: TwitterContent = {
  enabled: true,
  totalCount: 30,
  onDemand: true,
  description: 'Tweets, threads and live audio conversations',
  tweets: 25,
  threads: 5,
  spaces: 3,
  spaceDuration: 60,
};

export const defaultLinkedInContent: LinkedInContent = {
  enabled: true,
  totalCount: 20,
  onDemand: false,
  description: 'Professional articles and industry updates',
  articles: 5,
  posts: 12,
  polls: 3,
};

export const defaultEventSections: EventSection[] = [
  {
    id: 'pre-release',
    name: 'Pre-Release Events',
    events: [
      { id: 'muhurta', name: 'Muhurta/Pooja Event', enabled: true },
      { id: 'poster-release', name: 'Poster Release', enabled: true },
      { id: 'exclusive-interview', name: 'Exclusive Interview', enabled: true },
      { id: 'audio-release', name: 'Audio Release', enabled: false },
      { id: 'trailer-release', name: 'Trailer Release', enabled: true },
      { id: 'premier-show', name: 'Premier Celebrity Show', enabled: false },
    ],
  },
  {
    id: 'release-day',
    name: 'Release Day Events',
    events: [
      { id: 'day1-reactions', name: 'Day 1 Reactions Episode', enabled: true },
      { id: 'audience-feedback', name: 'Audience Feedback Discussion', enabled: true },
    ],
  },
  {
    id: 'post-release',
    name: 'Post-Release Events',
    events: [
      { id: '1st-day-coverage', name: '1st Day 1st Show Theater Coverage', enabled: true },
      { id: 'running-successfully', name: 'Running Successfully Interview & Multiplex Visit', enabled: true },
      { id: 'success-meet', name: 'Success Meet', enabled: true },
    ],
  },
];

export const createDefaultPackage = (): Omit<Package, 'id' | 'createdAt' | 'updatedAt'> => ({
  name: 'New Package',
  price: 325000,
  status: 'active',
  description: 'Comprehensive multi-platform promotion package',
  platforms: {
    youtube: true,
    meta: true,
    twitter: true,
    linkedin: true,
  },
  youtubeContent: { ...defaultYouTubeContent },
  metaContent: { ...defaultMetaContent },
  twitterContent: { ...defaultTwitterContent },
  linkedInContent: { ...defaultLinkedInContent },
  eventSections: JSON.parse(JSON.stringify(defaultEventSections)),
});