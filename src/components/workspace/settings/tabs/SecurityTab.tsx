'use client';
// components/workspace/settings/tabs/SecurityTab.tsx
// Handles: Email/Phone/WhatsApp verification, Change Password
// User info loaded from useUserAccount hook (TanStack Query)

import React, { useState } from 'react';
import { Loader2, CheckCircle2, AlertTriangle } from 'lucide-react';
import { useUserAccount } from '@/lib/api/hooks';

function cn(...c: (string | boolean | undefined | null)[]) { return c.filter(Boolean).join(' '); }

const inputCls = 'w-full h-9 px-3 text-sm rounded-lg border border-zinc-200 bg-zinc-50/50 shadow-sm transition-colors placeholder:text-zinc-400 focus:outline-none focus:ring-1 focus:ring-[#007FFF] focus:bg-white';

function Card({ children }: { children: React.ReactNode }) {
  return <div className="bg-white border border-zinc-200 shadow-sm rounded-xl">{children}</div>;
}

export default function SecurityTab() {
  // Use TanStack Query hook for user account data
  const { data: accountData, isLoading, error } = useUserAccount();
  
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [passwords, setPasswords] = useState({ current: '', new: '', confirm: '' });
  const [showOtp, setShowOtp] = useState<string | null>(null);
  const [showPasswordSuccess, setShowPasswordSuccess] = useState(false);

  // Initialize form fields from account data
  React.useEffect(() => {
    if (accountData) {
      setEmail(accountData.user?.email ?? '');
      setMobile(accountData.user?.mobile ?? '');
      setWhatsapp(accountData.whatsapp_number ?? '');
    }
  }, [accountData]);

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
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
      <div className="lg:col-span-2 space-y-6">

        {/* Contact Verification */}
        <Card>
          <div className="flex flex-row items-center justify-between px-6 py-5 border-b border-zinc-100">
            <div className="space-y-1">
              <h3 className="text-xl font-bold text-zinc-900">Contact Verification</h3>
              <p className="text-sm text-zinc-500">Manage your verified email and phone number.</p>
            </div>
          </div>
          <div className="px-6 pt-5 pb-6 space-y-6">
            {/* Email */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-zinc-700">Email Address</label>
              <div className="flex gap-3">
                <input value={email} onChange={e => setEmail(e.target.value)} className={cn(inputCls, 'flex-1')} />
                <button onClick={() => setShowOtp('email')} className="h-9 px-4 bg-[#007FFF] hover:bg-[#0066CC] text-white text-sm font-medium rounded-lg shadow-sm transition-colors shrink-0">Send OTP</button>
              </div>
            </div>
            {/* Phone */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="block text-sm font-medium text-zinc-700">Phone Number</label>
                <span className="flex items-center gap-1 text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full ring-1 ring-emerald-100"><CheckCircle2 className="h-3 w-3" /> Verified</span>
              </div>
              <div className="flex gap-3">
                <input value={mobile} onChange={e => setMobile(e.target.value)} className={cn(inputCls, 'flex-1')} />
                <button className="h-9 px-4 border border-zinc-200 text-sm font-medium text-zinc-700 hover:bg-zinc-50 rounded-lg shrink-0">Change</button>
              </div>
            </div>
            {/* WhatsApp */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-zinc-700">WhatsApp Number</label>
              <div className="flex gap-3">
                <input value={whatsapp} onChange={e => setWhatsapp(e.target.value)} placeholder="+91 XXXXX XXXXX" className={cn(inputCls, 'flex-1')} />
                <button className="h-9 px-4 bg-[#25D366] hover:bg-[#128C7E] text-white text-sm font-medium rounded-lg shrink-0 transition-colors shadow-sm">Verify Now</button>
              </div>
            </div>
          </div>
        </Card>

        {/* Change Password */}
        <Card>
          <div className="flex flex-row items-center justify-between px-6 py-5 border-b border-zinc-100">
            <div className="space-y-1">
              <h3 className="text-xl font-bold text-zinc-900">Change Password</h3>
              <p className="text-sm text-zinc-500">Update your account password.</p>
            </div>
          </div>
          <div className="px-6 pt-5 pb-6 space-y-4">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-zinc-700">Current Password</label>
              <input type="password" value={passwords.current} onChange={e => setPasswords(p => ({ ...p, current: e.target.value }))} placeholder="Enter current password" className={inputCls} />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-zinc-700">New Password</label>
                <input type="password" value={passwords.new} onChange={e => setPasswords(p => ({ ...p, new: e.target.value }))} placeholder="Enter new password" className={inputCls} />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-medium text-zinc-700">Confirm New Password</label>
                <input type="password" value={passwords.confirm} onChange={e => setPasswords(p => ({ ...p, confirm: e.target.value }))} placeholder="Confirm new password" className={inputCls} />
              </div>
            </div>
            <div className="flex justify-end pt-2">
              <button onClick={() => setShowPasswordSuccess(true)} className="h-9 px-5 bg-[#007FFF] hover:bg-[#0066CC] text-white text-sm font-medium rounded-lg shadow-sm transition-colors">Update Password</button>
            </div>
          </div>
        </Card>
      </div>

      {/* OTP Modal */}
      {showOtp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={() => setShowOtp(null)}>
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-[400px] p-6" onClick={e => e.stopPropagation()}>
            <h3 className="text-lg font-semibold text-zinc-900 mb-1">Verify {showOtp === 'email' ? 'Email' : 'Phone'}</h3>
            <p className="text-sm text-zinc-500 mb-4">Enter the 6-digit code sent to your {showOtp === 'email' ? 'email' : 'phone'}.</p>
            <input placeholder="000000" maxLength={6} className={cn(inputCls, 'text-center text-lg tracking-widest font-mono mb-4')} />
            <div className="flex gap-3">
              <button onClick={() => setShowOtp(null)} className="flex-1 h-9 border border-zinc-200 text-sm text-zinc-700 hover:bg-zinc-50 rounded-lg transition-colors">Cancel</button>
              <button onClick={() => setShowOtp(null)} className="flex-1 h-9 bg-[#007FFF] hover:bg-[#0066CC] text-white text-sm font-medium rounded-lg transition-colors">Verify</button>
            </div>
          </div>
        </div>
      )}

      {/* Password Success Modal */}
      {showPasswordSuccess && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={() => setShowPasswordSuccess(false)}>
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-[400px] p-6 text-center" onClick={e => e.stopPropagation()}>
            <div className="h-12 w-12 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4"><CheckCircle2 className="h-6 w-6 text-green-600" /></div>
            <h3 className="text-lg font-semibold text-zinc-900 mb-1">Password Updated!</h3>
            <p className="text-sm text-zinc-500 mb-4">Your password has been updated successfully.</p>
            <button onClick={() => setShowPasswordSuccess(false)} className="w-full h-9 bg-[#007FFF] hover:bg-[#0066CC] text-white text-sm font-medium rounded-lg transition-colors">Done</button>
          </div>
        </div>
      )}
    </div>
  );
}
