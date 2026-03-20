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

  // ── Section 4: Transaction History ────────────────────────────────────────
  const [transactions, setTransactions] = useState<TransactionItem[]>([]);
  const [txTotal, setTxTotal]           = useState(0);

  // ── Load ──────────────────────────────────────────────────────────────────
  const load = useCallback(async () => {
    setIsLoading(true); setLoadError(null);
    try {
      const [subData, txData, payData] = await Promise.all([
        getSubscriptionDetails(),
        getTransactionDetails(),
        getPaymentDetails(),
      ]);

      // Subscription
      setSubscription(subData.subscription);

      // Transactions
      setTransactions(txData.results);
      setTxTotal(txData.total_count);

      // Billing details — hydrate form fields
      const bd = payData.billing_details;
      setCompanyName(bd.billing_name ?? '');
      setGstinTaxId(bd.gst_number ?? '');
      setBillingEmail(bd.billing_email ?? '');
      setStreetAddress(bd.address ?? '');
      setCity(bd.city ?? '');
      setPostalCode(bd.pincode ?? '');
      setStateName(bd.state ?? '');

      // Preserve other fields to send back on PATCH
      _setPanNumber(bd.pan_number ?? '');
      _setIsPanVerified(bd.is_pan_verified ?? false);
      _setTanNumber(bd.tan_number ?? '');
      _setIsTanVerified(bd.is_tan_verified ?? false);
      _setIsGstVerified(bd.is_gst_verified ?? false);
      _setTdsType(bd.tds_type ?? '');
      _setBusinessType(bd.business_type ?? '');
      _setBankName(bd.bank_name ?? '');
      _setAccountNumber(bd.account_number ?? '');
      _setIfscCode(bd.ifsc_code ?? '');
      _setIsRegistered(bd.is_registered ?? false);
      _setIsDigitalInvoice(bd.is_digital_invoice ?? false);
      _setInvoiceFormat(bd.invoice_format ?? 'standard_invoice');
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

      {/* ── 1. Subscription Status ── */}
      <Card className="overflow-hidden">
        <div className="px-6 pt-6 pb-5 border-b border-zinc-100 bg-zinc-50/40">
          <div className="flex justify-between items-start">
            <div>
              <h3 className="text-lg font-semibold text-zinc-900">Subscription Status</h3>
              <p className="text-sm text-zinc-500 mt-1">Manage your billing cycle and plan preferences</p>
            </div>
            {subscription && (
              <span className={cn(
                'inline-flex items-center px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border',
                subscription.is_active
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-zinc-100 text-zinc-500 border-zinc-200'
              )}>
                {subscription.is_active ? 'Active' : 'Inactive'}
              </span>
            )}
          </div>
        </div>

        {subscription ? (
          (() => {
            // ── Determine which of the 3 states we're in ───────────────────
            // TRIAL ACTIVE:  is_active=true,  status="TRIAL ACTIVE", no plan/price
            // PAID:          is_active=true,  no status field,        plan+price present
            // EXPIRED:       is_active=false, status="TRIAL EXPIRED", no plan/price
            const isTrial   = subscription.is_active && subscription.status === 'TRIAL ACTIVE';
            const isExpired = !subscription.is_active;
            const isPaid    = subscription.is_active && !!subscription.plan;

            if (isTrial) {
              return (
                <div className="p-6 md:p-8">
                  <p className="text-xs font-bold text-zinc-400 uppercase tracking-widest mb-3">Free Trial</p>
                  <div className="flex items-baseline gap-3 mb-2">
                    <h2 className="text-3xl font-bold text-zinc-900">Trial Active</h2>
                  </div>
                  {subscription.reason && (
                    <p className="text-sm text-zinc-500 mb-3">{subscription.reason}</p>
                  )}
                  {(subscription.trial_days_left ?? 0) > 0 && (
                    <div className="flex items-center gap-2 mb-6 text-sm text-zinc-600 bg-amber-50/60 w-fit px-3 py-1.5 rounded-md border border-amber-100">
                      <FileText className="w-4 h-4 text-amber-500" />
                      <span><span className="font-semibold text-zinc-900">{subscription.trial_days_left} day{subscription.trial_days_left !== 1 ? 's' : ''}</span> remaining in your free trial</span>
                    </div>
                  )}
                  <div className="flex flex-wrap gap-3">
                    <button
                      onClick={() => window.location.href = '/pricing/marketing'}
                      className="h-9 px-5 bg-zinc-900 hover:bg-zinc-800 text-white text-sm font-medium rounded-lg shadow-sm transition-colors"
                    >
                      Upgrade to Paid Plan
                    </button>
                  </div>
                </div>
              );
            }

            if (isExpired) {
              return (
                <div className="p-6 md:p-8">
                  <p className="text-xs font-bold text-red-400 uppercase tracking-widest mb-3">Trial Expired</p>
                  <div className="flex items-baseline gap-3 mb-2">
                    <h2 className="text-3xl font-bold text-zinc-900">No Active Subscription</h2>
                  </div>
                  {subscription.reason && (
                    <p className="text-sm text-zinc-500 mb-3">{subscription.reason}</p>
                  )}
                  <div className="flex items-center gap-2 mb-6 text-sm text-zinc-600 bg-red-50/60 w-fit px-3 py-1.5 rounded-md border border-red-100">
                    <FileText className="w-4 h-4 text-red-400" />
                    <span>Your trial has ended. Subscribe to continue using all features.</span>
                  </div>
                  <button
                    onClick={() => window.location.href = '/pricing/marketing'}
                    className="h-9 px-5 bg-[#007FFF] hover:bg-[#0066CC] text-white text-sm font-medium rounded-lg shadow-sm transition-colors"
                  >
                    Choose a Plan
                  </button>
                </div>
              );
            }

            // isPaid — full plan details
            return (
              <div className="flex flex-col md:flex-row divide-y md:divide-y-0 md:divide-x divide-zinc-100">
                {/* Left — plan info */}
                <div className="p-6 md:p-8 flex-1">
                  <p className="text-xs font-bold text-zinc-400 uppercase tracking-widest mb-2">Current Plan</p>
                  <div className="flex items-baseline gap-3 mb-2">
                    <h2 className="text-4xl font-bold text-zinc-900">{subscription.plan!.name}</h2>
                    <span className="text-2xl text-zinc-300 font-light">|</span>
                    <span className="text-xl font-semibold text-zinc-900">
                      ₹{subscription.price!.amount.toLocaleString('en-IN')}
                      <span className="text-sm text-zinc-500 font-normal ml-1">/mo</span>
                    </span>
                  </div>
                  {subscription.reason && (
                    <p className="text-xs text-zinc-500 mb-4">{subscription.reason}</p>
                  )}
                  {(subscription.plan_limit?.inventory_limit || subscription.plan_limit?.user_limit) && (
                    <div className="flex items-center gap-2 mb-6 text-sm text-zinc-600 bg-blue-50/50 w-fit px-3 py-1.5 rounded-md border border-blue-100/50">
                      <FileText className="w-4 h-4 text-blue-500" />
                      <span>Plan limits: <span className="font-semibold text-zinc-900">{subscription.plan_limit.inventory_limit} inventory · {subscription.plan_limit.user_limit} users</span></span>
                    </div>
                  )}
                  <div className="flex flex-wrap gap-3">
                    <button className="h-9 px-5 bg-zinc-900 hover:bg-zinc-800 text-white text-sm font-medium rounded-lg shadow-sm transition-colors">
                      Upgrade Plan
                    </button>
                    <button className="h-9 px-5 border border-zinc-200 text-zinc-600 hover:text-zinc-900 hover:bg-zinc-50 text-sm font-medium rounded-lg transition-colors flex items-center gap-2">
                      <Download className="h-4 w-4" /> Download Invoice
                    </button>
                  </div>
                </div>
                {/* Right — features */}
                <div className="p-6 md:p-8 w-full md:w-[42%] bg-zinc-50/50">
                  <div className="flex items-center justify-between mb-4">
                    <p className="text-sm font-semibold text-zinc-900">{subscription.plan!.name} Features</p>
                    <button className="text-xs text-[#007FFF] hover:text-[#0066CC] font-medium">View all features</button>
                  </div>
                  <ul className="space-y-2.5">
                    {subscription.features.slice(0, 6).map((f, i) => (
                      <li key={i} className="flex items-start gap-2.5 text-sm text-zinc-600">
                        <div className="mt-0.5 h-4 w-4 rounded-full bg-zinc-900 flex items-center justify-center shrink-0">
                          <CheckCircle2 className="w-2.5 h-2.5 text-white" />
                        </div>
                        {featureLabel(f[0] ?? '')}
                      </li>
                    ))}
                  </ul>
                  {subscription.plan!.description && (
                    <p className="text-xs text-zinc-400 mt-4 leading-relaxed">{subscription.plan!.description}</p>
                  )}
                </div>
              </div>
            );
          })()
        ) : (
          <div className="p-8 text-center text-sm text-zinc-400">No active subscription found.</div>
        )}
      </Card>

      {/* ── 2. Payment Methods (static — no CRUD API) ── */}
      <Card>
        <div className="flex flex-row items-center justify-between px-6 py-5 border-b border-zinc-100">
          <h3 className="text-xl font-bold text-zinc-900">Payment Methods</h3>
          <button className="h-9 px-4 border border-zinc-200 text-zinc-700 text-sm font-medium rounded-lg hover:bg-zinc-50 transition-colors flex items-center gap-2">
            <Plus className="h-4 w-4" /> Add New
          </button>
        </div>
        <CardContent className="pt-5 space-y-3">
          {/* Visa — default */}
          <div className="flex items-center justify-between p-4 rounded-xl border border-zinc-100 bg-white hover:border-zinc-200 transition-colors">
            <div className="flex items-center gap-4">
              <div className="h-10 w-16 bg-zinc-100 rounded flex items-center justify-center">
                <CreditCard className="h-6 w-6 text-zinc-600" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-medium text-zinc-900">Visa •••• 4242</p>
                  <span className="text-xs font-medium text-[#007FFF] bg-blue-50 border border-blue-100 px-2 py-0.5 rounded-full">Default</span>
                </div>
                <p className="text-sm text-zinc-500">Expires 12/25</p>
              </div>
            </div>
            <button className="text-sm font-medium text-red-600 hover:text-red-700 hover:bg-red-50 px-3 py-1.5 rounded-lg transition-colors">
              Remove
            </button>
          </div>

          {/* UPI */}
          <div className="flex items-center justify-between p-4 rounded-xl border border-zinc-100 bg-white hover:border-zinc-200 transition-colors">
            <div className="flex items-center gap-4">
              <div className="h-10 w-16 bg-zinc-100 rounded flex items-center justify-center">
                <CreditCard className="h-6 w-6 text-zinc-600" />
              </div>
              <div>
                <p className="font-medium text-zinc-900">UPI</p>
                <p className="text-sm text-zinc-500">jane@upi</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button className="text-sm font-medium text-zinc-600 hover:text-zinc-900 px-3 py-1.5 rounded-lg hover:bg-zinc-50 transition-colors">
                Set as Default
              </button>
              <button className="text-sm font-medium text-red-600 hover:text-red-700 hover:bg-red-50 px-3 py-1.5 rounded-lg transition-colors">
                Remove
              </button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* ── 3. Billing Details — matches mock form exactly ── */}
      <Card>
        <CardHeader>
          <h3 className="text-xl font-bold text-zinc-900">Billing Details</h3>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <Field label="Company Name">
              <input value={companyName} onChange={e => setCompanyName(e.target.value)} className={inputCls} />
            </Field>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="GSTIN / Tax ID">
                <input value={gstinTaxId} onChange={e => setGstinTaxId(e.target.value)} className={inputCls} />
              </Field>
              <Field label="Billing Email">
                <input type="email" value={billingEmail} onChange={e => setBillingEmail(e.target.value)} className={inputCls} />
              </Field>
            </div>

            <div className="w-full h-px bg-zinc-100" />

            <Field label="Street Address">
              <input value={streetAddress} onChange={e => setStreetAddress(e.target.value)} className={inputCls} />
            </Field>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="City">
                <input value={city} onChange={e => setCity(e.target.value)} className={inputCls} />
              </Field>
              <Field label="Postal Code">
                <input value={postalCode} onChange={e => setPostalCode(e.target.value)} className={inputCls} />
              </Field>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="State">
                <input value={stateName} onChange={e => setStateName(e.target.value)} className={inputCls} />
              </Field>
              <Field label="Country">
                <input value={country} onChange={e => setCountry(e.target.value)} className={inputCls} />
              </Field>
            </div>

            {/* Feedback row + save button — matches mock */}
            <div className="flex items-center justify-between pt-2">
              <div className="min-h-[20px]">
                {saveError && (
                  <span className="flex items-center gap-2 text-sm text-red-600">
                    <AlertTriangle className="h-4 w-4" /> {saveError}
                  </span>
                )}
                {saveSuccess && (
                  <span className="flex items-center gap-2 text-sm text-emerald-600">
                    <CheckCircle2 className="h-4 w-4" /> Saved successfully
                  </span>
                )}
              </div>
              <button
                onClick={() => void handleSave()}
                disabled={isSaving}
                className="w-full md:w-auto h-9 px-6 bg-[#007FFF] hover:bg-[#0066CC] text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {isSaving ? <><Loader2 className="w-4 h-4 animate-spin" /> Saving…</> : 'Save Changes'}
              </button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* ── 4. Transaction History — real API ── */}
      <Card>
        <CardHeader>
          <h3 className="text-xl font-bold text-zinc-900">Transaction History</h3>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-zinc-100">
                  {(['Date', 'Description', 'Amount', 'Status', 'Invoice'] as const).map((h, i) => (
                    <th key={h} className={cn('py-3 px-2 text-xs font-semibold text-zinc-500 uppercase tracking-wider', i === 4 ? 'text-right' : 'text-left')}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-50">
                {transactions.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-sm text-zinc-400">No transactions yet.</td>
                  </tr>
                )}
                {transactions.map(tx => (
                  <tr key={tx.id} className="hover:bg-zinc-50/50 transition-colors">
                    <td className="py-3 px-2 font-medium text-zinc-900">{formatDate(tx.created_at)}</td>
                    <td className="py-3 px-2 text-zinc-600 capitalize">{tx.payment_type.replace(/_/g, ' ')}</td>
                    <td className="py-3 px-2 text-zinc-900">{formatAmount(tx.amount, tx.currency)}</td>
                    <td className="py-3 px-2">{statusBadge(tx.status)}</td>
                    <td className="py-3 px-2 text-right">
                      <button className="text-xs font-medium text-[#007FFF] hover:text-[#0066CC] flex items-center gap-1 ml-auto">
                        <Download className="h-3.5 w-3.5" /> Download
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {txTotal > transactions.length && (
              <p className="text-xs text-zinc-400 text-center mt-4">
                Showing {transactions.length} of {txTotal} transactions
              </p>
            )}
          </div>
        </CardContent>
      </Card>

    </div>
  );
}