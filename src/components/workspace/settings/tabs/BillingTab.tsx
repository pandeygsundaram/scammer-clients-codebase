'use client';
// components/workspace/settings/tabs/BillingTab.tsx
//
// Matches mock design in Document 7 exactly — 4 sections:
//   1. Subscription Status  → GET /api/accounts/subscription-details/
//   2. Payment Methods      → static display (no CRUD API provided)
//   3. Billing Details form → GET+PATCH /api/accounts/payment-details/ (billing_details fields only)
//   4. Transaction History  → GET /api/accounts/transaction-details/

import React, { useState, useEffect, useCallback } from 'react';
import {
  Loader2, AlertTriangle, CheckCircle2,
  CreditCard, FileText, Download, Plus,
} from 'lucide-react';
import {
  getSubscriptionDetails,
  getTransactionDetails,
  getPaymentDetails,
  patchPaymentDetails,
  buildPaymentDetailsFormData,
  type SubscriptionData,
  type TransactionItem,
} from '@/lib/api/services/accountService';

// ─── Helpers ──────────────────────────────────────────────────────────────────
function cn(...c: (string | boolean | undefined | null)[]) {
  return c.filter(Boolean).join(' ');
}

const inputCls  = 'w-full h-9 px-3 text-sm rounded-lg border border-zinc-200 bg-zinc-50/50 shadow-sm transition-colors placeholder:text-zinc-400 focus:outline-none focus:ring-1 focus:ring-[#007FFF] focus:bg-white';

function Card({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <div className={cn('bg-white border border-zinc-200 shadow-sm rounded-xl', className)}>{children}</div>;
}
function CardHeader({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <div className={cn('px-6 pt-6 pb-4', className)}>{children}</div>;
}
function CardContent({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <div className={cn('px-6 pb-6', className)}>{children}</div>;
}
function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label className="block text-sm font-medium text-zinc-700">{label}</label>
      {children}
    </div>
  );
}

/** Format amount: 2950000 INR → ₹29,500 (divide by 100 if paise, else use as-is) */
function formatAmount(amount: number, currency: string): string {
  const symbol = currency === 'INR' ? '₹' : currency + ' ';
  // API returns raw amount (not paise based on the data showing 2950000 for a plan)
  return `${symbol}${amount.toLocaleString('en-IN')}`;
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

function statusBadge(status: string) {
  const map: Record<string, { bg: string; text: string; label: string }> = {
    paid:      { bg: 'bg-emerald-50 border-emerald-100 text-emerald-600', text: '', label: 'Paid' },
    created:   { bg: 'bg-blue-50 border-blue-100 text-blue-600',         text: '', label: 'Created' },
    failed:    { bg: 'bg-red-50 border-red-100 text-red-600',            text: '', label: 'Failed' },
    pending:   { bg: 'bg-amber-50 border-amber-100 text-amber-600',      text: '', label: 'Pending' },
    refunded:  { bg: 'bg-zinc-100 border-zinc-200 text-zinc-600',        text: '', label: 'Refunded' },
  };
  const s = map[status.toLowerCase()] ?? { bg: 'bg-zinc-100 border-zinc-200 text-zinc-600', label: status };
  return (
    <span className={cn('inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border', s.bg)}>
      {s.label}
    </span>
  );
}

// ─── Feature code → human-readable label ─────────────────────────────────────
const FEATURE_LABELS: Record<string, string> = {
  branded_portfolio:        'Branded Portfolio',
  unlimited_product_showcase: 'Unlimited Product Showcase',
  pricing_display:          'Pricing Display',
  booking_inquiries:        'Booking Inquiries',
  order_management:         'Order Management',
  invoice_automation:       'Invoice Automation',
  smart_calendar:           'Smart Calendar',
  analytics_reports:        'Analytics & Reports',
  priority_support:         'Priority 24/7 Support',
  advanced_analytics:       'Advanced Analytics Dashboard',
  custom_roles:             'Custom User Roles & Permissions',
  gst_invoicing:            'GST Compliant Invoicing',
};
function featureLabel(code: string): string {
  return FEATURE_LABELS[code] ?? code.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
}

// ─── BillingTab ───────────────────────────────────────────────────────────────
export default function BillingTab() {
  // Loading / error
  const [isLoading, setIsLoading]   = useState(true);
  const [loadError, setLoadError]   = useState<string | null>(null);

  // Save
  const [isSaving, setIsSaving]     = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [saveError, setSaveError]   = useState<string | null>(null);

  // ── Section 1: Subscription ───────────────────────────────────────────────
  const [subscription, setSubscription] = useState<SubscriptionData | null>(null);

  // ── Section 2: Payment Methods (static) ───────────────────────────────────
  // No API provided — displayed as-is from mock

  // ── Section 3: Billing Details ────────────────────────────────────────────
  // Only the fields shown in the mock Billing Details form
  const [companyName, setCompanyName]   = useState('');
  const [gstinTaxId, setGstinTaxId]     = useState('');
  const [billingEmail, setBillingEmail] = useState('');
  const [streetAddress, setStreetAddress] = useState('');
  const [city, setCity]                 = useState('');
  const [postalCode, setPostalCode]     = useState('');
  const [stateName, setStateName]       = useState('');
  const [country, setCountry]           = useState('India');

  // Keep these from API so we can send them back unchanged on PATCH
  const [_panNumber, _setPanNumber]           = useState('');
  const [_isPanVerified, _setIsPanVerified]   = useState(false);
  const [_tanNumber, _setTanNumber]           = useState('');
  const [_isTanVerified, _setIsTanVerified]   = useState(false);
  const [_isGstVerified, _setIsGstVerified]   = useState(false);
  const [_tdsType, _setTdsType]               = useState('');
  const [_businessType, _setBusinessType]     = useState('');
  const [_bankName, _setBankName]             = useState('');
  const [_accountNumber, _setAccountNumber]   = useState('');
  const [_ifscCode, _setIfscCode]             = useState('');
  const [_isRegistered, _setIsRegistered]     = useState(false);
  const [_isDigitalInvoice, _setIsDigitalInvoice] = useState(false);
  const [_invoiceFormat, _setInvoiceFormat]   = useState('standard_invoice');

  // Tax ID / Email toggle for billing details form
  const [showTaxId, setShowTaxId] = useState(true);

  // ── Section 4: Transaction History ────────────────────────────────────────
  const [transactions, setTransactions] = useState<TransactionItem[]>([]);
  const [txTotal, setTxTotal]           = useState(0);

  // ── Load ──────────────────────────────────────────────────────────────────
  const load = useCallback(async () => {
    setIsLoading(true); setLoadError(null);
    try {
      // Subscription and transactions are always available.
      // Payment details may not exist yet for trial users — fetch separately and fail-open.
      const [subData, txData] = await Promise.all([
        getSubscriptionDetails(),
        getTransactionDetails(),
      ]);

      setSubscription(subData.subscription);
      setTransactions(txData.results);
      setTxTotal(txData.total_count);

      // Payment details — fail-open for trial users who haven't set up billing yet
      try {
        const payData = await getPaymentDetails();
        const bd = payData.billing_details ?? {};
        setCompanyName((bd as any).billing_name ?? '');
        setGstinTaxId((bd as any).gst_number ?? '');
        setBillingEmail((bd as any).billing_email ?? '');
        setStreetAddress((bd as any).address ?? '');
        setCity((bd as any).city ?? '');
        setPostalCode((bd as any).pincode ?? '');
        setStateName((bd as any).state ?? '');
        _setPanNumber((bd as any).pan_number ?? '');
        _setIsPanVerified((bd as any).is_pan_verified ?? false);
        _setTanNumber((bd as any).tan_number ?? '');
        _setIsTanVerified((bd as any).is_tan_verified ?? false);
        _setIsGstVerified((bd as any).is_gst_verified ?? false);
        _setTdsType((bd as any).tds_type ?? '');
        _setBusinessType((bd as any).business_type ?? '');
        _setBankName((bd as any).bank_name ?? '');
        _setAccountNumber((bd as any).account_number ?? '');
        _setIfscCode((bd as any).ifsc_code ?? '');
        _setIsRegistered((bd as any).is_registered ?? false);
        _setIsDigitalInvoice((bd as any).is_digital_invoice ?? false);
        _setInvoiceFormat((bd as any).invoice_format ?? 'standard_invoice');
      } catch {
        // Trial user with no payment details yet — form starts empty, that's fine
        console.info('[BillingTab] No payment details yet (likely trial user)');
      }
    } catch (err: unknown) {
      setLoadError(err instanceof Error ? err.message : 'Failed to load billing');
    } finally { setIsLoading(false); }
  }, []);

  useEffect(() => { void load(); }, [load]);

  // ── Save billing details ───────────────────────────────────────────────────
  const handleSave = async () => {
    setIsSaving(true); setSaveError(null); setSaveSuccess(false);
    try {
      const fd = buildPaymentDetailsFormData({
        billRates: [],
        logistics: [],
        openToUnpaidInternship: false,
        preferredCurrency: 'INR',
        cancellationTerms: '',
        additionalNote: '',
        paymentCycleId: '',
        crewOtPolicyId: '',
        crewTaxationId: '',
        billingDetails: {
          billingName:      companyName,
          gstNumber:        gstinTaxId,     isGstVerified: _isGstVerified,
          panNumber:        _panNumber,      isPanVerified: _isPanVerified,
          tanNumber:        _tanNumber,      isTanVerified: _isTanVerified,
          tdsType:          _tdsType,        businessType:  _businessType,
          bankName:         _bankName,       accountNumber: _accountNumber,
          ifscCode:         _ifscCode,
          address:          streetAddress,   city,
          pincode:          postalCode,      state: stateName,
          isRegistered:     _isRegistered,   isDigitalInvoice: _isDigitalInvoice,
          billingEmail,                      invoiceFormat: _invoiceFormat,
        },
        isPreferredBankTransfer: false,
      });
      await patchPaymentDetails(fd);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err: unknown) {
      setSaveError(err instanceof Error ? err.message : 'Save failed');
    } finally { setIsSaving(false); }
  };

  // ── Guards ─────────────────────────────────────────────────────────────────
  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-7 w-7 animate-spin text-[#007FFF]" />
      </div>
    );
  }
  if (loadError) {
    return (
      <div className="flex flex-col items-center gap-3 py-16 text-center">
        <AlertTriangle className="h-8 w-8 text-red-400" />
        <p className="text-sm text-zinc-600 font-medium">Failed to load billing details</p>
        <p className="text-xs text-zinc-400">{loadError}</p>
        <button onClick={() => void load()} className="h-9 px-5 bg-[#007FFF] text-white rounded-lg text-sm font-medium hover:bg-[#0066CC]">Retry</button>
      </div>
    );
  }

  return (
    <div className="space-y-6">

      {/* ── 1. Subscription & Billing ── */}
      <Card className="overflow-hidden">
        <div className="px-6 pt-5 pb-5 border-b border-zinc-100">
          <div className="flex justify-between items-center">
            <div className="space-y-1">
              <h3 className="text-base font-semibold text-zinc-900">Subscription &amp; Billing</h3>
              <p className="text-sm text-zinc-500">Manage your plan, billing details and invoices.</p>
            </div>
            {subscription && (
              <div className={cn(
                'flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-semibold uppercase tracking-wide',
                subscription.is_active
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                  : 'bg-zinc-100 text-zinc-500 border-zinc-200'
              )}>
                {subscription.is_active && <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />}
                {subscription.is_active ? 'Active' : 'Inactive'}
              </div>
            )}
          </div>
        </div>

        <div className="p-0">
          {subscription ? (
            (() => {
              const isTrial   = subscription.is_active && subscription.status === 'TRIAL ACTIVE';
              const isExpired = !subscription.is_active;

              if (isTrial) {
                return (
                  <div className="flex flex-col md:flex-row">
                    <div className="p-6 md:p-8 flex-1 flex flex-col justify-center">
                      <div className="flex flex-col gap-6">
                        <div>
                          <div className="flex items-center gap-2 mb-2">
                            <span className="text-sm font-medium text-zinc-500">Current Plan</span>
                          </div>
                          <h2 className="text-3xl font-bold text-zinc-900 mb-1">Free Trial</h2>
                          {(subscription.trial_days_left ?? 0) > 0 && (
                            <p className="text-sm text-zinc-500">
                              <span className="font-semibold text-zinc-900">{subscription.trial_days_left} day{subscription.trial_days_left !== 1 ? 's' : ''}</span> remaining
                            </p>
                          )}
                        </div>
                        <div className="flex flex-wrap gap-3">
                          <button
                            onClick={() => window.location.href = '/pricing/marketing'}
                            className="h-9 px-5 bg-[#007FFF] hover:bg-[#0066CC] text-white text-sm font-medium rounded-lg shadow-sm transition-colors"
                          >
                            Upgrade Plan
                          </button>
                        </div>
                      </div>
                    </div>
                    <div className="p-6 md:py-8 w-full md:w-[380px] bg-zinc-50/80 border-t md:border-t-0 md:border-l border-zinc-100 flex flex-col justify-center">
                      <div className="flex items-center justify-between mb-4">
                        <h4 className="text-sm font-semibold text-zinc-900">What&paos;s included in trial</h4>
                      </div>
                      <ul className="space-y-3">
                        {['Branded Portfolio', 'Booking Inquiries', 'Order Management', 'Invoice Automation', 'Smart Calendar'].map((benefit, i) => (
                          <li key={i} className="flex items-start gap-2.5 text-sm text-zinc-600">
                            <CheckCircle2 className="w-4 h-4 text-[#007FFF] shrink-0 mt-0.5" />
                            <span className="leading-tight">{benefit}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                );
              }

              if (isExpired) {
                return (
                  <div className="flex flex-col md:flex-row">
                    <div className="p-6 md:p-8 flex-1 flex flex-col justify-center">
                      <div className="flex flex-col gap-4">
                        <div>
                          <p className="text-xs font-bold text-red-400 uppercase tracking-widest mb-2">Trial Expired</p>
                          <h2 className="text-3xl font-bold text-zinc-900 mb-2">No Active Subscription</h2>
                          <p className="text-sm text-zinc-500">Your trial has ended. Subscribe to continue using all features.</p>
                        </div>
                        <button
                          onClick={() => window.location.href = '/pricing/marketing'}
                          className="w-fit h-9 px-5 bg-[#007FFF] hover:bg-[#0066CC] text-white text-sm font-medium rounded-lg shadow-sm transition-colors"
                        >
                          Choose a Plan
                        </button>
                      </div>
                    </div>
                  </div>
                );
              }

              // Paid
              return (
                <div className="flex flex-col md:flex-row">
                  <div className="p-6 md:p-8 flex-1 flex flex-col justify-center">
                    <div className="flex flex-col gap-6">
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-sm font-medium text-zinc-500">Current Plan</span>
                          <span className="text-xs bg-blue-50 text-blue-700 border border-blue-100 px-2 py-0.5 rounded-full font-normal">
                            {subscription.reason ?? 'Active'}
                          </span>
                        </div>
                        <div className="flex items-baseline gap-1.5">
                          <h2 className="text-3xl font-bold text-zinc-900">{subscription.plan!.name}</h2>
                          <span className="text-2xl text-zinc-300 font-light mx-2">|</span>
                          <div className="flex items-baseline gap-0.5">
                            <span className="text-2xl font-bold text-zinc-900">₹{subscription.price!.amount.toLocaleString('en-IN')}</span>
                            <span className="text-sm text-zinc-500 font-medium">/mo</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-3">
                        <button className="h-9 px-5 bg-[#007FFF] hover:bg-[#0066CC] text-white text-sm font-medium rounded-lg shadow-sm transition-colors">
                          Upgrade Plan
                        </button>
                        <button className="h-9 px-5 border border-zinc-200 text-zinc-700 hover:bg-zinc-50 text-sm font-medium rounded-lg transition-colors flex items-center gap-2">
                          <FileText className="w-4 h-4 text-zinc-400" /> Invoices
                        </button>
                      </div>
                    </div>
                  </div>
                  <div className="p-6 md:py-8 w-full md:w-[380px] bg-zinc-50/80 border-t md:border-t-0 md:border-l border-zinc-100 flex flex-col justify-center">
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="text-sm font-semibold text-zinc-900">Included in {subscription.plan!.name}</h4>
                      <button className="text-xs text-[#007FFF] hover:text-[#0066CC] font-medium">Full comparison</button>
                    </div>
                    <ul className="space-y-3">
                      {subscription.features.slice(0, 5).map((f, i) => (
                        <li key={i} className="flex items-start gap-2.5 text-sm text-zinc-600">
                          <CheckCircle2 className="w-4 h-4 text-[#007FFF] shrink-0 mt-0.5" />
                          <span className="leading-tight">{featureLabel(f[0] ?? '')}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              );
            })()
          ) : (
            <div className="p-8 text-center text-sm text-zinc-400">No active subscription found.</div>
          )}
        </div>
      </Card>

      {/* ── 2 & 3. Payment Methods + Billing Details — side by side ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Payment Methods */}
        <Card className="overflow-hidden h-full flex flex-col">
          <div className="border-b border-zinc-100 bg-zinc-50/30 px-6 py-5">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <h3 className="text-base font-semibold text-zinc-900">Payment Methods</h3>
                <p className="text-sm text-zinc-500">Manage your saved cards and billing options.</p>
              </div>
              <button className="h-8 px-3 border border-zinc-200 bg-white text-zinc-700 text-xs font-medium rounded-lg hover:bg-zinc-50 transition-colors flex items-center gap-1.5 shadow-sm">
                <Plus className="h-3.5 w-3.5" /> Add New
              </button>
            </div>
          </div>
          <CardContent className="pt-5 space-y-3 flex-1">
            <div className="flex items-center justify-between p-4 rounded-lg border border-zinc-200 bg-white shadow-sm hover:border-zinc-300 transition-all group">
              <div className="flex items-center gap-4">
                <div className="h-10 w-16 bg-zinc-100 border border-zinc-200 rounded flex items-center justify-center">
                  <CreditCard className="h-5 w-5 text-zinc-500" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-medium text-sm text-zinc-900">Visa ending in 4242</p>
                    <span className="text-[10px] font-medium bg-zinc-100 text-zinc-600 border border-zinc-200 px-2 h-5 inline-flex items-center rounded-full">Default</span>
                  </div>
                  <p className="text-xs text-zinc-500 mt-0.5">Expires 12/2025</p>
                </div>
              </div>
              <button className="text-xs font-medium text-zinc-400 hover:text-red-600 hover:bg-red-50 px-3 py-1.5 rounded-lg transition-colors">Remove</button>
            </div>
            <div className="flex items-center justify-between p-4 rounded-lg border border-zinc-200 bg-white hover:border-zinc-300 transition-all group">
              <div className="flex items-center gap-4">
                <div className="h-10 w-16 bg-zinc-100 border border-zinc-200 rounded flex items-center justify-center">
                  <CreditCard className="h-5 w-5 text-zinc-500" />
                </div>
                <div>
                  <p className="font-medium text-sm text-zinc-900">UPI</p>
                  <p className="text-xs text-zinc-500 mt-0.5">jane@upi</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button className="text-xs font-medium text-zinc-500 hover:text-zinc-900 px-3 py-1.5 rounded-lg hover:bg-zinc-50 transition-colors">Set as Default</button>
                <div className="h-4 w-px bg-zinc-200" />
                <button className="text-xs font-medium text-zinc-400 hover:text-red-600 hover:bg-red-50 px-3 py-1.5 rounded-lg transition-colors">Remove</button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Billing Details */}
        <Card className="h-full flex flex-col">
          <div className="px-6 py-5 border-b border-zinc-100">
            <h3 className="text-base font-semibold text-zinc-900">Billing Details</h3>
            <p className="text-sm text-zinc-500 mt-0.5">Manage your payment methods and billing information.</p>
          </div>
          <CardContent className="pt-5 flex-1">
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-zinc-700">Company Name</label>
                <input value={companyName} onChange={e => setCompanyName(e.target.value)} className={inputCls} />
              </div>

              {/* Tax ID / Email toggle */}
              <div className="space-y-3">
                <div className="flex items-center justify-between bg-zinc-50/50 p-3 rounded-lg border border-zinc-100">
                  <label className="text-sm font-medium text-zinc-700">Billing Identification Method</label>
                  <div className="flex items-center gap-2">
                    <span className={cn('text-xs font-medium transition-colors', showTaxId ? 'text-zinc-900 font-bold' : 'text-zinc-400')}>Tax ID</span>
                    <button
                      onClick={() => setShowTaxId((v: boolean) => !v)}
                      className={cn('relative w-9 h-5 rounded-full transition-colors shrink-0', !showTaxId ? 'bg-[#007FFF]' : 'bg-zinc-200')}
                    >
                      <div className={cn('absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform', !showTaxId ? 'translate-x-4' : 'translate-x-0.5')} />
                    </button>
                    <span className={cn('text-xs font-medium transition-colors', !showTaxId ? 'text-zinc-900 font-bold' : 'text-zinc-400')}>Email</span>
                  </div>
                </div>
                {showTaxId ? (
                  <div className="space-y-1.5">
                    <label className="block text-sm font-medium text-zinc-700">GSTIN / Tax ID</label>
                    <input value={gstinTaxId} onChange={e => setGstinTaxId(e.target.value)} className={inputCls} />
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    <label className="block text-sm font-medium text-zinc-700">Billing Email</label>
                    <input type="email" value={billingEmail} onChange={e => setBillingEmail(e.target.value)} className={inputCls} />
                  </div>
                )}
              </div>

              <div className="w-full h-px bg-zinc-100" />

              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-zinc-700">Street Address</label>
                <input value={streetAddress} onChange={e => setStreetAddress(e.target.value)} className={inputCls} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-zinc-700">City</label>
                  <input value={city} onChange={e => setCity(e.target.value)} className={inputCls} />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-zinc-700">Postal Code</label>
                  <input value={postalCode} onChange={e => setPostalCode(e.target.value)} className={inputCls} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-zinc-700">State</label>
                  <input value={stateName} onChange={e => setStateName(e.target.value)} className={inputCls} />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-zinc-700">Country</label>
                  <input value={country} onChange={e => setCountry(e.target.value)} className={inputCls} />
                </div>
              </div>

              {saveError && (
                <p className="text-sm text-red-600 flex items-center gap-1.5"><AlertTriangle className="h-4 w-4" />{saveError}</p>
              )}
              {saveSuccess && (
                <p className="text-sm text-emerald-600 flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4" />Saved successfully</p>
              )}

              <button
                onClick={() => void handleSave()}
                disabled={isSaving}
                className="w-full h-10 bg-[#007FFF] hover:bg-[#0066CC] text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50 flex items-center justify-center gap-2 mt-2"
              >
                {isSaving ? <><Loader2 className="w-4 h-4 animate-spin" /> Saving…</> : 'Save Changes'}
              </button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* ── 4. Transaction History ── */}
      <Card className="overflow-hidden">
        <div className="px-6 py-5 border-b border-zinc-100 bg-white">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <h3 className="text-base font-semibold text-zinc-900">Transaction History</h3>
              <p className="text-sm text-zinc-500">View and manage your recent billing activity.</p>
            </div>
            <button className="h-8 px-3 border border-zinc-200 bg-white text-zinc-700 text-xs font-medium rounded-lg hover:bg-zinc-50 flex items-center gap-1.5 shadow-sm transition-all">
              <Download className="h-3.5 w-3.5" /> Export CSV
            </button>
          </div>
        </div>
        <CardContent className="p-0">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-white border-b border-zinc-100">
                <th className="text-left py-3 px-6 text-[11px] font-bold text-zinc-500 uppercase tracking-wider">Due Date</th>
                <th className="text-left py-3 px-2 text-[11px] font-bold text-zinc-500 uppercase tracking-wider">Description</th>
                <th className="text-left py-3 px-2 text-[11px] font-bold text-zinc-500 uppercase tracking-wider">Status</th>
                <th className="text-right py-3 px-2 text-[11px] font-bold text-zinc-500 uppercase tracking-wider">Total Amt</th>
                <th className="text-right py-3 px-6 text-[11px] font-bold text-zinc-500 uppercase tracking-wider">Invoice</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-50">
              {transactions.length === 0 && (
                <tr><td colSpan={5} className="py-10 text-center text-sm text-zinc-400">No transactions yet.</td></tr>
              )}
              {transactions.map(tx => (
                <tr key={tx.id} className="hover:bg-zinc-50/50 transition-colors">
                  <td className="py-3.5 px-6 font-medium text-zinc-700 text-sm">{formatDate(tx.created_at)}</td>
                  <td className="py-3.5 px-2 text-zinc-600 capitalize">{tx.payment_type.replace(/_/g, ' ')}</td>
                  <td className="py-3.5 px-2">
                    <span className="text-zinc-700 font-medium text-sm capitalize">{tx.status}</span>
                  </td>
                  <td className="py-3.5 px-2 text-right font-bold text-zinc-900 text-sm">{formatAmount(tx.amount, tx.currency)}</td>
                  <td className="py-3.5 px-6 text-right">
                    <button className="text-xs font-medium text-[#007FFF] hover:text-[#0066CC] flex items-center gap-1 ml-auto">
                      <Download className="h-3.5 w-3.5" /> Download
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {txTotal > transactions.length && (
            <div className="border-t border-zinc-100 p-4 flex justify-center">
              <button className="text-xs text-zinc-400 hover:text-zinc-900 font-normal transition-colors">View all transactions</button>
            </div>
          )}
        </CardContent>
      </Card>

    </div>
  );
}
