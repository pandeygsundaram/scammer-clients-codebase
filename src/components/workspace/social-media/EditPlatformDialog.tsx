'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import {
  updateAccountPlatform,
  AccountPlatform,
} from '@/lib/api/social-media';

interface EditPlatformDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  platform: AccountPlatform;
  onSuccess: () => void;
}

export function EditPlatformDialog({
  open,
  onOpenChange,
  platform,
  onSuccess,
}: EditPlatformDialogProps) {
  const [isSaving, setIsSaving] = useState(false);
  const { toast } = useToast();

  // Form state - initialize from platform data
  const [formData, setFormData] = useState({
    total_views: platform.total_views,
    // YouTube specific
    subscribers: platform.extra_fields?.subscribers || '',
    views_28d: platform.extra_fields?.views_28d || '',
    watch_time: platform.extra_fields?.watch_time || '',
    avg_views: platform.extra_fields?.avg_views || '',
    frequency: platform.extra_fields?.frequency || '',
    top_video_views: platform.extra_fields?.top_video_views || '',
    // Generic
    followers: platform.extra_fields?.followers || '',
    engagement_rate: platform.extra_fields?.engagement_rate || '',
    avg_likes: platform.extra_fields?.avg_likes || '',
    avg_comments: platform.extra_fields?.avg_comments || '',
    avg_shares: platform.extra_fields?.avg_shares || '',
  });

  // Reset form when platform changes
  useEffect(() => {
    setFormData({
      total_views: platform.total_views,
      subscribers: platform.extra_fields?.subscribers || '',
      views_28d: platform.extra_fields?.views_28d || '',
      watch_time: platform.extra_fields?.watch_time || '',
      avg_views: platform.extra_fields?.avg_views || '',
      frequency: platform.extra_fields?.frequency || '',
      top_video_views: platform.extra_fields?.top_video_views || '',
      followers: platform.extra_fields?.followers || '',
      engagement_rate: platform.extra_fields?.engagement_rate || '',
      avg_likes: platform.extra_fields?.avg_likes || '',
      avg_comments: platform.extra_fields?.avg_comments || '',
      avg_shares: platform.extra_fields?.avg_shares || '',
    });
  }, [platform]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.total_views) {
      toast({
        title: 'Error',
        description: 'Total views is required',
        variant: 'destructive',
      });
      return;
    }

    try {
      setIsSaving(true);

      const platformCode = platform.socialmedia.code.toLowerCase();
      const extra_fields: Record<string, string> = {};

      // Add platform-specific fields
      if (platformCode === 'youtube') {
        if (formData.subscribers) extra_fields.subscribers = formData.subscribers;
        if (formData.views_28d) extra_fields.views_28d = formData.views_28d;
        if (formData.watch_time) extra_fields.watch_time = formData.watch_time;
        if (formData.avg_views) extra_fields.avg_views = formData.avg_views;
        if (formData.frequency) extra_fields.frequency = formData.frequency;
        if (formData.top_video_views) extra_fields.top_video_views = formData.top_video_views;
      } else {
        // Generic fields
        if (formData.followers) extra_fields.followers = formData.followers;
        if (formData.engagement_rate) extra_fields.engagement_rate = formData.engagement_rate;
        if (formData.avg_likes) extra_fields.avg_likes = formData.avg_likes;
        if (formData.avg_comments) extra_fields.avg_comments = formData.avg_comments;
        if (formData.avg_shares) extra_fields.avg_shares = formData.avg_shares;
      }

      await updateAccountPlatform(platform.id, {
        total_views: formData.total_views,
        extra_fields,
      });

      toast({
        title: 'Success',
        description: 'Platform updated successfully',
      });

      onSuccess();
      onOpenChange(false);
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to update platform',
        variant: 'destructive',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const isYouTube = platform.socialmedia.code.toLowerCase() === 'youtube';

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit {platform.socialmedia.name} Platform</DialogTitle>
          <DialogDescription>
            Update your platform analytics and metrics
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Total Views */}
          <div className="space-y-2">
            <Label htmlFor="total_views">Total Views *</Label>
            <Input
              id="total_views"
              placeholder="e.g., 15M or 15000000"
              value={formData.total_views}
              onChange={(e) => setFormData({ ...formData, total_views: e.target.value })}
            />
            <p className="text-xs text-muted-foreground">
              Can use formats like: 15M, 1.5K, or plain numbers
            </p>
          </div>

          {/* YouTube Specific Fields */}
          {isYouTube && (
            <div className="space-y-4 p-4 bg-red-50 rounded-lg border border-red-200">
              <h4 className="font-semibold text-red-900">YouTube Metrics</h4>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="subscribers">Subscribers</Label>
                  <Input
                    id="subscribers"
                    placeholder="e.g., 2.8M"
                    value={formData.subscribers}
                    onChange={(e) => setFormData({ ...formData, subscribers: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="views_28d">28-Day Views</Label>
                  <Input
                    id="views_28d"
                    placeholder="e.g., 10M"
                    value={formData.views_28d}
                    onChange={(e) => setFormData({ ...formData, views_28d: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="watch_time">Watch Time</Label>
                  <Input
                    id="watch_time"
                    placeholder="e.g., 50K hours"
                    value={formData.watch_time}
                    onChange={(e) => setFormData({ ...formData, watch_time: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="avg_views">Avg Views Per Video</Label>
                  <Input
                    id="avg_views"
                    placeholder="e.g., 500K"
                    value={formData.avg_views}
                    onChange={(e) => setFormData({ ...formData, avg_views: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="frequency">Upload Frequency</Label>
                  <Input
                    id="frequency"
                    placeholder="e.g., Daily, 3x/week"
                    value={formData.frequency}
                    onChange={(e) => setFormData({ ...formData, frequency: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="top_video_views">Top Video Views</Label>
                  <Input
                    id="top_video_views"
                    placeholder="e.g., 5M"
                    value={formData.top_video_views}
                    onChange={(e) => setFormData({ ...formData, top_video_views: e.target.value })}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Generic Fields (Meta, Twitter, LinkedIn) */}
          {!isYouTube && (
            <div className="space-y-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
              <h4 className="font-semibold text-blue-900">Social Metrics</h4>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="followers">Followers</Label>
                  <Input
                    id="followers"
                    placeholder="e.g., 1.2M"
                    value={formData.followers}
                    onChange={(e) => setFormData({ ...formData, followers: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="engagement_rate">Engagement Rate</Label>
                  <Input
                    id="engagement_rate"
                    placeholder="e.g., 5.2%"
                    value={formData.engagement_rate}
                    onChange={(e) => setFormData({ ...formData, engagement_rate: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="avg_likes">Avg Likes</Label>
                  <Input
                    id="avg_likes"
                    placeholder="e.g., 25K"
                    value={formData.avg_likes}
                    onChange={(e) => setFormData({ ...formData, avg_likes: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="avg_comments">Avg Comments</Label>
                  <Input
                    id="avg_comments"
                    placeholder="e.g., 2K"
                    value={formData.avg_comments}
                    onChange={(e) => setFormData({ ...formData, avg_comments: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="avg_shares">Avg Shares</Label>
                  <Input
                    id="avg_shares"
                    placeholder="e.g., 1.5K"
                    value={formData.avg_shares}
                    onChange={(e) => setFormData({ ...formData, avg_shares: e.target.value })}
                  />
                </div>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSaving}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSaving}>
              {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Save Changes
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
