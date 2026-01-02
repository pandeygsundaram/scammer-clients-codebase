'use client';

import { useState, useEffect } from 'react';
import { Grid, List, Plus, Search, Loader2, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Package } from '@/types/package';
import { PackageCard } from '@/components/workspace/social-media/PackageCard';
import { PackageDrawer } from '@/components/workspace/social-media/PackageDrawer';
import { SocialMediaSidebar } from '@/components/workspace/social-media/SocialMediaSidebar';
import { SocialMediaTopbar } from '@/components/workspace/social-media/SocialMediaTopbar';
import { EditProfile } from '@/components/workspace/social-media/EditProfile';
import { useSocialMediaPackages } from '@/hooks/use-social-media-packages';
import { getAccountProfile, ProfileData as ApiProfileData } from '@/lib/api/social-media';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import {
  FiYoutube,
  FiFacebook,
  FiInstagram,
  FiTwitter,
} from 'react-icons/fi';

// Frontend-managed profile data type
interface FrontendProfileData {
  metaRole: string;
  youtubeCategories: string;
  languages: string;
  location: string;
  responseTime: string;
  eventSections: Array<{
    id: string;
    name: string;
    events: Array<{ id: string; name: string; enabled: boolean }>;
  }>;
}

const DEFAULT_FRONTEND_DATA: FrontendProfileData = {
  metaRole: 'Entertainer, Educator, Influencer',
  youtubeCategories: 'Film, OTT, Food',
  languages: 'Kannada, English, Live Events',
  location: 'Bengaluru, Karnataka',
  responseTime: '2-4 hours',
  eventSections: [
    {
      id: 'pre-release',
      name: 'Pre-Release',
      events: [
        { id: '1', name: 'Film Title Reveal Coverage', enabled: true },
        { id: '2', name: 'Cast & Crew Interviews', enabled: true },
        { id: '3', name: 'Music Launch Event Coverage', enabled: true },
        { id: '4', name: 'Press Conference Live Streaming', enabled: true },
        { id: '5', name: 'Trailer Launch Special Segment', enabled: true },
      ]
    },
    {
      id: 'release-day',
      name: 'Release Day',
      events: [
        { id: '6', name: '1st Day 1st Show Coverage', enabled: true },
        { id: '7', name: 'Theatre Visit Live', enabled: true },
        { id: '8', name: 'Audience Reaction Compilation', enabled: true },
        { id: '9', name: 'Celebrity Support Coverage', enabled: true },
      ]
    },
    {
      id: 'post-release',
      name: 'Post-Release',
      events: [
        { id: '10', name: 'Success Meet Coverage', enabled: true },
        { id: '11', name: 'Box Office Updates', enabled: true },
        { id: '12', name: 'Panel Discussion with Team', enabled: true },
        { id: '13', name: 'Review Round-up', enabled: true },
      ]
    },
  ],
};

export default function SocialMediaPackages() {
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerMode, setDrawerMode] = useState<'create' | 'edit'>('create');
  const [selectedPackage, setSelectedPackage] = useState<Package | null>(null);
  const [activeSection, setActiveSection] = useState('orders');
  const [activeTab, setActiveTab] = useState<'services' | 'overview'>('services');
  const [editProfileOpen, setEditProfileOpen] = useState(false);
  
  // Profile state - from backend API
  const [apiProfile, setApiProfile] = useState<ApiProfileData | null>(null);
  const [isLoadingProfile, setIsLoadingProfile] = useState(true);
  
  // Frontend-managed profile data
  const [frontendData, setFrontendData] = useState<FrontendProfileData>(DEFAULT_FRONTEND_DATA);
  
  const { toast } = useToast();
  
  // Use the API hook
  const {
    packages,
    platforms,
    isLoading,
    error,
    refetch,
    createPackage,
    updatePackage,
    deletePackage,
  } = useSocialMediaPackages();

  // Load profile data on mount
  useEffect(() => {
    loadProfile();
    loadFrontendData();
  }, []);

  // Save frontend data to localStorage whenever it changes
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('social-media-frontend-profile', JSON.stringify(frontendData));
    }
  }, [frontendData]);

  const loadProfile = async () => {
    try {
      setIsLoadingProfile(true);
      const response = await getAccountProfile();
      setApiProfile(response.data);
      console.log('✅ Profile loaded:', response.data);
    } catch (error) {
      console.error('Failed to load profile:', error);
      toast({
        title: 'Error loading profile',
        description: error instanceof Error ? error.message : 'Failed to load profile',
        variant: 'destructive',
      });
    } finally {
      setIsLoadingProfile(false);
    }
  };

  const loadFrontendData = () => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('social-media-frontend-profile');
      if (saved) {
        try {
          setFrontendData(JSON.parse(saved));
        } catch (error) {
          console.error('Failed to parse saved profile data:', error);
          setFrontendData(DEFAULT_FRONTEND_DATA);
        }
      }
    }
  };

  const filteredPackages = packages.filter(
    (pkg) =>
      pkg.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      pkg.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleCreatePackage = () => {
    setSelectedPackage(null);
    setDrawerMode('create');
    setDrawerOpen(true);
  };

  const handleEditPackage = (pkg: Package) => {
    setSelectedPackage(pkg);
    setDrawerMode('edit');
    setDrawerOpen(true);
  };

  const handleDeletePackage = async (pkg: Package) => {
    try {
      await deletePackage(pkg.id);
      toast({
        title: 'Package deleted',
        description: `${pkg.name} has been deleted successfully.`,
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to delete package',
        variant: 'destructive',
      });
    }
  };

  const handleSavePackage = async (data: Omit<Package, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      if (drawerMode === 'create') {
        await createPackage(data);
        toast({
          title: 'Package created',
          description: `${data.name} has been created successfully.`,
        });
      } else if (selectedPackage) {
        await updatePackage(selectedPackage.id, data);
        toast({
          title: 'Package updated',
          description: `${data.name} has been updated successfully.`,
        });
      }
      setDrawerOpen(false);
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : `Failed to ${drawerMode} package`,
        variant: 'destructive',
      });
    }
  };

  const handleSaveProfile = (data: FrontendProfileData) => {
    setFrontendData(data);
    // Don't show toast here - it's shown in EditProfile component
  };

  const handleProfileUpdate = async () => {
    // Reload profile after backend update
    await loadProfile();
  };

  // Helper function to get profile image initials
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  // Get platform icon
  const getPlatformIcon = (code: string) => {
    const lowerCode = code.toLowerCase();
    switch (lowerCode) {
      case 'youtube':
        return <FiYoutube className="w-5 h-5 text-red-600" />;
      case 'meta':
        return <FiFacebook className="w-5 h-5 text-blue-600" />;
      case 'x':
      case 'twitter':
        return <FiTwitter className="w-5 h-5 text-black" />;
      case 'instagram':
        return <FiInstagram className="w-5 h-5 text-pink-600" />;
      default:
        return null;
    }
  };

  // Get platform color
  const getPlatformColor = (code: string) => {
    const lowerCode = code.toLowerCase();
    switch (lowerCode) {
      case 'youtube':
        return 'bg-red-50';
      case 'meta':
        return 'bg-blue-50';
      case 'x':
      case 'twitter':
        return 'bg-gray-100';
      case 'instagram':
        return 'bg-pink-50';
      default:
        return 'bg-gray-100';
    }
  };

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* Sidebar */}
      <SocialMediaSidebar activeSection={activeSection} onSectionChange={setActiveSection} />

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Topbar */}
        <SocialMediaTopbar />

        {/* Page Content */}
        <div className="flex-1 overflow-y-auto">
          {/* Header Profile Section */}
          <div className="border-b border-border bg-card">
            <div className="max-w-[1400px] mx-auto px-6 py-6">
              {isLoadingProfile ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="w-6 h-6 animate-spin text-primary" />
                  <span className="ml-3 text-muted-foreground">Loading profile...</span>
                </div>
              ) : apiProfile ? (
                <div className="flex items-start gap-6">
                  {/* Avatar */}
                  <div className="w-24 h-24 rounded-lg bg-muted border border-border flex items-center justify-center overflow-hidden shrink-0">
                    {apiProfile.image ? (
                      <img 
                        src={apiProfile.image} 
                        alt={apiProfile.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
                        <span className="text-2xl font-bold text-primary">
                          {getInitials(apiProfile.name)}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Profile Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-2 flex-wrap">
                      <h1 className="text-2xl font-bold text-foreground">{apiProfile.name}</h1>
                      <span className="w-5 h-5 rounded-full bg-primary flex items-center justify-center shrink-0">
                        <svg viewBox="0 0 24 24" fill="white" className="w-3 h-3">
                          <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" />
                        </svg>
                      </span>
                      <Badge variant="secondary" className="text-xs capitalize">
                        {apiProfile.influencer_type}
                      </Badge>
                      {apiProfile.tags && (
                        <Badge variant="outline" className="text-xs">
                          {apiProfile.tags}
                        </Badge>
                      )}
                    </div>

                    {/* Description from API */}
                    {apiProfile.description && (
                      <p className="text-muted-foreground mb-4 max-w-2xl">
                        {apiProfile.description}
                      </p>
                    )}

                    {/* Info Grid - Mixed from Backend and Frontend */}
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-sm">
                      <div>
                        <span className="text-muted-foreground block mb-1">Location</span>
                        <span className="font-medium">{frontendData.location}</span>
                      </div>
                      
                      <div>
                        <span className="text-muted-foreground block mb-1">Response</span>
                        <span className="font-medium">
                          {apiProfile.response_time || frontendData.responseTime}
                        </span>
                      </div>
                      
                      <div>
                        <span className="text-muted-foreground block mb-1">Role</span>
                        <span className="font-medium">
                          {apiProfile.meta_role || frontendData.metaRole}
                        </span>
                      </div>
                      
                      <div>
                        <span className="text-muted-foreground block mb-1">Categories</span>
                        <span className="font-medium">
                          {apiProfile.youtube_category || frontendData.youtubeCategories}
                        </span>
                      </div>
                      
                      <div>
                        <span className="text-muted-foreground block mb-1">Language</span>
                        <span className="font-medium">{frontendData.languages}</span>
                      </div>
                    </div>
                  </div>

                  <Button variant="outline" className="shrink-0" onClick={() => setEditProfileOpen(true)}>
                    Edit Profile
                  </Button>
                </div>
              ) : (
                <div className="text-center py-8">
                  <p className="text-muted-foreground mb-4">Failed to load profile</p>
                  <Button onClick={loadProfile} variant="outline">
                    Retry
                  </Button>
                </div>
              )}
            </div>
          </div>

          {/* Tabs */}
          <div className="border-b border-border bg-card">
            <div className="max-w-[1400px] mx-auto px-6">
              <div className="flex items-center gap-8">
                <button 
                  onClick={() => setActiveTab('services')}
                  className={cn(
                    "py-3 px-1 border-b-2 font-medium text-sm transition-colors",
                    activeTab === 'services' 
                      ? "border-primary text-primary" 
                      : "border-transparent text-muted-foreground hover:text-foreground"
                  )}
                >
                  Services & Packages
                </button>
                <button 
                  onClick={() => setActiveTab('overview')}
                  className={cn(
                    "py-3 px-1 border-b-2 font-medium text-sm transition-colors",
                    activeTab === 'overview' 
                      ? "border-primary text-primary" 
                      : "border-transparent text-muted-foreground hover:text-foreground"
                  )}
                >
                  Overview
                </button>
              </div>
            </div>
          </div>

          {/* Tab Content */}
          {activeTab === 'services' ? (
            // Services & Packages Content
          <div className="max-w-[1400px] mx-auto px-6 py-8">
            {/* Package Management Header */}
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold text-foreground">Package Management</h2>
                <p className="text-muted-foreground">Create and manage your multi-platform service packages</p>
              </div>
              <Button onClick={handleCreatePackage} className="gap-2" disabled={isLoading}>
                <Plus className="w-4 h-4" />
                Create New Package
              </Button>
            </div>

            {/* Error Alert */}
            {error && (
              <Alert variant="destructive" className="mb-6">
                <AlertDescription>
                  {error.message}
                  <Button variant="outline" size="sm" onClick={refetch} className="ml-4">
                    Retry
                  </Button>
                </AlertDescription>
              </Alert>
            )}

            {/* Platform Status */}
            {platforms.length > 0 && (
              <div className="mb-6 p-4 bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                <p className="text-sm text-blue-900 dark:text-blue-100">
                  <strong>{platforms.length} platforms</strong> available: {platforms.map(p => p.platform_name).join(', ')}
                </p>
              </div>
            )}

            {/* Toolbar */}
            <div className="flex items-center justify-between mb-6 p-4 bg-card rounded-lg border border-border">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-primary" />
                  <span className="text-sm font-medium">
                    Total Packages: {isLoading ? '...' : packages.length}
                  </span>
                </div>

                <div className="relative w-80">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Search packages..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9"
                    disabled={isLoading}
                  />
                </div>
              </div>

              <div className="flex items-center gap-1 bg-muted/50 rounded-lg p-1">
                <Button
                  variant={viewMode === 'grid' ? 'secondary' : 'ghost'}
                  size="sm"
                  onClick={() => setViewMode('grid')}
                  className="gap-1.5"
                  disabled={isLoading}
                >
                  <Grid className="w-4 h-4" />
                  Grid
                </Button>
                <Button
                  variant={viewMode === 'list' ? 'secondary' : 'ghost'}
                  size="sm"
                  onClick={() => setViewMode('list')}
                  className="gap-1.5"
                  disabled={isLoading}
                >
                  <List className="w-4 h-4" />
                  List
                </Button>
              </div>
            </div>

            {/* Loading State */}
            {isLoading && (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
                <span className="ml-3 text-muted-foreground">Loading packages...</span>
              </div>
            )}

            {/* Package Grid */}
            {!isLoading && (
              <>
                <div
                  className={cn(
                    'grid gap-5',
                    viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4' : 'grid-cols-1'
                  )}
                >
                  {filteredPackages.map((pkg) => (
                    <PackageCard
                      key={pkg.id}
                      package_={pkg}
                      onEdit={handleEditPackage}
                      onDelete={handleDeletePackage}
                    />
                  ))}
                </div>

                {filteredPackages.length === 0 && !isLoading && (
                  <div className="text-center py-12">
                    <p className="text-muted-foreground">
                      {searchQuery 
                        ? 'No packages found matching your search.' 
                        : 'No packages found. Create your first package to get started.'}
                    </p>
                  </div>
                )}
              </>
            )}
          </div>
          ) : (
            // Overview Tab Content
            <div className="max-w-[1400px] mx-auto px-6 py-8">
              {isLoadingProfile ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="w-6 h-6 animate-spin text-primary" />
                  <span className="ml-3 text-muted-foreground">Loading overview...</span>
                </div>
              ) : apiProfile ? (
                <>
                  {/* Platform Performance Section */}
                  {apiProfile.platforms.length > 0 && (
                    <div className="mb-8">
                      <div className="flex items-center justify-between mb-6">
                        <h2 className="text-xl font-bold text-foreground">Platform Performance</h2>
                        <Button variant="outline" className="gap-2" onClick={() => setEditProfileOpen(true)}>
                          <Plus className="w-4 h-4" />
                          Add Platform
                        </Button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {apiProfile.platforms.map((platform) => (
                          <div key={platform.id} className={cn(
                            "border border-gray-200 rounded-lg p-6",
                            getPlatformColor(platform.socialmedia.code)
                          )}>
                            <div className="flex items-center justify-between mb-6">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center shadow-sm">
                                  {getPlatformIcon(platform.socialmedia.code)}
                                </div>
                                <div>
                                  <h3 className="font-semibold text-gray-900">{platform.socialmedia.name}</h3>
                                  <p className="text-sm text-gray-500">@{apiProfile.name.toLowerCase().replace(/\s+/g, '')}</p>
                                </div>
                              </div>
                              <div className="text-right">
                                <p className="text-xs text-gray-500 mb-1">ENGAGEMENT</p>
                                <p className="text-lg font-semibold text-gray-900">
                                  {platform.extra_fields?.engagement_rate || '--'}
                                </p>
                              </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <p className="text-xs text-gray-500 mb-1">Total Views</p>
                                <p className="text-sm font-medium text-gray-900">{platform.total_views}</p>
                              </div>

                              {platform.socialmedia.code.toLowerCase() === 'youtube' ? (
                                <>
                                  {platform.extra_fields?.subscribers && (
                                    <div>
                                      <p className="text-xs text-gray-500 mb-1">Subscribers</p>
                                      <p className="text-sm font-medium text-gray-900">{platform.extra_fields.subscribers}</p>
                                    </div>
                                  )}
                                  {platform.extra_fields?.views_28d && (
                                    <div>
                                      <p className="text-xs text-gray-500 mb-1">28d Views</p>
                                      <p className="text-sm font-medium text-gray-900">{platform.extra_fields.views_28d}</p>
                                    </div>
                                  )}
                                  {platform.extra_fields?.watch_time && (
                                    <div>
                                      <p className="text-xs text-gray-500 mb-1">Watch Time</p>
                                      <p className="text-sm font-medium text-gray-900">{platform.extra_fields.watch_time}</p>
                                    </div>
                                  )}
                                  {platform.extra_fields?.avg_views && (
                                    <div>
                                      <p className="text-xs text-gray-500 mb-1">Avg Views</p>
                                      <p className="text-sm font-medium text-gray-900">{platform.extra_fields.avg_views}</p>
                                    </div>
                                  )}
                                  {platform.extra_fields?.frequency && (
                                    <div>
                                      <p className="text-xs text-gray-500 mb-1">Frequency</p>
                                      <p className="text-sm font-medium text-gray-900">{platform.extra_fields.frequency}</p>
                                    </div>
                                  )}
                                  {platform.extra_fields?.top_video_views && (
                                    <div>
                                      <p className="text-xs text-gray-500 mb-1">Top Video Views</p>
                                      <p className="text-sm font-medium text-gray-900">{platform.extra_fields.top_video_views}</p>
                                    </div>
                                  )}
                                </>
                              ) : (
                                <>
                                  {platform.extra_fields?.followers && (
                                    <div>
                                      <p className="text-xs text-gray-500 mb-1">Followers</p>
                                      <p className="text-sm font-medium text-gray-900">{platform.extra_fields.followers}</p>
                                    </div>
                                  )}
                                  {platform.extra_fields?.avg_likes && (
                                    <div>
                                      <p className="text-xs text-gray-500 mb-1">Avg Likes</p>
                                      <p className="text-sm font-medium text-gray-900">{platform.extra_fields.avg_likes}</p>
                                    </div>
                                  )}
                                  {platform.extra_fields?.avg_comments && (
                                    <div>
                                      <p className="text-xs text-gray-500 mb-1">Avg Comments</p>
                                      <p className="text-sm font-medium text-gray-900">{platform.extra_fields.avg_comments}</p>
                                    </div>
                                  )}
                                  {platform.extra_fields?.avg_shares && (
                                    <div>
                                      <p className="text-xs text-gray-500 mb-1">Avg Shares</p>
                                      <p className="text-sm font-medium text-gray-900">{platform.extra_fields.avg_shares}</p>
                                    </div>
                                  )}
                                </>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Core Deliverables Section - From Frontend Data */}
                  {frontendData.eventSections.length > 0 && (
                    <div className="space-y-6">
                      {frontendData.eventSections.map((section) => (
                        <div key={section.id} className="bg-white rounded-lg border border-gray-200 p-6">
                          <h2 className="text-xl font-bold text-gray-900 mb-6">{section.name}</h2>
                          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                            {section.events.map((event) => (
                              <div key={event.id} className="flex items-center gap-2 text-sm text-gray-700">
                                <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
                                <span>{event.name}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <div className="text-center py-12">
                  <p className="text-muted-foreground mb-4">Failed to load overview data</p>
                  <Button onClick={loadProfile} variant="outline">
                    Retry
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Package Drawer */}
      <PackageDrawer
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        package_={selectedPackage}
        onSave={handleSavePackage}
        mode={drawerMode}
      />

      {/* Edit Profile Drawer */}
      <EditProfile
        open={editProfileOpen}
        onClose={() => setEditProfileOpen(false)}
        onSave={handleSaveProfile}
        frontendData={frontendData}
        apiProfile={apiProfile}
        onProfileUpdate={handleProfileUpdate}
      />
    </div>
  );
}