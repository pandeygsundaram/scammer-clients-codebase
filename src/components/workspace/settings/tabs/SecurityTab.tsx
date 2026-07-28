'use client';
// components/workspace/settings/tabs/SecurityTab.tsx
// Contact verification (email OTP), active sessions, and DPDP account lifecycle.
// Change Password and 2FA are intentionally omitted - auth is OTP-only, and
// OTP-to-phone already provides a possession factor. WhatsApp verification is
// deferred this phase.

import React, { useCallback, useEffect, useState, useRef } from 'react';
import { signOut, useSession } from 'next-auth/react';
import {
  Loader2, CheckCircle2, AlertTriangle, ShieldCheck, Mail, Smartphone,
  Monitor, Laptop, Tablet, LogOut, Trash2, PauseCircle,
} from 'lucide-react';
import { useUserAccount } from '@/lib/api/hooks';
import { securityAPI, type UserSession } from '@/lib/api/security';
import { OTPInput } from '@/components/auth/OTPInput';

function cn(...c: (string | boolean | undefined | null)[]) { return c.filter(Boolean).join(' '); }

const inputCls = 'w-full h-9 px-3 text-sm rounded-lg border border-zinc-200 bg-zinc-50/50 shadow-sm transition-colors placeholder:text-zinc-400 focus:outline-none focus:ring-1 focus:ring-[#007FFF] focus:bg-white';

function Card({ children }: { children: React.ReactNode }) {
  return <div className="bg-white border border-zinc-200 shadow-sm rounded-xl">{children}</div>;
}

function VerifiedBadge() {
  return (
    <span className="flex items-center gap-1 text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full ring-1 ring-emerald-100">
      <CheckCircle2 className="h-3 w-3" /> Verified
    </span>
  );
}

function deviceIcon(s: UserSession) {
  const name = `${s.device_name || ''} ${s.os || ''}`.toLowerCase();
  if (name.includes('iphone') || name.includes('android') || name.includes('mobile')) return Smartphone;
  if (name.includes('ipad') || name.includes('tablet')) return Tablet;
  if (name.includes('mac') || name.includes('laptop')) return Laptop;
  return Monitor;
}

export default function SecurityTab() {
  const { data: accountData, isLoading, error, refetch } = useUserAccount();
  const { data: nextSession } = useSession();
  const currentSessionKey = (nextSession as { sessionKey?: string } | null)?.sessionKey ?? null;

  const [email, setEmail] = useState('');
  // The email value that is verified on the server. Verified status is derived
  // by comparing it to the current input, so editing and reverting to the
  // original verified address keeps the badge (no needless re-verification).
  const [verifiedEmail, setVerifiedEmail] = useState('');
  const emailVerified =
    !!verifiedEmail && email.trim().toLowerCase() === verifiedEmail.trim().toLowerCase();
  const [phoneVerified, setPhoneVerified] = useState(false);

  // OTP modal
  const [otpOpen, setOtpOpen] = useState(false);
  const [otp, setOtp] = useState('');
  // Mirror of otp read at submit time - OTPInput auto-submits on the 6th digit
  // before React re-renders, so the submit closure would otherwise miss it.
  const otpRef = useRef('');
  const setOtpValue = (v: string) => { otpRef.current = v; setOtp(v); };
  const [otpBusy, setOtpBusy] = useState(false);
  const [otpError, setOtpError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  // Sessions
  const [sessions, setSessions] = useState<UserSession[]>([]);
  const [sessionsLoading, setSessionsLoading] = useState(true);
  const [sessionBusyId, setSessionBusyId] = useState<string | null>(null);
  const [signingOutOthers, setSigningOutOthers] = useState(false);

  // Danger zone
  const [confirm, setConfirm] = useState<null | 'deactivate' | 'delete'>(null);
  const [dangerBusy, setDangerBusy] = useState(false);
  const [dangerError, setDangerError] = useState<string | null>(null);

  useEffect(() => {
    if (accountData) {
      const u = accountData.user as { email?: string; is_email_verified?: boolean; is_phone_verified?: boolean; mobile_verified?: boolean } | undefined;
      setEmail(u?.email ?? '');
      setVerifiedEmail(u?.is_email_verified ? (u?.email ?? '') : '');
      setPhoneVerified(!!(u?.is_phone_verified || u?.mobile_verified));
    }
  }, [accountData]);

  const loadSessions = useCallback(async () => {
    setSessionsLoading(true);
    const rows = await securityAPI.listSessions(currentSessionKey);
    setSessions(rows);
    setSessionsLoading(false);
  }, [currentSessionKey]);

  useEffect(() => { loadSessions(); }, [loadSessions]);

  const handleSendOtp = async () => {
    setSending(true);
    setOtpError(null);
    try {
      await securityAPI.sendEmailOtp(email);
      setOtpValue('');
      setOtpOpen(true);
    } catch (e) {
      setOtpError((e as Error).message);
    } finally {
      setSending(false);
    }
  };

  const handleVerifyOtp = async () => {
    setOtpBusy(true);
    setOtpError(null);
    try {
      await securityAPI.verifyEmailOtp(email, otpRef.current || otp);
      setVerifiedEmail(email);
      setOtpOpen(false);
      refetch?.();
    } catch (e) {
      setOtpError((e as Error).message);
    } finally {
      setOtpBusy(false);
    }
  };

  const handleRevoke = async (id: string) => {
    setSessionBusyId(id);
    try {
      await securityAPI.revokeSession(id);
      await loadSessions();
    } catch {
      /* surfaced by reload */
    } finally {
      setSessionBusyId(null);
    }
  };

  const handleSignOutOthers = async () => {
    setSigningOutOthers(true);
    try {
      await securityAPI.revokeOtherSessions(currentSessionKey);
      await loadSessions();
    } finally {
      setSigningOutOthers(false);
    }
  };

  const handleDanger = async () => {
    if (!confirm) return;
    setDangerBusy(true);
    setDangerError(null);
    try {
      if (confirm === 'deactivate') {
        await securityAPI.deactivateAccount();
      } else {
        await securityAPI.requestDeletion();
      }
      // Account is now locked + sessions revoked; sign the user out.
      await signOut({ callbackUrl: '/auth/login' });
    } catch (e) {
      setDangerError((e as Error).message);
      setDangerBusy(false);
    }
  };

  if (isLoading) {
    return <div className="flex items-center justify-center py-20"><Loader2 className="h-7 w-7 animate-spin text-[#007FFF]" /></div>;
  }
  if (error) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-20">
        <AlertTriangle className="h-8 w-8 text-red-400" />
        <p className="text-sm text-zinc-600">Failed to load account data</p>
        <button onClick={() => window.location.reload()} className="h-9 px-5 bg-[#007FFF] text-white rounded-lg text-sm font-medium hover:bg-[#0066CC]">Retry</button>
      </div>
    );
  }

  const mobile = (accountData?.user as { mobile?: string } | undefined)?.mobile ?? '';
  const otherSessions = sessions.filter((s) => !s.is_current);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
      <div className="lg:col-span-2 space-y-6">

        {/* Contact Verification */}
        <Card>
          <div className="px-6 py-5 border-b border-zinc-100">
            <h3 className="settings-section-heading">Contact Verification</h3>
            <p className="settings-section-subheading">Manage your verified email and phone number for account security.</p>
          </div>
          <div className="px-6 pt-5 pb-6 space-y-6">
            {/* Email */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="block text-sm font-medium text-zinc-700">Email Address</label>
                {emailVerified && <VerifiedBadge />}
              </div>
              <div className="flex gap-3">
                <input value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" className={cn(inputCls, 'flex-1')} />
                <button
                  onClick={handleSendOtp}
                  disabled={sending || !email || emailVerified}
                  className="h-9 px-4 bg-[#007FFF] hover:bg-[#0066CC] text-white text-sm font-medium rounded-lg shadow-sm transition-colors shrink-0 disabled:opacity-50"
                >
                  {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : emailVerified ? 'Verified' : 'Send OTP'}
                </button>
              </div>
              {otpError && !otpOpen && <p className="text-xs text-red-600">{otpError}</p>}
            </div>
            {/* Phone */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="block text-sm font-medium text-zinc-700">Phone Number</label>
                {phoneVerified && <VerifiedBadge />}
              </div>
              <input value={mobile} readOnly className={cn(inputCls, 'flex-1 bg-zinc-50 text-zinc-500')} />
              <p className="text-xs text-zinc-400">Your phone number is verified at login and used for OTP sign-in.</p>
            </div>
          </div>
        </Card>

        {/* Active Sessions */}
        <Card>
          <div className="flex items-center justify-between px-6 py-5 border-b border-zinc-100">
            <div>
              <h3 className="settings-section-heading">Active Sessions</h3>
              <p className="settings-section-subheading">Manage devices logged into your account.</p>
            </div>
            <div className="h-9 w-9 rounded-full bg-blue-50 flex items-center justify-center">
              <ShieldCheck className="h-4 w-4 text-[#007FFF]" />
            </div>
          </div>
          <div className="px-6 pt-5 pb-6 space-y-3">
            {sessionsLoading ? (
              <div className="flex items-center gap-2 py-6 justify-center text-sm text-zinc-400"><Loader2 className="w-4 h-4 animate-spin" /> Loading sessions…</div>
            ) : sessions.length === 0 ? (
              <p className="text-sm text-zinc-400 py-6 text-center">No active sessions.</p>
            ) : (
              sessions.map((s) => {
                const Icon = deviceIcon(s);
                return (
                  <div key={s.id} className={cn('flex items-center justify-between p-4 rounded-lg border', s.is_current ? 'border-[#007FFF]/30 bg-[#007FFF]/5' : 'border-zinc-200 bg-white')}>
                    <div className="flex items-center gap-3 min-w-0">
                      <Icon className={cn('h-5 w-5 shrink-0', s.is_current ? 'text-[#007FFF]' : 'text-zinc-400')} />
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-zinc-900 truncate">{s.device_name || 'Device'}</p>
                        <p className="text-xs text-zinc-500 truncate">
                          {[s.browser, s.ip_address, s.is_current ? null : lastActive(s.last_seen)].filter(Boolean).join(' • ')}
                        </p>
                      </div>
                    </div>
                    {s.is_current ? (
                      <span className="text-xs font-semibold text-[#007FFF] bg-[#007FFF]/10 px-2.5 h-6 inline-flex items-center rounded-full shrink-0">This Device</span>
                    ) : (
                      <button onClick={() => handleRevoke(s.id)} disabled={sessionBusyId === s.id} className="text-xs font-semibold text-red-500 hover:text-red-700 disabled:opacity-50 shrink-0">
                        {sessionBusyId === s.id ? 'Revoking…' : 'Revoke'}
                      </button>
                    )}
                  </div>
                );
              })
            )}
            {otherSessions.length > 0 && (
              <button onClick={handleSignOutOthers} disabled={signingOutOthers} className="w-full h-10 border border-zinc-200 rounded-lg text-sm font-medium text-zinc-700 hover:bg-zinc-50 flex items-center justify-center gap-2 disabled:opacity-50">
                {signingOutOthers ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogOut className="h-4 w-4" />} Sign out of all other devices
              </button>
            )}
          </div>
        </Card>

        {/* Danger zone: Deactivate / Delete (DPDP 2023) */}
        <Card>
          <div className="px-6 py-5 flex items-start justify-between gap-4 border-b border-zinc-100">
            <div className="flex items-start gap-3">
              <div className="h-9 w-9 rounded-full bg-zinc-100 flex items-center justify-center shrink-0"><PauseCircle className="h-4 w-4 text-zinc-500" /></div>
              <div>
                <h3 className="text-sm font-semibold text-zinc-900">Deactivate Account</h3>
                <p className="text-sm text-zinc-500 mt-0.5">Hide your profile and stop all activity. You can reactivate anytime by logging back in.</p>
              </div>
            </div>
            <button onClick={() => setConfirm('deactivate')} className="h-9 px-4 border border-zinc-200 text-sm font-medium text-zinc-700 hover:bg-zinc-50 rounded-lg shrink-0">Deactivate</button>
          </div>
          <div className="px-6 py-5 flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="h-9 w-9 rounded-full bg-red-50 flex items-center justify-center shrink-0"><Trash2 className="h-4 w-4 text-red-500" /></div>
              <div>
                <h3 className="text-sm font-semibold text-red-600">Delete Account</h3>
                <p className="text-sm text-zinc-500 mt-0.5">Permanently remove your account and personal data. A 90-day grace period applies before data is anonymised; financial records are retained as required by law.</p>
              </div>
            </div>
            <button onClick={() => setConfirm('delete')} className="h-9 px-4 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-lg shrink-0">Delete Account</button>
          </div>
        </Card>
      </div>

      {/* OTP Modal */}
      {otpOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onMouseDown={() => !otpBusy && setOtpOpen(false)}>
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-[400px] p-6" onMouseDown={e => e.stopPropagation()}>
            <div className="flex items-center gap-3 mb-1">
              <div className="h-9 w-9 rounded-full bg-blue-50 flex items-center justify-center"><Mail className="h-4 w-4 text-[#007FFF]" /></div>
              <h3 className="text-lg font-semibold text-zinc-900">Verify Email</h3>
            </div>
            <p className="text-sm text-zinc-500 mb-4">Enter the code sent to <span className="font-medium text-zinc-700">{email}</span>.</p>
            <div className="mb-4">
              <OTPInput
                otp={otp}
                onChange={setOtpValue}
                onSubmit={handleVerifyOtp}
                otpError={otpError ?? undefined}
                loading={otpBusy}
              />
            </div>
            <div className="flex gap-3">
              <button onClick={() => setOtpOpen(false)} disabled={otpBusy} className="flex-1 h-9 border border-zinc-200 text-sm text-zinc-700 hover:bg-zinc-50 rounded-lg disabled:opacity-50">Cancel</button>
              <button onClick={handleVerifyOtp} disabled={otpBusy || otp.length < 4} className="flex-1 h-9 bg-[#007FFF] hover:bg-[#0066CC] text-white text-sm font-medium rounded-lg disabled:opacity-50 flex items-center justify-center gap-2">
                {otpBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Verify'}
              </button>
            </div>
            <button onClick={handleSendOtp} disabled={sending} className="mt-3 text-xs text-zinc-400 hover:text-zinc-700 w-full text-center">Resend code</button>
          </div>
        </div>
      )}

      {/* Deactivate / Delete confirm */}
      {confirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onMouseDown={() => !dangerBusy && setConfirm(null)}>
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-[440px] p-6" onMouseDown={e => e.stopPropagation()}>
            <h3 className={cn('text-lg font-bold', confirm === 'delete' ? 'text-red-600' : 'text-zinc-900')}>
              {confirm === 'delete' ? 'Delete your account?' : 'Deactivate your account?'}
            </h3>
            <p className="text-sm text-zinc-600 mt-2 leading-relaxed">
              {confirm === 'delete'
                ? 'Your account will be locked immediately and permanently anonymised after a 90-day grace period. Log in again before then to cancel. Financial records are retained for 8 years as required by law. You will be signed out now.'
                : 'Your profile will be hidden and activity paused. You can reactivate anytime by logging back in with your phone number. You will be signed out now.'}
            </p>
            {dangerError && <p className="text-xs text-red-600 mt-3">{dangerError}</p>}
            <div className="mt-5 flex justify-end gap-2">
              <button onClick={() => setConfirm(null)} disabled={dangerBusy} className="h-9 px-4 rounded-lg border border-zinc-200 text-sm font-medium text-zinc-700 hover:bg-zinc-50 disabled:opacity-50">Cancel</button>
              <button onClick={handleDanger} disabled={dangerBusy} className={cn('h-9 px-5 rounded-lg text-white text-sm font-semibold flex items-center gap-2 disabled:opacity-60', confirm === 'delete' ? 'bg-red-600 hover:bg-red-700' : 'bg-[#007FFF] hover:bg-[#0066CC]')}>
                {dangerBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : (confirm === 'delete' ? 'Delete Account' : 'Deactivate')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function lastActive(iso: string | null): string {
  if (!iso) return '';
  const then = new Date(iso).getTime();
  const mins = Math.floor((Date.now() - then) / 60000);
  if (mins < 1) return 'Active now';
  if (mins < 60) return `Last active: ${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `Last active: ${hrs}h ago`;
  return `Last active: ${new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}`;
}
