// Shared TypeScript types for Social Media Workspace

// ============================================================================
// INFLUENCER & PROFILE TYPES
// ============================================================================
import { StaticImageData } from 'next/image';

export interface SocialMediaInfluencer {
  id: string;
  name: string;
  type: 'creator' | 'business' | 'brand' | 'news-channel';
  description: string;
  image: string;
  city: string;
  state: string;
  verified: boolean;
  response_time: string;
  role: string[];
  categories: string[];
  languages: string[];
  youtube_followers?: number;
  instagram_followers?: number;
  facebook_followers?: number;
  twitter_followers?: number;
  tiktok_followers?: number;
  linkedin_followers?: number;
  threads_followers?: number;
  starting_price: number;
  rating: number;
  total_reviews: number;
  tags: string[];
}

export interface InfluencerProfile {
  id: string;
  name: string;
  type: 'brand' | 'news-channel' | 'creator' | 'business';
  description: string;
  location: string;
  response: string;
  role: string[];
  categories: string[];
  languages: string[];
  verified: boolean;
  image: string;
}

// ============================================================================
// PLATFORM TYPES
// ============================================================================

export interface Platform {
  id: 'youtube' | 'meta' | 'twitter' | 'linkedin';
  name: string;
  icon: string;
  enabled: boolean;
}

export interface PlatformConfig {
  youtube: boolean;
  meta: boolean;
  twitter: boolean;
  linkedin: boolean;
}

export interface PlatformPerformance {
  platform: string;
  handle: string;
  engagement: number | string;
  metrics: {
    label: string;
    value: string | number;
    growth?: string;
  }[];
}

// ============================================================================
// PACKAGE CONTENT CONFIGURATION TYPES
// ============================================================================

export interface RepurposingConfig {
  youtubeToSocials: boolean;
}

// YouTube Content Configuration
export interface ExclusiveInterviewConfig {
  enabled: boolean;
  description: string;
  min: string;
  max: string;
  minCast: string;
  maxCast: string;
  count: string;
}

export interface LBandsConfig {
  enabled: boolean;
  count: string;
  description: string;
}

export interface CommunityPostsConfig {
  enabled: boolean;
  count: string;
  description: string;
}

export interface YouTubeData {
  totalVideos: string;
  unlimitedVideo: boolean;
  exclusiveInterview: ExclusiveInterviewConfig;
  lBands: LBandsConfig;
  communityPosts: CommunityPostsConfig;
}

// Meta Content Configuration
export interface StoriesConfig {
  enabled: boolean;
  count: string;
  description: string;
}

export interface FeedPostsConfig {
  enabled: boolean;
  count: string;
  description: string;
}

export interface CarouselPostsConfig {
  enabled: boolean;
  count: string;
  description: string;
}

export interface ReelsConfig {
  enabled: boolean;
  count: string;
  duration: string;
  description: string;
}

export interface ThreadsConfig {
  enabled: boolean;
  count: string;
  description: string;
}

export interface MetaData {
  totalPosts: string;
  postsOnDemand: boolean;
  stories: StoriesConfig;
  feedPosts: FeedPostsConfig;
  carouselPosts: CarouselPostsConfig;
  reels: ReelsConfig;
  threads: ThreadsConfig;
}

// Twitter Content Configuration
export interface RegularTweetsConfig {
  enabled: boolean;
  count: string;
  description: string;
}

export interface TwitterThreadsConfig {
  enabled: boolean;
  count: string;
  description: string;
}

export interface SpacesConfig {
  enabled: boolean;
  count: string;
  duration: string;
  description: string;
}

export interface TwitterData {
  totalTweets: string;
  tweetsOnDemand: boolean;
  regularTweets: RegularTweetsConfig;
  threads: TwitterThreadsConfig;
  spaces: SpacesConfig;
}

// LinkedIn Content Configuration
export interface ArticlesConfig {
  enabled: boolean;
  count: string;
  description: string;
}

export interface VideoPostsConfig {
  enabled: boolean;
  count: string;
  duration: string;
  description: string;
}

export interface DocumentPostsConfig {
  enabled: boolean;
  count: string;
  description: string;
}

export interface PollsConfig {
  enabled: boolean;
  count: string;
  description: string;
}

export interface LinkedInData {
  totalPosts: string;
  postsOnDemand: boolean;
  articles: ArticlesConfig;
  videoPosts: VideoPostsConfig;
  documentPosts: DocumentPostsConfig;
  polls: PollsConfig;
}

// ============================================================================
// EVENT & TIMELINE TYPES
// ============================================================================

export interface PackageEvent {
  id: string;
  name: string;
  enabled: boolean;
  category: 'pre-release' | 'release-day' | 'post-release';
}

export interface ContentTimeline {
  category: 'pre-release' | 'release-day' | 'post-release';
  items: {
    id: string;
    title: string;
    completed: boolean;
  }[];
}

// Timeline Events
export interface TimelinePreReleaseEvents {
  muhurtaPooja: boolean;
  exclusiveInterview: boolean;
  posterRelease: boolean;
  audioRelease: boolean;
  trailerRelease: boolean;
  premierCelebrityShow: boolean;
}

export interface TimelineReleaseDayEvents {
  day1Reactions: boolean;
  audienceFeedback: boolean;
}

export interface TimelinePostReleaseEvents {
  day1ShowTheater: boolean;
  runningSuccessfully: boolean;
  successMeet: boolean;
}

export interface TimelineEvents {
  preRelease: TimelinePreReleaseEvents;
  releaseDay: TimelineReleaseDayEvents;
  postRelease: TimelinePostReleaseEvents;
}

// Campaign Events
export interface CampaignPreReleaseEvents {
  titleRevealPosts: boolean;
  characterPosters: boolean;
  firstLookPosters: boolean;
  btsSnippets: boolean;
  countdownPosts: boolean;
  liveSessionWithCast: boolean;
}

export interface CampaignPostReleaseEvents {
  successCelebrationPosts: boolean;
  audienceReactions: boolean;
  boxOfficeUpdates: boolean;
  successMeetCoverage: boolean;
  reviewHighlights: boolean;
  engagementAnalysis: boolean;
}

export interface MetaCampaignEvents {
  preRelease: CampaignPreReleaseEvents;
  postRelease: CampaignPostReleaseEvents;
}

export interface TwitterPreReleaseEvents {
  announcementTweets: boolean;
  countdownThreads: boolean;
  castIntroductionThreads: boolean;
  teaserDrops: boolean;
  liveSpacesSessions: boolean;
}

export interface TwitterPostReleaseEvents {
  reviewCompilationThreads: boolean;
  successAnnouncementTweets: boolean;
  trendingTopicCoverage: boolean;
  audienceEngagementTweets: boolean;
  celebrationSpaces: boolean;
}

export interface TwitterCampaignEvents {
  preRelease: TwitterPreReleaseEvents;
  postRelease: TwitterPostReleaseEvents;
}

export interface LinkedInPreReleaseEvents {
  professionalAnnouncementPosts: boolean;
  thoughtLeadershipArticles: boolean;
  teaserContent: boolean;
  industryInsights: boolean;
}

export interface LinkedInPostReleaseEvents {
  successCaseStudies: boolean;
  professionalTestimonialPosts: boolean;
  impactReports: boolean;
  engagementAnalysisReports: boolean;
}

export interface LinkedInCampaignEvents {
  preRelease: LinkedInPreReleaseEvents;
  postRelease: LinkedInPostReleaseEvents;
}

// ============================================================================
// DELIVERABLE TYPES
// ============================================================================

export interface PackageDeliverable {
  id: string;
  icon: string;
  title: string;
  description: string;
  count?: number;
  duration?: string;
  enabled?: boolean;
}

export interface PlatformContent {
  platform: 'youtube' | 'meta' | 'twitter' | 'linkedin';
  deliverables: PackageDeliverable[];
  events: PackageEvent[];
  configuration: Record<string, unknown>;
}

// ============================================================================
// PACKAGE TYPES
// ============================================================================

export interface PackageData {
  name: string;
  price: string;
  status: string;
  description: string;
  platforms: PlatformConfig;
  repurposing: RepurposingConfig;
  youtube: YouTubeData;
  meta: MetaData;
  twitter: TwitterData;
  linkedin: LinkedInData;
  timelineEvents: TimelineEvents;
  metaCampaignEvents: MetaCampaignEvents;
  twitterCampaignEvents: TwitterCampaignEvents;
  linkedinCampaignEvents: LinkedInCampaignEvents;
}

export interface Package {
  id: string;
  name: string;
  price: number;
  status: 'active' | 'paused';
  description: string;
  platforms: string[];
  contents: PlatformContent[];
  createdAt: string;
  updatedAt: string;
}

// ============================================================================
// API RESPONSE TYPES
// ============================================================================

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// ============================================================================
// FORM & UI TYPES
// ============================================================================

export interface ContentItemProps {
  enabled: boolean;
  onToggle: (checked: boolean) => void;
  icon: string;
  title: string;
  description: string;
  onDescriptionChange: (value: string) => void;
  children?: React.ReactNode;
}

export interface EventSectionProps {
  title: string;
  subtitle: string;
  data: PackageData;
  onChange: (path: string, value: unknown) => void;
  platform: string;
}

export interface ComponentProps {
  data: PackageData;
  onChange: (path: string, value: unknown) => void;
}

// ============================================================================
// UTILITY TYPES
// ============================================================================

export type PlatformType = 'youtube' | 'meta' | 'twitter' | 'linkedin';
export type PackageStatus = 'active' | 'paused' | 'draft';
export type EventCategory = 'pre-release' | 'release-day' | 'post-release';
export type InfluencerType = 'creator' | 'business' | 'brand' | 'news-channel';


// ============================================================================
// UTILITY TYPES
// ============================================================================
export interface Category {
  id: string;
  name: string;
  image: string | StaticImageData;
}
export interface Hoarding {
  id: string;
  type: string;
  litType: string;
  name: string;
  location: string;
  company: string;
  companyShort: string;
  verified: boolean;
  size: string;
  impressions: string;
  price: number;
  rating: number;
  available: boolean;
  image: string | StaticImageData;
  directOwner?: boolean;
  category: string;
}
