'use client';
// components/workspace/settings/ProfileSettings.tsx
// ─────────────────────────────────────────────────────────────────────────────
// THIN SHELL — intentionally short (~80 lines).
// Each tab is its own component in tabs/.
// All API calls live in @/lib/api/services/accountService.ts
//
// File structure:
//   services/accountService.ts          ← all profile/billing/team API
//   services/inventoryService.ts        ← inventory API
//   tabs/ProfileTab.tsx                 ← profile + contact + billing form
//   tabs/OutlineTab.tsx                 ← why work with us, execution process
//   tabs/TeamTab.tsx                    ← team management
//   tabs/BillingTab.tsx                 ← billing details + payment details
//   tabs/SecurityTab.tsx                ← password, OTP, sessions
//   tabs/NotificationsTab.tsx           ← channels + alert prefs
//   tabs/HelpTab.tsx                    ← support + knowledge base
//   components/inventory/InventoryTab.tsx ← inventory terms (separate module)

import React, { useState } from 'react';
import dynamic from 'next/dynamic';

// Dynamic imports keep the initial bundle small — each tab only loads when visited
const ProfileTab       = dynamic(() => import('./tabs/ProfileTab'));
const OutlineTab       = dynamic(() => import('./tabs/OutlineTab'));
const TeamTab          = dynamic(() => import('./tabs/TeamTab'));
const BillingTab       = dynamic(() => import('./tabs/BillingTab'));
const SecurityTab      = dynamic(() => import('./tabs/SecurityTab'));
const NotificationsTab = dynamic(() => import('./tabs/NotificationsTab'));
const InventoryTab     = dynamic(() => import('@/components/inventory/InventoryTab'));
const HelpTab          = dynamic(() => import('./tabs/HelpTab'));

// ─── Tab config ───────────────────────────────────────────────────────────────
const TABS = [
  { id: 'profile',       label: 'Profile' },
  { id: 'outline',       label: 'OutLine' },
  { id: 'team',          label: 'Team' },
  { id: 'billing',       label: 'Billing' },
  { id: 'security',      label: 'Security' },
  { id: 'notifications', label: 'Notifications' },
  { id: 'inventory',     label: 'Inventory Terms' },
  { id: 'help',          label: 'Help & Support' },
] as const;

type TabId = typeof TABS[number]['id'];

function cn(...c: (string | boolean | undefined | null)[]) {
  return c.filter(Boolean).join(' ');
}

// Tabs that have a Save button in the header (profile + outline).
// For all other tabs the save button lives inside the tab itself.
const HEADER_SAVE_TABS: TabId[] = ['profile', 'outline'];

// ─── Shell ────────────────────────────────────────────────────────────────────
export default function ProfileSettings({
  onComplete,
}: {
  onComplete?: () => void;
  isInitialSetup?: boolean;
}) {
  const [activeTab, setActiveTab] = useState<TabId>('profile');

  // Shared save trigger — the shell calls this when the header button is clicked,
  // and the active tab (ProfileTab / OutlineTab) registers its own handler here.
  const saveRef = React.useRef<(() => Promise<void>) | null>(null);
  const [isSaving, setIsSaving] = React.useState(false);

  const handleHeaderSave = async () => {
    if (!saveRef.current) return;
    setIsSaving(true);
    try { await saveRef.current(); } finally { setIsSaving(false); }
  };

  // Reset saveRef whenever the tab changes
  React.useEffect(() => { saveRef.current = null; }, [activeTab]);

  const showHeaderSave = HEADER_SAVE_TABS.includes(activeTab);

  return (
    <div className="space-y-6 pb-24">

      {/* Page header — Save/Cancel live here for profile + outline tabs */}
      <div className="bg-white border border-zinc-200 shadow-sm rounded-xl p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-3xl font-bold tracking-tight text-zinc-900">Agency Settings</h1>
            <p className="text-zinc-500">
              Manage your agency profile, security preferences, and operational configurations.
            </p>
          </div>
          {showHeaderSave && (
            <div className="flex items-center gap-3 shrink-0">
              <button
                onClick={() => saveRef.current = null}
                className="h-9 px-4 rounded-lg border border-zinc-200 text-zinc-700 text-sm font-medium hover:bg-zinc-50 transition-colors shadow-sm"
              >
                Cancel
              </button>
              <button
                onClick={() => void handleHeaderSave()}
                disabled={isSaving}
                className="h-9 px-5  bg-[#007FFF] hover:bg-[#0066CC] text-white rounded-lg text-sm font-medium shadow-sm disabled:opacity-50 flex items-center gap-2 transition-colors"
              >
                {isSaving
                  ? <><span className="inline-block h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Saving…</>
                  : 'Save Changes'}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Tab bar */}
      <div className="bg-white border border-zinc-200 shadow-sm rounded-md overflow-hidden">
        <div className="flex overflow-x-auto">
          {TABS.map(t => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={cn(
                'whitespace-nowrap px-10.5 py-3 text-sm font-medium transition-colors border-b-2 focus:outline-none',
                activeTab === t.id
                  ? 'border-[#007FFF] text-[#007FFF]'
                  : 'border-transparent text-zinc-500 hover:text-zinc-800'
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab content */}
      <div>
        {activeTab === 'profile'       && <ProfileTab onSaved={onComplete} registerSave={fn => { saveRef.current = fn; }} />}
        {activeTab === 'outline'       && <OutlineTab registerSave={fn => { saveRef.current = fn; }} />}
        {activeTab === 'team'          && <TeamTab />}
        {activeTab === 'billing'       && <BillingTab />}
        {activeTab === 'security'      && <SecurityTab />}
        {activeTab === 'notifications' && <NotificationsTab />}
        {activeTab === 'inventory'     && <InventoryTab />}
        {activeTab === 'help'          && <HelpTab />}
      </div>
    </div>
  );
}
