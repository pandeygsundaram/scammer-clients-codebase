'use client';

import { useState } from 'react';
import { Grid, List, Plus, Search, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Package } from '@/types/package';
import { PackageCard } from '@/components/workspace/social-media/PackageCard';
import { PackageDrawer } from '@/components/workspace/social-media/PackageDrawer';
import { SocialMediaSidebar } from '@/components/workspace/social-media/SocialMediaSidebar';
import { SocialMediaTopbar } from '@/components/workspace/social-media/SocialMediaTopbar';
import OverviewPage from '@/components/workspace/social-media/OverviewPage';
import { EditProfile } from '@/components/workspace/social-media/EditProfile';
import { useSocialMediaPackages } from '@/hooks/use-social-media-packages';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

export default function SocialMediaPackages() {
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerMode, setDrawerMode] = useState<'create' | 'edit'>('create');
  const [selectedPackage, setSelectedPackage] = useState<Package | null>(null);
  const [activeSection, setActiveSection] = useState('orders');
  const [activeTab, setActiveTab] = useState<'services' | 'overview'>('services');
  const [editProfileOpen, setEditProfileOpen] = useState(false);
  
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
              <div className="flex items-start gap-6">
                {/* Avatar */}
                <div className="w-24 h-24 rounded-lg bg-muted border border-border flex items-center justify-center overflow-hidden shrink-0">
                  <div className="w-full h-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
                    <span className="text-2xl font-bold text-primary">TV9</span>
                  </div>
                </div>

                {/* Profile Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-2 flex-wrap">
                    <h1 className="text-2xl font-bold text-foreground">TV9 Kannada</h1>
                    <span className="w-5 h-5 rounded-full bg-primary flex items-center justify-center shrink-0">
                      <svg viewBox="0 0 24 24" fill="white" className="w-3 h-3">
                        <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" />
                      </svg>
                    </span>
                    <Badge variant="secondary" className="text-xs">Brand</Badge>
                    <Badge variant="outline" className="text-xs">News Channel</Badge>
                  </div>

                  <p className="text-muted-foreground mb-4 max-w-2xl">
                    Leading Kannada news channel with extensive reach across Karnataka. Specializing in breaking news, exclusive interviews, and film industry coverage.
                  </p>

                  <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-sm">
                    <div>
                      <span className="text-muted-foreground block mb-1">Location</span>
                      <span className="font-medium">Bengaluru, Karnataka</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground block mb-1">Response</span>
                      <span className="font-medium">2-4 hours</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground block mb-1">Role</span>
                      <span className="font-medium">Entertainer</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground block mb-1">Categories</span>
                      <span className="font-medium">Film | OTT | Food</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground block mb-1">Language</span>
                      <span className="font-medium">Kannada | English</span>
                    </div>
                  </div>
                </div>

                <Button variant="outline" className="shrink-0" onClick={() => setEditProfileOpen(true)}>
                  Edit Profile
                </Button>
              </div>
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
            // Overview Content
            <OverviewPage />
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
        onSave={(data) => {
          console.log('Profile saved:', data);
          toast({
            title: 'Profile updated',
            description: 'Your profile has been updated successfully.',
          });
        }}
      />
    </div>
  );
}