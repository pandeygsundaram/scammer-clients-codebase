'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Plus, Trash2, Edit2, Loader2 } from 'lucide-react';
import {
  FiYoutube,
  FiFacebook,
  FiInstagram,
  FiTwitter,
  FiLinkedin,
} from 'react-icons/fi';
import { AddPlatformDialog } from './AddPlatformDialog';
import { EditPlatformDialog } from './EditPlatformDialog';
import { useToast } from '@/hooks/use-toast';
import {
  getAccountProfile,
  deleteAccountPlatform,
  AccountPlatform,
  ProfileData,
} from '@/lib/api/social-media';

const platformIcons: Record<string, React.ReactNode> = {
  youtube: <FiYoutube className="w-5 h-5 text-red-600" />,
  meta: <FiFacebook className="w-5 h-5 text-blue-600" />,
  x: <FiTwitter className="w-5 h-5 text-black" />,
  twitter: <FiTwitter className="w-5 h-5 text-black" />,
  linkedin: <FiLinkedin className="w-5 h-5 text-blue-700" />,
};

const platformColors: Record<string, string> = {
  youtube: 'bg-red-50 border-red-200',
  meta: 'bg-blue-50 border-blue-200',
  x: 'bg-gray-50 border-gray-200',
  twitter: 'bg-gray-50 border-gray-200',
  linkedin: 'bg-blue-50 border-blue-200',
};

export default function OverviewPage() {
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [selectedPlatform, setSelectedPlatform] = useState<AccountPlatform | null>(null);
  
  const { toast } = useToast();

  // Load profile data
  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      setIsLoading(true);
      const response = await getAccountProfile();
      setProfile(response.data);
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to load profile',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeletePlatform = async (platform: AccountPlatform) => {
    if (!confirm(`Are you sure you want to remove ${platform.socialmedia.name}?`)) {
      return;
    }

    try {
      await deleteAccountPlatform(platform.id);
      toast({
        title: 'Platform removed',
        description: `${platform.socialmedia.name} has been removed successfully.`,
      });
      loadProfile(); // Reload profile to get updated data
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to remove platform',
        variant: 'destructive',
      });
    }
  };

  const handleEditPlatform = (platform: AccountPlatform) => {
    setSelectedPlatform(platform);
    setEditDialogOpen(true);
  };

  const formatViews = (views: string) => {
    // Handle different formats: "15", "12M", "1.5K", etc.
    if (views.endsWith('M')) {
      return `${views} views`;
    } else if (views.endsWith('K')) {
      return `${views} views`;
    } else if (views.endsWith('B')) {
      return `${views} views`;
    } else {
      const num = parseInt(views);
      if (isNaN(num)) return views;
      
      if (num >= 1000000) {
        return `${(num / 1000000).toFixed(1)}M views`;
      } else if (num >= 1000) {
        return `${(num / 1000).toFixed(1)}K views`;
      }
      return `${num} views`;
    }
  };

  const getPlatformMetrics = (platform: AccountPlatform) => {
    const code = platform.socialmedia.code.toLowerCase();
    const extraFields = platform.extra_fields || {};

    const metrics: Array<{ label: string; value: string }> = [
      { label: 'Total Views', value: formatViews(platform.total_views) },
    ];

    if (code === 'youtube') {
      if (extraFields.subscribers) {
        metrics.push({ label: 'Subscribers', value: extraFields.subscribers });
      }
      if (extraFields.views_28d) {
        metrics.push({ label: '28d Views', value: extraFields.views_28d });
      }
      if (extraFields.watch_time) {
        metrics.push({ label: 'Watch Time', value: extraFields.watch_time });
      }
      if (extraFields.avg_views) {
        metrics.push({ label: 'Avg Views', value: extraFields.avg_views });
      }
      if (extraFields.frequency) {
        metrics.push({ label: 'Frequency', value: extraFields.frequency });
      }
      if (extraFields.top_video_views) {
        metrics.push({ label: 'Top Video', value: extraFields.top_video_views });
      }
    } else {
      // Meta, Twitter, LinkedIn - generic metrics
      if (extraFields.followers) {
        metrics.push({ label: 'Followers', value: extraFields.followers });
      }
      if (extraFields.engagement_rate) {
        metrics.push({ label: 'Engagement', value: extraFields.engagement_rate });
      }
      if (extraFields.avg_likes) {
        metrics.push({ label: 'Avg Likes', value: extraFields.avg_likes });
      }
      if (extraFields.avg_comments) {
        metrics.push({ label: 'Avg Comments', value: extraFields.avg_comments });
      }
      if (extraFields.avg_shares) {
        metrics.push({ label: 'Avg Shares', value: extraFields.avg_shares });
      }
    }

    return metrics;
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
        <span className="ml-3 text-muted-foreground">Loading profile...</span>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <p className="text-muted-foreground mb-4">Failed to load profile</p>
          <Button onClick={loadProfile}>Retry</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1400px] mx-auto px-6 py-8">
      {/* Profile Summary */}
      <Card className="mb-8">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Profile Overview</CardTitle>
            <Badge variant="secondary">{profile.influencer_type}</Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Channel Name</p>
              <p className="font-semibold">{profile.name}</p>
            </div>
            {profile.tags && (
              <div>
                <p className="text-sm text-muted-foreground mb-1">Tags</p>
                <p className="font-semibold">{profile.tags}</p>
              </div>
            )}
            {profile.response_time && (
              <div>
                <p className="text-sm text-muted-foreground mb-1">Response Time</p>
                <p className="font-semibold">{profile.response_time}</p>
              </div>
            )}
            {profile.coverage_state.length > 0 && (
              <div>
                <p className="text-sm text-muted-foreground mb-1">Coverage</p>
                <p className="font-semibold">
                  {profile.coverage_state.map(s => s.name).join(', ')}
                </p>
              </div>
            )}
          </div>
          {profile.description && (
            <div className="mt-4">
              <p className="text-sm text-muted-foreground mb-1">Description</p>
              <p className="text-sm">{profile.description}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Platforms Section */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-2xl font-bold">Connected Platforms</h2>
            <p className="text-muted-foreground">
              Manage your social media platform analytics and metrics
            </p>
          </div>
          <Button onClick={() => setAddDialogOpen(true)} className="gap-2">
            <Plus className="w-4 h-4" />
            Add Platform
          </Button>
        </div>

        {/* Platform Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {profile.platforms.map((platform) => {
            const code = platform.socialmedia.code.toLowerCase();
            const metrics = getPlatformMetrics(platform);

            return (
              <Card
                key={platform.id}
                className={`border-2 ${platformColors[code] || 'bg-gray-50 border-gray-200'}`}
              >
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-white rounded-lg shadow-sm">
                        {platformIcons[code] || <FiYoutube className="w-5 h-5" />}
                      </div>
                      <div>
                        <CardTitle className="text-lg">
                          {platform.socialmedia.name}
                        </CardTitle>
                        <p className="text-sm text-muted-foreground">
                          @{profile.name.toLowerCase().replace(/\s+/g, '')}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => handleEditPlatform(platform)}
                      >
                        <Edit2 className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-red-600 hover:text-red-700"
                        onClick={() => handleDeletePlatform(platform)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-3">
                    {metrics.map((metric, idx) => (
                      <div key={idx} className="bg-white/50 rounded-lg p-3">
                        <p className="text-xs text-muted-foreground mb-1">
                          {metric.label}
                        </p>
                        <p className="font-semibold text-sm">{metric.value}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            );
          })}

          {/* Empty State */}
          {profile.platforms.length === 0 && (
            <Card className="col-span-full">
              <CardContent className="flex flex-col items-center justify-center py-12">
                <p className="text-muted-foreground mb-4">
                  No platforms connected yet
                </p>
                <Button onClick={() => setAddDialogOpen(true)} className="gap-2">
                  <Plus className="w-4 h-4" />
                  Add Your First Platform
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Add Platform Dialog */}
      <AddPlatformDialog
        open={addDialogOpen}
        onOpenChange={setAddDialogOpen}
        onSuccess={loadProfile}
      />

      {/* Edit Platform Dialog */}
      {selectedPlatform && (
        <EditPlatformDialog
          open={editDialogOpen}
          onOpenChange={setEditDialogOpen}
          platform={selectedPlatform}
          onSuccess={loadProfile}
        />
      )}
    </div>
  );
}
