import { useState, useEffect, JSX } from 'react';
import { X, Save, Plus, Trash2 } from 'lucide-react';
import { 
  FiSettings, 
  FiVideo, 
  FiGrid, 
  FiFileText, 
  FiMic, 
  FiImage, 
  FiFilm, 
  FiMessageSquare, 
  FiBarChart2, 
  FiFile, 
  FiFacebook,
  FiYoutube,
  FiInstagram,
  FiTwitter,
  FiLinkedin
} from 'react-icons/fi';
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Package, PlatformType, createDefaultPackage } from '@/types/package';
import { PlatformIcon, getPlatformLabel } from './PlatformIcon';
import { LivePreview } from './LivePreview';
import { cn } from '@/lib/utils';

interface PackageDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  package_?: Package | null;
  onSave: (pkg: Omit<Package, 'id' | 'createdAt' | 'updatedAt'>) => void;
  mode: 'create' | 'edit';
}

export const PackageDrawer = ({ open, onOpenChange, package_, onSave, mode }: PackageDrawerProps) => {
  const [formData, setFormData] = useState<Omit<Package, 'id' | 'createdAt' | 'updatedAt'>>(createDefaultPackage());
  const [activePlatform, setActivePlatform] = useState<PlatformType>('youtube');
  const [newSectionName, setNewSectionName] = useState('');
  const [newEventName, setNewEventName] = useState<Record<string, string>>({});

  useEffect(() => {
    if (package_ && mode === 'edit') {
      const { id, createdAt, updatedAt, ...rest } = package_;
      setFormData(rest);
    } else {
      setFormData(createDefaultPackage());
    }
  }, [package_, mode, open]);

  const handlePlatformToggle = (platform: PlatformType) => {
    setFormData((prev) => ({
      ...prev,
      platforms: {
        ...prev.platforms,
        [platform]: !prev.platforms[platform],
      },
    }));
  };

  const handleSave = () => {
    onSave(formData);
    onOpenChange(false);
  };

  const addSection = () => {
    if (!newSectionName.trim()) return;
    setFormData((prev) => ({
      ...prev,
      eventSections: [
        ...prev.eventSections,
        {
          id: `section-${Date.now()}`,
          name: newSectionName,
          events: [],
        },
      ],
    }));
    setNewSectionName('');
  };

  const deleteSection = (sectionId: string) => {
    setFormData((prev) => ({
      ...prev,
      eventSections: prev.eventSections.filter((s) => s.id !== sectionId),
    }));
  };
const platformIcons: Record<PlatformType, JSX.Element> = {
  youtube: <FiYoutube className="w-4 h-4" />,
  meta: (
    <span className="flex items-center gap-1">
      <FiFacebook className="w-4 h-4" />
      <FiInstagram className="w-4 h-4" />
    </span>
  ),
  twitter: <FiTwitter className="w-4 h-4" />,
  linkedin: <FiLinkedin className="w-4 h-4" />,
};

  const addEvent = (sectionId: string) => {
    const eventName = newEventName[sectionId];
    if (!eventName?.trim()) return;
    setFormData((prev) => ({
      ...prev,
      eventSections: prev.eventSections.map((section) =>
        section.id === sectionId
          ? {
              ...section,
              events: [...section.events, { id: `event-${Date.now()}`, name: eventName, enabled: true }],
            }
          : section
      ),
    }));
    setNewEventName((prev) => ({ ...prev, [sectionId]: '' }));
  };

  const toggleEvent = (sectionId: string, eventId: string) => {
    setFormData((prev) => ({
      ...prev,
      eventSections: prev.eventSections.map((section) =>
        section.id === sectionId
          ? {
              ...section,
              events: section.events.map((event) =>
                event.id === eventId ? { ...event, enabled: !event.enabled } : event
              ),
            }
          : section
      ),
    }));
  };

  const activePlatforms = Object.entries(formData.platforms)
    .filter(([_, enabled]) => enabled)
    .map(([p]) => p as PlatformType);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full sm:max-w-[1400px] p-0 overflow-hidden [&>button]:hidden">
        <SheetTitle className="sr-only">
          {mode === 'create' ? 'Create New Package' : 'Edit Package'}
        </SheetTitle>
        <div className="h-full flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-background">
            <div>
              <h2 className="text-xl font-semibold text-foreground">
                {mode === 'create' ? 'Create New Package' : 'Edit Package'}
              </h2>
              <p className="text-sm text-muted-foreground mt-0.5">Configure platforms and preview your package</p>
            </div>
            <div className="flex items-center gap-2">
              <Button 
                variant="ghost" 
                size="default" 
                onClick={() => onOpenChange(false)} 
                className="gap-2 h-10"
              >
                <X className="w-4 h-4" />
                Cancel
              </Button>
              <Button 
                size="default" 
                onClick={handleSave} 
                className="gap-2 h-10 bg-blue-600 hover:bg-blue-700 rounded-full px-6"
              >
                <Save className="w-4 h-4" />
                {mode === 'create' ? 'Create' : 'Save'}
              </Button>
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 flex overflow-hidden">
            {/* Form Section - Scrollable - Responsive width */}
            <div className="flex-1 overflow-y-auto px-6 py-6 scrollbar-thin">
              {/* Package Information */}
              <div className="mb-8">
                <div className="flex items-center gap-2 mb-4">
                  <FiSettings className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm font-medium text-muted-foreground">Package Information</span>
                </div>

                <div className="space-y-4">
                  <div>
                    <Label htmlFor="name" className="text-sm font-medium">Package Name*</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                      placeholder="New Package"
                      className="mt-1.5 h-10"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="price" className="text-sm font-medium">Total Price (₹)*</Label>
                      <div className="relative mt-1.5">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">₹</span>
                        <Input
                          id="price"
                          type="number"
                          value={formData.price}
                          onChange={(e) =>
                            setFormData((prev) => ({ ...prev, price: parseInt(e.target.value) || 0 }))
                          }
                          className="pl-7 h-10"
                        />
                      </div>
                    </div>
                    <div>
                      <Label className="text-sm font-medium">Status</Label>
                      <div className="flex items-center gap-2 mt-1.5">
                        <Button
                          type="button"
                          variant={formData.status === 'active' ? 'default' : 'outline'}
                          size="default"
                          onClick={() => setFormData((prev) => ({ ...prev, status: 'active' }))}
                          className={cn(
                            'flex-1 h-10 gap-2',
                            formData.status === 'active' && 'bg-green-600 hover:bg-green-700 text-white border-green-600'
                          )}
                        >
                          <span className="w-2 h-2 rounded-full bg-current" />
                          Active
                        </Button>
                        <Button
                          type="button"
                          variant={formData.status === 'paused' ? 'default' : 'outline'}
                          size="default"
                          onClick={() => setFormData((prev) => ({ ...prev, status: 'paused' }))}
                          className={cn(
                            'flex-1 h-10 gap-2',
                            formData.status === 'paused' && 'bg-muted hover:bg-muted/90 text-muted-foreground border-border'
                          )}
                        >
                          <span className="w-2 h-2 rounded-full bg-current opacity-50" />
                          Paused
                        </Button>
                      </div>
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="description" className="text-sm font-medium">Description</Label>
                    <Textarea
                      id="description"
                      value={formData.description}
                      onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
                      placeholder="Comprehensive multi-platform promotion package"
                      className="mt-1.5 resize-none min-h-[60px]"
                      rows={2}
                    />
                  </div>
                </div>
              </div>

              {/* Active Platforms */}
 <div className="grid grid-cols-2 gap-3">
  {(['youtube', 'meta', 'twitter', 'linkedin'] as PlatformType[]).map((platform) => {
    const enabled = formData.platforms[platform];

    return (
      <button
        key={platform}
        type="button"
        onClick={() => handlePlatformToggle(platform)}
        className={cn(
          "flex items-center gap-3 px-4 py-3 rounded-xl border-2 transition-all cursor-pointer",
          enabled
            ? "border-blue-600 bg-blue-50 text-blue-700 dark:bg-blue-950/20"
            : "border-border bg-background text-foreground hover:border-blue-300 hover:bg-blue-50/50"
        )}
      >
        {/* Tick box */}
        <span
          className={cn(
            "flex items-center justify-center w-5 h-5 rounded text-xs font-bold",
            enabled
              ? "bg-blue-600 text-white"
              : "border border-muted-foreground"
          )}
        >
          {enabled && "✓"}
        </span>

        {/* Icon + Label */}
        <span className="flex items-center gap-2 text-sm font-medium">
          {platformIcons[platform]}
          <span>
            {platform === "twitter" ? "X (Twitter)" : getPlatformLabel(platform)}
          </span>
        </span>
      </button>
    );
  })}
</div>



              {/* Content Repurposing */}
              <div className="mb-8 p-4 rounded-lg border border-border bg-muted/30">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <Checkbox id="repurpose" className="border-2" />
                    <Label htmlFor="repurpose" className="font-semibold text-sm cursor-pointer">
                      YouTube Clips → Socials
                    </Label>
                  </div>
                  <Badge variant="outline" className="text-purple-600 border-purple-300 bg-purple-50 dark:bg-purple-950/20 text-xs font-bold px-2">
                    POPULAR
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground ml-9">
                  Extract 60-150s vertical clips from YouTube interviews/podcasts and repost to Meta (Reels) & X.
                </p>
              </div>

              {/* Configure Platform Content */}
              <div className="mb-8">
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-sm font-medium text-foreground">Configure Platform Content</span>
                  <div className="w-4 h-4 rounded-full bg-muted flex items-center justify-center">
                    <span className="text-xs text-muted-foreground">?</span>
                  </div>
                </div>

                {/* Platform Tabs */}
                <div className="flex items-center gap-2 mb-4 p-1 bg-muted/50 rounded-lg border border-border">
  {activePlatforms.map((platform) => (
    <button
      key={platform}
      type="button"
      onClick={() => setActivePlatform(platform)}
      className={cn(
        "flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all cursor-pointer",
        activePlatform === platform
          ? "bg-white dark:bg-card shadow-sm text-foreground"
          : "text-muted-foreground hover:text-foreground"
      )}
    >
      {/* SAME ICONS AS ACTIVE PLATFORMS */}
      <span
        className={cn(
          "flex items-center",
          activePlatform === platform
            ? "text-foreground"
            : "text-muted-foreground"
        )}
      >
        {platformIcons[platform]}
      </span>

      <span>
        {platform === "twitter" ? "X" : getPlatformLabel(platform)}
      </span>
    </button>
  ))}
</div>


                {/* YOUTUBE TAB CONTENT */}
                {activePlatform === 'youtube' && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label className="text-sm font-medium">Total Videos in Package</Label>
                        <Input
                          type="number"
                          value={formData.youtubeContent.totalCount}
                          onChange={(e) =>
                            setFormData((prev) => ({
                              ...prev,
                              youtubeContent: {
                                ...prev.youtubeContent,
                                totalCount: parseInt(e.target.value) || 0,
                              },
                            }))
                          }
                          className="mt-1.5 h-10"
                        />
                      </div>
                      <div>
                        <Label className="text-sm font-medium">Videos as per Demand</Label>
                        <div className="flex items-center gap-3 mt-3">
                          <Switch
                            checked={formData.youtubeContent.onDemand}
                            onCheckedChange={(checked) =>
                              setFormData((prev) => ({
                                ...prev,
                                youtubeContent: { ...prev.youtubeContent, onDemand: checked },
                              }))
                            }
                            className="data-[state=checked]:bg-blue-600"
                          />
                          <span className="text-sm text-foreground">Unlimited video</span>
                        </div>
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Video count will be flexible based on client requirements
                    </p>

                    {/* Exclusive Interview */}
                    <div className="p-4 rounded-lg border border-border bg-background">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <FiVideo className="w-4 h-4 text-muted-foreground" />
                          <span className="font-medium text-sm">Exclusive Interview</span>
                        </div>
                        <Switch
                          checked={formData.youtubeContent.interviews > 0}
                          onCheckedChange={(checked) =>
                            setFormData((prev) => ({
                              ...prev,
                              youtubeContent: {
                                ...prev.youtubeContent,
                                interviews: checked ? 3 : 0,
                              },
                            }))
                          }
                          className="data-[state=checked]:bg-blue-600"
                        />
                      </div>
                      <div className="mb-3">
                        <Label className="text-sm">Description</Label>
                        <Textarea
                          value={formData.youtubeContent.description}
                          onChange={(e) =>
                            setFormData((prev) => ({
                              ...prev,
                              youtubeContent: { ...prev.youtubeContent, description: e.target.value },
                            }))
                          }
                          className="mt-1.5 resize-none min-h-[50px] text-sm"
                          rows={2}
                        />
                      </div>
                      <div className="grid grid-cols-4 gap-3">
                        <div>
                          <Label className="text-xs">Min (mins)</Label>
                          <Input type="number" defaultValue="40" className="mt-1 h-9 text-sm" />
                        </div>
                        <div>
                          <Label className="text-xs">Max (mins)</Label>
                          <Input type="number" defaultValue="50" className="mt-1 h-9 text-sm" />
                        </div>
                        <div>
                          <Label className="text-xs">Min Cost</Label>
                          <Input type="number" defaultValue="5" className="mt-1 h-9 text-sm" />
                        </div>
                        <div>
                          <Label className="text-xs">Max Cost</Label>
                          <Input type="number" defaultValue="10" className="mt-1 h-9 text-sm" />
                        </div>
                      </div>
                      <div className="mt-3">
                        <Label className="text-sm">Number of Interviews</Label>
                        <Input
                          type="number"
                          value={formData.youtubeContent.interviews}
                          onChange={(e) =>
                            setFormData((prev) => ({
                              ...prev,
                              youtubeContent: {
                                ...prev.youtubeContent,
                                interviews: parseInt(e.target.value) || 0,
                              },
                            }))
                          }
                          className="mt-1.5 h-10"
                        />
                      </div>
                    </div>

                    {/* L Bands */}
                    <div className="p-4 rounded-lg border border-border bg-background">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <FiGrid className="w-4 h-4 text-muted-foreground" />
                          <span className="font-medium text-sm">L Bands</span>
                        </div>
                        <Switch 
                          checked={formData.youtubeContent.lBands > 0} 
                          onCheckedChange={(checked) =>
                            setFormData((prev) => ({
                              ...prev,
                              youtubeContent: {
                                ...prev.youtubeContent,
                                lBands: checked ? 8 : 0,
                              },
                            }))
                          }
                          className="data-[state=checked]:bg-blue-600" 
                        />
                      </div>
                      <div className="mb-3">
                        <Label className="text-sm">Number of L Bands</Label>
                        <Input
                          type="number"
                          value={formData.youtubeContent.lBands}
                          onChange={(e) =>
                            setFormData((prev) => ({
                              ...prev,
                              youtubeContent: {
                                ...prev.youtubeContent,
                                lBands: parseInt(e.target.value) || 0,
                              },
                            }))
                          }
                          className="mt-1.5 h-10"
                        />
                      </div>
                      <div>
                        <Label className="text-sm">Description</Label>
                        <Textarea
                          defaultValue="Promotional L-Band graphics for video corners and branding"
                          className="mt-1.5 resize-none min-h-[50px] text-sm"
                          rows={2}
                        />
                      </div>
                    </div>

                    {/* Community Posts */}
                    <div className="p-4 rounded-lg border border-border bg-background">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <FiFileText className="w-4 h-4 text-muted-foreground" />
                          <span className="font-medium text-sm">Community Posts</span>
                        </div>
                        <Switch 
                          checked={formData.youtubeContent.communityPosts > 0} 
                          onCheckedChange={(checked) =>
                            setFormData((prev) => ({
                              ...prev,
                              youtubeContent: {
                                ...prev.youtubeContent,
                                communityPosts: checked ? 15 : 0,
                              },
                            }))
                          }
                          className="data-[state=checked]:bg-blue-600" 
                        />
                      </div>
                      <div className="mb-3">
                        <Label className="text-sm">Number of Posts</Label>
                        <Input
                          type="number"
                          value={formData.youtubeContent.communityPosts}
                          onChange={(e) =>
                            setFormData((prev) => ({
                              ...prev,
                              youtubeContent: {
                                ...prev.youtubeContent,
                                communityPosts: parseInt(e.target.value) || 0,
                              },
                            }))
                          }
                          className="mt-1.5 h-10"
                        />
                      </div>
                      <div>
                        <Label className="text-sm">Description</Label>
                        <Textarea
                          defaultValue="Engaging community posts with updates, polls, and exclusive content"
                          className="mt-1.5 resize-none min-h-[50px] text-sm"
                          rows={2}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* META TAB CONTENT */}
                {activePlatform === 'meta' && (
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label className="text-sm font-medium">Total Posts in Package</Label>
                        <Input
                          type="number"
                          value={formData.metaContent.totalCount}
                          onChange={(e) =>
                            setFormData((prev) => ({
                              ...prev,
                              metaContent: {
                                ...prev.metaContent,
                                totalCount: parseInt(e.target.value) || 0,
                              },
                            }))
                          }
                          className="mt-1.5 h-9"
                        />
                      </div>
                      <div>
                        <Label className="text-sm font-medium">Posts as per Demand</Label>
                        <div className="flex items-center gap-3 mt-2.5">
                          <Switch
                            checked={formData.metaContent.onDemand}
                            onCheckedChange={(checked) =>
                              setFormData((prev) => ({
                                ...prev,
                                metaContent: { ...prev.metaContent, onDemand: checked },
                              }))
                            }
                            className="data-[state=checked]:bg-blue-600"
                          />
                          <span className="text-sm text-foreground">Enabled</span>
                        </div>
                      </div>
                    </div>

                    {/* Stories */}
                    <div className="p-3.5 rounded-lg border border-border bg-background">
                      <div className="flex items-center justify-between mb-2.5">
                        <div className="flex items-center gap-2">
                          <FiImage className="w-4 h-4 text-muted-foreground" />
                          <span className="font-medium text-sm">Stories</span>
                        </div>
                        <Switch
                          checked={formData.metaContent.stories > 0}
                          onCheckedChange={(checked) =>
                            setFormData((prev) => ({
                              ...prev,
                              metaContent: {
                                ...prev.metaContent,
                                stories: checked ? 20 : 0,
                              },
                            }))
                          }
                          className="data-[state=checked]:bg-blue-600"
                        />
                      </div>
                      <div className="mb-2.5">
                        <Label className="text-sm">Number of Stories</Label>
                        <Input
                          type="number"
                          value={formData.metaContent.stories}
                          onChange={(e) =>
                            setFormData((prev) => ({
                              ...prev,
                              metaContent: {
                                ...prev.metaContent,
                                stories: parseInt(e.target.value) || 0,
                              },
                            }))
                          }
                          className="mt-1.5 h-9"
                        />
                      </div>
                      <div>
                        <Label className="text-sm">Description</Label>
                        <Textarea
                          defaultValue="Daily Instagram/Facebook stories with BTS, updates, and interactive content"
                          className="mt-1.5 resize-none min-h-[45px] text-sm"
                          rows={2}
                        />
                      </div>
                    </div>

                    {/* Feed Posts */}
                    <div className="p-3.5 rounded-lg border border-border bg-background">
                      <div className="flex items-center justify-between mb-2.5">
                        <div className="flex items-center gap-2">
                          <FiImage className="w-4 h-4 text-muted-foreground" />
                          <span className="font-medium text-sm">Feed Posts</span>
                        </div>
                        <Switch
                          checked={formData.metaContent.feedPosts > 0}
                          onCheckedChange={(checked) =>
                            setFormData((prev) => ({
                              ...prev,
                              metaContent: {
                                ...prev.metaContent,
                                feedPosts: checked ? 12 : 0,
                              },
                            }))
                          }
                          className="data-[state=checked]:bg-blue-600"
                        />
                      </div>
                      <div className="mb-2.5">
                        <Label className="text-sm">Number of Feed Posts</Label>
                        <Input
                          type="number"
                          value={formData.metaContent.feedPosts}
                          onChange={(e) =>
                            setFormData((prev) => ({
                              ...prev,
                              metaContent: {
                                ...prev.metaContent,
                                feedPosts: parseInt(e.target.value) || 0,
                              },
                            }))
                          }
                          className="mt-1.5 h-9"
                        />
                      </div>
                      <div>
                        <Label className="text-sm">Description</Label>
                        <Textarea
                          defaultValue="High-quality feed posts with professional imagery and engaging captions"
                          className="mt-1.5 resize-none min-h-[45px] text-sm"
                          rows={2}
                        />
                      </div>
                    </div>

                    {/* Carousel Posts */}
                    <div className="p-3.5 rounded-lg border border-border bg-background">
                      <div className="flex items-center justify-between mb-2.5">
                        <div className="flex items-center gap-2">
                          <FiGrid className="w-4 h-4 text-muted-foreground" />
                          <span className="font-medium text-sm">Carousel Posts</span>
                        </div>
                        <Switch
                          checked={formData.metaContent.carousels > 0}
                          onCheckedChange={(checked) =>
                            setFormData((prev) => ({
                              ...prev,
                              metaContent: {
                                ...prev.metaContent,
                                carousels: checked ? 6 : 0,
                              },
                            }))
                          }
                          className="data-[state=checked]:bg-blue-600"
                        />
                      </div>
                      <div className="mb-2.5">
                        <Label className="text-sm">Number of Carousel Posts</Label>
                        <Input
                          type="number"
                          value={formData.metaContent.carousels}
                          onChange={(e) =>
                            setFormData((prev) => ({
                              ...prev,
                              metaContent: {
                                ...prev.metaContent,
                                carousels: parseInt(e.target.value) || 0,
                              },
                            }))
                          }
                          className="mt-1.5 h-9"
                        />
                      </div>
                      <div>
                        <Label className="text-sm">Description</Label>
                        <Textarea
                          defaultValue="Multi-image carousel posts showcasing different aspects of the production"
                          className="mt-1.5 resize-none min-h-[45px] text-sm"
                          rows={2}
                        />
                      </div>
                    </div>

                    {/* Reels */}
                    <div className="p-3.5 rounded-lg border border-border bg-background">
                      <div className="flex items-center justify-between mb-2.5">
                        <div className="flex items-center gap-2">
                          <FiFilm className="w-4 h-4 text-muted-foreground" />
                          <span className="font-medium text-sm">Reels</span>
                        </div>
                        <Switch
                          checked={formData.metaContent.reels > 0}
                          onCheckedChange={(checked) =>
                            setFormData((prev) => ({
                              ...prev,
                              metaContent: {
                                ...prev.metaContent,
                                reels: checked ? 8 : 0,
                              },
                            }))
                          }
                          className="data-[state=checked]:bg-blue-600"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3 mb-2.5">
                        <div>
                          <Label className="text-sm">Number of Reels</Label>
                          <Input
                            type="number"
                            value={formData.metaContent.reels}
                            onChange={(e) =>
                              setFormData((prev) => ({
                                ...prev,
                                metaContent: {
                                  ...prev.metaContent,
                                  reels: parseInt(e.target.value) || 0,
                                },
                              }))
                            }
                            className="mt-1.5 h-9"
                          />
                        </div>
                        <div>
                          <Label className="text-sm">Duration (seconds)</Label>
                          <Input
                            type="number"
                            value={formData.metaContent.reelDuration}
                            onChange={(e) =>
                              setFormData((prev) => ({
                                ...prev,
                                metaContent: {
                                  ...prev.metaContent,
                                  reelDuration: parseInt(e.target.value) || 0,
                                },
                              }))
                            }
                            className="mt-1.5 h-9"
                          />
                        </div>
                      </div>
                      <div>
                        <Label className="text-sm">Description</Label>
                        <Textarea
                          defaultValue="Short-form video content optimized for Instagram Reels and Facebook"
                          className="mt-1.5 resize-none min-h-[45px] text-sm"
                          rows={2}
                        />
                      </div>
                    </div>

                    {/* Threads */}
                    <div className="p-3.5 rounded-lg border border-border bg-background">
                      <div className="flex items-center justify-between mb-2.5">
                        <div className="flex items-center gap-2">
                          <FiMessageSquare className="w-4 h-4 text-muted-foreground" />
                          <span className="font-medium text-sm">Threads</span>
                        </div>
                        <Switch className="data-[state=checked]:bg-blue-600" />
                      </div>
                      <div className="mb-2.5">
                        <Label className="text-sm">Number of Threads</Label>
                        <Input type="number" defaultValue="5" className="mt-1.5 h-9" />
                      </div>
                      <div>
                        <Label className="text-sm">Description</Label>
                        <Textarea
                          defaultValue="Detailed threads for in-depth stories and announcements"
                          className="mt-1.5 resize-none min-h-[45px] text-sm"
                          rows={2}
                        />
                      </div>
                    </div>

                    {/* Campaign Event Sections */}
                    <div className="mt-5">
                      <div className="flex items-center justify-between mb-2.5">
                        <span className="text-sm font-medium text-foreground">Campaign Event Sections</span>
                      </div>

                      <div className="flex items-center gap-2 mb-3 p-2.5 rounded-lg border-2 border-dashed border-blue-300 bg-blue-50/50 dark:bg-blue-950/10">
                        <Input
                          placeholder="e.g., Instagram Launch Campaign..."
                          className="flex-1 bg-white dark:bg-background h-9 border-border"
                        />
                        <Button size="default" className="gap-2 shrink-0 h-9">
                          <Plus className="w-4 h-4" />
                          Add
                        </Button>
                      </div>

                      {/* Pre-Release Promotions */}
                      <div className="mb-3 p-3.5 rounded-lg border border-border bg-background">
                        <div className="flex items-center justify-between mb-2.5">
                          <div className="flex items-center gap-2">
                            <div className="w-1 h-5 bg-blue-600 rounded-full" />
                            <h4 className="font-medium text-sm">Pre-Release Promotions</h4>
                          </div>
                          <Button variant="ghost" size="sm" className="h-7 w-7 p-0 hover:bg-destructive/10 hover:text-destructive">
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>

                        <div className="flex items-center gap-2 mb-2.5">
                          <Input placeholder="Add promotion" className="flex-1 h-8 text-sm" />
                          <Button variant="outline" size="sm" className="gap-1 h-8 text-sm">
                            <Plus className="w-3.5 h-3.5" />
                            Add
                          </Button>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <div className="flex items-center justify-between py-1.5 px-2.5 rounded-md bg-muted/50 border border-border">
                            <span className="text-xs truncate flex-1">Title Reveal Posts</span>
                            <Switch className="ml-2 scale-75 data-[state=checked]:bg-blue-600" defaultChecked />
                          </div>
                          <div className="flex items-center justify-between py-1.5 px-2.5 rounded-md bg-muted/50 border border-border">
                            <span className="text-xs truncate flex-1">First Look Posters</span>
                            <Switch className="ml-2 scale-75 data-[state=checked]:bg-blue-600" defaultChecked />
                          </div>
                          <div className="flex items-center justify-between py-1.5 px-2.5 rounded-md bg-muted/50 border border-border">
                            <span className="text-xs truncate flex-1">Character Posters</span>
                            <Switch className="ml-2 scale-75 data-[state=checked]:bg-blue-600" defaultChecked />
                          </div>
                          <div className="flex items-center justify-between py-1.5 px-2.5 rounded-md bg-muted/50 border border-border">
                            <span className="text-xs truncate flex-1">BTS Snippets</span>
                            <Switch className="ml-2 scale-75 data-[state=checked]:bg-blue-600" defaultChecked />
                          </div>
                        </div>
                      </div>

                      {/* Post-Release Promotions */}
                      <div className="mb-3 p-3.5 rounded-lg border border-border bg-background">
                        <div className="flex items-center justify-between mb-2.5">
                          <div className="flex items-center gap-2">
                            <div className="w-1 h-5 bg-blue-600 rounded-full" />
                            <h4 className="font-medium text-sm">Post-Release Promotions</h4>
                          </div>
                          <Button variant="ghost" size="sm" className="h-7 w-7 p-0 hover:bg-destructive/10 hover:text-destructive">
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>

                        <div className="flex items-center gap-2 mb-2.5">
                          <Input placeholder="Add promotion" className="flex-1 h-8 text-sm" />
                          <Button variant="outline" size="sm" className="gap-1 h-8 text-sm">
                            <Plus className="w-3.5 h-3.5" />
                            Add
                          </Button>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <div className="flex items-center justify-between py-1.5 px-2.5 rounded-md bg-muted/50 border border-border">
                            <span className="text-xs truncate flex-1">Success Celebration</span>
                            <Switch className="ml-2 scale-75 data-[state=checked]:bg-blue-600" defaultChecked />
                          </div>
                          <div className="flex items-center justify-between py-1.5 px-2.5 rounded-md bg-muted/50 border border-border">
                            <span className="text-xs truncate flex-1">Audience Reactions</span>
                            <Switch className="ml-2 scale-75 data-[state=checked]:bg-blue-600" defaultChecked />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* TWITTER TAB CONTENT */}
                {activePlatform === 'twitter' && (
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label className="text-sm font-medium">Total Tweets in Package</Label>
                        <Input
                          type="number"
                          value={formData.twitterContent.totalCount}
                          onChange={(e) =>
                            setFormData((prev) => ({
                              ...prev,
                              twitterContent: {
                                ...prev.twitterContent,
                                totalCount: parseInt(e.target.value) || 0,
                              },
                            }))
                          }
                          className="mt-1.5 h-9"
                        />
                      </div>
                      <div>
                        <Label className="text-sm font-medium">Tweets as per Demand</Label>
                        <div className="flex items-center gap-3 mt-2.5">
                          <Switch
                            checked={formData.twitterContent.onDemand}
                            onCheckedChange={(checked) =>
                              setFormData((prev) => ({
                                ...prev,
                                twitterContent: { ...prev.twitterContent, onDemand: checked },
                              }))
                            }
                            className="data-[state=checked]:bg-blue-600"
                          />
                          <span className="text-sm text-foreground">Enabled</span>
                        </div>
                      </div>
                    </div>

                    {/* Regular Tweets */}
                    <div className="p-3.5 rounded-lg border border-border bg-background">
                      <div className="flex items-center justify-between mb-2.5">
                        <div className="flex items-center gap-2">
                          <FiMessageSquare className="w-4 h-4 text-muted-foreground" />
                          <span className="font-medium text-sm">Regular Tweets</span>
                        </div>
                        <Switch
                          checked={formData.twitterContent.tweets > 0}
                          onCheckedChange={(checked) =>
                            setFormData((prev) => ({
                              ...prev,
                              twitterContent: {
                                ...prev.twitterContent,
                                tweets: checked ? 25 : 0,
                              },
                            }))
                          }
                          className="data-[state=checked]:bg-blue-600"
                        />
                      </div>
                      <div className="mb-2.5">
                        <Label className="text-sm">Number of Tweets</Label>
                        <Input
                          type="number"
                          value={formData.twitterContent.tweets}
                          onChange={(e) =>
                            setFormData((prev) => ({
                              ...prev,
                              twitterContent: {
                                ...prev.twitterContent,
                                tweets: parseInt(e.target.value) || 0,
                              },
                            }))
                          }
                          className="mt-1.5 h-9"
                        />
                      </div>
                      <div>
                        <Label className="text-sm">Description</Label>
                        <Textarea
                          defaultValue="Regular tweets with updates, announcements, and engagement content"
                          className="mt-1.5 resize-none min-h-[45px] text-sm"
                          rows={2}
                        />
                      </div>
                    </div>

                    {/* Threads */}
                    <div className="p-3.5 rounded-lg border border-border bg-background">
                      <div className="flex items-center justify-between mb-2.5">
                        <div className="flex items-center gap-2">
                          <FiFileText className="w-4 h-4 text-muted-foreground" />
                          <span className="font-medium text-sm">Threads</span>
                        </div>
                        <Switch
                          checked={formData.twitterContent.threads > 0}
                          onCheckedChange={(checked) =>
                            setFormData((prev) => ({
                              ...prev,
                              twitterContent: {
                                ...prev.twitterContent,
                                threads: checked ? 5 : 0,
                              },
                            }))
                          }
                          className="data-[state=checked]:bg-blue-600"
                        />
                      </div>
                      <div className="mb-2.5">
                        <Label className="text-sm">Number of Threads</Label>
                        <Input
                          type="number"
                          value={formData.twitterContent.threads}
                          onChange={(e) =>
                            setFormData((prev) => ({
                              ...prev,
                              twitterContent: {
                                ...prev.twitterContent,
                                threads: parseInt(e.target.value) || 0,
                              },
                            }))
                          }
                          className="mt-1.5 h-9"
                        />
                      </div>
                      <div>
                        <Label className="text-sm">Description</Label>
                        <Textarea
                          defaultValue="Detailed Twitter threads for in-depth stories and announcements"
                          className="mt-1.5 resize-none min-h-[45px] text-sm"
                          rows={2}
                        />
                      </div>
                    </div>

                    {/* Spaces */}
                    <div className="p-3.5 rounded-lg border border-border bg-background">
                      <div className="flex items-center justify-between mb-2.5">
                        <div className="flex items-center gap-2">
                          <FiMic className="w-4 h-4 text-muted-foreground" />
                          <span className="font-medium text-sm">Spaces</span>
                        </div>
                        <Switch
                          checked={formData.twitterContent.spaces > 0}
                          onCheckedChange={(checked) =>
                            setFormData((prev) => ({
                              ...prev,
                              twitterContent: {
                                ...prev.twitterContent,
                                spaces: checked ? 3 : 0,
                              },
                            }))
                          }
                          className="data-[state=checked]:bg-blue-600"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3 mb-2.5">
                        <div>
                          <Label className="text-sm">Number of Spaces</Label>
                          <Input
                            type="number"
                            value={formData.twitterContent.spaces}
                            onChange={(e) =>
                              setFormData((prev) => ({
                                ...prev,
                                twitterContent: {
                                  ...prev.twitterContent,
                                  spaces: parseInt(e.target.value) || 0,
                                },
                              }))
                            }
                            className="mt-1.5 h-9"
                          />
                        </div>
                        <div>
                          <Label className="text-sm">Duration (minutes)</Label>
                          <Input
                            type="number"
                            value={formData.twitterContent.spaceDuration}
                            onChange={(e) =>
                              setFormData((prev) => ({
                                ...prev,
                                twitterContent: {
                                  ...prev.twitterContent,
                                  spaceDuration: parseInt(e.target.value) || 0,
                                },
                              }))
                            }
                            className="mt-1.5 h-9"
                          />
                        </div>
                      </div>
                      <div>
                        <Label className="text-sm">Description</Label>
                        <Textarea
                          defaultValue="Live audio conversations with cast, crew, and fans"
                          className="mt-1.5 resize-none min-h-[45px] text-sm"
                          rows={2}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* LINKEDIN TAB CONTENT */}
                {activePlatform === 'linkedin' && (
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label className="text-sm font-medium">Total Posts in Package</Label>
                        <Input
                          type="number"
                          value={formData.linkedInContent.totalCount}
                          onChange={(e) =>
                            setFormData((prev) => ({
                              ...prev,
                              linkedInContent: {
                                ...prev.linkedInContent,
                                totalCount: parseInt(e.target.value) || 0,
                              },
                            }))
                          }
                          className="mt-1.5 h-9"
                        />
                      </div>
                      <div>
                        <Label className="text-sm font-medium">Posts as per Demand</Label>
                        <div className="flex items-center gap-3 mt-2.5">
                          <Switch
                            checked={formData.linkedInContent.onDemand}
                            onCheckedChange={(checked) =>
                              setFormData((prev) => ({
                                ...prev,
                                linkedInContent: { ...prev.linkedInContent, onDemand: checked },
                              }))
                            }
                            className="data-[state=checked]:bg-blue-600"
                          />
                          <span className="text-sm text-foreground">Enabled</span>
                        </div>
                      </div>
                    </div>

                    {/* Articles */}
                    <div className="p-3.5 rounded-lg border border-border bg-background">
                      <div className="flex items-center justify-between mb-2.5">
                        <div className="flex items-center gap-2">
                          <FiFileText className="w-4 h-4 text-muted-foreground" />
                          <span className="font-medium text-sm">Articles</span>
                        </div>
                        <Switch
                          checked={formData.linkedInContent.articles > 0}
                          onCheckedChange={(checked) =>
                            setFormData((prev) => ({
                              ...prev,
                              linkedInContent: {
                                ...prev.linkedInContent,
                                articles: checked ? 5 : 0,
                              },
                            }))
                          }
                          className="data-[state=checked]:bg-blue-600"
                        />
                      </div>
                      <div className="mb-2.5">
                        <Label className="text-sm">Number of Articles</Label>
                        <Input
                          type="number"
                          value={formData.linkedInContent.articles}
                          onChange={(e) =>
                            setFormData((prev) => ({
                              ...prev,
                              linkedInContent: {
                                ...prev.linkedInContent,
                                articles: parseInt(e.target.value) || 0,
                              },
                            }))
                          }
                          className="mt-1.5 h-9"
                        />
                      </div>
                      <div>
                        <Label className="text-sm">Description</Label>
                        <Textarea
                          defaultValue="Thought leadership articles, industry insights, and professional content"
                          className="mt-1.5 resize-none min-h-[45px] text-sm"
                          rows={2}
                        />
                      </div>
                    </div>

                    {/* Video Posts */}
                    <div className="p-3.5 rounded-lg border border-border bg-background">
                      <div className="flex items-center justify-between mb-2.5">
                        <div className="flex items-center gap-2">
                          <FiVideo className="w-4 h-4 text-muted-foreground" />
                          <span className="font-medium text-sm">Video Posts</span>
                        </div>
                        <Switch className="data-[state=checked]:bg-blue-600" defaultChecked />
                      </div>
                      <div className="grid grid-cols-2 gap-3 mb-2.5">
                        <div>
                          <Label className="text-sm">Number of Videos</Label>
                          <Input type="number" defaultValue="6" className="mt-1.5 h-9" />
                        </div>
                        <div>
                          <Label className="text-sm">Duration (minutes)</Label>
                          <Input type="number" defaultValue="3" className="mt-1.5 h-9" />
                        </div>
                      </div>
                      <div>
                        <Label className="text-sm">Description</Label>
                        <Textarea
                          defaultValue="Professional video content, BTS clips, interviews, and promotional videos"
                          className="mt-1.5 resize-none min-h-[45px] text-sm"
                          rows={2}
                        />
                      </div>
                    </div>

                    {/* Document Posts */}
                    <div className="p-3.5 rounded-lg border border-border bg-background">
                      <div className="flex items-center justify-between mb-2.5">
                        <div className="flex items-center gap-2">
                          <FiFile className="w-4 h-4 text-muted-foreground" />
                          <span className="font-medium text-sm">Document Posts</span>
                        </div>
                        <Switch className="data-[state=checked]:bg-blue-600" defaultChecked />
                      </div>
                      <div className="mb-2.5">
                        <Label className="text-sm">Number of Documents</Label>
                        <Input type="number" defaultValue="4" className="mt-1.5 h-9" />
                      </div>
                      <div>
                        <Label className="text-sm">Description</Label>
                        <Textarea
                          defaultValue="PDFs, presentations, case studies, and professional reports"
                          className="mt-1.5 resize-none min-h-[45px] text-sm"
                          rows={2}
                        />
                      </div>
                    </div>

                    {/* Polls */}
                    <div className="p-3.5 rounded-lg border border-border bg-background">
                      <div className="flex items-center justify-between mb-2.5">
                        <div className="flex items-center gap-2">
                          <FiBarChart2 className="w-4 h-4 text-muted-foreground" />
                          <span className="font-medium text-sm">Polls</span>
                        </div>
                        <Switch
                          checked={formData.linkedInContent.polls > 0}
                          onCheckedChange={(checked) =>
                            setFormData((prev) => ({
                              ...prev,
                              linkedInContent: {
                                ...prev.linkedInContent,
                                polls: checked ? 3 : 0,
                              },
                            }))
                          }
                          className="data-[state=checked]:bg-blue-600"
                        />
                      </div>
                      <div className="mb-2.5">
                        <Label className="text-sm">Number of Polls</Label>
                        <Input
                          type="number"
                          value={formData.linkedInContent.polls}
                          onChange={(e) =>
                            setFormData((prev) => ({
                              ...prev,
                              linkedInContent: {
                                ...prev.linkedInContent,
                                polls: parseInt(e.target.value) || 0,
                              },
                            }))
                          }
                          className="mt-1.5 h-9"
                        />
                      </div>
                      <div>
                        <Label className="text-sm">Description</Label>
                        <Textarea
                          defaultValue="Engaging polls for audience interaction and feedback"
                          className="mt-1.5 resize-none min-h-[45px] text-sm"
                          rows={2}
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Timeline Event Sections */}
              <div className="mb-6">
                <div className="flex items-center justify-between mb-2.5">
                  <span className="text-sm font-medium text-foreground">Timeline Event Sections</span>
                </div>

                <div className="flex items-center gap-2 mb-3 p-2.5 rounded-lg border-2 border-dashed border-blue-300 bg-blue-50/50 dark:bg-blue-950/10">
                  <Input
                    value={newSectionName}
                    onChange={(e) => setNewSectionName(e.target.value)}
                    placeholder="e.g., OTT Launch Events..."
                    className="flex-1 bg-white dark:bg-background h-9 border-border"
                  />
                  <Button size="default" onClick={addSection} className="gap-2 shrink-0 h-9">
                    <Plus className="w-4 h-4" />
                    Add
                  </Button>
                </div>

                {formData.eventSections.map((section) => (
                  <div key={section.id} className="mb-3 p-3.5 rounded-lg border border-border bg-background">
                    <div className="flex items-center justify-between mb-2.5">
                      <div className="flex items-center gap-2">
                        <div className="w-1 h-5 bg-blue-600 rounded-full" />
                        <h4 className="font-medium text-sm">{section.name}</h4>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 w-7 p-0 hover:bg-destructive/10 hover:text-destructive"
                        onClick={() => deleteSection(section.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>

                    <div className="flex items-center gap-2 mb-2.5">
                      <Input
                        value={newEventName[section.id] || ''}
                        onChange={(e) =>
                          setNewEventName((prev) => ({ ...prev, [section.id]: e.target.value }))
                        }
                        placeholder="Add event"
                        className="flex-1 h-8 text-sm"
                      />
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => addEvent(section.id)}
                        className="gap-1 h-8 text-sm"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Add
                      </Button>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      {section.events.map((event) => (
                        <div
                          key={event.id}
                          className="flex items-center justify-between py-1.5 px-2.5 rounded-md bg-muted/50 border border-border"
                        >
                          <span className="text-xs truncate flex-1">{event.name}</span>
                          <Switch
                            checked={event.enabled}
                            onCheckedChange={() => toggleEvent(section.id, event.id)}
                            className="ml-2 scale-75 data-[state=checked]:bg-blue-600"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Preview Section - Flexible Width */}
            <div className="flex-1 min-w-[400px] max-w-[500px] border-l border-border bg-muted/20 p-6 overflow-y-auto scrollbar-thin">
              <LivePreview 
                package_={formData} 
                activePlatform={activePlatform}
                onPlatformChange={setActivePlatform}
              />
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
};