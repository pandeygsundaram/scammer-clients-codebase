'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  FiYoutube, 
  FiInstagram, 
  FiFacebook,
  FiTwitter,
  FiCheckCircle,
  FiTrendingUp,
  FiTrendingDown
} from 'react-icons/fi';
import { AddPlatformDialog } from './AddPlatformDialog';

interface PlatformMetric {
  label: string;
  value: string | number;
change?: string;
  isPositive?: boolean;
}

interface PlatformData {
  id: string;
  name: string;
  icon: React.ReactNode;
  handle: string;
  engagement: string;
  metrics: PlatformMetric[];
}

interface EventItem {
  id: string;
  name: string;
  enabled: boolean;
}

interface EventSection {
  id: string;
  name: string;
  events: EventItem[];
}

const samplePlatforms: PlatformData[] = [
  {
    id: 'youtube',
    name: 'YouTube',
    icon: <FiYoutube className="w-5 h-5 text-red-600" />,
    handle: '@TV9Kannada',
    engagement: '4.5%',
    metrics: [
      { label: 'Subscribers', value: '5.20M', change: '3.2%', isPositive: true },
      { label: '28d Views', value: '48.50M' },
      { label: 'Watch Time', value: '2.85Mh' },
      { label: 'Avg Views', value: '285K' },
      { label: 'Frequency', value: '15-20 videos/day' },
      { label: 'Avg Length', value: '8:45' },
      { label: 'Top Video Views', value: '4.20M' },
    ]
  },
  {
    id: 'instagram',
    name: 'Instagram',
    icon: <FiInstagram className="w-5 h-5 text-pink-600" />,
    handle: '@tv9kannada',
    engagement: '3.2%',
    metrics: [
      { label: 'Followers', value: '890K', change: '-2.8%', isPositive: false },
      { label: '28d Reach', value: '5.20M' },
      { label: 'Impressions', value: '12.40M' },
      { label: 'Engagement', value: '3.2%' },
      { label: 'Stories', value: '145K' },
      { label: 'Reels', value: '380K' },
      { label: 'Posts/Wk', value: '35' },
      { label: 'Visits', value: '285K' },
    ]
  },
  {
    id: 'facebook',
    name: 'Facebook',
    icon: <FiFacebook className="w-5 h-5 text-blue-600" />,
    handle: '@TV9Kannada',
    engagement: '2.8%',
    metrics: [
      { label: 'Followers', value: '3.10M', change: '2.1%', isPositive: true },
      { label: 'Page Views', value: '1.85M' },
      { label: '28d Reach', value: '8.90M' },
      { label: 'Engagement', value: '2.45M' },
    ]
  },
  {
    id: 'threads',
    name: 'Threads',
    icon: <FiTwitter className="w-5 h-5 text-gray-900" />,
    handle: '@tv9kannada',
    engagement: '--',
    metrics: [
      { label: 'Data Integration in progress', value: '' }
    ]
  },
];

const sampleEvents: EventSection[] = [
  {
    id: 'pre-release',
    name: 'Pre-Release',
    events: [
      { id: 'film-title', name: 'Film Title Reveal Coverage', enabled: true },
      { id: 'cast-crew', name: 'Cast & Crew Interviews', enabled: true },
      { id: 'music-launch', name: 'Music Launch Event Coverage', enabled: true },
      { id: 'press-conference', name: 'Press Conference Live Streaming', enabled: true },
      { id: 'trailer-launch', name: 'Trailer Launch Special Segment', enabled: true },
    ]
  },
  {
    id: 'release-day',
    name: 'Release Day',
    events: [
      { id: 'first-show', name: '1st Day 1st Show Coverage', enabled: true },
      { id: 'theatre-visit', name: 'Theatre Visit Live', enabled: true },
      { id: 'audience-reaction', name: 'Audience Reaction Compilation', enabled: true },
      { id: 'celebrity-support', name: 'Celebrity Support Coverage', enabled: true },
    ]
  },
  {
    id: 'post-release',
    name: 'Post-Release',
    events: [
      { id: 'success-meet', name: 'Success Meet Coverage', enabled: true },
      { id: 'box-office', name: 'Box Office Updates', enabled: true },
      { id: 'panel-discussion', name: 'Panel Discussion with Team', enabled: true },
      { id: 'review-roundup', name: 'Review Round-up', enabled: true },
    ]
  },
];

export default function OverviewPage() {
  const [platforms, setPlatforms] = useState<PlatformData[]>(samplePlatforms);
  const [addPlatformOpen, setAddPlatformOpen] = useState(false);

  const handleAddPlatform = (platformType: string, handle: string) => {
    console.log('Adding platform:', platformType, handle);
    // Add platform logic here
  };

  const renderMetricChange = (change?: string, isPositive?: boolean) => {
    if (!change) return null;
    
    const Icon = isPositive ? FiTrendingUp : FiTrendingDown;
    const colorClass = isPositive ? 'text-green-600' : 'text-red-600';
    
    return (
      <span className={`flex items-center gap-1 text-xs ${colorClass}`}>
        <Icon className="w-3 h-3" />
        {change}
      </span>
    );
  };

  return (
    <div className="w-full h-full overflow-y-auto bg-background">
      {/* Recent Work Section */}
      <div className="border-b border-border bg-card">
        <div className="max-w-[1400px] mx-auto px-6 py-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <FiYoutube className="w-5 h-5 text-primary" />
              </div>
              <h2 className="text-xl font-bold text-foreground">Recent Work</h2>
            </div>
            <Button variant="link" className="text-primary">
              View All
            </Button>
          </div>
          {/* Add recent work items here if needed */}
        </div>
      </div>

      {/* Platform Performance Section */}
      <div className="max-w-[1400px] mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-50 rounded-lg">
              <FiTrendingUp className="w-5 h-5 text-blue-600" />
            </div>
            <h2 className="text-xl font-bold text-foreground">Platform Performance</h2>
          </div>
          <Button 
            onClick={() => setAddPlatformOpen(true)}
            className="gap-2"
          >
            <span>+</span>
            Add Platform
          </Button>
        </div>

        {/* Platform Cards Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {platforms.map((platform) => (
            <div 
              key={platform.id}
              className="bg-card rounded-xl border border-border p-6 hover:shadow-md transition-shadow"
            >
              {/* Platform Header */}
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-muted rounded-lg">
                    {platform.icon}
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground">{platform.name}</h3>
                    <p className="text-sm text-muted-foreground">{platform.handle}</p>
                  </div>
                </div>
                <Badge variant="outline" className="text-xs">
                  <span className="text-muted-foreground">ENGAGEMENT</span>
                  <span className="ml-2 font-bold text-foreground">{platform.engagement}</span>
                </Badge>
              </div>

              {/* Metrics Grid */}
              <div className="grid grid-cols-2 gap-4">
                {platform.metrics.map((metric, idx) => (
                  metric.value ? (
                    <div key={idx} className="space-y-1">
                      <p className="text-xs text-muted-foreground">{metric.label}</p>
                      <div className="flex items-center gap-2">
                        <p className="text-lg font-bold text-foreground">{metric.value}</p>
                        {renderMetricChange(metric.change, metric.isPositive)}
                      </div>
                    </div>
                  ) : (
                    <div key={idx} className="col-span-2 text-center py-4">
                      <p className="text-sm text-muted-foreground">{metric.label}</p>
                    </div>
                  )
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Events Section */}
        <div className="mt-12">
          {sampleEvents.map((section) => (
            <div key={section.id} className="mb-8">
              <h3 className="text-lg font-bold text-foreground mb-4">{section.name}</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {section.events.map((event) => (
                  <div 
                    key={event.id}
                    className="flex items-center gap-3 p-4 bg-card rounded-lg border border-border"
                  >
                    <FiCheckCircle className={`w-5 h-5 shrink-0 ${event.enabled ? 'text-green-600' : 'text-muted-foreground'}`} />
                    <span className="text-sm text-foreground">{event.name}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Add Platform Dialog */}
      <AddPlatformDialog
        open={addPlatformOpen}
        onOpenChange={setAddPlatformOpen}
        onAdd={handleAddPlatform}
      />
    </div>
  );
}