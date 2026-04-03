// ─────────────────────────────────────────────
// src/app/script/[id]/paid-ads/data/mockAds.ts
// ─────────────────────────────────────────────

import { AdPackage } from '../types/ads';

export const mockAdPackages: AdPackage[] = [
  // ── Search ─────────────────────────────────
  {
    id: 's1',
    title: 'Google Search Premiere',
    description: 'Dominate search results with top-of-page placement for high-intent movie queries across the Google Search network.',
    platform: 'Google', category: 'Search', adType: 'Search Ad', pricingModel: 'CPC',
    baseRate: 12, durationOptions: [7, 14, 30], regions: ['India', 'Global'],
    languages: ['Hindi', 'English'],
    metrics: [
      { name: 'Clicks', value: 5000, unit: 'Clicks' },
      { name: 'Impressions', value: 100000, unit: 'Impressions' },
    ],
    badges: ['Popular', 'Best ROI'], offer: '20% off on 30-day plan', agency: 'AdVantage Media',
  },
  {
    id: 's2',
    title: 'Google Display Network',
    description: 'Reach audiences across 2M+ websites with visually rich banner ads tailored for entertainment.',
    platform: 'Google', category: 'Search', adType: 'Display Ad', pricingModel: 'CPM',
    baseRate: 80, durationOptions: [7, 14, 30], regions: ['India', 'Metro'],
    languages: ['English', 'Hindi', 'Tamil'],
    metrics: [
      { name: 'Impressions', value: 500000, unit: 'Impressions' },
      { name: 'Clicks', value: 2000, unit: 'Clicks' },
    ],
    badges: ['High Reach'], agency: 'DigitalPulse',
  },
  {
    id: 's3',
    title: 'Apple Search Ads Advanced',
    description: 'Capture high-value iOS users searching on the App Store with precision targeting.',
    platform: 'Apple', category: 'Search', adType: 'App Install', pricingModel: 'CPC',
    baseRate: 35, durationOptions: [7, 14, 30], regions: ['India', 'Global'],
    languages: ['English'],
    metrics: [
      { name: 'Installs', value: 1000, unit: 'Installs' },
      { name: 'Clicks', value: 3000, unit: 'Clicks' },
    ],
    badges: ['Premium'], agency: 'AppBoost Agency',
  },
  {
    id: 's4',
    title: 'Google Performance Max',
    description: 'AI-optimised campaigns running across all Google channels — Search, Display, YouTube, Maps, and more.',
    platform: 'Google', category: 'Search', adType: 'Performance Max', pricingModel: 'CPA',
    baseRate: 200, durationOptions: [14, 30], regions: ['India', 'Global', 'Metro'],
    languages: ['Hindi', 'English', 'Tamil', 'Telugu'],
    metrics: [
      { name: 'Conversions', value: 500, unit: 'Conversions' },
      { name: 'Impressions', value: 1000000, unit: 'Impressions' },
    ],
    badges: ['Best ROI', 'AI Powered'], offer: 'Free setup worth ₹5,000', agency: 'AdVantage Media',
  },

  // ── Social ─────────────────────────────────
  {
    id: 'so1',
    title: 'Meta Reels Burst Campaign',
    description: 'Short-form vertical video ads served in Instagram & Facebook Reels for maximum organic-feel engagement.',
    platform: 'Meta', category: 'Social', adType: 'Reels Ad', pricingModel: 'CPE',
    baseRate: 1, durationOptions: [7, 14, 30], regions: ['India', 'Tier-1', 'Metro'],
    languages: ['Hindi', 'English'],
    metrics: [
      { name: 'Views', value: 100000, unit: 'Views' },
      { name: 'Likes', value: 5000, unit: 'Likes' },
      { name: 'Shares', value: 1000, unit: 'Shares' },
    ],
    badges: ['Popular', 'Trending'], offer: '10% bonus reach', agency: 'SocialCraft Studios',
  },
  {
    id: 'so2',
    title: 'YouTube In-Stream Skippable',
    description: 'Pre-roll and mid-roll skippable ads on YouTube. Pay only for 30-second views or full watches.',
    platform: 'YouTube', category: 'Social', adType: 'In-Stream', pricingModel: 'CPV',
    baseRate: 0.5, durationOptions: [7, 14, 30], regions: ['India', 'Global'],
    languages: ['Hindi', 'English', 'Tamil'],
    metrics: [
      { name: 'Views', value: 200000, unit: 'Views' },
      { name: 'Subscribers', value: 500, unit: 'Subscribers' },
    ],
    badges: ['Best ROI'], agency: 'ViewBoost Media',
  },
  {
    id: 'so3',
    title: 'Meta Feed + Story Bundle',
    description: 'Combined feed and story placements on Facebook and Instagram for maximum top-of-funnel awareness.',
    platform: 'Meta', category: 'Social', adType: 'Feed + Story', pricingModel: 'CPM',
    baseRate: 120, durationOptions: [7, 14, 30], regions: ['India', 'Tier-2'],
    languages: ['Hindi', 'English', 'Marathi'],
    metrics: [
      { name: 'Impressions', value: 300000, unit: 'Impressions' },
      { name: 'Likes', value: 8000, unit: 'Likes' },
    ],
    badges: ['High Reach'], agency: 'SocialCraft Studios',
  },
  {
    id: 'so4',
    title: 'YouTube Shorts Blitz',
    description: 'Full-screen vertical ads on YouTube Shorts — the fastest-growing format for Gen Z audiences.',
    platform: 'YouTube', category: 'Social', adType: 'Shorts Ad', pricingModel: 'CPE',
    baseRate: 0.8, durationOptions: [7, 14], regions: ['India', 'Metro'],
    languages: ['Hindi', 'English'],
    metrics: [
      { name: 'Views', value: 500000, unit: 'Views' },
      { name: 'Subscribers', value: 2000, unit: 'Subscribers' },
      { name: 'Likes', value: 10000, unit: 'Likes' },
    ],
    badges: ['Trending', 'Popular'], offer: 'Free thumbnail A/B test', agency: 'ViewBoost Media',
  },

  // ── Misc ───────────────────────────────────
  {
    id: 'm1',
    title: 'Premium Email Newsletter',
    description: 'Dedicated email blast to 500K+ verified movie enthusiasts and entertainment subscribers.',
    platform: 'Email', category: 'Misc', adType: 'Newsletter', pricingModel: 'CPE',
    baseRate: 0.15, durationOptions: [7, 14, 30], regions: ['India', 'Global'],
    languages: ['English', 'Hindi'],
    metrics: [
      { name: 'Email Sends', value: 100000, unit: 'Emails' },
      { name: 'Opens', value: 30000, unit: 'Opens' },
    ],
    badges: ['High Engagement'], agency: 'InboxPros',
  },
  {
    id: 'm2',
    title: 'WhatsApp Broadcast Campaign',
    description: 'Direct-to-consumer WhatsApp messages with rich media — images, video clips, and interactive CTA buttons.',
    platform: 'WhatsApp', category: 'Misc', adType: 'Broadcast', pricingModel: 'CPE',
    baseRate: 0.35, durationOptions: [7, 14], regions: ['India', 'Tier-1', 'Tier-2'],
    languages: ['Hindi', 'English', 'Tamil', 'Telugu'],
    metrics: [
      { name: 'Marketing Conversations', value: 50000, unit: 'Conversations' },
      { name: 'Media Messages', value: 20000, unit: 'Messages' },
    ],
    badges: ['Popular', 'High Open Rate'], offer: 'Free template design', agency: 'ChatReach India',
  },
  {
    id: 'm3',
    title: 'Mobile In-App Display',
    description: 'Banner and interstitial ads inside top entertainment and gaming apps on Android and iOS.',
    platform: 'Mobile', category: 'Misc', adType: 'In-App', pricingModel: 'CPI',
    baseRate: 45, durationOptions: [7, 14, 30], regions: ['India', 'Metro', 'Tier-1'],
    languages: ['Hindi', 'English'],
    metrics: [
      { name: 'Installs', value: 2000, unit: 'Installs' },
      { name: 'Impressions', value: 400000, unit: 'Impressions' },
    ],
    badges: ['Best ROI'], agency: 'MobileFirst Ads',
  },
  {
    id: 'm4',
    title: 'Programmatic Display Network',
    description: 'Real-time bidding on premium publisher inventory across entertainment, news, and lifestyle websites.',
    platform: 'Display', category: 'Misc', adType: 'Programmatic', pricingModel: 'CPM',
    baseRate: 60, durationOptions: [14, 30], regions: ['India', 'Global'],
    languages: ['English', 'Hindi', 'Tamil'],
    metrics: [
      { name: 'Impressions', value: 1000000, unit: 'Impressions' },
      { name: 'Clicks', value: 5000, unit: 'Clicks' },
    ],
    badges: ['High Reach', 'AI Powered'], offer: '15% off first campaign', agency: 'ProgAds Network',
  },
];
