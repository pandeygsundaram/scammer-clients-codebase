// app/workspace/inventory/hoardings/page.tsx - FIGMA DESIGN STYLED

'use client';

import { useState, useMemo, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, Building2, Settings } from 'lucide-react';

import { AgencyTopBar } from '@/components/workspace/layout/AgencyTopBar';
import { BillboardStats } from '@/components/workspace/hoardings/BillboardStats';
import { BillboardFilters } from '@/components/workspace/hoardings/BillboardFilters';
import { BillboardGrid } from '@/components/workspace/hoardings/BillboardGrid';
import { CreateBillboardDrawer } from '@/components/workspace/hoardings/CreateBillboardDrawer';
import { BillboardDetailsDrawer } from '@/components/workspace/hoardings/BillboardDetailsDrawer';
import { HoardingPublicationDetails } from '@/components/workspace/hoardings/HoardingPublicationDetails';
import type { HoardingPublicationDetailsData } from '@/components/workspace/hoardings/HoardingPublicationDetails';

import type { Billboard } from '@/types/billboard';
import { hoardingAPI } from '@/lib/api/hoarding';
import { hoardingAgencyProfileAPI } from '@/lib/api/PublicationProfiles/hoardingAgencyProfile';
import { userAccountAPI } from '@/lib/api/userAccountAPI';
import { getUserInfo } from '@/lib/utils/getUserInfo';
import toast from 'react-hot-toast';
import type { HoardingAgencyProfile } from '@/lib/api/PublicationProfiles/hoardingAgencyProfile';
import ProfileSettings from '@/components/workspace/settings/ProfileSettings';

type SetupStep = 'profile_settings' | 'agency_profile' | 'complete';

export default function HoardingsPage() {
  // User info state
  const [userInfo, setUserInfo] = useState({
    name: 'User',
    email: 'user@example.com',
    role: 'Admin',
    accountType: 'Hoarding Agency',
  });

  // Setup flow state
  const [currentStep, setCurrentStep] = useState<SetupStep>('complete');
  const [isInitializing, setIsInitializing] = useState(true);
  const [agencyProfile, setAgencyProfile] = useState<HoardingAgencyProfile | null>(null);
  const [publicationData, setPublicationData] = useState<HoardingPublicationDetailsData>({
    agencyName: '',
    establishedYear: '',
    portfolioValue: '',
    description: '',
    logo: '',
    coverageCities: [],
    coverageStates: [],
    gstRate: 18,
    isActive: true,
  });

  // Tab state
  const [activeTab, setActiveTab] = useState<'inventory' | 'profile'>('inventory');

  // Billboard state
  const [billboards, setBillboards] = useState<Billboard[]>([]);
  const [isLoadingBillboards, setIsLoadingBillboards] = useState(false);

  // Existing state
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [selectedBillboard, setSelectedBillboard] = useState<Billboard | null>(null);
  const [editBillboardId, setEditBillboardId] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [statusFilter, setStatusFilter] = useState('');
  const [cityFilter, setCityFilter] = useState('');
  const [formatFilter, setFormatFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [sortBy, setSortBy] = useState('recent');

  // Initialize workspace
  useEffect(() => {
    initializeWorkspace();
    loadUserInfo();
  }, []);

  // Load billboards when workspace is complete
  useEffect(() => {
    if (currentStep === 'complete' && activeTab === 'inventory') {
      loadBillboards();
    }
  }, [currentStep, activeTab]);

  const loadUserInfo = async () => {
    try {
      const info = getUserInfo();
      const profileData = await userAccountAPI.getProfile();
      
      setUserInfo({
        name: profileData.user.full_name || info.name || 'User',
        email: profileData.user.email || info.email || 'user@example.com',
        role: info.role || 'Admin',
        accountType: 'Hoarding Agency',
      });
    } catch (error) {
      console.error('Error loading user info:', error);
      const info = getUserInfo();
      setUserInfo({
        name: info.name || 'User',
        email: info.email || 'user@example.com',
        role: info.role || 'Admin',
        accountType: 'Hoarding Agency',
      });
    }
  };

  const initializeWorkspace = async () => {
    try {
      setIsInitializing(true);

      // Step 1: Check user profile settings
      const profileSettings = await userAccountAPI.getProfile();
      
      const isProfileComplete = !!(
        profileSettings.user.full_name &&
        profileSettings.user.mobile &&
        profileSettings.user.email
      );

      if (!isProfileComplete) {
        setCurrentStep('profile_settings');
        setIsInitializing(false);
        return;
      }

      // Step 2: Check hoarding agency profile
      const profile = await hoardingAgencyProfileAPI.getProfile();
      
      if (!profile || !profile.id) {
        setCurrentStep('agency_profile');
        setIsInitializing(false);
        return;
      }

      // Step 3: Load workspace
      await loadAgencyProfile();
      setCurrentStep('complete');
      
    } catch (error) {
      console.error('Failed to initialize workspace:', error);
      toast.error('Failed to initialize workspace');
    } finally {
      setIsInitializing(false);
    }
  };

  const convertProfileToPublicationData = (profile: HoardingAgencyProfile): HoardingPublicationDetailsData => {
    return {
      agencyName: profile.name || '',
      establishedYear: profile.estd_year || '',
      portfolioValue: profile.portfolio_value || '',
      description: profile.description || '',
      logo: profile.image || '',
      coverageCities: profile.coverage_city?.map(c => c.id) || [],
      coverageStates: profile.coverage_state?.map(s => s.id) || [],
      gstRate: profile.campaign_tax || 18,
      isActive: profile.is_active ?? true,
    };
  };

  const loadAgencyProfile = async () => {
    try {
      const profile = await hoardingAgencyProfileAPI.getProfile();
      
      if (profile) {
        setAgencyProfile(profile);
        setPublicationData(convertProfileToPublicationData(profile));
      }
    } catch (error) {
      console.error('Failed to load agency profile:', error);
    }
  };

  const loadBillboards = async () => {
    try {
      setIsLoadingBillboards(true);
      const response = await hoardingAPI.getBillboards();
      
      console.log('📦 Billboard response:', response);
      
      const billboardsArray = response?.data?.results || [];
      
      if (!Array.isArray(billboardsArray)) {
        console.warn('⚠️ Unexpected response structure:', response);
        setBillboards([]);
        return;
      }
      
      const convertedBillboards: Billboard[] = billboardsArray.map((bb: any) => ({
        id: bb.id,
        code: bb.billbord_unique || bb.id.slice(0, 8).toUpperCase(),
        name: bb.name,
        location: bb.location_details?.area || '',
        address: bb.location_details?.address_1 || '',
        city: bb.location_details?.city?.name || '',
        state: bb.location_details?.state?.name || '',
        pinCode: bb.location_details?.pincode || '',
        latitude: parseFloat(bb.location_details?.latitude || '0'),
        longitude: parseFloat(bb.location_details?.longitude || '0'),
        size: bb.physical_specs ? `${bb.physical_specs.width}x${bb.physical_specs.height} ft` : '',
        width: parseFloat(bb.physical_specs?.width || '0'),
        height: parseFloat(bb.physical_specs?.height || '0'),
        type: bb.physical_specs?.media_type?.name || '',
        litType: bb.physical_specs?.hoarding_details?.lighting_type || 'Non-LIT',
        heightFromGround: parseFloat(bb.physical_specs?.hoarding_details?.height_from_ground || '0'),
        viewsPerDay: bb.location_details ? `${bb.location_details.daily_impression || 0}/day` : '0/day',
        pricePerDay: parseFloat(bb.base_price || '0'),
        pricePerMonth: parseFloat(bb.base_price || '0') * 30,
        discount: 10,
        status: mapBackendStatus(bb.current_status),
        createdAt: new Date(bb.created_at || Date.now()).toLocaleDateString(),
        imageUrl: bb.media_files?.[0]?.file || undefined,
      }));

      setBillboards(convertedBillboards);
      console.log(`✅ Loaded ${convertedBillboards.length} billboards`);
      
    } catch (error: any) {
      console.error('❌ Failed to load billboards:', error);
      toast.error(error.message || 'Failed to load billboards');
      setBillboards([]);
    } finally {
      setIsLoadingBillboards(false);
    }
  };

  const mapBackendStatus = (backendStatus: string): 'available' | 'booked' | 'maintenance' => {
    switch (backendStatus) {
      case 'available':
        return 'available';
      case 'active_currently_booked':
        return 'booked';
      case 'under_maintenance':
      case 'under_construction':
      case 'temporarily_unavailable':
        return 'maintenance';
      default:
        return 'available';
    }
  };

  const handlePublicationSave = async (data: HoardingPublicationDetailsData) => {
    try {
      const profile = await hoardingAgencyProfileAPI.updatePublicationDetails({
        name: data.agencyName,
        description: data.description,
        portfolio_value: data.portfolioValue,
        estd_year: data.establishedYear,
        campaign_tax: data.gstRate,
        is_active: data.isActive,
        coverage_city: data.coverageCities,
        coverage_state: data.coverageStates,
      });
      
      setAgencyProfile(profile);
      setPublicationData(data);
      setCurrentStep('complete');
      
      toast.success('Agency profile saved successfully!');
      
    } catch (error: any) {
      console.error('Failed to save agency profile:', error);
      toast.error(error.message || 'Failed to save agency profile');
    }
  };

  const handlePublicationUpdate = (data: HoardingPublicationDetailsData) => {
    setPublicationData(data);
  };

  const handleSaveProfile = async () => {
    try {
      const profile = await hoardingAgencyProfileAPI.updatePublicationDetails({
        name: publicationData.agencyName,
        description: publicationData.description,
        portfolio_value: publicationData.portfolioValue,
        estd_year: publicationData.establishedYear,
        campaign_tax: publicationData.gstRate,
        is_active: publicationData.isActive,
        coverage_city: publicationData.coverageCities,
        coverage_state: publicationData.coverageStates,
      });
      
      setAgencyProfile(profile);
      
      toast.success('Profile updated successfully!');
      setActiveTab('inventory');
      
    } catch (error: any) {
      console.error('Failed to update profile:', error);
      toast.error(error.message || 'Failed to update profile');
    }
  };

  // Stats
  const stats = useMemo(() => ({
    total: billboards.length,
    available: billboards.filter(b => b.status === 'available').length,
    booked: billboards.filter(b => b.status === 'booked').length,
    maintenance: billboards.filter(b => b.status === 'maintenance').length,
  }), [billboards]);

  // Filtering
  const filteredBillboards = useMemo(() => {
    let result = [...billboards];

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(b =>
        b.name.toLowerCase().includes(q) ||
        b.location.toLowerCase().includes(q) ||
        b.code.toLowerCase().includes(q)
      );
    }

    if (statusFilter) {
      result = result.filter(b => b.status === statusFilter);
    }

    if (cityFilter) {
      result = result.filter(b => b.city.toLowerCase() === cityFilter.toLowerCase());
    }

    if (typeFilter) {
      result = result.filter(
        b => b.litType.toLowerCase().replace(/\s+/g, '-') === typeFilter
      );
    }

    switch (sortBy) {
      case 'price-low':
        result.sort((a, b) => a.pricePerDay - b.pricePerDay);
        break;
      case 'price-high':
        result.sort((a, b) => b.pricePerDay - a.pricePerDay);
        break;
      case 'name':
        result.sort((a, b) => a.name.localeCompare(b.name));
        break;
    }

    return result;
  }, [billboards, searchQuery, statusFilter, cityFilter, typeFilter, sortBy]);

  const handleEdit = (billboard: Billboard) => {
    setEditBillboardId(billboard.id);
    setIsDrawerOpen(true);
  };

  const handleView = (billboard: Billboard) => {
    setSelectedBillboard(billboard);
    setIsDetailsOpen(true);
  };

  const handleDelete = async (billboard: Billboard) => {
    if (!confirm(`Are you sure you want to delete "${billboard.name}"?`)) {
      return;
    }

    try {
      await hoardingAPI.deleteBillboard(billboard.id);
      toast.success('Billboard deleted successfully');
      loadBillboards();
    } catch (error: any) {
      console.error('Error deleting billboard:', error);
      toast.error(error.message || 'Failed to delete billboard');
    }
  };

  const handleCloseDrawer = () => {
    setIsDrawerOpen(false);
    setEditBillboardId(null);
    loadBillboards();
  };

  const formatCoverageArea = (profile: HoardingAgencyProfile): string => {
    const cities = profile.coverage_city?.length || 0;
    const states = profile.coverage_state?.length || 0;
    
    if (cities === 0 && states === 0) return 'No coverage area set';
    if (cities > 0 && states > 0) return `${cities} Cities, ${states} States`;
    if (cities > 0) return `${cities} Cities`;
    return `${states} States`;
  };

  // Loading state
  if (isInitializing) {
    return (
      <>
        <AgencyTopBar 
          userName={userInfo.name}
          userEmail={userInfo.email}
          userRole={userInfo.role}
          accountType={userInfo.accountType}
        />
        <main className="flex-1 overflow-y-auto pt-16 bg-slate-50">
          <div className="flex items-center justify-center h-screen">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#4880FF] mx-auto mb-4"></div>
              <p className="text-sm text-slate-600">Initializing workspace...</p>
            </div>
          </div>
        </main>
      </>
    );
  }

  // Profile Settings Step
  if (currentStep === 'profile_settings') {
    return (
      <>
        <AgencyTopBar 
          userName={userInfo.name}
          userEmail={userInfo.email}
          userRole={userInfo.role}
          accountType={userInfo.accountType}
        />
        
        <main className="flex-1 overflow-y-auto pt-16 bg-slate-50">
          <div className="p-4 md:p-6">
            <ProfileSettings 
              onComplete={() => {
                console.log('✅ Profile settings complete, moving to agency profile');
                setCurrentStep('agency_profile');
              }}
              isInitialSetup={true}
            />
          </div>
        </main>
      </>
    );
  }

  // Agency Profile Setup Step
  if (currentStep === 'agency_profile') {
    return (
      <>
        <AgencyTopBar 
          userName={userInfo.name}
          userEmail={userInfo.email}
          userRole={userInfo.role}
          accountType={userInfo.accountType}
        />
        
        <main className="flex-1 overflow-y-auto pt-16 bg-slate-50">
          <div className="p-4 md:p-6">
            <div className="max-w-4xl mx-auto">
              <div className="mb-6">
                <div className="flex items-center gap-3">
                  <Building2 className="w-8 h-8 text-[#4880FF]" />
                  <div>
                    <h1 className="text-2xl font-bold text-[#0F172A]">Setup Hoarding Agency Profile</h1>
                    <p className="text-sm text-slate-500 mt-1">
                      Configure your agency details to start managing billboards
                    </p>
                  </div>
                </div>
              </div>

              <HoardingPublicationDetails
                onSave={handlePublicationSave}
                initialData={publicationData}
                isInitialSetup={true}
              />
            </div>
          </div>
        </main>
      </>
    );
  }

  // Main Workspace
  return (
    <>
      <AgencyTopBar 
        userName={userInfo.name}
        userEmail={userInfo.email}
        userRole={userInfo.role}
        accountType={userInfo.accountType}
      />

      <main className="flex-1 overflow-y-auto pt-16 bg-slate-50">
        <div className="p-4 md:p-6">
          {/* Agency Profile Card */}
          {agencyProfile && (
            <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6 mb-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-4">
                  {agencyProfile.image ? (
                    <img
                      src={agencyProfile.image}
                      alt={agencyProfile.name}
                      className="w-16 h-16 rounded-lg object-cover"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-lg bg-[#4880FF]/10 flex items-center justify-center">
                      <Building2 className="w-8 h-8 text-[#4880FF]" />
                    </div>
                  )}
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-xl font-bold text-[#0F172A]">{agencyProfile.name}</h2>
                      {agencyProfile.is_active && (
                        <span className="px-2 py-0.5 bg-green-100 text-green-700 text-xs font-medium rounded-full">
                          Active
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-slate-500 mt-1">
                      {formatCoverageArea(agencyProfile)}
                    </p>
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-xs text-slate-500 font-medium">GST Rate</div>
                  <div className="text-lg font-bold text-[#0F172A] mt-0.5">{agencyProfile.campaign_tax}%</div>
                </div>
              </div>

              {/* Stats */}
              <div className="flex gap-8 pt-4 border-t border-slate-100">
                <div>
                  <div className="text-xs text-slate-500 font-medium">Portfolio Value</div>
                  <div className="text-sm font-semibold text-[#0F172A] mt-1">{agencyProfile.portfolio_value || 'N/A'}</div>
                </div>
                <div>
                  <div className="text-xs text-slate-500 font-medium">Coverage Cities</div>
                  <div className="text-sm font-semibold text-[#0F172A] mt-1">{agencyProfile.coverage_city?.length || 0}</div>
                </div>
                <div>
                  <div className="text-xs text-slate-500 font-medium">Coverage States</div>
                  <div className="text-sm font-semibold text-[#0F172A] mt-1">{agencyProfile.coverage_state?.length || 0}</div>
                </div>
              </div>

              {/* Tabs */}
              <div className="flex gap-3 mt-6 pt-4 border-t border-slate-100">
                <button
                  onClick={() => setActiveTab('inventory')}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    activeTab === 'inventory'
                      ? 'bg-[#4880FF] text-white'
                      : 'text-slate-600 hover:text-[#0F172A] hover:bg-slate-50'
                  }`}
                >
                  Billboard Inventory
                </button>
                <button
                  onClick={() => setActiveTab('profile')}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 ${
                    activeTab === 'profile'
                      ? 'bg-[#4880FF] text-white'
                      : 'text-slate-600 hover:text-[#0F172A] hover:bg-slate-50'
                  }`}
                >
                  <Settings className="w-4 h-4" />
                  Profile Settings
                </button>
              </div>
            </div>
          )}

          {/* Tab Content */}
          {activeTab === 'inventory' ? (
            <>
              {/* Header */}
              <motion.div
                initial={{ opacity: 0, y: -12 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white border border-slate-200 rounded-xl shadow-sm p-6 mb-6"
              >
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div>
                    <h1 className="text-2xl font-bold text-[#0F172A]">Billboard Inventory</h1>
                    <p className="text-sm text-slate-500 mt-1">
                      Create and manage your billboard inventory
                    </p>
                  </div>

                  <button
                    onClick={() => {
                      setEditBillboardId(null);
                      setIsDrawerOpen(true);
                    }}
                    className="flex items-center gap-2 px-4 py-2.5 bg-[#4880FF] hover:bg-[#3D6FE8] text-white text-sm font-medium rounded-lg transition-colors shadow-sm"
                  >
                    <Plus className="w-4 h-4" />
                    Create Billboard
                  </button>
                </div>
              </motion.div>

              {/* Stats */}
              <BillboardStats {...stats} />

              {/* Filters */}
              <div className="my-6">
                <BillboardFilters
                  searchQuery={searchQuery}
                  onSearchChange={setSearchQuery}
                  viewMode={viewMode}
                  onViewModeChange={setViewMode}
                  statusFilter={statusFilter}
                  onStatusFilterChange={setStatusFilter}
                  cityFilter={cityFilter}
                  onCityFilterChange={setCityFilter}
                  formatFilter={formatFilter}
                  onFormatFilterChange={setFormatFilter}
                  typeFilter={typeFilter}
                  onTypeFilterChange={setTypeFilter}
                  sortBy={sortBy}
                  onSortChange={setSortBy}
                />
              </div>

              {/* Loading State */}
              {isLoadingBillboards ? (
                <div className="flex items-center justify-center py-20">
                  <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#4880FF] mx-auto mb-4"></div>
                    <p className="text-sm text-slate-600">Loading billboards...</p>
                  </div>
                </div>
              ) : (
                /* Grid */
                <BillboardGrid
                  billboards={filteredBillboards}
                  viewMode={viewMode}
                  onView={handleView}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                />
              )}
            </>
          ) : (
            <>
              {/* Profile Settings Tab */}
              <div className="max-w-4xl mx-auto">
                <HoardingPublicationDetails
                  onUpdate={handlePublicationUpdate}
                  onSave={handlePublicationSave}
                  initialData={publicationData}
                  isInitialSetup={false}
                />
              </div>
            </>
          )}
        </div>
      </main>

      {/* Drawers */}
      <CreateBillboardDrawer
        isOpen={isDrawerOpen}
        onClose={handleCloseDrawer}
        editBillboardId={editBillboardId}
      />

      <BillboardDetailsDrawer
        billboard={selectedBillboard}
        isOpen={isDetailsOpen}
        onClose={() => setIsDetailsOpen(false)}
      />
    </>
  );
}