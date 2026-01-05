// lib/transformers/package-transformer.ts

import { Package } from '@/types/package';
import {
  CreatePackagePayload,
  PackageData,
  Platform,
  TotalPost,
  ExclusiveInterview,
  ReleaseEvent,
  CommunityPost,
  LBand,
  MetaFeed,
} from '@/lib/api/social-media';

// ============================================
// FRONTEND → BACKEND TRANSFORMATION
// ============================================

/**
 * Transform frontend Package to backend CreatePackagePayload
 */
export function transformPackageToPayload(
  pkg: Omit<Package, 'id' | 'createdAt' | 'updatedAt'>,
  platforms: Platform[]
): CreatePackagePayload {
  console.log('🔄 Transforming package to payload:', pkg.name);
  console.log('📋 Available platforms:', platforms);

  // Get platform IDs by platform code
  const getPlatformId = (platformCode: string): string => {
    const platform = platforms.find(p => {
      const code = p.platform_code.toLowerCase();
      // Handle twitter/x mapping
      if (platformCode === 'twitter') {
        return code === 'x' || code === 'twitter';
      }
      return code === platformCode.toLowerCase();
    });

    if (!platform) {
      console.error(`❌ Platform not found: ${platformCode}`);
      throw new Error(`Platform ${platformCode} not found in available platforms`);
    }

    console.log(`✅ Found platform ${platformCode}: ${platform.id}`);
    return platform.id;
  };

  // Build total_post array
  const total_post: TotalPost[] = [];

  if (pkg.platforms.youtube) {
    total_post.push({
      number_of_posts: pkg.youtubeContent.totalCount,
      platform: getPlatformId('youtube'),
      is_unlimited: pkg.youtubeContent.onDemand,
      per_demand: pkg.youtubeContent.onDemand,
    });
  }

  if (pkg.platforms.meta) {
    total_post.push({
      number_of_posts: pkg.metaContent.totalCount,
      platform: getPlatformId('meta'),
      per_demand: pkg.metaContent.onDemand,
    });
  }

  if (pkg.platforms.twitter) {
    total_post.push({
      number_of_posts: pkg.twitterContent.totalCount,
      platform: getPlatformId('twitter'),
      per_demand: pkg.twitterContent.onDemand,
    });
  }

  if (pkg.platforms.linkedin) {
    total_post.push({
      number_of_posts: pkg.linkedInContent.totalCount,
      platform: getPlatformId('linkedin'),
      per_demand: pkg.linkedInContent.onDemand,
    });
  }

  // Build exclusive_interview (only for YouTube)
  let exclusive_interview: ExclusiveInterview | undefined;
  
  if (pkg.platforms.youtube && pkg.youtubeContent.interviews > 0) {
    exclusive_interview = {
      description: pkg.youtubeContent.interviewDescription || 
        pkg.youtubeContent.description || 
        'In-depth interviews with cast and crew, behind-the-scenes insights',
      min_duration: pkg.youtubeContent.minDuration || 40,
      max_duration: pkg.youtubeContent.maxDuration || 50,
      min_cast: pkg.youtubeContent.minCast || 20,
      max_cast: pkg.youtubeContent.maxCast || 30,
      number_of_interview: pkg.youtubeContent.interviews,
      is_active: true,
      platform: getPlatformId('youtube'),
    };
  }

  // Build release_event array from eventSections
  const release_event: ReleaseEvent[] = [];

  // Map eventSections to release_event
  pkg.eventSections.forEach(section => {
    section.events.forEach(event => {
      // Determine which platform this event belongs to
      // For now, assign all events to the first enabled platform
      // You might want to add platform selection to eventSections in the UI
      let eventPlatformId: string;
      
      if (pkg.platforms.youtube) {
        eventPlatformId = getPlatformId('youtube');
      } else if (pkg.platforms.meta) {
        eventPlatformId = getPlatformId('meta');
      } else if (pkg.platforms.twitter) {
        eventPlatformId = getPlatformId('twitter');
      } else if (pkg.platforms.linkedin) {
        eventPlatformId = getPlatformId('linkedin');
      } else {
        console.warn('No platform enabled for events');
        return;
      }

      release_event.push({
        name: event.name,
        event_type: section.name, // Use section name as event_type
        is_active: event.enabled,
        platform: eventPlatformId,
      });
    });
  });

  // Build community_post (only for YouTube)
  let community_post: CommunityPost | undefined;
  
  if (pkg.platforms.youtube && pkg.youtubeContent.communityPosts > 0) {
    community_post = {
      number_of_posts: pkg.youtubeContent.communityPosts,
      description: pkg.youtubeContent.communityPostDescription || 
        'Engaging community posts with updates, polls, and exclusive content',
      platform: getPlatformId('youtube'),
    };
  }

  // Build l_band (only for YouTube)
  let l_band: LBand | undefined;
  
  if (pkg.platforms.youtube && pkg.youtubeContent.lBands > 0) {
    l_band = {
      number_of_posts: pkg.youtubeContent.lBands,
      description: pkg.youtubeContent.lBandDescription || 
        'Promotional L-Band graphics for video corners and branding',
      platform: getPlatformId('youtube'),
    };
  }

  // Build meta_feed array (for Meta and Twitter)
  const meta_feed: MetaFeed[] = [];

  // Meta platform feeds
  if (pkg.platforms.meta) {
    const metaPlatformId = getPlatformId('meta');

    if (pkg.metaContent.stories > 0) {
      meta_feed.push({
        number_of_story: pkg.metaContent.stories,
        description: pkg.metaContent.storyDescription || 
          'Daily Instagram/Facebook stories with BTS, updates, and interactive content',
        feed_type: 'story',
        platform: metaPlatformId,
      });
    }

    if (pkg.metaContent.feedPosts > 0) {
      meta_feed.push({
        number_of_story: pkg.metaContent.feedPosts,
        description: pkg.metaContent.feedDescription || 
          'High-quality feed posts with professional imagery and engaging captions',
        feed_type: 'feed',
        platform: metaPlatformId,
      });
    }

    if (pkg.metaContent.carousels > 0) {
      meta_feed.push({
        number_of_story: pkg.metaContent.carousels,
        description: pkg.metaContent.carouselDescription || 
          'Multi-image carousel posts showcasing different aspects of the production',
        feed_type: 'posts',
        platform: metaPlatformId,
      });
    }

    if (pkg.metaContent.reels > 0) {
      meta_feed.push({
        number_of_story: pkg.metaContent.reels,
        description: pkg.metaContent.reelDescription || 
          'Short-form video content optimized for Instagram Reels and Facebook',
        feed_type: 'reels',
        duration: pkg.metaContent.reelDuration || 30,
        platform: metaPlatformId,
      });
    }

    if (pkg.metaContent.threads > 0) {
      meta_feed.push({
        number_of_story: pkg.metaContent.threads,
        description: pkg.metaContent.threadDescription || 
          'Detailed threads for in-depth stories and announcements',
        feed_type: 'thread',
        platform: metaPlatformId,
      });
    }
  }

  // Twitter platform feeds
  if (pkg.platforms.twitter) {
    const twitterPlatformId = getPlatformId('twitter');

    if (pkg.twitterContent.tweets > 0) {
      meta_feed.push({
        number_of_story: pkg.twitterContent.tweets,
        description: pkg.twitterContent.tweetDescription || 
          'Regular tweets with updates, announcements, and engagement content',
        feed_type: 'regular_tweet',
        platform: twitterPlatformId,
      });
    }

    if (pkg.twitterContent.threads > 0) {
      meta_feed.push({
        number_of_story: pkg.twitterContent.threads,
        description: pkg.twitterContent.threadDescription || 
          'Detailed Twitter threads for in-depth stories and announcements',
        feed_type: 'twitter_threads',
        platform: twitterPlatformId,
      });
    }

    if (pkg.twitterContent.spaces > 0) {
      meta_feed.push({
        number_of_story: pkg.twitterContent.spaces,
        description: pkg.twitterContent.spaceDescription || 
          'Live audio conversations with cast, crew, and fans',
        feed_type: 'twitter_space',
        duration: pkg.twitterContent.spaceDuration,
        platform: twitterPlatformId,
      });
    }
  }

  // Build the payload
  const payload: CreatePackagePayload = {
    name: pkg.name,
    total_price: pkg.price,
    is_active: pkg.status === 'active',
    description: pkg.description,
    is_youtube_clip: pkg.platforms.youtube || false,
    total_post,
    release_event,
    meta_feed,
  };

  // Add optional fields only if they exist
  if (exclusive_interview) {
    payload.exclusive_interview = exclusive_interview;
  }

  if (community_post) {
    payload.community_post = community_post;
  }

  if (l_band) {
    payload.l_band = l_band;
  }

  console.log('✅ Transformed payload:', payload);
  return payload;
}

// ============================================
// BACKEND → FRONTEND TRANSFORMATION
// ============================================

/**
 * Transform backend PackageData to frontend Package
 */
export function transformResponseToPackage(data: PackageData): Package {
  console.log('🔄 Transforming response to package:', data.id);

  // Initialize default package structure
  const pkg: Package = {
    id: data.id,
    name: data.name,
    price: parseFloat(data.total_price),
    status: data.is_active ? 'active' : 'paused',
    description: data.description,
    platforms: {
      youtube: false,
      meta: false,
      twitter: false,
      linkedin: false,
    },
    youtubeContent: {
      enabled: false,
      totalCount: 0,
      onDemand: false,
      interviews: 0,
      lBands: 0,
      communityPosts: 0,
      description: '',
      interviewDescription: '',
      lBandDescription: '',
      communityPostDescription: '',
      minDuration: 40,
      maxDuration: 50,
      minCast: 20,
      maxCast: 30,
    },
    metaContent: {
      enabled: false,
      totalCount: 0,
      onDemand: false,
      stories: 0,
      feedPosts: 0,
      carousels: 0,
      reels: 0,
      threads: 0,
      reelDuration: 30,
      description: '',
      storyDescription: '',
      feedDescription: '',
      carouselDescription: '',
      reelDescription: '',
      threadDescription: '',
    },
    twitterContent: {
      enabled: false,
      totalCount: 0,
      onDemand: false,
      tweets: 0,
      threads: 0,
      spaces: 0,
      spaceDuration: 60,
      description: '',
      tweetDescription: '',
      threadDescription: '',
      spaceDescription: '',
    },
    linkedInContent: {
      enabled: false,
      totalCount: 0,
      onDemand: false,
      articles: 0,
      posts: 0,
      polls: 0,
      description: '',
      articleDescription: '',
      pollDescription: '',
    },
    eventSections: [],
    createdAt: data.created_at,
    updatedAt: data.created_at,
  };

  // Map platform codes to frontend types
  const platformCodeMap: Record<string, keyof typeof pkg.platforms> = {
    youtube: 'youtube',
    meta: 'meta',
    x: 'twitter',
    twitter: 'twitter',
    linkedin: 'linkedin',
  };

  // Process each platform
  Object.values(data.platforms).forEach(platformData => {
    const platformCode = platformData.platform_code.toLowerCase();
    const platformType = platformCodeMap[platformCode];

    if (!platformType) {
      console.warn(`Unknown platform code: ${platformCode}`);
      return;
    }

    // Enable platform
    pkg.platforms[platformType] = true;

    // Extract total posts
    if (platformData.total_posts && platformData.total_posts.length > 0) {
      const totalPost = platformData.total_posts[0];
      
      if (platformType === 'youtube') {
        pkg.youtubeContent.enabled = true;
        pkg.youtubeContent.totalCount = totalPost.number_of_posts;
        pkg.youtubeContent.onDemand = totalPost.per_demand || false;
      } else if (platformType === 'meta') {
        pkg.metaContent.enabled = true;
        pkg.metaContent.totalCount = totalPost.number_of_posts;
        pkg.metaContent.onDemand = totalPost.per_demand || false;
      } else if (platformType === 'twitter') {
        pkg.twitterContent.enabled = true;
        pkg.twitterContent.totalCount = totalPost.number_of_posts;
        pkg.twitterContent.onDemand = totalPost.per_demand || false;
      } else if (platformType === 'linkedin') {
        pkg.linkedInContent.enabled = true;
        pkg.linkedInContent.totalCount = totalPost.number_of_posts;
        pkg.linkedInContent.onDemand = totalPost.per_demand || false;
      }
    }

    // Extract exclusive_interview (YouTube only)
    if (platformType === 'youtube' && platformData.exclusive_interview) {
      const interview = platformData.exclusive_interview;
      pkg.youtubeContent.interviews = interview.number_of_interview;
      pkg.youtubeContent.interviewDescription = interview.description;
      pkg.youtubeContent.minDuration = interview.min_duration;
      pkg.youtubeContent.maxDuration = interview.max_duration;
      pkg.youtubeContent.minCast = interview.min_cast;
      pkg.youtubeContent.maxCast = interview.max_cast;
    }

    // Extract community_post (YouTube only)
    if (platformType === 'youtube' && platformData.community_post) {
      pkg.youtubeContent.communityPosts = platformData.community_post.number_of_posts;
      pkg.youtubeContent.communityPostDescription = platformData.community_post.description;
    }

    // Extract l_band (YouTube only)
    if (platformType === 'youtube' && platformData.l_band) {
      pkg.youtubeContent.lBands = platformData.l_band.number_of_posts;
      pkg.youtubeContent.lBandDescription = platformData.l_band.description;
    }

    // Extract meta_feeds
    if (platformData.meta_feeds && Object.keys(platformData.meta_feeds).length > 0) {
      Object.entries(platformData.meta_feeds).forEach(([feedType, feeds]) => {
        if (!Array.isArray(feeds) || feeds.length === 0) return;

        const feed = feeds[0];

        if (platformType === 'meta') {
          switch (feedType.toLowerCase()) {
            case 'story':
              pkg.metaContent.stories = feed.number_of_story;
              pkg.metaContent.storyDescription = feed.description;
              break;
            case 'feed':
              pkg.metaContent.feedPosts = feed.number_of_story;
              pkg.metaContent.feedDescription = feed.description;
              break;
            case 'posts':
              pkg.metaContent.carousels = feed.number_of_story;
              pkg.metaContent.carouselDescription = feed.description;
              break;
            case 'reels':
              pkg.metaContent.reels = feed.number_of_story;
              pkg.metaContent.reelDescription = feed.description;
              pkg.metaContent.reelDuration = feed.duration || 30;
              break;
            case 'thread':
              pkg.metaContent.threads = feed.number_of_story;
              pkg.metaContent.threadDescription = feed.description;
              break;
          }
        } else if (platformType === 'twitter') {
          switch (feedType.toLowerCase()) {
            case 'regular_tweet':
              pkg.twitterContent.tweets = feed.number_of_story;
              pkg.twitterContent.tweetDescription = feed.description;
              break;
            case 'twitter_threads':
              pkg.twitterContent.threads = feed.number_of_story;
              pkg.twitterContent.threadDescription = feed.description;
              break;
            case 'twitter_space':
              pkg.twitterContent.spaces = feed.number_of_story;
              pkg.twitterContent.spaceDescription = feed.description;
              pkg.twitterContent.spaceDuration = feed.duration || 60;
              break;
          }
        }
      });
    }

    // Extract release_events and rebuild eventSections
    if (platformData.release_events && Object.keys(platformData.release_events).length > 0) {
      Object.entries(platformData.release_events).forEach(([eventType, events]) => {
        if (!Array.isArray(events)) return;

        // Find or create section
        let section = pkg.eventSections.find(s => s.name === eventType);
        if (!section) {
          section = {
            id: `section-${Date.now()}-${Math.random()}`,
            name: eventType,
            events: [],
          };
          pkg.eventSections.push(section);
        }

        // Add events to section
        events.forEach(event => {
          section!.events.push({
            id: event.id,
            name: event.name,
            enabled: event.is_active,
          });
        });
      });
    }
  });

  console.log('✅ Transformed package:', pkg);
  return pkg;
}