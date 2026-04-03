import { Package, PlatformType } from '@/types/package';
import { Badge } from '@/components/ui/badge';
import { PlatformIcon } from './PlatformIcon';
import { 
  FiVideo, 
  FiGrid, 
  FiFileText, 
  FiMessageSquare,
  FiCheckCircle 
} from 'react-icons/fi';
import { cn } from '@/lib/utils';

interface LivePreviewProps {
  package_: Omit<Package, 'id' | 'createdAt' | 'updatedAt'>;
  activePlatform: PlatformType;
  onPlatformChange?: (platform: PlatformType) => void;
}

export const LivePreview = ({ package_: pkg, activePlatform, onPlatformChange }: LivePreviewProps) => {
  const activePlatforms = Object.entries(pkg.platforms)
    .filter(([_, enabled]) => enabled)
    .map(([p]) => p as PlatformType);

  const renderYouTubeContent = () => (
    <div className="space-y-4">
      {/* Core Deliverables */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <FiGrid className="w-4 h-4 text-muted-foreground" />
          <span className="text-sm font-semibold">Core Deliverables</span>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="p-3 rounded-lg bg-background border border-border">
            <div className="flex items-center gap-2 mb-1">
              <FiVideo className="w-4 h-4 text-red-600" />
              <span className="font-medium text-sm">
                {pkg.youtubeContent.onDemand ? 'Unlimited video' : `${pkg.youtubeContent.totalCount} Videos`}
              </span>
            </div>
            <p className="text-xs text-muted-foreground">Flexible count</p>
          </div>

          {pkg.youtubeContent.interviews > 0 && (
            <div className="p-3 rounded-lg bg-background border border-border">
              <div className="flex items-center gap-2 mb-1">
                <FiMessageSquare className="w-4 h-4 text-orange-600" />
                <span className="font-medium text-sm">{pkg.youtubeContent.interviews} Interviews</span>
              </div>
              <p className="text-xs text-muted-foreground">40-50 min • 5-10 cast</p>
              <p className="text-xs text-muted-foreground">In-depth interviews wit...</p>
            </div>
          )}

          {pkg.youtubeContent.lBands > 0 && (
            <div className="p-3 rounded-lg bg-background border border-border">
              <div className="flex items-center gap-2 mb-1">
                <FiGrid className="w-4 h-4 text-purple-600" />
                <span className="font-medium text-sm">{pkg.youtubeContent.lBands} L-Bands</span>
              </div>
              <p className="text-xs text-muted-foreground">Broadcast graphics</p>
            </div>
          )}

          {pkg.youtubeContent.communityPosts > 0 && (
            <div className="p-3 rounded-lg bg-background border border-border">
              <div className="flex items-center gap-2 mb-1">
                <FiFileText className="w-4 h-4 text-blue-600" />
                <span className="font-medium text-sm">{pkg.youtubeContent.communityPosts} Posts</span>
              </div>
              <p className="text-xs text-muted-foreground">Community...</p>
            </div>
          )}
        </div>
      </div>

      {/* Event Sections */}
      {pkg.eventSections.map((section) => (
        <div key={section.id}>
          <h4 className="font-semibold text-sm mb-3">{section.name}</h4>
          <div className="grid grid-cols-2 gap-2">
            {section.events.map((event) => (
              <div key={event.id} className="flex items-center gap-2">
                <FiCheckCircle className={`w-4 h-4 ${event.enabled ? 'text-green-600' : 'text-muted-foreground'}`} />
                <span className="text-sm text-foreground">{event.name}</span>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );

  const renderMetaContent = () => (
    <div className="space-y-4">
      {/* Core Deliverables */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <FiGrid className="w-4 h-4 text-muted-foreground" />
          <span className="text-sm font-semibold">Core Deliverables</span>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="p-3 rounded-lg bg-background border border-border">
            <div className="flex items-center gap-2 mb-1">
              <FiMessageSquare className="w-4 h-4 text-blue-600" />
              <span className="font-medium text-sm">
                {pkg.metaContent.onDemand ? 'Posts on Demand' : `${pkg.metaContent.totalCount} Posts`}
              </span>
            </div>
            <p className="text-xs text-muted-foreground">Flexible posting schedule</p>
          </div>

          {pkg.metaContent.stories > 0 && (
            <div className="p-3 rounded-lg bg-background border border-border">
              <div className="flex items-center gap-2 mb-1">
                <FiVideo className="w-4 h-4 text-purple-600" />
                <span className="font-medium text-sm">{pkg.metaContent.stories} Stories</span>
              </div>
              <p className="text-xs text-muted-foreground">Daily Instagram/Faceboo...</p>
            </div>
          )}

          {pkg.metaContent.feedPosts > 0 && (
            <div className="p-3 rounded-lg bg-background border border-border">
              <div className="flex items-center gap-2 mb-1">
                <FiFileText className="w-4 h-4 text-blue-600" />
                <span className="font-medium text-sm">{pkg.metaContent.feedPosts} Feed Posts</span>
              </div>
              <p className="text-xs text-muted-foreground">High-quality feed posts with...</p>
            </div>
          )}

          {pkg.metaContent.carousels > 0 && (
            <div className="p-3 rounded-lg bg-background border border-border">
              <div className="flex items-center gap-2 mb-1">
                <FiGrid className="w-4 h-4 text-pink-600" />
                <span className="font-medium text-sm">{pkg.metaContent.carousels} Carousels</span>
              </div>
              <p className="text-xs text-muted-foreground">Multi-image carousel posts...</p>
            </div>
          )}

          {pkg.metaContent.reels > 0 && (
            <div className="p-3 rounded-lg bg-background border border-border">
              <div className="flex items-center gap-2 mb-1">
                <FiVideo className="w-4 h-4 text-red-600" />
                <span className="font-medium text-sm">{pkg.metaContent.reels} Reels</span>
              </div>
              <p className="text-xs text-muted-foreground">{pkg.metaContent.reelDuration} seconds duration</p>
              <p className="text-xs text-muted-foreground">Short-form video content optimized...</p>
            </div>
          )}
        </div>
      </div>

      {/* Event Sections */}
      {pkg.eventSections.map((section) => (
        <div key={section.id}>
          <h4 className="font-semibold text-sm mb-3">{section.name}</h4>
          <div className="grid grid-cols-2 gap-2">
            {section.events.map((event) => (
              <div key={event.id} className="flex items-center gap-2">
                <FiCheckCircle className={`w-4 h-4 ${event.enabled ? 'text-green-600' : 'text-muted-foreground'}`} />
                <span className="text-sm text-foreground">{event.name}</span>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );

  const renderTwitterContent = () => (
    <div className="space-y-4">
      {/* Core Deliverables */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <FiGrid className="w-4 h-4 text-muted-foreground" />
          <span className="text-sm font-semibold">Core Deliverables</span>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="p-3 rounded-lg bg-background border border-border">
            <div className="flex items-center gap-2 mb-1">
              <FiMessageSquare className="w-4 h-4 text-blue-600" />
              <span className="font-medium text-sm">
                {pkg.twitterContent.onDemand ? 'Tweets on Demand' : `${pkg.twitterContent.totalCount} Tweets`}
              </span>
            </div>
            <p className="text-xs text-muted-foreground">Flexible tweet schedule</p>
          </div>

          {pkg.twitterContent.tweets > 0 && (
            <div className="p-3 rounded-lg bg-background border border-border">
              <div className="flex items-center gap-2 mb-1">
                <FiFileText className="w-4 h-4 text-blue-600" />
                <span className="font-medium text-sm">{pkg.twitterContent.tweets} Regular Tweets</span>
              </div>
              <p className="text-xs text-muted-foreground">Regular tweets with updates...</p>
            </div>
          )}

          {pkg.twitterContent.threads > 0 && (
            <div className="p-3 rounded-lg bg-background border border-border">
              <div className="flex items-center gap-2 mb-1">
                <FiMessageSquare className="w-4 h-4 text-purple-600" />
                <span className="font-medium text-sm">{pkg.twitterContent.threads} Threads</span>
              </div>
              <p className="text-xs text-muted-foreground">Detailed Twitter threads for in-...</p>
            </div>
          )}

          {pkg.twitterContent.spaces > 0 && (
            <div className="p-3 rounded-lg bg-background border border-border">
              <div className="flex items-center gap-2 mb-1">
                <FiVideo className="w-4 h-4 text-purple-600" />
                <span className="font-medium text-sm">{pkg.twitterContent.spaces} Spaces</span>
              </div>
              <p className="text-xs text-muted-foreground">{pkg.twitterContent.spaceDuration} mins duration</p>
              <p className="text-xs text-muted-foreground">Live audio conversations with...</p>
            </div>
          )}
        </div>
      </div>

      {/* Event Sections */}
      {pkg.eventSections.map((section) => (
        <div key={section.id}>
          <h4 className="font-semibold text-sm mb-3">{section.name}</h4>
          <div className="grid grid-cols-2 gap-2">
            {section.events.map((event) => (
              <div key={event.id} className="flex items-center gap-2">
                <FiCheckCircle className={`w-4 h-4 ${event.enabled ? 'text-green-600' : 'text-muted-foreground'}`} />
                <span className="text-sm text-foreground">{event.name}</span>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );

  const renderLinkedInContent = () => (
    <div className="space-y-4">
      {/* Core Deliverables */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <FiGrid className="w-4 h-4 text-muted-foreground" />
          <span className="text-sm font-semibold">Core Deliverables</span>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="p-3 rounded-lg bg-background border border-border">
            <div className="flex items-center gap-2 mb-1">
              <FiMessageSquare className="w-4 h-4 text-blue-600" />
              <span className="font-medium text-sm">
                {pkg.linkedInContent.onDemand ? 'Posts on Demand' : `${pkg.linkedInContent.totalCount} Posts`}
              </span>
            </div>
            <p className="text-xs text-muted-foreground">Flexible posting schedule</p>
          </div>

          {pkg.linkedInContent.articles > 0 && (
            <div className="p-3 rounded-lg bg-background border border-border">
              <div className="flex items-center gap-2 mb-1">
                <FiFileText className="w-4 h-4 text-blue-600" />
                <span className="font-medium text-sm">{pkg.linkedInContent.articles} Articles</span>
              </div>
              <p className="text-xs text-muted-foreground">Thought leadership articles, industry...</p>
            </div>
          )}

          {pkg.linkedInContent.polls > 0 && (
            <div className="p-3 rounded-lg bg-background border border-border">
              <div className="flex items-center gap-2 mb-1">
                <FiGrid className="w-4 h-4 text-purple-600" />
                <span className="font-medium text-sm">{pkg.linkedInContent.polls} Polls</span>
              </div>
              <p className="text-xs text-muted-foreground">Engaging polls for audience...</p>
            </div>
          )}
        </div>
      </div>

      {/* Event Sections */}
      {pkg.eventSections.map((section) => (
        <div key={section.id}>
          <h4 className="font-semibold text-sm mb-3">{section.name}</h4>
          <div className="grid grid-cols-2 gap-2">
            {section.events.map((event) => (
              <div key={event.id} className="flex items-center gap-2">
                <FiCheckCircle className={`w-4 h-4 ${event.enabled ? 'text-green-600' : 'text-muted-foreground'}`} />
                <span className="text-sm text-foreground">{event.name}</span>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <div className="space-y-4">
      {/* Live Preview Header */}
      <div className="flex items-center gap-2">
        <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
        <h3 className="font-semibold text-foreground">Live Preview</h3>
        <Badge variant="outline" className="text-green-600 border-green-300 bg-green-50 dark:bg-green-950/20">
          Real-time
        </Badge>
      </div>
      <p className="text-xs text-muted-foreground">Updates automatically as you edit</p>

      {/* Platform Buttons - CLICKABLE */}
      <div className="flex flex-wrap items-center gap-2">
        {activePlatforms.map((platform) => (
          <button
            key={platform}
            onClick={() => onPlatformChange?.(platform)}
            className={cn(
              "flex items-center gap-2 px-3 py-1.5 rounded-md border transition-all",
              activePlatform === platform
                ? "border-blue-600 bg-blue-50 dark:bg-blue-950/20"
                : "border-border bg-background hover:bg-muted/50"
            )}
          >
            <PlatformIcon platform={platform} size="sm" />
            <span className="text-xs font-medium">
              {platform === 'youtube' && 'YouTube'}
              {platform === 'meta' && 'Meta'}
              {platform === 'twitter' && 'X'}
              {platform === 'linkedin' && 'LinkedIn'}
            </span>
          </button>
        ))}
      </div>

      {/* Package Header */}
      <div className="border-b border-border pb-4">
        <h2 className="text-lg font-semibold text-foreground">{pkg.name}</h2>
        <div className="flex items-center justify-between mt-2">
          <div>
            <span className="text-2xl font-bold text-foreground">₹{pkg.price.toLocaleString('en-IN')}</span>
            <span className="text-sm text-muted-foreground ml-1">/ package</span>
          </div>
          <Badge variant={pkg.status === 'active' ? 'default' : 'secondary'} className={pkg.status === 'active' ? 'bg-green-600' : ''}>
            {pkg.status === 'active' ? 'Active' : 'Paused'}
          </Badge>
        </div>
        <p className="text-sm text-muted-foreground mt-2">{pkg.description}</p>
      </div>

      {/* Platform Content Header */}
      <div className="flex items-center gap-2">
        <PlatformIcon platform={activePlatform} size="md" />
        <h3 className="font-semibold text-foreground">
          {activePlatform === 'youtube' && 'YouTube Content'}
          {activePlatform === 'meta' && 'Meta Content'}
          {activePlatform === 'twitter' && 'X (Twitter)'}
          {activePlatform === 'linkedin' && 'LinkedIn Content'}
        </h3>
      </div>

      {/* Render Platform-Specific Content */}
      {activePlatform === 'youtube' && renderYouTubeContent()}
      {activePlatform === 'meta' && renderMetaContent()}
      {activePlatform === 'twitter' && renderTwitterContent()}
      {activePlatform === 'linkedin' && renderLinkedInContent()}

      {/* Live Preview Footer */}
      <div className="pt-4 border-t border-border">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 bg-green-500 rounded-full" />
          <span className="text-xs text-muted-foreground">Live Preview</span>
          <span className="ml-auto text-xs text-muted-foreground">Updating in real-time</span>
        </div>

        {/* Active Platforms Footer */}
        <div className="mt-3">
          <p className="text-xs text-muted-foreground mb-2">Active Platforms:</p>
          <div className="flex flex-wrap gap-2">
            {activePlatforms.map((platform) => (
              <div key={platform} className="flex items-center gap-1.5 px-2 py-1 rounded border border-border bg-muted/30">
                <PlatformIcon platform={platform} size="sm" />
                <span className="text-xs font-medium">
                  {platform === 'youtube' && 'YouTube'}
                  {platform === 'meta' && 'Meta'}
                  {platform === 'twitter' && 'X'}
                  {platform === 'linkedin' && 'LinkedIn'}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
