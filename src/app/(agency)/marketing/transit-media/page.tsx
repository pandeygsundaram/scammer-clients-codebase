// app/workspace/transit-media/page.tsx

'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { useResolvedUser } from '@/hooks/useResolvedUser';
import { VehicleInventory, Vehicle } from '@/components/workspace/transit-media/VehicleInventory';
import { VehicleDetailModal } from '@/components/workspace/transit-media/VehicleDetailModal';
import { AddVehicleForm } from '@/components/workspace/transit-media/vehicle-form/AddVehicleForm';
import { AgencyTopBar } from '@/components/workspace/layout/AgencyTopBar';
import { TransitAgencyDetails, TransitAgencyDetailsData } from '@/components/workspace/transit-media/TransitAgencyDetails';
import { ArrowLeft, Bus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { transitAgencyProfileAPI } from '@/lib/api/PublicationProfiles/transitAgencyProfile';
import toast from 'react-hot-toast';

type View = 'inventory' | 'add-vehicle';
type MainTab = 'fleet' | 'profile-settings';

// "agency_profile" = no agency profile → show setup
// "complete"       = profile exists    → show workspace
type SetupStep = 'agency_profile' | 'complete';

export default function TransitMediaPage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const { name, email, role, loading } = useResolvedUser();

  const [activeMainTab, setActiveMainTab] = useState<MainTab>('fleet');
  const [currentView, setCurrentView] = useState<View>('inventory');
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);

  const [currentStep, setCurrentStep] = useState<SetupStep>('complete');
  const [isLoadingSetup, setIsLoadingSetup] = useState(true);

  const [agencyData, setAgencyData] = useState<TransitAgencyDetailsData>({
    agencyName: '',
    tagline: '',
    description: '',
    gstRate: 18,
    cities: [],
    logo: '',
  });

  // Sync NextAuth accessToken → localStorage so all downstream API calls stay authenticated
  useEffect(() => {
    if (status !== 'authenticated' || !session) return;
    const token = (session as any).accessToken;
    if (token) {
      localStorage.setItem('cineartery_auth_token', token);
      console.log('✅ [transit-media] Auth token synced from session to localStorage');
    }
  }, [session, status]);

  useEffect(() => {
    initializeWorkspace();
  }, []);

  const initializeWorkspace = async () => {
    try {
      setIsLoadingSetup(true);

      const agencyProfile = await transitAgencyProfileAPI.getProfile();

      if (!agencyProfile || !agencyProfile.id) {
        console.log('ℹ️ No transit agency profile — showing agency setup');
        setCurrentStep('agency_profile');
        setIsLoadingSetup(false);
        return;
      }

      const hasRequiredFields = agencyProfile.name && agencyProfile.name.trim() !== '';

      if (!hasRequiredFields) {
        console.log('ℹ️ Transit agency profile incomplete — showing agency setup');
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

  const loadAgencyProfile = async () => {
    try {
      const profile = await transitAgencyProfileAPI.getProfile();
      if (!profile || !profile.id) return;

      setAgencyData({
        agencyName: profile.name || '',
        tagline: profile.tagline || '',
        description: profile.description || '',
        gstRate: profile.campaign_tax || 18,
        cities: profile.city || [],
        logo: profile.image || '',
      });

      console.log('✅ Transit agency profile loaded');
    } catch (error) {
      console.error('Error loading transit agency profile:', error);
    }
  };

  // ── Vehicle handlers ──────────────────────────────────────────────────────

  const handleViewVehicle = (vehicle: Vehicle) => setSelectedVehicle(vehicle);
  const handleCloseModal = () => setSelectedVehicle(null);
  const handleCreateNew = () => setCurrentView('add-vehicle');
  const handleBackToInventory = () => setCurrentView('inventory');
  const handleFormComplete = () => setCurrentView('inventory');

  // ── Agency profile handlers ───────────────────────────────────────────────

  const handleAgencySave = (details: TransitAgencyDetailsData) => {
    setAgencyData(details);
    setCurrentStep('complete');
    toast.success('Transit agency profile created! Your workspace is ready.');
  };

  const handleAgencyUpdate = (details: TransitAgencyDetailsData) => {
    setAgencyData(details);
  };

  // ─────────────────────────────────────────────────────────────────────────
  // LOADING STATE
  // ─────────────────────────────────────────────────────────────────────────

  if (isLoadingSetup) {
    return (
      <>
        <AgencyTopBar userName={name} userEmail={email} userRole={role} accountType={role} />
        <main className="flex-1 overflow-y-auto pt-16 bg-gray-50 dark:bg-gray-950">
          <div className="p-4 md:p-6 flex items-center justify-center min-h-[60vh]">
            <div className="text-center">
              <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
              <p className="text-gray-600 dark:text-gray-400 text-sm font-medium">Loading workspace...</p>
            </div>
          </div>
        </main>
      </>
    );
  }

  // ─────────────────────────────────────────────────────────────────────────
  // AGENCY PROFILE SETUP STEP
  // ─────────────────────────────────────────────────────────────────────────

  if (currentStep === 'agency_profile') {
    return (
      <>
        <AgencyTopBar userName={name} userEmail={email} userRole={role} accountType={role} />
        <main className="flex-1 overflow-y-auto pt-16 bg-gray-50 dark:bg-gray-950">
          <div className="p-4 md:p-6 max-w-5xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-6 mb-6 shadow-sm"
            >
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-blue-50 dark:bg-blue-900/30 rounded-xl flex items-center justify-center">
                  <Bus className="w-8 h-8 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                    Setup Your Transit Agency
                  </h1>
                  <p className="text-gray-600 dark:text-gray-400 mt-1">
                    Configure your transit agency details to start managing your fleet inventory.
                  </p>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <TransitAgencyDetails
                onSave={handleAgencySave}
                onUpdate={handleAgencyUpdate}
                initialData={agencyData}
                isInitialSetup={true}
              />
            </motion.div>
          </div>
        </main>
      </>
    );
  }

  // ─────────────────────────────────────────────────────────────────────────
  // MAIN WORKSPACE
  // ─────────────────────────────────────────────────────────────────────────

  return (
    <>
      <AgencyTopBar userName={name} userEmail={email} userRole={role} accountType={role} />

      <main className="flex-1 overflow-y-auto pt-16 bg-gray-50 dark:bg-gray-950">
        <div className="px-4 md:px-6 max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 overflow-hidden mb-6 shadow-sm w-full"
          >
            <div className="p-6">
              <div className="flex items-start gap-6">
                <div className="w-24 h-24 bg-gray-100 dark:bg-gray-800 rounded-xl flex items-center justify-center flex-shrink-0 overflow-hidden">
                  {agencyData.logo ? (
                    <img src={agencyData.logo} alt={agencyData.agencyName} className="w-full h-full object-cover" />
                  ) : (
                    <Bus className="w-12 h-12 text-gray-400 dark:text-gray-600" />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-2">
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                      {agencyData.agencyName || 'Transit Agency'}
                    </h2>
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300">
                      Verified Agency
                    </span>
                  </div>

                  {agencyData.tagline && (
                    <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      {agencyData.tagline}
                    </p>
                  )}

                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 leading-relaxed">
                    {agencyData.description || 'No description provided'}
                  </p>

                  <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
                    {agencyData.cities.length > 0 && (
                      <div className="flex items-center gap-2">
                        <span className="text-lg">🌍</span>
                        <span className="font-medium">
                          {agencyData.cities.length} {agencyData.cities.length === 1 ? 'City' : 'Cities'}
                        </span>
                      </div>
                    )}
                    {agencyData.gstRate > 0 && (
                      <>
                        <span className="text-gray-300 dark:text-gray-700">•</span>
                        <div className="flex items-center gap-2">
                          <span className="text-lg">📊</span>
                          <span className="font-medium">GST: {agencyData.gstRate}%</span>
                        </div>
                      </>
                    )}
                  </div>

                  {agencyData.cities.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {agencyData.cities.map(city => (
                        <span key={city.id} className="px-2 py-1 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded text-xs font-medium">
                          {city.name}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="border-t border-gray-100 dark:border-gray-800 px-6">
              <div className="flex gap-1">
                <button
                  onClick={() => setActiveMainTab('fleet')}
                  className={`px-6 py-3.5 text-sm font-semibold transition-colors relative ${
                    activeMainTab === 'fleet'
                      ? 'text-blue-600 dark:text-blue-400'
                      : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
                  }`}
                >
                  Fleet Management
                  {activeMainTab === 'fleet' && (
                    <motion.div layoutId="mainTab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 dark:bg-blue-400" />
                  )}
                </button>

                <button
                  onClick={() => setActiveMainTab('profile-settings')}
                  className={`px-6 py-3.5 text-sm font-semibold transition-colors relative ${
                    activeMainTab === 'profile-settings'
                      ? 'text-blue-600 dark:text-blue-400'
                      : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
                  }`}
                >
                  Profile Settings
                  {activeMainTab === 'profile-settings' && (
                    <motion.div layoutId="mainTab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 dark:bg-blue-400" />
                  )}
                </button>
              </div>
            </div>
          </motion.div>

          <AnimatePresence mode="wait">
            {activeMainTab === 'fleet' && (
              <motion.div key="fleet" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.2 }}>
                {currentView === 'add-vehicle' && (
                  <div className="mb-6">
                    <Button variant="ghost" onClick={handleBackToInventory} className="gap-2 mb-4">
                      <ArrowLeft className="w-4 h-4" />
                      Back to Fleet
                    </Button>
                  </div>
                )}

                {currentView === 'inventory' ? (
                  <VehicleInventory onCreateNew={handleCreateNew} onViewVehicle={handleViewVehicle} />
                ) : (
                  <div>
                    <div className="mb-6 bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-6">
                      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Add New Vehicle</h1>
                      <p className="text-gray-600 dark:text-gray-400 mt-1">Multi-step form to add vehicle to your fleet</p>
                    </div>
                    <AddVehicleForm onComplete={handleFormComplete} onBack={handleBackToInventory} />
                  </div>
                )}

                {selectedVehicle && (
                  <VehicleDetailModal vehicle={selectedVehicle} onClose={handleCloseModal} />
                )}
              </motion.div>
            )}

            {activeMainTab === 'profile-settings' && (
              <motion.div key="profile" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.2 }}>
                <TransitAgencyDetails
                  onSave={handleAgencySave}
                  onUpdate={handleAgencyUpdate}
                  initialData={agencyData}
                  isInitialSetup={false}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </>
  );
}
