'use client';
// components/workspace/settings/tabs/NotificationsTab.tsx
// Handles: Delivery channels (Email, WhatsApp, In-App) and granular alert settings
// User email/mobile loaded from useUserAccount hook (TanStack Query)

import React, { useState } from 'react';
import { Loader2, Mail, Smartphone, Bell, AlertTriangle } from 'lucide-react';
import { useUserAccount } from '@/lib/api/hooks';

function cn(...c: (string | boolean | undefined | null)[]) { return c.filter(Boolean).join(' '); }

type NotificationKey = 'payment' | 'renewals' | 'gst' | 'newDevice' | 'roleChanges' | 'campaignStatus' | 'creativeApprovals' | 'accessRequests' | 'weeklyReports';

function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button onClick={() => onChange(!checked)} className={cn('relative w-10 h-5 rounded-full transition-colors shrink-0', checked ? 'bg-[#007FFF]' : 'bg-zinc-200')}>
      <div className={cn('absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform', checked ? 'translate-x-5' : 'translate-x-0.5')} />
    </button>
  );
}

export default function NotificationsTab() {
  // Use TanStack Query hook for user account data
  const { data: accountData, isLoading, error } = useUserAccount();
  
  const [channels, setChannels] = useState({ email: true, whatsapp: true, inapp: true });
  const [alerts, setAlerts] = useState<Record<NotificationKey, boolean>>({
    payment: true, renewals: true, gst: true, newDevice: true, roleChanges: true,
    campaignStatus: true, creativeApprovals: true, accessRequests: true, weeklyReports: false,
  });

  // Get email and mobile from account data
  const email = accountData?.user?.email ?? '';
  const mobile = accountData?.user?.mobile ?? '';
  console.log('Account data in NotificationsTab:', accountData?.user_type);

  // Loading state
  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-7 w-7 animate-spin text-[#007FFF]" />
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-20">
        <AlertTriangle className="h-8 w-8 text-red-400" />
        <p className="text-sm text-zinc-600">Failed to load account data</p>
        <button
          onClick={() => window.location.reload()}
          className="h-9 px-5 bg-[#007FFF] text-white rounded-lg text-sm font-medium hover:bg-[#0066CC]"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white border border-zinc-200 shadow-sm rounded-xl">
      <div className="flex flex-row items-center justify-between px-6 py-5 border-b border-zinc-100">
        <div className="space-y-1">
          <h3 className="text-xl font-bold text-zinc-900">Notifications</h3>
          <p className="text-sm text-zinc-500">Manage delivery channels and granular alert preferences.</p>
        </div>
      </div>
      <div className="px-6 pt-6 pb-6 space-y-8">

        {/* Delivery Channels */}
        <div className="space-y-4">
          <h4 className="text-sm font-semibold text-zinc-900">Delivery Channels</h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {([
              { key: 'email'    as const, icon: Mail,        label: 'Email',          sub: `Sent to ${email || 'your email'}.` },
              { key: 'whatsapp' as const, icon: Smartphone,  label: 'WhatsApp & SMS', sub: `Sent to ${mobile || 'your mobile'}.` },
              { key: 'inapp'    as const, icon: Bell,        label: 'In-App',         sub: 'Dashboard notifications.' },
            ]).map(({ key, icon: Icon, label, sub }) => (
              <div key={key} className="rounded-xl border border-zinc-200 p-4 space-y-3 bg-white hover:border-zinc-300 transition-colors shadow-sm">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="p-2 bg-[#007FFF]/10 text-[#007FFF] rounded-full border border-[#007FFF]/20"><Icon className="h-4 w-4" /></div>
                    <span className="font-semibold text-sm text-zinc-900">{label}</span>
                  </div>
                  <Toggle checked={channels[key]} onChange={v => setChannels(c => ({ ...c, [key]: v }))} />
                </div>
                <p className="text-xs text-zinc-500">{sub}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Alert Settings */}
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <div className="h-6 w-1 bg-[#007FFF] rounded-full" />
            <h4 className="text-lg font-bold text-zinc-900 tracking-tight">Detailed Alert Settings</h4>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Billing & Compliance */}
            <AlertGroup title="Billing & Compliance" items={[
              { key: 'payment' as NotificationKey,  label: 'Payment Confirmation',  desc: 'When transactions are successful or failed.' },
              { key: 'renewals' as NotificationKey, label: 'Upcoming Renewals',     desc: '3 days before subscription expiry.', critical: true },
              { key: 'gst' as NotificationKey,      label: 'GST & Tax Alerts',      desc: 'Monthly invoice generation & TDS certificates.' },
            ]} alerts={alerts} setAlerts={setAlerts} />

            {/* Security & System */}
            <AlertGroup title="Security & System" items={[
              { key: 'newDevice'   as NotificationKey, label: 'New Device Login',   desc: 'Alert when account accessed from unknown IP.' },
              { key: 'roleChanges' as NotificationKey, label: 'Team Role Changes',  desc: 'Modifications to admin or editor access.' },
            ]} alerts={alerts} setAlerts={setAlerts} />

            {/* Inventory & Media */}
            <AlertGroup title="Inventory & Media" items={[
              { key: 'campaignStatus'   as NotificationKey, label: 'Campaign Status Changes', desc: 'When campaigns go live, pause, or complete.' },
              { key: 'creativeApprovals' as NotificationKey, label: 'Creative Approvals',     desc: 'Notifications for assets rejected by ad platforms.' },
            ]} alerts={alerts} setAlerts={setAlerts} />

            {/* Team Management */}
            <AlertGroup title="Team Management" items={[
              { key: 'accessRequests' as NotificationKey, label: 'Access Requests',        desc: 'When team members request access to restricted tools.' },
              { key: 'weeklyReports'  as NotificationKey, label: 'Weekly Activity Reports',desc: 'Summary of team performance and task completion.' },
            ]} alerts={alerts} setAlerts={setAlerts} />
          </div>
        </div>
      </div>
    </div>
  );
}

function AlertGroup({
  title, items, alerts, setAlerts,
}: {
  title: string;
  items: { key: NotificationKey; label: string; desc: string; critical?: boolean }[];
  alerts: Record<NotificationKey, boolean>;
  setAlerts: React.Dispatch<React.SetStateAction<Record<NotificationKey, boolean>>>;
}) {
  return (
    <div className="space-y-3">
      <h5 className="text-sm font-medium text-zinc-900 px-1">{title}</h5>
      <div className="border border-zinc-200 bg-white rounded-xl overflow-hidden shadow-sm">
        <div className="divide-y divide-zinc-100">
          {items.map(({ key, label, desc, critical }) => (
            <div key={key} className="flex items-center justify-between p-4 bg-white hover:bg-zinc-50/50 transition-colors">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <label className="text-sm font-medium text-zinc-900">{label}</label>
                  {critical && (
                    <span className="text-[10px] h-5 px-1.5 bg-orange-50 text-orange-600 border border-orange-200 font-medium rounded-full flex items-center">Critical</span>
                  )}
                </div>
                <p className="text-xs text-zinc-500">{desc}</p>
              </div>
              <button onClick={() => setAlerts(a => ({ ...a, [key]: !a[key] }))}
                className={`relative w-10 h-5 rounded-full transition-colors shrink-0 ${alerts[key] ? 'bg-[#007FFF]' : 'bg-zinc-200'}`}>
                <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${alerts[key] ? 'translate-x-5' : 'translate-x-0.5'}`} />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
