import apiClient from "../api-client";

// ============================================
// PLATFORM TYPES & INTERFACES
// ============================================

export interface Platform {
  id: string;
  platform_name: string;
  platform_code: string;
  extra_fields: Record<string, unknown>;
}

export interface PlatformListResponse {
  status_code: number;
  status: boolean;
  message: string;
  data: {
    links: {
      next: string;
      previous: string;
    };
    page: {
      previous: number | null;
      next: number | null;
    };
    count: number;
    total_count: number;
    results: Platform[];
  };
}

// ============================================
// PACKAGE TYPES & INTERFACES
// ============================================

export interface TotalPost {
  number_of_posts: number;
  platform: string;
  is_unlimited?: boolean;
  per_demand?: boolean;
}

export interface ExclusiveInterview {
  description: string;
  min_duration: number;
  max_duration: number;
  min_cast: number;
  max_cast: number;
  number_of_interview: number;
  is_active: boolean;
  platform: string;
}

export interface ReleaseEvent {
  name: string;
  event_type: string;
  is_active: boolean;
  platform: string;
}

export interface CommunityPost {
  number_of_posts: number;
  description: string;
  platform: string;
}

export interface LBand {
  number_of_posts: number;
  description: string;
  platform: string;
}

export interface MetaFeed {
  number_of_story: number;
  description: string;
  feed_type: string;
  duration?: number;
  platform: string;
}

export interface CreatePackagePayload {
  name: string;
  total_price: number;
  is_active: boolean;
  description: string;
  is_youtube_clip?: boolean;
  total_post: TotalPost[];
  exclusive_interview?: ExclusiveInterview;
  release_event: ReleaseEvent[];
  community_post?: CommunityPost;
  l_band?: LBand;
  meta_feed: MetaFeed[];
}

export interface PlatformData {
  platform_id: string;
  platform_name: string;
  platform_code: string;
  total_views: string;
  total_posts: Array<{
    id: string;
    number_of_posts: number;
    per_demand: boolean;
    is_active: boolean;
  }>;
  release_events: Record<string, Array<{
    id: string;
    name: string;
    is_active: boolean;
  }>>;
  meta_feeds: Record<string, Array<{
    id: string;
    number_of_story: number;
    duration: number | null;
    description: string;
    feed_type: string;
    is_active: boolean;
  }>>;
  exclusive_interview: {
    id: string;
    description: string;
    min_duration: number;
    max_duration: number;
    min_cast: number;
    max_cast: number;
    number_of_interview: number;
    is_active: boolean;
  } | null;
  community_post: {
    id: string;
    number_of_posts: number;
    description: string;
    is_active: boolean;
  } | null;
  l_band: {
    id: string;
    number_of_posts: number;
    description: string;
    is_active: boolean;
  } | null;
}

export interface PackageData {
  id: string;
  name: string;
  media: string;
  total_price: string;
  is_active: boolean;
  description: string;
  platforms: Record<string, PlatformData>;
  created_at: string;
}

export interface PackageResponse {
  status: boolean;
  message: string;
  data: PackageData;
}

export interface PackageListResponse {
  status_code: number;
  status: boolean;
  message: string;
  data: {
    links: {
      next: string;
      previous: string;
    };
    page: {
      previous: number | null;
      next: number | null;
    };
    count: number;
    total_count: number;
    results: PackageData[];
  };
}

// ============================================
// PROFILE TYPES & INTERFACES
// ============================================

export interface City {
  id: string;
  name: string;
}

export interface State {
  id: string;
  name: string;
}

export interface Language {
  id: string;
  name: string;
}

export interface SocialMediaPlatform {
  id: string;
  name: string;
  code: string;
}

export interface AccountPlatform {
  id: string;
  socialmedia: SocialMediaPlatform;
  total_views: string;
  extra_fields: {
    subscribers?: string;
    views_28d?: string;
    watch_time?: string;
    avg_views?: string;
    frequency?: string;
    top_video_views?: string;
    followers?: string;
    engagement_rate?: string;
    avg_likes?: string;
    avg_comments?: string;
    avg_shares?: string;
    [key: string]: string | undefined;
  };
}

export interface ProfileData {
  name: string;
  influencer_type: string;
  youtube_category: string | null;
  meta_role: string | null;
  tags: string;
  description: string;
  response_time: string | null;
  coverage_city: City[];
  language: Language[];
  coverage_state: State[];
  image: string;
  platforms: AccountPlatform[];
  core_deliverable: Record<string, unknown>;
}

export interface ProfileResponse {
  status_code: number;
  status: boolean;
  message: string;
  data: ProfileData;
}

export interface UpdateProfilePayload {
  name?: string;
  influencer_type?: string;
  youtube_category?: string | null;
  meta_role?: string | null;
  tags?: string;
  description?: string;
  response_time?: string | null;
  coverage_city?: string[];
  language?: string[];
  coverage_state?: string[];
  image?: string;
}

export interface AddPlatformPayload {
  platform: string; // Platform ID
  total_views: string;
  extra_fields: Record<string, string>;
}

export interface UpdatePlatformPayload {
  total_views?: string;
  extra_fields?: Record<string, string>;
}

// ============================================
// PLATFORM API FUNCTIONS
// ============================================

/**
 * Get list of all available platforms
 */
export async function getPlatformList(): Promise<PlatformListResponse> {
  return await apiClient.get('/api/social-media/platform-list/');
}

// ============================================
// PACKAGE API FUNCTIONS
// ============================================

/**
 * Create a new social media package
 */
export async function createSocialMediaPackage(
  payload: CreatePackagePayload
): Promise<PackageResponse> {
  return await apiClient.post('/api/social-media/social-media-ad/', payload);
}

/**
 * Get list of all packages
 */
export async function getPackageList(params?: {
  page?: number;
  page_size?: number;
}): Promise<PackageListResponse> {
  return await apiClient.get('/api/social-media/social-media-ad/', { params });
}

/**
 * Get package details by ID
 */
export async function getPackageById(id: string): Promise<PackageResponse> {
  return await apiClient.get(`/api/social-media/social-media-ad/${id}/`);
}

/**
 * Update a social media package
 */
export async function updateSocialMediaPackage(
  id: string,
  payload: CreatePackagePayload
): Promise<PackageResponse> {
  return await apiClient.put(`/api/social-media/social-media-ad/${id}/`, payload);
}

/**
 * Delete a social media package
 */
export async function deleteSocialMediaPackage(id: string): Promise<void> {
  await apiClient.delete(`/api/social-media/social-media-ad/${id}/`);
}

// ============================================
// PROFILE API FUNCTIONS
// ============================================

/**
 * Get social media account profile
 */
export async function getAccountProfile(): Promise<ProfileResponse> {
  return await apiClient.get('/api/social-media/account/profile/');
}

/**
 * Update social media account profile
 * NOTE: Uses PUT method as PATCH is not allowed by the API
 */
export async function updateAccountProfile(
  payload: UpdateProfilePayload
): Promise<ProfileResponse> {
  return await apiClient.put('/api/social-media/account/profile/', payload);
}

/**
 * Add a new platform to account
 */
export async function addAccountPlatform(
  payload: AddPlatformPayload
): Promise<ProfileResponse> {
  return await apiClient.post('/api/social-media/account/profile/', payload);
}

/**
 * Update an existing platform
 */
export async function updateAccountPlatform(
  platformId: string,
  payload: UpdatePlatformPayload
): Promise<ProfileResponse> {
  return await apiClient.patch('/api/social-media/account/profile/', payload, {
    params: { platform: platformId }
  });
}

/**
 * Delete a platform from account
 */
export async function deleteAccountPlatform(platformId: string): Promise<ProfileResponse> {
  return await apiClient.delete('/api/social-media/account/profile/', {
    params: { platform: platformId }
  });
}

// ============================================
// HELPER FUNCTIONS
// ============================================

/**
 * Map platform code to internal platform type
 */
export function mapPlatformCode(code: string): string {
  const mapping: Record<string, string> = {
    youtube: 'youtube',
    meta: 'meta',
    x: 'twitter',
    twitter: 'twitter',
    linkedin: 'linkedin',
  };

  return mapping[code.toLowerCase()] || code.toLowerCase();
}

/**
 * Map internal platform type to platform code
 */
export function mapToPlatformCode(type: string): string {
  const mapping: Record<string, string> = {
    youtube: 'youtube',
    meta: 'meta',
    twitter: 'x',
    linkedin: 'linkedin',
  };

  return mapping[type.toLowerCase()] || type.toLowerCase();
}
