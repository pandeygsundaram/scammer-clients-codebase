// lib/api/social-media.ts

import { apiRequest, API_BASE_URL } from './config';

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
// API ENDPOINTS
// ============================================

export const SOCIAL_MEDIA_ENDPOINTS = {
  // Platform endpoints
  platformList: `${API_BASE_URL}/api/social-media/platform-list/`,
  
  // Package endpoints
  socialMediaAd: `${API_BASE_URL}/api/social-media/social-media-ad/`,
  packageDetail: (id: string) => `${API_BASE_URL}/api/social-media/social-media-ad/${id}/`,
  
  // Profile endpoints
  accountProfile: `${API_BASE_URL}/api/social-media/account/profile/`,
};

// ============================================
// PLATFORM API FUNCTIONS
// ============================================

/**
 * Get list of all available platforms
 */
export async function getPlatformList(): Promise<PlatformListResponse> {
  try {
    console.log('📡 Fetching platform list...');
    
    const response = await apiRequest<PlatformListResponse>(
      SOCIAL_MEDIA_ENDPOINTS.platformList,
      { method: 'GET' }
    );

    console.log('✅ Platforms loaded:', response.data.results.length);
    return response;
  } catch (error) {
    console.error('❌ Error fetching platform list:', error);
    throw error;
  }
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
  try {
    console.log('📡 Creating package:', payload.name);
    
    const response = await apiRequest<PackageResponse>(
      SOCIAL_MEDIA_ENDPOINTS.socialMediaAd,
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    );

    console.log('✅ Package created successfully:', response.data.id);
    return response;
  } catch (error) {
    console.error('❌ Error creating package:', error);
    throw error;
  }
}

/**
 * Get list of all packages
 */
export async function getPackageList(params?: {
  page?: number;
  page_size?: number;
}): Promise<PackageListResponse> {
  try {
    console.log('📡 Fetching package list...');
    
    const queryParams = new URLSearchParams();
    
    if (params?.page) {
      queryParams.append('page', params.page.toString());
    }
    
    if (params?.page_size) {
      queryParams.append('page_size', params.page_size.toString());
    }

    const url = params 
      ? `${SOCIAL_MEDIA_ENDPOINTS.socialMediaAd}?${queryParams.toString()}`
      : SOCIAL_MEDIA_ENDPOINTS.socialMediaAd;

    const response = await apiRequest<PackageListResponse>(url, {
      method: 'GET',
    });

    console.log('✅ Packages loaded:', response.data.results.length);
    return response;
  } catch (error) {
    console.error('❌ Error fetching package list:', error);
    throw error;
  }
}

/**
 * Get package details by ID
 */
export async function getPackageById(id: string): Promise<PackageResponse> {
  try {
    console.log('📡 Fetching package:', id);
    
    const response = await apiRequest<PackageResponse>(
      SOCIAL_MEDIA_ENDPOINTS.packageDetail(id),
      { method: 'GET' }
    );

    console.log('✅ Package loaded:', response.data.name);
    return response;
  } catch (error) {
    console.error(`❌ Error fetching package ${id}:`, error);
    throw error;
  }
}

/**
 * Update a social media package
 */
export async function updateSocialMediaPackage(
  id: string,
  payload: CreatePackagePayload
): Promise<PackageResponse> {
  try {
    console.log('📡 Updating package:', id);
    
    const response = await apiRequest<PackageResponse>(
      SOCIAL_MEDIA_ENDPOINTS.packageDetail(id),
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      }
    );

    console.log('✅ Package updated successfully:', id);
    return response;
  } catch (error) {
    console.error(`❌ Error updating package ${id}:`, error);
    throw error;
  }
}

/**
 * Delete a social media package
 */
export async function deleteSocialMediaPackage(id: string): Promise<void> {
  try {
    console.log('📡 Deleting package:', id);
    
    await apiRequest<void>(
      SOCIAL_MEDIA_ENDPOINTS.packageDetail(id),
      { method: 'DELETE' }
    );

    console.log('✅ Package deleted successfully:', id);
  } catch (error) {
    console.error(`❌ Error deleting package ${id}:`, error);
    throw error;
  }
}

// ============================================
// PROFILE API FUNCTIONS
// ============================================

/**
 * Get social media account profile
 */
export async function getAccountProfile(): Promise<ProfileResponse> {
  try {
    console.log('📡 Fetching account profile...');
    
    const response = await apiRequest<ProfileResponse>(
      SOCIAL_MEDIA_ENDPOINTS.accountProfile,
      { method: 'GET' }
    );

    console.log('✅ Profile loaded:', response.data.name);
    return response;
  } catch (error) {
    console.error('❌ Error fetching profile:', error);
    throw error;
  }
}

/**
 * Update social media account profile
 * NOTE: Uses PUT method as PATCH is not allowed by the API
 */
export async function updateAccountProfile(
  payload: UpdateProfilePayload
): Promise<ProfileResponse> {
  try {
    console.log('📡 Updating account profile with PUT method...');
    console.log('📝 Payload:', payload);
    
    const response = await apiRequest<ProfileResponse>(
      SOCIAL_MEDIA_ENDPOINTS.accountProfile,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      }
    );

    console.log('✅ Profile updated successfully');
    return response;
  } catch (error) {
    console.error('❌ Error updating profile:', error);
    throw error;
  }
}

/**
 * Add a new platform to account
 * POST /api/social-media/account/profile/
 */
export async function addAccountPlatform(
  payload: AddPlatformPayload
): Promise<ProfileResponse> {
  try {
    console.log('📡 Adding platform to account...');
    
    const response = await apiRequest<ProfileResponse>(
      SOCIAL_MEDIA_ENDPOINTS.accountProfile,
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    );

    console.log('✅ Platform added successfully');
    return response;
  } catch (error) {
    console.error('❌ Error adding platform:', error);
    throw error;
  }
}

/**
 * Update an existing platform
 * PATCH /api/social-media/account/profile/?platform={id}
 */
export async function updateAccountPlatform(
  platformId: string,
  payload: UpdatePlatformPayload
): Promise<ProfileResponse> {
  try {
    console.log('📡 Updating platform:', platformId);
    
    // Use query parameter for platform ID
    const url = `${SOCIAL_MEDIA_ENDPOINTS.accountProfile}?platform=${platformId}`;
    
    const response = await apiRequest<ProfileResponse>(
      url,
      {
        method: 'PATCH',
        body: JSON.stringify(payload),
      }
    );

    console.log('✅ Platform updated successfully');
    return response;
  } catch (error) {
    console.error('❌ Error updating platform:', error);
    throw error;
  }
}

/**
 * Delete a platform from account
 * DELETE /api/social-media/account/profile/?platform={id}
 */
export async function deleteAccountPlatform(platformId: string): Promise<ProfileResponse> {
  try {
    console.log('📡 Deleting platform:', platformId);
    
    // Try with 'platform' query parameter (not 'platform_id')
    const url = `${SOCIAL_MEDIA_ENDPOINTS.accountProfile}?platform=${platformId}`;
    
    const response = await apiRequest<ProfileResponse>(
      url,
      { method: 'DELETE' }
    );

    console.log('✅ Platform deleted successfully');
    return response;
  } catch (error) {
    console.error('❌ Error deleting platform:', error);
    throw error;
  }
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