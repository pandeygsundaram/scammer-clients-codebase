'use client';

import { useState, useEffect } from 'react';
import { FileText, Layout } from 'lucide-react';
import { cn } from '@/lib/utils';
import { SocialMediaSidebar } from '@/components/workspace/social-media/SocialMediaSidebar';
import { AgencyTopBar } from '@/components/workspace/layout/AgencyTopBar';
import { SponsoredArticlesTab } from '@/components/workspace/webportals/SponsoredArticlesTab';
import { DisplayAdsTab } from '@/components/workspace/webportals/DisplayAdsTab';
import { getUserInfo } from '@/lib/utils/getUserInfo';

export default function WebPortalWorkspace() {
  const [activeMainTab, setActiveMainTab] = useState<'normal' | 'packages'>('normal');
  const [activeSubTab, setActiveSubTab] = useState<'articles' | 'display'>('articles');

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
    <div className="flex min-h-screen bg-gray-50">
      {/* ✅ Fixed Sidebar */}
      <SocialMediaSidebar />

      {/* ✅ Main Area */}
      <div className="flex-1 flex flex-col">
        {/* Fixed Topbar */}
        <AgencyTopBar
          userName={userInfo.name}
          userEmail={userInfo.email}
          userRole={userInfo.role}
          accountType={userInfo.accountType}
        />

        {/* 🔑 IMPORTANT: only top padding */}
        <div className="pt-16">
          <div className="min-h-screen">
            {/* Workspace Header */}
            <div className="bg-white border-b border-gray-200 px-6 py-6">
              <h1 className="text-2xl font-bold text-gray-900 mb-2">Workspace</h1>
              <p className="text-sm text-gray-600 mb-6">
                Your central hub for creating, tracking, and managing ads, bundles, and promotions.
              </p>

              {/* Main Tabs */}
              <div className="flex gap-6 mb-6">
                <button
                  onClick={() => setActiveMainTab('normal')}
                  className={cn(
                    "pb-2 text-sm font-semibold border-b-2",
                    activeMainTab === 'normal'
                      ? "border-blue-600 text-gray-900"
                      : "border-transparent text-gray-500 hover:text-gray-900"
                  )}
                >
                  Normal Ads
                </button>

                <button
                  onClick={() => setActiveMainTab('packages')}
                  className={cn(
                    "pb-2 text-sm font-semibold border-b-2",
                    activeMainTab === 'packages'
                      ? "border-blue-600 text-gray-900"
                      : "border-transparent text-gray-500 hover:text-gray-900"
                  )}
                >
                  Packages
                </button>
              </div>

              {/* Sub Tabs */}
              {activeMainTab === 'normal' && (
                <div className="flex gap-3">
                  <button
                    onClick={() => setActiveSubTab('articles')}
                    className={cn(
                      "flex items-center gap-2 px-4 py-2 rounded-lg border text-sm",
                      activeSubTab === 'articles'
                        ? "bg-blue-50 text-blue-600 border-blue-200"
                        : "bg-white text-gray-700 border-gray-200 hover:bg-gray-50"
                    )}
                  >
                    <FileText className="w-4 h-4" />
                    Sponsored Articles
                  </button>

                  <button
                    onClick={() => setActiveSubTab('display')}
                    className={cn(
                      "flex items-center gap-2 px-4 py-2 rounded-lg border text-sm",
                      activeSubTab === 'display'
                        ? "bg-blue-50 text-blue-600 border-blue-200"
                        : "bg-white text-gray-700 border-gray-200 hover:bg-gray-50"
                    )}
                  >
                    <Layout className="w-4 h-4" />
                    Display Ads
                  </button>
                </div>
              )}
            </div>

            {/* Content */}
            <div className="p-6">
              {activeMainTab === 'normal' && (
                <>
                  {activeSubTab === 'articles' && <SponsoredArticlesTab />}
                  {activeSubTab === 'display' && <DisplayAdsTab />}
                </>
              )}

              {activeMainTab === 'packages' && (
                <div className="bg-white rounded-lg border p-12 text-center">
                  <p className="text-gray-500">Packages feature coming soon…</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
