'use client';

import { useState } from 'react';
import { List, Plus, Eye, Info } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { CreateIndividualAd }   from './CreateIndividualAd';
import { ListIndividualAds }    from './ListIndividualAds';
import { PreviewIndividualAds } from './PreviewIndividualAds';

type TabType = 'list' | 'create' | 'preview';

const TABS: { value: TabType; label: string; sublabel: string; icon: React.ElementType }[] = [
  { value: 'list',    label: 'Ad List',   sublabel: 'Manage Ads',       icon: List },
  { value: 'create',  label: 'Create Ad', sublabel: 'New Placement',    icon: Plus },
  { value: 'preview', label: 'Preview',   sublabel: 'Marketplace View', icon: Eye  },
];

const TAB_DESCRIPTIONS: Record<TabType, string> = {
  list:    'View and manage all your individual ad placements across different platforms.',
  create:  'Set up a single ad placement with platform details, engagement pricing, and targeting options.',
  preview: 'Preview how your ads will appear to producers in the marketplace.',
};

export function IndividualAds() {
  const [activeTab, setActiveTab] = useState<TabType>('list');

  // After a successful create, switch to list and tell ListIndividualAds to refresh
  const handleCreateSuccess = () => {
    setActiveTab('list');
    // Give the tab time to mount, then fire the refresh event
    setTimeout(() => window.dispatchEvent(new Event('paid-ads:refresh')), 50);
  };

  return (
    <div className="space-y-4 lg:space-y-6">
      {/* Info Alert */}
      <Alert className="border-l-4 bg-blue-50/50 dark:bg-blue-900/10 border-[#4880FF]">
        <Info className="h-4 w-4 text-[#4880FF]" />
        <AlertDescription className="ml-2 text-sm text-gray-700 dark:text-gray-300">
          <strong className="text-gray-900 dark:text-white">Workflow Guide:</strong>{' '}
          {TAB_DESCRIPTIONS[activeTab]}
        </AlertDescription>
      </Alert>

      {/* Sub-tab bar */}
      <div className="bg-white dark:bg-gray-900 rounded-xl border border-slate-200 dark:border-gray-800 shadow-sm">
        <div className="flex items-center px-4 py-3 gap-2">
          {TABS.map(tab => {
            const Icon   = tab.icon;
            const active = activeTab === tab.value;
            return (
              <button
                key={tab.value}
                onClick={() => setActiveTab(tab.value)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  active
                    ? 'bg-[#4880FF]/10 text-[#4880FF] ring-1 ring-[#4880FF]/30'
                    : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800'
                }`}
              >
                <Icon className="w-4 h-4" strokeWidth={2.5} />
                <div className="text-left">
                  <span className="block leading-tight">{tab.label}</span>
                  <span className="text-[10px] text-gray-400 hidden lg:block leading-tight">
                    {tab.sublabel}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Content — always mounted so ListIndividualAds keeps its state */}
      <div>
        <div className={activeTab === 'list'    ? 'block' : 'hidden'}>
          <ListIndividualAds onCreateAd={() => setActiveTab('create')} />
        </div>
        <div className={activeTab === 'create'  ? 'block' : 'hidden'}>
          <CreateIndividualAd onSuccess={handleCreateSuccess} />
        </div>
        <div className={activeTab === 'preview' ? 'block' : 'hidden'}>
          <PreviewIndividualAds />
        </div>
      </div>
    </div>
  );
}
