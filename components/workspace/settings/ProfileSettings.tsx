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

// ─── Shell ────────────────────────────────────────────────────────────────────
export default function ProfileSettings({
  onComplete,
}: {
  onComplete?: () => void;
  isInitialSetup?: boolean;
}) {
  const [activeTab, setActiveTab] = useState<TabId>('profile');

  return (
    <div className="space-y-6 pb-24">

      {/* Page header */}
      <div className="bg-white border border-zinc-200 shadow-sm rounded-xl p-6">
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900">Agency Settings</h1>
        <p className="text-zinc-500 mt-1">
          Manage your agency profile, security preferences, and operational configurations.
        </p>
      </div>

      {/* Tab bar */}
      <div className="bg-white border border-zinc-200 shadow-sm rounded-xl overflow-hidden">
        <div className="flex overflow-x-auto">
          {TABS.map(t => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={cn(
                'whitespace-nowrap px-6 py-3 text-sm font-medium transition-colors border-b-2 focus:outline-none',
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

      {/* Tab content — each tab manages its own data loading */}
      <div>
        {activeTab === 'profile'       && <ProfileTab onSaved={onComplete} />}
        {activeTab === 'outline'       && <OutlineTab />}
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