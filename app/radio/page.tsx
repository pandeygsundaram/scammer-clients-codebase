// app/radio/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { SocialMediaSidebar } from '@/components/workspace/social-media/SocialMediaSidebar';
import { AgencyTopBar } from '@/components/workspace/layout/AgencyTopBar';
import { CreateAdsTab } from '@/components/radio/CreateAdsTab';
import { TimeSlotsTab } from '@/components/radio/TimeSlotsTab';
import { LivePreviewTab } from '@/components/radio/LivePreviewTab';
import { DayWiseRatesTab } from '@/components/radio/DayWiseRatesTab';
import { ListOfAdsTab } from '@/components/radio/ListOfAdsTab';
import { getUserInfo } from '@/lib/utils/getUserInfo';
import { List, Settings as SettingsIcon, Eye } from 'lucide-react';
import { Toaster } from 'react-hot-toast';

export default function RadioAdManagementPage() {
  const [activeMainTab, setActiveMainTab] = useState('normal-ads');
  const [activeSubTab, setActiveSubTab] = useState('create-ads');
  const [activeActionButton, setActiveActionButton] = useState('manage-settings');
const [userInfo, setUserInfo] = useState({
    name: 'User',
    email: 'user@cineartery.com',
    role: 'Admin',
    accountType: 'Web Portal',
  });
    useEffect(() => {
      setUserInfo(getUserInfo());
    }, []);
  
  return (
    <>
      <Toaster position="top-right" />
      
      <div className="flex min-h-screen bg-gray-50">
        {/* Radio Sidebar */}
        <SocialMediaSidebar />
        
        {/* Radio TopBar */}
        <AgencyTopBar
          userName={userInfo.name}
          userEmail={userInfo.email}
          userRole={userInfo.role}
          accountType={userInfo.accountType}
        />

        {/* Main Content - Offset for 250px sidebar and topbar */}
        <div className="pt-14">
          {/* Page Header */}
          <div className="bg-white px-6 pt-6 pb-0">
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Workspace</h1>
            <p className="text-sm text-gray-600 mb-6">
              Your central hub for creating, tracking, and managing ads, bundles, and promotions.
            </p>

            {/* Main Tabs */}
            <div className="flex items-center gap-8">
              <button
                onClick={() => setActiveMainTab('normal-ads')}
                className={`pb-3 text-sm font-medium transition-colors relative ${
                  activeMainTab === 'normal-ads'
                    ? 'text-gray-900'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                Normal Ads
                {activeMainTab === 'normal-ads' && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gray-900"></div>
                )}
              </button>
              <button
                onClick={() => setActiveMainTab('packages')}
                className={`pb-3 text-sm font-medium transition-colors relative ${
                  activeMainTab === 'packages'
                    ? 'text-gray-900'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                Packages
                {activeMainTab === 'packages' && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gray-900"></div>
                )}
              </button>
              <button
                onClick={() => setActiveMainTab('bundles')}
                className={`pb-3 text-sm font-medium transition-colors relative ${
                  activeMainTab === 'bundles'
                    ? 'text-gray-900'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                Bundles
                {activeMainTab === 'bundles' && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gray-900"></div>
                )}
              </button>
              <button
                onClick={() => setActiveMainTab('offers')}
                className={`pb-3 text-sm font-medium transition-colors relative ${
                  activeMainTab === 'offers'
                    ? 'text-gray-900'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                Offers
                {activeMainTab === 'offers' && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gray-900"></div>
                )}
              </button>
            </div>
          </div>

          {/* Action Buttons Bar */}
          <div className="bg-white border-t border-gray-200 px-6 py-4">
            <div className="flex items-center gap-3">
              {/* List of Ads */}
              <button 
                onClick={() => setActiveActionButton('list-of-ads')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  activeActionButton === 'list-of-ads'
                    ? 'bg-blue-50 border border-blue-200 text-blue-600 hover:bg-blue-100'
                    : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
                }`}
              >
                <List className="w-4 h-4" />
                List of Ads
              </button>

              {/* Manage settings - Active by default */}
              <button 
                onClick={() => setActiveActionButton('manage-settings')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  activeActionButton === 'manage-settings'
                    ? 'bg-blue-50 border border-blue-200 text-blue-600 hover:bg-blue-100'
                    : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
                }`}
              >
                <SettingsIcon className="w-4 h-4" />
                Manage settings
              </button>

              {/* Live Preview */}
              <button 
                onClick={() => setActiveActionButton('live-preview')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  activeActionButton === 'live-preview'
                    ? 'bg-blue-50 border border-blue-200 text-blue-600 hover:bg-blue-100'
                    : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
                }`}
              >
                <Eye className="w-4 h-4" />
                Live Preview
              </button>
            </div>
          </div>

          {/* Sub Tabs - Only show when Manage settings is active */}
          {activeActionButton === 'manage-settings' && (
            <div className="bg-white px-6 py-4">
              <div className="flex items-center gap-4">
                {/* Create Ads */}
                <button
                  onClick={() => setActiveSubTab('create-ads')}
                  className={`px-5 py-2.5 text-sm relative transition-all duration-300 ${
                    activeSubTab === 'create-ads'
                      ? 'border border-blue-600 rounded-lg shadow-sm bg-white font-semibold text-blue-600 hover:bg-blue-50'
                      : 'font-medium text-gray-600 hover:text-gray-900'
                  }`}
                >
                  Create Ads
                </button>

                {/* Time Slots */}
                <button
                  onClick={() => setActiveSubTab('time-slots')}
                  className={`px-5 py-2.5 text-sm relative transition-all duration-300 ${
                    activeSubTab === 'time-slots'
                      ? 'border border-blue-600 rounded-lg shadow-sm bg-white font-semibold text-blue-600 hover:bg-blue-50'
                      : 'font-medium text-gray-600 hover:text-gray-900'
                  }`}
                >
                  Time Slots
                </button>

                {/* Day wise Rates */}
                <button
                  onClick={() => setActiveSubTab('day-wise-rates')}
                  className={`px-5 py-2.5 text-sm relative transition-all duration-300 ${
                    activeSubTab === 'day-wise-rates'
                      ? 'border border-blue-600 rounded-lg shadow-sm bg-white font-semibold text-blue-600 hover:bg-blue-50'
                      : 'font-medium text-gray-600 hover:text-gray-900'
                  }`}
                >
                  Day wise Rates
                </button>
              </div>
            </div>
          )}

          {/* Content */}
          <div className="px-6 py-6">
            {activeMainTab === 'normal-ads' && (
              <>
                {/* Live Preview Tab */}
                {activeActionButton === 'live-preview' && <LivePreviewTab />}
                
                {/* List of Ads */}
                {activeActionButton === 'list-of-ads' && <ListOfAdsTab />}
                
                {/* Manage Settings Sub-tabs */}
                {activeActionButton === 'manage-settings' && (
                  <>
                    {activeSubTab === 'create-ads' && <CreateAdsTab />}
                    {activeSubTab === 'time-slots' && <TimeSlotsTab />}
                    {activeSubTab === 'day-wise-rates' && <DayWiseRatesTab />}
                  </>
                )}
              </>
            )}
            
            {activeMainTab === 'packages' && (
              <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Packages</h3>
                <p className="text-sm text-gray-600">Package management coming soon</p>
              </div>
            )}
            
            {activeMainTab === 'bundles' && (
              <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Bundles</h3>
                <p className="text-sm text-gray-600">Bundle management coming soon</p>
              </div>
            )}
            
            {activeMainTab === 'offers' && (
              <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Offers</h3>
                <p className="text-sm text-gray-600">Offers management coming soon</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}