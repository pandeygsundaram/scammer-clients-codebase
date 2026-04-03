// app/workspace/hoardings/page.tsx

'use client';

import { useState, useMemo, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Building2, MapPin, DollarSign, Calendar, Globe, Info } from 'lucide-react';

import { AgencyTopBar } from '@/components/workspace/layout/AgencyTopBar';
import { BillboardStats } from '@/components/workspace/hoardings/BillboardStats';
import { BillboardFilters } from '@/components/workspace/hoardings/BillboardFilters';
import { BillboardGrid } from '@/components/workspace/hoardings/BillboardGrid';
import { CreateBillboardDrawer } from '@/components/workspace/hoardings/CreateBillboardDrawer';
import { BillboardDetailsDrawer } from '@/components/workspace/hoardings/BillboardDetailsDrawer';
import { HoardingPublicationDetails } from '@/components/workspace/hoardings/HoardingPublicationDetails';
import { HoardingGSTConfiguration } from '@/components/workspace/hoardings/HoardingGSTConfiguration';
import type { HoardingPublicationDetailsData } from '@/components/workspace/hoardings/HoardingPublicationDetails';

import { mapApiBillboard, type Billboard } from '@/types/billboard';
import { hoardingAPI } from '@/lib/api/hoarding';
import { hoardingAgencyProfileAPI } from '@/lib/api/PublicationProfiles/hoardingAgencyProfile';
import { getUserInfo } from '@/lib/utils/getUserInfo';
import toast from 'react-hot-toast';
import type { HoardingAgencyProfile } from '@/lib/api/PublicationProfiles/hoardingAgencyProfile';

// ─── Flow matches newspaper exactly: ────────────────
// "agency_profile" = no profile or incomplete → show setup
// "complete"       = profile exists → show main workspace
// Profile settings are handled during onboarding (/workspace/settings?initial=true)
// and are NOT re-checked here (same as newspaper).

type SetupStep = 'agency_profile' | 'complete';
type MainTabType = 'Billboard Inventory' | 'Profile Setting';
type ProfileSubTab = 'agency_profile' | 'gst_config';

export default function HoardingsPage() {
  const [userInfo, setUserInfo] = useState({ name: 'User', email: 'user@example.com', role: 'Admin', accountType: 'Hoarding Agency' });
  const [currentStep, setCurrentStep] = useState<SetupStep>('complete');
  const [isLoadingSetup, setIsLoadingSetup] = useState(true);
  const [agencyProfile, setAgencyProfile] = useState<HoardingAgencyProfile | null>(null);
  const [publicationData, setPublicationData] = useState<HoardingPublicationDetailsData>({
    agencyName: '', establishedYear: '', portfolioValue: '', description: '', logo: '',
    coverageCities: [], coverageStates: [], gstRate: 18, isActive: true,
  });

  const [activeMainTab, setActiveMainTab] = useState<MainTabType>('Billboard Inventory');
  const [profileSubTab, setProfileSubTab] = useState<ProfileSubTab>('agency_profile');
  const [showForm, setShowForm] = useState(false);

  const [billboards, setBillboards] = useState<Billboard[]>([]);
  const [isLoadingBillboards, setIsLoadingBillboards] = useState(false);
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

  // ─── Initialize (matches newspaper pattern exactly) ─

  useEffect(() => {
    initializeWorkspace();
    const info = getUserInfo();
    setUserInfo({
      name: info.name || 'User',
      email: info.email || 'user@example.com',
      role: info.role || 'Admin',
      accountType: 'Hoarding Agency',
    });
  }, []);

  useEffect(() => {
    if (currentStep === 'complete' && activeMainTab === 'Billboard Inventory') loadBillboards();
  }, [currentStep, activeMainTab]);

  const initializeWorkspace = async () => {
    try {
      setIsLoadingSetup(true);

      // Check agency profile (same as newspaper checks publication profile)
      // Profile settings are already handled during onboarding — NOT rechecked here
      const profile = await hoardingAgencyProfileAPI.getProfile();

      if (!profile || !profile.id) {
        console.log('ℹ️ No agency profile - showing agency setup');
        setCurrentStep('agency_profile');
        setIsLoadingSetup(false);
        return;
      }

      const hasRequiredFields = profile.name && profile.name.trim() !== '';

      if (!hasRequiredFields) {
        console.log('ℹ️ Agency profile incomplete - showing agency setup');
        setCurrentStep('agency_profile');
        setIsLoadingSetup(false);
        return;
      }

      await loadAgencyProfile();
      setCurrentStep('complete');
    } catch (error) {
      console.error('Error initializing workspace:', error);
      setCurrentStep('agency_profile');
    } finally {
      setIsLoadingSetup(false);
    }
  };

  const convertProfileToData = (p: HoardingAgencyProfile): HoardingPublicationDetailsData => ({
    agencyName: p.name || '',
    establishedYear: p.estd_year || '',
    portfolioValue: p.portfolio_value || '',
    description: p.description || '',
    logo: p.image || '',
    coverageCities: p.coverage_city?.map(c => c.id) || [],
    coverageStates: p.coverage_state?.map(s => s.id) || [],
    gstRate: typeof p.campaign_tax === 'string' ? parseFloat(p.campaign_tax) : (p.campaign_tax || 18),
    isActive: p.is_active ?? true,
  });

  const loadAgencyProfile = async () => {
    try {
      const profile = await hoardingAgencyProfileAPI.getProfile();
      if (profile) {
        setAgencyProfile(profile);
        setPublicationData(convertProfileToData(profile));
      }
    } catch (error) {
      console.error('Failed to load agency profile:', error);
    }
  };

  // ─── Billboard Loading ─────────────────────────────

  const mapBackendStatus = (s: string): 'available' | 'booked' | 'maintenance' => {
    const v = (s || '').toLowerCase();
    if (v === 'available') return 'available';
    if (v === 'active_currently_booked' || v === 'booked') return 'booked';
    if (['under_maintenance', 'under_construction', 'temporarily_unavailable', 'maintenance'].includes(v)) return 'maintenance';
    return 'available';
  };

// Replace the loadBillboards function in page.tsx with this version
// It adds the 4 missing fields: description, dailyImpression, monthlyImpression, yearlyImpression

  const loadBillboards = async () => {
    try {
      setIsLoadingBillboards(true);
      const response = await hoardingAPI.getBillboards();
      const arr = response?.data?.results || [];
      if (!Array.isArray(arr)) { setBillboards([]); return; }

      const converted: Billboard[] = arr.map(mapApiBillboard);
setBillboards(converted);
    } catch (error: any) {
      console.error('Failed to load billboards:', error);
      toast.error(error.message || 'Failed to load billboards');
      setBillboards([]);
    } finally {
      setIsLoadingBillboards(false);
    }
  };

  // ─── Handlers ──────────────────────────────────────

  const handlePublicationSave = async (data: HoardingPublicationDetailsData) => {
    try {
      await hoardingAgencyProfileAPI.updatePublicationDetails({
        name: data.agencyName,
        description: data.description,
        portfolio_value: data.portfolioValue,
        estd_year: data.establishedYear,
        campaign_tax: data.gstRate,
        is_active: data.isActive,
        coverage_city: data.coverageCities,
        coverage_state: data.coverageStates,
      });
      // Reload fresh profile from backend
      await loadAgencyProfile();
      setPublicationData(data);
      setCurrentStep('complete');
      toast.success('Agency profile saved successfully!');
    } catch (error: any) {
      toast.error(error.message || 'Failed to save agency profile');
    }
  };

  const handlePublicationUpdate = useCallback((data: HoardingPublicationDetailsData) => {
    setPublicationData(prev => {
      if (prev.agencyName === data.agencyName && prev.description === data.description && prev.portfolioValue === data.portfolioValue) return prev;
      return data;
    });
  }, []);

  const handleGSTSave = (gstRate: number) => {
    loadAgencyProfile();
    loadBillboards();
  };

  const handleEdit = (b: Billboard) => { setEditBillboardId(b.id); setIsDrawerOpen(true); };
  const handleView = (b: Billboard) => { setSelectedBillboard(b); setIsDetailsOpen(true); };
  const handleDelete = async (b: Billboard) => {
    if (!confirm(`Delete "${b.name}"?`)) return;
    try { await hoardingAPI.deleteBillboard(b.id); toast.success('Deleted'); loadBillboards(); }
    catch (e: any) { toast.error(e.message || 'Failed to delete'); }
  };
  const handleCloseDrawer = () => { setIsDrawerOpen(false); setEditBillboardId(null); loadBillboards(); };

  // ─── Computed ──────────────────────────────────────

  const stats = useMemo(() => ({
    total: billboards.length,
    available: billboards.filter(b => b.status === 'available').length,
    booked: billboards.filter(b => b.status === 'booked').length,
    maintenance: billboards.filter(b => b.status === 'maintenance').length,
  }), [billboards]);

  const filteredBillboards = useMemo(() => {
    let r = [...billboards];
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      r = r.filter(b => b.name.toLowerCase().includes(q) || b.location.toLowerCase().includes(q) || b.code.toLowerCase().includes(q));
    }
    if (statusFilter) r = r.filter(b => b.status === statusFilter);
    if (cityFilter) r = r.filter(b => b.city.toLowerCase() === cityFilter.toLowerCase());
    if (typeFilter) r = r.filter(b => b.litType.toLowerCase().replace(/\s+/g, '-') === typeFilter);
    switch (sortBy) {
      case 'price-low': r.sort((a, b) => a.pricePerDay - b.pricePerDay); break;
      case 'price-high': r.sort((a, b) => b.pricePerDay - a.pricePerDay); break;
      case 'name': r.sort((a, b) => a.name.localeCompare(b.name)); break;
    }
    return r;
  }, [billboards, searchQuery, statusFilter, cityFilter, typeFilter, sortBy]);

  const formatCoverage = (p: HoardingAgencyProfile): string => {
    const c = p.coverage_city?.length || 0, s = p.coverage_state?.length || 0;
    if (!c && !s) return 'No coverage set';
    if (c && s) return `${c} Cities · ${s} States`;
    return c ? `${c} Cities` : `${s} States`;
  };

  // ─── Loading ───────────────────────────────────────

  if (isLoadingSetup) {
    return (
      <>
        <AgencyTopBar userName={userInfo.name} userEmail={userInfo.email} userRole={userInfo.role} accountType={userInfo.accountType} />
        <main className="flex-1 overflow-y-auto pt-16 bg-gray-50">
          <div className="p-4 md:p-6 flex items-center justify-center min-h-[60vh]">
            <div className="text-center">
              <div className="w-16 h-16 border-4 border-[#4880FF] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
              <p className="text-gray-600 text-sm font-medium">Loading workspace...</p>
            </div>
          </div>
        </main>
      </>
    );
  }

  // ─── Agency Profile Setup (matches newspaper publication_profile step exactly) ───

  if (currentStep === 'agency_profile') {
    return (
      <>
        <AgencyTopBar userName={userInfo.name} userEmail={userInfo.email} userRole={userInfo.role} accountType={userInfo.accountType} />
        <main className="flex-1 overflow-y-auto pt-16 bg-gray-50">
          <div className="p-4 md:p-6 max-w-5xl mx-auto space-y-6">
            {/* Welcome banner (same as newspaper) */}
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm"
            >
              <div className="flex items-center gap-5">
                <div className="w-20 h-20 bg-blue-50 rounded-2xl flex items-center justify-center flex-shrink-0">
                  <Building2 className="w-9 h-9 text-[#4880FF]" strokeWidth={2} />
                </div>
                <div>
                  <h1 className="text-2xl font-semibold text-gray-900 mb-2 tracking-tight">Welcome to your Workspace</h1>
                  <p className="text-sm text-gray-600 leading-relaxed max-w-xl">
                    Your outdoor advertising workspace is ready. Set up your agency profile to start managing billboard inventory.
                  </p>
                </div>
              </div>
            </motion.div>

            {/* Setup CTA or Form (same pattern as newspaper) */}
            {!showForm ? (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
                className="bg-white rounded-2xl border border-gray-200 p-16 shadow-sm text-center"
              >
                <div className="flex justify-center mb-8">
                  <div className="w-32 h-32 bg-blue-50 rounded-full flex items-center justify-center ring-8 ring-blue-50/50">
                    <Building2 className="w-16 h-16 text-[#4880FF]" strokeWidth={1.5} />
                  </div>
                </div>
                <h2 className="text-2xl font-semibold text-gray-900 mb-4 tracking-tight">Agency Profile Required</h2>
                <p className="text-sm text-gray-600 leading-relaxed max-w-lg mx-auto mb-8">
                  Configure your hoarding agency details to begin managing billboard inventory and accepting bookings.
                </p>
                <button onClick={() => setShowForm(true)}
                  className="inline-flex items-center gap-2.5 px-8 py-3.5 bg-[#4880FF] hover:bg-[#386fe5] text-white rounded-full font-medium text-sm shadow-lg shadow-[#4880FF]/25 transition-all hover:-translate-y-0.5"
                >
                  <Building2 className="w-5 h-5" strokeWidth={2.5} />
                  <span>Start Configuration</span>
                </button>
              </motion.div>
            ) : (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                <HoardingPublicationDetails onSave={handlePublicationSave} initialData={publicationData} isInitialSetup={true} />
              </motion.div>
            )}
          </div>
        </main>
      </>
    );
  }

  // ─── Main Workspace (mirrors newspaper workspace design) ───

  return (
    <>
      <AgencyTopBar userName={userInfo.name} userEmail={userInfo.email} userRole={userInfo.role} accountType={userInfo.accountType} />

      <main className="flex-1 overflow-y-auto pt-16 bg-gray-50">
        <div className="p-4 md:p-6 max-w-7xl mx-auto">

          {/* ── Agency Profile Card (mirrors newspaper publication card) ── */}
          {agencyProfile && (
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-2xl border border-slate-200 overflow-hidden mb-3 shadow-sm w-full"
            >
              <div className="p-6">
                <div className="flex flex-col md:flex-row gap-8 items-start">
                  {/* Logo */}
                  <div className="w-36 h-36 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center flex-shrink-0 shadow-sm overflow-hidden">
                    {agencyProfile.image ? (
                      <img src={agencyProfile.image} alt={agencyProfile.name} className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-4xl font-bold text-gray-400">
                        {agencyProfile.name ? agencyProfile.name.charAt(0) : 'A'}
                      </span>
                    )}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0 py-1">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
                      <div>
                        <div className="flex items-center gap-3 mb-2">
                          <h1 className="text-4xl font-bold text-slate-900 tracking-tight">
                            {agencyProfile.name || 'Agency Name'}
                          </h1>
                          {agencyProfile.is_active && (
                            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-[#4880FF]/10 text-[#4880FF]">
                              Active Agency
                            </span>
                          )}
                        </div>
                        <p className="text-slate-600 text-sm leading-relaxed line-clamp-2">
                          {agencyProfile.description || publicationData.description || 'No description provided'}
                        </p>
                      </div>
                    </div>

                    {/* Metadata row */}
                    <div className="flex flex-wrap items-center gap-y-3 gap-x-6 text-sm text-slate-600">
                      <div className="flex items-center gap-2 group">
                        <div className="p-1.5 rounded-full bg-slate-100 group-hover:bg-[#4880FF]/10 transition-colors">
                          <Globe className="w-4 h-4 text-slate-500 group-hover:text-[#4880FF]" />
                        </div>
                        <span className="font-semibold">{formatCoverage(agencyProfile)}</span>
                      </div>

                      {agencyProfile.portfolio_value && (
                        <div className="flex items-center gap-2 group">
                          <div className="p-1.5 rounded-full bg-slate-100 group-hover:bg-[#4880FF]/10 transition-colors">
                            <DollarSign className="w-4 h-4 text-slate-500 group-hover:text-[#4880FF]" />
                          </div>
                          <span className="font-semibold">{agencyProfile.portfolio_value} Portfolio</span>
                        </div>
                      )}

                      <div className="flex items-center gap-2 group">
                        <div className="p-1.5 rounded-full bg-slate-100 group-hover:bg-[#4880FF]/10 transition-colors">
                          <Info className="w-4 h-4 text-slate-500 group-hover:text-[#4880FF]" />
                        </div>
                        <span className="font-semibold">GST {agencyProfile.campaign_tax}%</span>
                      </div>

                      {agencyProfile.estd_year && (
                        <div className="flex items-center gap-2 text-slate-700">
                          <div className="w-1 h-1 rounded-full bg-slate-500" />
                          <span className="font-semibold">Est. {agencyProfile.estd_year}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* ── Main Tabs (exact newspaper pattern) ── */}
              <div className="px-6 border-t border-slate-100 bg-slate-50/50">
                <div className="flex gap-6">
                  {(['Billboard Inventory', 'Profile Setting'] as MainTabType[]).map(tab => (
                    <button key={tab} onClick={() => setActiveMainTab(tab)}
                      className={`py-3 text-sm font-semibold transition-all border-b-2 -mb-[1px] ${
                        activeMainTab === tab
                          ? 'text-[#4880FF] border-[#4880FF]'
                          : 'text-slate-500 border-transparent hover:text-slate-900 hover:border-slate-300'
                      }`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {/* ── Tab Content ── */}
          <AnimatePresence mode="wait">
            {activeMainTab === 'Billboard Inventory' && (
              <motion.div key="inventory" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                {/* Header */}
                <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6 mb-3">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div>
                      <h1 className="text-2xl font-bold text-[#0F172A]">Billboard Inventory</h1>
                      <p className="text-sm text-slate-500 mt-1">Create and manage your billboard inventory</p>
                    </div>
                    <button onClick={() => { setEditBillboardId(null); setIsDrawerOpen(true); }}
                      className="flex items-center gap-2 px-4 py-2.5 bg-[#4880FF] hover:bg-[#3D6FE8] text-white text-sm font-medium rounded-lg transition-colors shadow-sm"
                    >
                      <Plus className="w-4 h-4" /> Create Billboard
                    </button>
                  </div>
                </div>

                <BillboardStats {...stats} />

                <div className="my-3">
                  <BillboardFilters searchQuery={searchQuery} onSearchChange={setSearchQuery} viewMode={viewMode} onViewModeChange={setViewMode}
                    statusFilter={statusFilter} onStatusFilterChange={setStatusFilter} cityFilter={cityFilter} onCityFilterChange={setCityFilter}
                    formatFilter={formatFilter} onFormatFilterChange={setFormatFilter} typeFilter={typeFilter} onTypeFilterChange={setTypeFilter}
                    sortBy={sortBy} onSortChange={setSortBy} />
                </div>

                {isLoadingBillboards ? (
                  <div className="flex items-center justify-center py-20">
                    <div className="text-center">
                      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#4880FF] mx-auto mb-4" />
                      <p className="text-sm text-slate-600">Loading billboards...</p>
                    </div>
                  </div>
                ) : (
                  <BillboardGrid billboards={filteredBillboards} viewMode={viewMode} onView={handleView} onEdit={handleEdit} onDelete={handleDelete} />
                )}
              </motion.div>
            )}

            {activeMainTab === 'Profile Setting' && (
              <motion.div key="profile" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                {/* ── Sub-tabs bar (matches newspaper Manage Settings) ── */}
                <div className="bg-white rounded-xl border border-gray-200 mb-3 shadow-sm">
                  <div className="flex items-center px-6 py-4">
                    <div className="flex items-center gap-3">
                      <button onClick={() => setProfileSubTab('agency_profile')}
                        className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                          profileSubTab === 'agency_profile'
                            ? 'bg-[#4880FF]/10 text-[#4880FF] ring-1 ring-[#4880FF]/30'
                            : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                        }`}
                      >
                        <Building2 className="w-4 h-4" strokeWidth={2.5} />
                        <span>Agency Profile</span>
                      </button>

                      <div className="h-5 w-px bg-slate-200" />

                      <button onClick={() => setProfileSubTab('gst_config')}
                        className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                          profileSubTab === 'gst_config'
                            ? 'bg-[#4880FF]/10 text-[#4880FF] ring-1 ring-[#4880FF]/30'
                            : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                        }`}
                      >
                        <Info className="w-4 h-4" strokeWidth={2.5} />
                        <span>GST Configuration</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* ── Sub-tab content ── */}
                <AnimatePresence mode="wait">
                  {profileSubTab === 'agency_profile' ? (
                    <motion.div key="agency" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                      <HoardingPublicationDetails onSave={handlePublicationSave} onUpdate={handlePublicationUpdate} initialData={publicationData} isInitialSetup={false} />
                    </motion.div>
                  ) : (
                    <motion.div key="gst" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                      <HoardingGSTConfiguration onSave={handleGSTSave} />
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      <CreateBillboardDrawer isOpen={isDrawerOpen} onClose={handleCloseDrawer} editBillboardId={editBillboardId} />
      <BillboardDetailsDrawer billboard={selectedBillboard} isOpen={isDetailsOpen} onClose={() => setIsDetailsOpen(false)}  onEdit={handleEdit} />
    </>
  );
}
