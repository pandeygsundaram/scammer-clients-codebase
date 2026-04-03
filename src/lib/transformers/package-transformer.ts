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

export function transformPackageToPayload(
  pkg: Omit<Package, 'id' | 'createdAt' | 'updatedAt'>,
  platforms: Platform[]
): CreatePackagePayload {
  console.log('🔄 Transforming package to payload:', pkg.name);
  console.log('📋 Available platforms:', platforms);

  /**
   * Find a platform ID by code.
   * Supports both Platform shapes:
   *   - { platform_code, platform_name }  from /platform-list/
   *   - { code, name }                    from normalised socialmedia objects
   * Returns undefined (does not throw) if not found — callers skip gracefully.
   */
  const getPlatformId = (platformCode: string): string | undefined => {
    const needle = platformCode.toLowerCase();

    const platform = platforms.find(p => {
      // Normalise whatever fields are present
      const code = (p.platform_code || (p as any).code || '').toLowerCase();
      const name = (p.platform_name || (p as any).name || '').toLowerCase();

      // twitter ↔ x alias
      if (needle === 'twitter') return code === 'x' || code === 'twitter' || name === 'x' || name === 'twitter';
      if (needle === 'x')       return code === 'x' || code === 'twitter' || name === 'x' || name === 'twitter';

      return code === needle || name === needle;
    });

    if (!platform) {
      console.warn(`⚠️ Platform not found: ${platformCode}. Available:`, platforms.map(p => p.platform_code || (p as any).code));
      return undefined;
    }

    console.log(`✅ Found platform ${platformCode}: ${platform.id}`);
    return platform.id;
  };

  // ── total_post ────────────────────────────────────────────────────────────
  const total_post: TotalPost[] = [];

  if (pkg.platforms.youtube) {
    const pid = getPlatformId('youtube');
    if (pid) {
      total_post.push({
        number_of_posts: pkg.youtubeContent.totalCount,
        platform: pid,
        is_unlimited: pkg.youtubeContent.onDemand,
        per_demand: pkg.youtubeContent.onDemand,
      });
    }
  }

  if (pkg.platforms.meta) {
    const pid = getPlatformId('meta');
    if (pid) {
      total_post.push({
        number_of_posts: pkg.metaContent.totalCount,
        platform: pid,
        per_demand: pkg.metaContent.onDemand,
      });
    }
  }

  if (pkg.platforms.twitter) {
    const pid = getPlatformId('twitter');
    if (pid) {
      total_post.push({
        number_of_posts: pkg.twitterContent.totalCount,
        platform: pid,
        per_demand: pkg.twitterContent.onDemand,
      });
    }
  }

  if (pkg.platforms.linkedin) {
    const pid = getPlatformId('linkedin');
    if (pid) {
      total_post.push({
        number_of_posts: pkg.linkedInContent.totalCount,
        platform: pid,
        per_demand: pkg.linkedInContent.onDemand,
      });
    }
  }

  // ── exclusive_interview ───────────────────────────────────────────────────
  let exclusive_interview: ExclusiveInterview | undefined;
  if (pkg.platforms.youtube && pkg.youtubeContent.interviews > 0) {
    const pid = getPlatformId('youtube');
    if (pid) {
      exclusive_interview = {
        description: pkg.youtubeContent.interviewDescription ||
          'In-depth interviews with cast and crew, behind-the-scenes insights',
        min_duration: pkg.youtubeContent.minDuration || 40,
        max_duration: pkg.youtubeContent.maxDuration || 50,
        min_cast: pkg.youtubeContent.minCast || 5,
        max_cast: pkg.youtubeContent.maxCast || 10,
        number_of_interview: pkg.youtubeContent.interviews,
        is_active: true,
        platform: pid,
      };
    }
  }

  // ── release_event ─────────────────────────────────────────────────────────
  const release_event: ReleaseEvent[] = [];

  pkg.eventSections.forEach(section => {
    // Use first available enabled platform for all events
    const eventPlatformId =
      (pkg.platforms.youtube  && getPlatformId('youtube'))  ||
      (pkg.platforms.meta     && getPlatformId('meta'))     ||
      (pkg.platforms.twitter  && getPlatformId('twitter'))  ||
      (pkg.platforms.linkedin && getPlatformId('linkedin')) ||
      undefined;

    if (!eventPlatformId) {
      console.warn('⚠️ No platform ID available for events, skipping section:', section.name);
      return;
    }

    section.events.forEach(event => {
      release_event.push({
        name: event.name,
        event_type: section.name,
        is_active: event.enabled,
        platform: eventPlatformId,
      });
    });
  });

  // ── community_post ────────────────────────────────────────────────────────
  let community_post: CommunityPost | undefined;
  if (pkg.platforms.youtube && pkg.youtubeContent.communityPosts > 0) {
    const pid = getPlatformId('youtube');
    if (pid) {
      community_post = {
        number_of_posts: pkg.youtubeContent.communityPosts,
        description: pkg.youtubeContent.communityPostDescription ||
          'Engaging community posts with updates, polls, and exclusive content',
        platform: pid,
      };
    }
  }

  // ── l_band ────────────────────────────────────────────────────────────────
  let l_band: LBand | undefined;
  if (pkg.platforms.youtube && pkg.youtubeContent.lBands > 0) {
    const pid = getPlatformId('youtube');
    if (pid) {
      l_band = {
        number_of_posts: pkg.youtubeContent.lBands,
        description: pkg.youtubeContent.lBandDescription ||
          'Promotional L-Band graphics for video corners and branding',
        platform: pid,
      };
    }
  }

  // ── meta_feed ─────────────────────────────────────────────────────────────
  const meta_feed: MetaFeed[] = [];

  if (pkg.platforms.meta) {
    const metaPid = getPlatformId('meta');
    if (metaPid) {
      if (pkg.metaContent.stories > 0) {
        meta_feed.push({ number_of_story: pkg.metaContent.stories, description: pkg.metaContent.storyDescription || 'Daily Instagram/Facebook stories with BTS, updates, and interactive content', feed_type: 'story', platform: metaPid });
      }
      if (pkg.metaContent.feedPosts > 0) {
        meta_feed.push({ number_of_story: pkg.metaContent.feedPosts, description: pkg.metaContent.feedDescription || 'High-quality feed posts with professional imagery and engaging captions', feed_type: 'feed', platform: metaPid });
      }
      if (pkg.metaContent.carousels > 0) {
        meta_feed.push({ number_of_story: pkg.metaContent.carousels, description: pkg.metaContent.carouselDescription || 'Multi-image carousel posts showcasing different aspects of the production', feed_type: 'posts', platform: metaPid });
      }
      if (pkg.metaContent.reels > 0) {
        meta_feed.push({ number_of_story: pkg.metaContent.reels, description: pkg.metaContent.reelDescription || 'Short-form video content optimized for Instagram Reels and Facebook', feed_type: 'reels', duration: pkg.metaContent.reelDuration || 30, platform: metaPid });
      }
      if (pkg.metaContent.threads > 0) {
        meta_feed.push({ number_of_story: pkg.metaContent.threads, description: pkg.metaContent.threadDescription || 'Detailed threads for in-depth stories and announcements', feed_type: 'thread', platform: metaPid });
      }
    }
  }

  if (pkg.platforms.twitter) {
    const twitterPid = getPlatformId('twitter');
    if (twitterPid) {
      if (pkg.twitterContent.tweets > 0) {
        meta_feed.push({ number_of_story: pkg.twitterContent.tweets, description: pkg.twitterContent.tweetDescription || 'Regular tweets with updates, announcements, and engagement content', feed_type: 'regular_tweet', platform: twitterPid });
      }
      if (pkg.twitterContent.threads > 0) {
        meta_feed.push({ number_of_story: pkg.twitterContent.threads, description: pkg.twitterContent.threadDescription || 'Detailed Twitter threads for in-depth stories and announcements', feed_type: 'twitter_threads', platform: twitterPid });
      }
      if (pkg.twitterContent.spaces > 0) {
        meta_feed.push({ number_of_story: pkg.twitterContent.spaces, description: pkg.twitterContent.spaceDescription || 'Live audio conversations with cast, crew, and fans', feed_type: 'twitter_space', duration: pkg.twitterContent.spaceDuration, platform: twitterPid });
      }
    }
  }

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

  if (exclusive_interview) payload.exclusive_interview = exclusive_interview;
  if (community_post)      payload.community_post = community_post;
  if (l_band)              payload.l_band = l_band;

  console.log('✅ Transformed payload:', payload);
  return payload;
}

// ============================================
// BACKEND → FRONTEND TRANSFORMATION
// ============================================

export function transformResponseToPackage(data: PackageData): Package {
  console.log('🔄 Transforming response to package:', data.id);

  const pkg: Package = {
    id: data.id,
    name: data.name,
    price: parseFloat(data.total_price),
    status: data.is_active ? 'active' : 'paused',
    description: data.description,
    platforms: { youtube: false, meta: false, twitter: false, linkedin: false },
    youtubeContent: {
      enabled: false, totalCount: 0, onDemand: false,
      interviews: 0, lBands: 0, communityPosts: 0,
      description: '', interviewDescription: '', lBandDescription: '', communityPostDescription: '',
      minDuration: 40, maxDuration: 50, minCast: 5, maxCast: 10,
    },
    metaContent: {
      enabled: false, totalCount: 0, onDemand: false,
      stories: 0, feedPosts: 0, carousels: 0, reels: 0, threads: 0, reelDuration: 30,
      description: '', storyDescription: '', feedDescription: '', carouselDescription: '', reelDescription: '', threadDescription: '',
    },
    twitterContent: {
      enabled: false, totalCount: 0, onDemand: false,
      tweets: 0, threads: 0, spaces: 0, spaceDuration: 60,
      description: '', tweetDescription: '', threadDescription: '', spaceDescription: '',
    },
    linkedInContent: {
      enabled: false, totalCount: 0, onDemand: false,
      articles: 0, posts: 0, polls: 0,
      description: '', articleDescription: '', pollDescription: '',
    },
    eventSections: [],
    createdAt: data.created_at,
    updatedAt: data.created_at,
  };

  const platformCodeMap: Record<string, keyof typeof pkg.platforms> = {
    youtube: 'youtube', meta: 'meta',
    x: 'twitter', twitter: 'twitter', linkedin: 'linkedin',
  };

  Object.values(data.platforms).forEach(platformData => {
    const platformCode = platformData.platform_code.toLowerCase();
    const platformType = platformCodeMap[platformCode];
    if (!platformType) { console.warn(`Unknown platform code: ${platformCode}`); return; }

    pkg.platforms[platformType] = true;

    if (platformData.total_posts?.length > 0) {
      const tp = platformData.total_posts[0];
      if (platformType === 'youtube')  { pkg.youtubeContent.enabled = true;  pkg.youtubeContent.totalCount = tp.number_of_posts;  pkg.youtubeContent.onDemand = tp.per_demand || false; }
      if (platformType === 'meta')     { pkg.metaContent.enabled = true;     pkg.metaContent.totalCount = tp.number_of_posts;     pkg.metaContent.onDemand = tp.per_demand || false; }
      if (platformType === 'twitter')  { pkg.twitterContent.enabled = true;  pkg.twitterContent.totalCount = tp.number_of_posts;  pkg.twitterContent.onDemand = tp.per_demand || false; }
      if (platformType === 'linkedin') { pkg.linkedInContent.enabled = true; pkg.linkedInContent.totalCount = tp.number_of_posts; pkg.linkedInContent.onDemand = tp.per_demand || false; }
    }

    if (platformType === 'youtube' && platformData.exclusive_interview) {
      const iv = platformData.exclusive_interview;
      pkg.youtubeContent.interviews = iv.number_of_interview;
      pkg.youtubeContent.interviewDescription = iv.description;
      pkg.youtubeContent.minDuration = iv.min_duration;
      pkg.youtubeContent.maxDuration = iv.max_duration;
      pkg.youtubeContent.minCast = iv.min_cast;
      pkg.youtubeContent.maxCast = iv.max_cast;
    }

    if (platformType === 'youtube' && platformData.community_post) {
      pkg.youtubeContent.communityPosts = platformData.community_post.number_of_posts;
      pkg.youtubeContent.communityPostDescription = platformData.community_post.description;
    }

    if (platformType === 'youtube' && platformData.l_band) {
      pkg.youtubeContent.lBands = platformData.l_band.number_of_posts;
      pkg.youtubeContent.lBandDescription = platformData.l_band.description;
    }

    if (platformData.meta_feeds && Object.keys(platformData.meta_feeds).length > 0) {
      Object.entries(platformData.meta_feeds).forEach(([feedType, feeds]) => {
        if (!Array.isArray(feeds) || feeds.length === 0) return;
        const feed = feeds[0];

        if (platformType === 'meta') {
          switch (feedType.toLowerCase()) {
            case 'story':   pkg.metaContent.stories = feed.number_of_story;   pkg.metaContent.storyDescription = feed.description; break;
            case 'feed':    pkg.metaContent.feedPosts = feed.number_of_story;  pkg.metaContent.feedDescription = feed.description; break;
            case 'posts':   pkg.metaContent.carousels = feed.number_of_story;  pkg.metaContent.carouselDescription = feed.description; break;
            case 'reels':   pkg.metaContent.reels = feed.number_of_story; pkg.metaContent.reelDescription = feed.description; pkg.metaContent.reelDuration = feed.duration || 30; break;
            case 'thread':  pkg.metaContent.threads = feed.number_of_story;   pkg.metaContent.threadDescription = feed.description; break;
          }
        } else if (platformType === 'twitter') {
          switch (feedType.toLowerCase()) {
            case 'regular_tweet':    pkg.twitterContent.tweets = feed.number_of_story;  pkg.twitterContent.tweetDescription = feed.description; break;
            case 'twitter_threads':  pkg.twitterContent.threads = feed.number_of_story; pkg.twitterContent.threadDescription = feed.description; break;
            case 'twitter_space':    pkg.twitterContent.spaces = feed.number_of_story;  pkg.twitterContent.spaceDescription = feed.description; pkg.twitterContent.spaceDuration = feed.duration || 60; break;
          }
        }
      });
    }

    if (platformData.release_events && Object.keys(platformData.release_events).length > 0) {
      Object.entries(platformData.release_events).forEach(([eventType, events]) => {
        if (!Array.isArray(events)) return;
        let section = pkg.eventSections.find(s => s.name === eventType);
        if (!section) {
          section = { id: `section-${Date.now()}-${Math.random()}`, name: eventType, events: [] };
          pkg.eventSections.push(section);
        }
        events.forEach(event => {
          section!.events.push({ id: event.id, name: event.name, enabled: event.is_active });
        });
      });
    }
  });

  console.log('✅ Transformed package:', pkg);
  return pkg;
}
