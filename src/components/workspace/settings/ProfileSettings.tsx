'use client';

// components/workspace/settings/ProfileSettings.tsx

import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import { notFound, useSearchParams, useRouter, usePathname } from 'next/navigation';

// Temporarily disabled tabs. Kept in the codebase (components and content are
// intact) but hidden from the tab bar, and any attempt to open one - including
// directly via ?tab=<id> - returns 404. Remove an id here to re-enable it.
const HIDDEN_TAB_IDS = ['team', 'notifications'] as const;

// Dynamic imports keep the initial bundle small
const ProfileTab       = dynamic(() => import('./tabs/ProfileTab'));
const OutlineTab       = dynamic(() => import('./tabs/OutlineTab'));
const MyProjectTab     = dynamic(() => import('./tabs/MyProjectTab'));
const TeamTab          = dynamic(() => import('./tabs/TeamTab'));
const BillingTab       = dynamic(() => import('./tabs/BillingTab'));
const SecurityTab      = dynamic(() => import('./tabs/SecurityTab'));
const NotificationsTab = dynamic(() => import('./tabs/NotificationsTab'));
const InventoryTab     = dynamic(() => import('@/components/inventory/InventoryTab'));
const HelpTab          = dynamic(() => import('./tabs/HelpTab'));

// ─────────────────────────────────────────────────────────────────────────────
// TYPES
// ─────────────────────────────────────────────────────────────────────────────

type AccountType = 'market' | 'rental' | 'producer';

type TabId =
  | 'profile'
  | 'outline'
  | 'myproject'
  | 'team'
  | 'billing'
  | 'security'
  | 'notifications'
  | 'inventory'
  | 'help';

type TabConfig = {
  id: TabId;
  label: string;
};

// ─────────────────────────────────────────────────────────────────────────────
// CONFIG-DRIVEN TABS
// ─────────────────────────────────────────────────────────────────────────────

// Header title + subtitle per account type, so the settings page reads
// correctly for every role instead of always saying "Agency Settings".
const SETTINGS_HEADER: Record<AccountType, { title: string; subtitle: string }> = {
  market: {
    title: 'Agency Settings',
    subtitle: 'Manage your agency profile, security preferences, and operational configurations.',
  },
  rental: {
    title: 'Rental Settings',
    subtitle: 'Manage your rental profile, security preferences, and operational configurations.',
  },
  producer: {
    title: 'Account Settings',
    subtitle: 'Manage your profile, security preferences, and account configurations.',
  },
};

const TAB_CONFIG: Record<AccountType, TabConfig[]> = {
  market: [
    { id: 'profile',       label: 'Profile' },
    { id: 'outline',       label: 'OutLine' },
    { id: 'team',          label: 'Team' },
    { id: 'billing',       label: 'Billing' },
    { id: 'security',      label: 'Security' },
    { id: 'notifications', label: 'Notifications' },
    { id: 'inventory',     label: 'Inventory Terms' },
    { id: 'myproject',     label: 'My Project' },
    { id: 'help',          label: 'Help & Support' },
  ],
  
  rental: [
    { id: 'profile',       label: 'Profile' },
    { id: 'outline',       label: 'OutLine' },
    { id: 'team',          label: 'Team' },
    { id: 'billing',       label: 'Billing' },
    { id: 'security',      label: 'Security' },
    { id: 'notifications', label: 'Notifications' },
    { id: 'inventory',     label: 'Inventory Terms' },
    { id: 'myproject',     label: 'My Project' },
    { id: 'help',          label: 'Help & Support' },
  ],

  producer: [
    { id: 'profile',       label: 'Profile' },
    { id: 'outline',       label: 'OutLine' },
    { id: 'team',          label: 'Team' },
    { id: 'billing',       label: 'Billing' },
    { id: 'security',      label: 'Security' },
    { id: 'notifications', label: 'Notifications' },
    { id: 'myproject',     label: 'My Project' },
    { id: 'help',          label: 'Help & Support' },
  ],
};

function cn(...c: (string | boolean | undefined | null)[]) {
  return c.filter(Boolean).join(' ');
}

// Tabs that have shell-level save buttons
const HEADER_SAVE_TABS: TabId[] = ['profile', 'outline'];

// ─────────────────────────────────────────────────────────────────────────────
// COMPONENT
// ─────────────────────────────────────────────────────────────────────────────

export default function ProfileSettings({
  onComplete,
  isInitialSetup = false,
  accountType = 'market',
}: {
  onComplete?: () => void;
  isInitialSetup?: boolean;
  accountType?: AccountType;
}) {

  const allTabs = TAB_CONFIG[accountType];
  const settingsHeader = SETTINGS_HEADER[accountType] ?? SETTINGS_HEADER.market;
  // Hidden tabs never appear in the bar and cannot be selected.
  const tabs = allTabs.filter((t) => !HIDDEN_TAB_IDS.includes(t.id as (typeof HIDDEN_TAB_IDS)[number]));

  // Direct URL access to a hidden tab (?tab=team) returns the 404 page.
  const searchParams = useSearchParams();
  const requestedTab = searchParams.get('tab');
  if (requestedTab && HIDDEN_TAB_IDS.includes(requestedTab as (typeof HIDDEN_TAB_IDS)[number])) {
    notFound();
  }

  const initialTab =
    requestedTab && tabs.some((t) => t.id === requestedTab)
      ? (requestedTab as TabId)
      : tabs[0]?.id ?? 'profile';

  const [activeTab, setActiveTab] = useState<TabId>(initialTab);

  // Persist the active tab in the URL (?tab=) so a refresh restores it.
  // Uses replace (not push) and preserves any other query params.
  const router = useRouter();
  const pathname = usePathname();
  const selectTab = (id: TabId) => {
    setActiveTab(id);
    const params = new URLSearchParams(searchParams.toString());
    params.set('tab', id);
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  };

  // Shared save trigger
  const saveRef = React.useRef<(() => Promise<void>) | null>(null);

  const [isSaving, setIsSaving] = React.useState(false);

  const handleHeaderSave = async () => {
    if (!saveRef.current) return;

    setIsSaving(true);

    try {
      await saveRef.current();
    } finally {
      setIsSaving(false);
    }
  };

  // Reset save ref when changing tabs
  React.useEffect(() => {
    saveRef.current = null;
  }, [activeTab]);

  const showHeaderSave = HEADER_SAVE_TABS.includes(activeTab);

  return (
    <div className="space-y-4 pb-4">

      {/* Header */}
      <div className="bg-white border border-zinc-200 shadow-sm rounded-xl p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">

          <div className="space-y-1">
            <h1 className="text-3xl font-bold tracking-tight text-zinc-900">
              {settingsHeader.title}
            </h1>

            <p className="text-zinc-500">
              {settingsHeader.subtitle}
            </p>
          </div>

          {showHeaderSave && (
            <div className="flex items-center gap-3 shrink-0">

              <button
                onClick={() => void handleHeaderSave()}
                disabled={isSaving}
                className="h-9 px-5 bg-[#007FFF] hover:bg-[#0066CC] text-white rounded-lg text-sm font-medium shadow-sm disabled:opacity-50 flex items-center gap-2 transition-colors"
              >
                {isSaving ? (
                  <>
                    <span className="inline-block h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Saving…
                  </>
                ) : (
                  'Save Changes'
                )}
              </button>

            </div>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white border border-zinc-200 shadow-sm rounded-md overflow-hidden">

        <div className="flex w-full overflow-x-auto">

          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => selectTab(t.id)}
              className={cn(
                // Equal-width segments so the bar fills the full width.
                'flex-1 whitespace-nowrap px-3 py-3 text-sm font-medium text-center transition-colors border-b-2 focus:outline-none',
                activeTab === t.id
                  ? 'border-[#007FFF] text-[#007FFF]'
                  : 'border-transparent text-[#71717B] hover:text-zinc-800'
              )}
            >
              {t.label}
            </button>
          ))}

        </div>
      </div>

      {/* Content */}
      <div>

        {activeTab === 'profile' && (
          <ProfileTab
            onSaved={isInitialSetup ? onComplete : undefined}
            registerSave={(fn) => {
              saveRef.current = fn;
            }}
          />
        )}

        {activeTab === 'outline' && (
          <OutlineTab
            accountType={accountType}
            registerSave={(fn) => {
              saveRef.current = fn;
            }}
          />
        )}

        {activeTab === 'myproject' && <MyProjectTab />}

        {activeTab === 'team' && <TeamTab />}

        {activeTab === 'billing' && <BillingTab />}

        {activeTab === 'security' && <SecurityTab />}

        {activeTab === 'notifications' && <NotificationsTab />}

        {activeTab === 'inventory' && <InventoryTab />}

        {activeTab === 'help' && <HelpTab />}

      </div>
    </div>
  );
}