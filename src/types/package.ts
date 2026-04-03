// types/package.ts

export type PlatformType = 'youtube' | 'meta' | 'twitter' | 'linkedin';

export interface YouTubeContent {
  enabled: boolean;
  totalCount: number;
  onDemand: boolean;
  interviews: number;
  lBands: number;
  communityPosts: number;
  description: string;
  
  // NEW: Additional API fields
  interviewDescription?: string;
  lBandDescription?: string;
  communityPostDescription?: string;
  minDuration?: number;
  maxDuration?: number;
  minCast?: number;
  maxCast?: number;
}

export interface MetaContent {
  enabled: boolean;
  totalCount: number;
  onDemand: boolean;
  stories: number;
  feedPosts: number;
  carousels: number;
  reels: number;
  threads: number;
  reelDuration: number;
  description: string;
  
  // NEW: Individual descriptions
  storyDescription?: string;
  feedDescription?: string;
  carouselDescription?: string;
  reelDescription?: string;
  threadDescription?: string;
}

export interface TwitterContent {
  enabled: boolean;
  totalCount: number;
  onDemand: boolean;
  tweets: number;
  threads: number;
  spaces: number;
  spaceDuration: number;
  description: string;
  
  // NEW: Individual descriptions
  tweetDescription?: string;
  threadDescription?: string;
  spaceDescription?: string;
}

export interface LinkedInContent {
  enabled: boolean;
  totalCount: number;
  onDemand: boolean;
  articles: number;
  posts: number;
  polls: number;
  description: string;
  
  // NEW: Individual descriptions
  articleDescription?: string;
  pollDescription?: string;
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
  createdAt: string;
  updatedAt: string;
}

// Default values
export const defaultYouTubeContent: YouTubeContent = {
  enabled: true,
  totalCount: 10,
  onDemand: true,
  description: 'In-depth interviews with cast and crew, behind-the-scenes insights',
  interviews: 3,
  lBands: 8,
  communityPosts: 15,
  interviewDescription: 'In-depth interviews with cast and crew, behind-the-scenes insights',
  lBandDescription: 'Promotional L-Band graphics for video corners and branding',
  communityPostDescription: 'Engaging community posts with updates, polls, and exclusive content',
  minDuration: 40,
  maxDuration: 50,
  minCast: 20,
  maxCast: 30,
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
  threads: 5,
  reelDuration: 45,
  storyDescription: 'Daily Instagram/Facebook stories with BTS, updates, and interactive content',
  feedDescription: 'High-quality feed posts with professional imagery and engaging captions',
  carouselDescription: 'Multi-image carousel posts showcasing different aspects of the production',
  reelDescription: 'Short-form video content optimized for Instagram Reels and Facebook',
  threadDescription: 'Detailed threads for in-depth stories and announcements',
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
  tweetDescription: 'Regular tweets with updates, announcements, and engagement content',
  threadDescription: 'Detailed Twitter threads for in-depth stories and announcements',
  spaceDescription: 'Live audio conversations with cast, crew, and fans',
};

export const defaultLinkedInContent: LinkedInContent = {
  enabled: true,
  totalCount: 20,
  onDemand: false,
  description: 'Professional articles and industry updates',
  articles: 5,
  posts: 12,
  polls: 3,
  articleDescription: 'Thought leadership articles, industry insights, and professional content',
  pollDescription: 'Engaging polls for audience interaction and feedback',
};

export const defaultEventSections: EventSection[] = [
  {
    id: 'pre-release',
    name: 'Pre Release Event',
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
  name: '',
  price: 0,
  status: 'active',
  description: '',
  platforms: {
    youtube: false,
    meta: false,
    twitter: false,
    linkedin: false,
  },
  youtubeContent: { ...defaultYouTubeContent },
  metaContent: { ...defaultMetaContent },
  twitterContent: { ...defaultTwitterContent },
  linkedInContent: { ...defaultLinkedInContent },
  eventSections: JSON.parse(JSON.stringify(defaultEventSections)),
});
