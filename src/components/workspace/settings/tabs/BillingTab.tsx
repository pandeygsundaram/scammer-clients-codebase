'use client';
// components/workspace/settings/tabs/BillingTab.tsx
//
// Matches mock design in Document 7 exactly — 4 sections:
//   1. Subscription Status  → useSubscriptionDetails hook
//   2. Payment Methods      → static display (no CRUD API provided)
//   3. Billing Details form → useBillingDetails + useUpdateBillingDetails hooks
//   4. Transaction History  → useTransactionDetails hook
//
// IMPORTANT: 
// - billing_details (this tab) = subscription billing address only (email, address, GST for input tax credit)
// - business_billing_details (ProfileTab) = comprehensive business info (GST, PAN, Bank, UPI, QR)

import React, { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { upgradeRouteForRole } from '@/lib/middleware/roleMiddleware';
import {
  Loader2, AlertTriangle, CheckCircle2,
  CreditCard, FileText, Download, ChevronRight, ChevronDown,
} from 'lucide-react';
import { SetupChargeDetails } from './SetupChargeDetails';
import {
  useSubscriptionDetails,
  useTransactionDetails,
  useBillingDetails,
  useUpdateBillingDetails,
  useInvalidateBilling,
} from '@/lib/api/hooks';
import {
  buildBillingDetailsFormData,
  downloadTransactionInvoice,
} from '@/lib/api/services/accountService';
import { PaymentMethodsCard } from './PaymentMethodsCard';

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
  inventory_management:     'Inventory Management',
  team_management:          'Team Management',
  project_management:       'Project Management',
};
function featureLabel(code: string): string {
  return FEATURE_LABELS[code] ?? code.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
}

const LIMIT_LABELS: Record<string, string> = {
  inventory_limit: 'Inventory Limit',
  user_limit:      'User Limit',
};
function limitLabel(key: string): string {
  return LIMIT_LABELS[key] ?? key.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
}

/** Render included items from subscription.included array */
function IncludedList({ items }: { items: import('@/lib/api/services/accountService').SubscriptionIncludedItem[] }) {
  if (!items.length) return <p className="text-xs text-zinc-400">No details available.</p>;
  return (
    <ul className="space-y-2.5 overflow-y-auto max-h-[160px] pr-1">
      {items.map((item, i) => (
        <li key={i} className="flex items-start gap-2.5 text-sm text-zinc-600">
          <CheckCircle2 className="w-4 h-4 text-[#007FFF] shrink-0 mt-0.5" />
          <span className="leading-tight">
            {/* The API already sends a display-ready `name`; fall back to the
                local label maps only for older payloads that omit it. */}
            {item.name
              ? item.name
              : item.type === 'limit'
                ? `${limitLabel(item.key ?? '')}${item.value != null ? `: ${item.value}` : ''}`
                : featureLabel(item.code ?? '')}
          </span>
        </li>
      ))}
    </ul>
  );
}

// ─── BillingTab ───────────────────────────────────────────────────────────────
export default function BillingTab() {
  // Producers buy per film, other stakeholders have recurring plans - so where
  // "upgrade" goes depends on the role rather than being a fixed path.
  const { data: session } = useSession();
  const sessionUser = session?.user as { role?: string; stakeholder?: string } | undefined;
  const upgradeHref = upgradeRouteForRole(sessionUser?.role ?? '', sessionUser?.stakeholder);

  // Use TanStack Query hooks for data fetching
  const { data: subscriptionData, isLoading: isLoadingSubscription, error: subscriptionError } = useSubscriptionDetails();
  const TX_PAGE_SIZE = 10;
  const [txPage, setTxPage] = useState(1);
  const { data: transactionData, isLoading: isLoadingTransactions, isFetching: isFetchingTransactions, error: transactionError } = useTransactionDetails(txPage, TX_PAGE_SIZE);
  const { data: billingData, isLoading: isLoadingBilling } = useBillingDetails();
  const { mutate: updateBillingDetails, isPending: isSaving } = useUpdateBillingDetails();
  const invalidateBilling = useInvalidateBilling();

  // Save state
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  // Extract data from hooks
  const subscription = subscriptionData?.subscription ?? null;
  const transactions = transactionData?.results ?? [];
  const txTotal = transactionData?.total_count ?? 0;

  // Download the current page of transactions as a CSV. Quotes any field that
  // could contain a comma so the file parses cleanly.
  const exportTransactionsCsv = () => {
    if (transactions.length === 0) return;
    const csvCell = (v: unknown) => {
      const s = String(v ?? '');
      return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const header = ['Transaction ID', 'Date', 'Type', 'Amount', 'Currency', 'Status'];
    const rows = transactions.map((t) => [
      t.id,
      new Date(t.created_at).toLocaleString('en-IN'),
      t.payment_type ?? '',
      t.amount,
      t.currency ?? 'INR',
      t.status ?? '',
    ]);
    const csv = [header, ...rows].map((r) => r.map(csvCell).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `transactions-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Per-row invoice PDF download (subscription/billing transactions).
  const [invoiceBusyId, setInvoiceBusyId] = useState<string | null>(null);
  const [invoiceError, setInvoiceError] = useState<string | null>(null);

  // Card-setup rows expand inline to show their lifecycle + refresh/refund.
  const [expandedTx, setExpandedTx] = useState<string | null>(null);
  const [setupStatusOverride, setSetupStatusOverride] = useState<Record<string, string>>({});
  const toggleExpand = (id: string) =>
    setExpandedTx((cur) => (cur === id ? null : id));

  const handleDownloadInvoice = async (transactionId: string) => {
    setInvoiceBusyId(transactionId);
    setInvoiceError(null);
    try {
      await downloadTransactionInvoice(transactionId);
    } catch (e) {
      setInvoiceError((e as Error).message);
    } finally {
      setInvoiceBusyId(null);
    }
  };

  // Producers buy per film - these are their active film purchases, shown
  // alongside (or instead of) a recurring plan.
  type MoviePlan = {
    movie?: { id?: string; title?: string };
    plan?: string;
    price?: number;
    days_left?: number;
    is_lifetime?: boolean;
    is_active?: boolean;
    dates?: { valid_until?: string };
  };
  const moviePlans = ((subscriptionData as { active_movie_plans?: MoviePlan[] } | null)
    ?.active_movie_plans ?? []) as MoviePlan[];

  // ── Section 3: Billing Details ────────────────────────────────────────────
  // Form fields for billing details
  const [accountHolderName, setAccountHolderName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [gstinTaxId, setGstinTaxId] = useState('');
  const [billingEmail, setBillingEmail] = useState('');
  const [streetAddress, setStreetAddress] = useState('');
  const [city, setCity] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [stateName, setStateName] = useState('');
  const [country, setCountry] = useState('India');

  // Keep these from API so we can send them back unchanged on PATCH
  const [_isGstVerified, _setIsGstVerified] = useState(false);
  const [_tdsType, _setTdsType] = useState('');
  const [_bankName, _setBankName] = useState('');
  const [_accountNumber, _setAccountNumber] = useState('');
  const [_ifscCode, _setIfscCode] = useState('');

  // Tax ID / Email toggle for billing details form
  const [showTaxId, setShowTaxId] = useState(true);

  // Initialize form fields from billing data
  useEffect(() => {
    if (billingData && billingData.billing_details) {
      const bd = billingData.billing_details;
      
      // Map billing_details fields to form fields
      setAccountHolderName(bd.account_holder_name ?? '');
      setCompanyName(bd.billing_name ?? '');
      setGstinTaxId(bd.gst_number ?? '');
      setBillingEmail(bd.billing_email ?? '');
      setStreetAddress(bd.address ?? '');
      setCity(bd.city ?? '');
      setPostalCode(bd.pincode ?? '');
      setStateName(bd.state ?? '');
      
      // Store hidden fields that need to be preserved (these exist in billing_details from backend)
      _setIsGstVerified(bd.is_gst_verified ?? false);
      _setTdsType(bd.tds_type ?? '');
      _setBankName(bd.bank_name ?? '');
      _setAccountNumber(bd.account_number ?? '');
      _setIfscCode(bd.ifsc_code ?? '');
      
      // Auto-expand GSTIN section if there's a GST number
      if (bd.gst_number && bd.gst_number.trim() !== '') {
        setShowTaxId(true);
      }
    }
  }, [billingData]);

  // ── Save billing details ───────────────────────────────────────────────────
  const handleSave = async () => {
    setSaveError(null);
    setSaveSuccess(false);

    // Validate only IF fields are filled (allow partial saves)
    // Email validation - only if provided
    if (billingEmail && billingEmail.trim() && !/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(billingEmail)) {
      setSaveError('Please enter a valid email address');
      return;
    }
    
    // Pin code validation - only if provided
    if (postalCode && postalCode.trim() && postalCode.length !== 6) {
      setSaveError('Pin code must be 6 digits');
      return;
    }
    
    // GSTIN validation - only if provided
    if (gstinTaxId && gstinTaxId.trim()) {
      if (gstinTaxId.length !== 15) {
        setSaveError('GSTIN must be 15 characters');
        return;
      }
      // If GSTIN is provided, company name should also be provided
      if (!companyName || !companyName.trim()) {
        setSaveError('Company name is required when GSTIN is provided');
        return;
      }
    }

    const fd = buildBillingDetailsFormData({
      billingName: companyName.trim(),
      gstNumber: gstinTaxId.trim(),
      billingEmail: billingEmail.trim(),
      address: streetAddress.trim(),
      city: city.trim(),
      pincode: postalCode.trim(),
      state: stateName.trim(),
      accountHolderName: accountHolderName.trim(),
      // Preserve hidden fields
      isGstVerified: _isGstVerified,
      tdsType: _tdsType,
      bankName: _bankName,
      accountNumber: _accountNumber,
      ifscCode: _ifscCode,
    });

    updateBillingDetails(fd, {
      onSuccess: (updatedData) => {
        // Update form fields from response to ensure sync (prevent null display)
        if (updatedData?.billing_details) {
          const bd = updatedData.billing_details;
          
          // Only update if value exists in response, otherwise keep current form value
          if (bd.account_holder_name !== undefined && bd.account_holder_name !== null) setAccountHolderName(bd.account_holder_name);
          if (bd.billing_name !== undefined && bd.billing_name !== null) setCompanyName(bd.billing_name);
          if (bd.gst_number !== undefined && bd.gst_number !== null) setGstinTaxId(bd.gst_number);
          if (bd.billing_email !== undefined && bd.billing_email !== null) setBillingEmail(bd.billing_email);
          if (bd.address !== undefined && bd.address !== null) setStreetAddress(bd.address);
          if (bd.city !== undefined && bd.city !== null) setCity(bd.city);
          if (bd.pincode !== undefined && bd.pincode !== null) setPostalCode(bd.pincode);
          if (bd.state !== undefined && bd.state !== null) setStateName(bd.state);
        }
        
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
      },
      onError: (error: any) => {
        setSaveError(error.message || 'Save failed');
      },
    });
  };

  // ── Loading & Error Guards ────────────────────────────────────────────────
  const isLoading = isLoadingSubscription || isLoadingTransactions || isLoadingBilling;
  const loadError = subscriptionError || transactionError;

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
        <p className="text-xs text-zinc-400">{loadError.message || 'Unknown error'}</p>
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
    <div className="space-y-6">

      {/* ── 1. Subscription & Billing ── */}
      <Card className="overflow-hidden">
        <div className="px-6 pt-5 pb-5 border-b border-zinc-100">
          <div className="flex justify-between items-center">
            <div className="space-y-1">
              <h3 className="settings-section-heading">Subscription &amp; Billing</h3>
              <p className="settings-section-subheading">Manage your plan, billing details and invoices.</p>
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
              // Normalize the status - the API returns TRIAL_ACTIVE (underscore),
              // not "TRIAL ACTIVE". A trial carries no plan/price, so treating it
              // as paid crashed on `subscription.plan.name`.
              const status = String(subscription.status ?? '').toUpperCase().replace(/[\s-]/g, '_');
              const isTrial   = subscription.is_active && (status === 'TRIAL_ACTIVE' || !subscription.plan);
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
                            onClick={() => { window.location.href = upgradeHref; }}
                            className="h-9 px-5 bg-[#007FFF] hover:bg-[#0066CC] text-white text-sm font-medium rounded-lg shadow-sm transition-colors"
                          >
                            Change Plan
                          </button>
                        </div>
                      </div>
                    </div>
                    <div className="p-6 md:py-8 w-full md:w-[380px] bg-zinc-50/80 border-t md:border-t-0 md:border-l border-zinc-100 flex flex-col justify-center">
                      <div className="flex items-center justify-between mb-4">
                        <h4 className="text-sm font-semibold text-zinc-900">What&apos;s included in trial</h4>
                      </div>
                      <IncludedList items={subscription.included ?? []} />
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
                          onClick={() => { window.location.href = upgradeHref; }}
                          className="w-fit h-9 px-5 bg-[#007FFF] hover:bg-[#0066CC] text-white text-sm font-medium rounded-lg shadow-sm transition-colors"
                        >
                          Choose a Plan
                        </button>
                      </div>
                    </div>
                  </div>
                );
              }

              // Paid (recurring plan). plan/price are guaranteed here because
              // isTrial captured the no-plan case above, but keep optional
              // access so a malformed payload degrades instead of crashing.
              const planName = subscription.plan?.name ?? 'Your Plan';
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
                          <h2 className="text-3xl font-bold text-zinc-900">{planName}</h2>
                          {subscription.price?.amount != null && (
                            <>
                              <span className="text-2xl text-zinc-300 font-light mx-2">|</span>
                              <div className="flex items-baseline gap-0.5">
                                <span className="text-2xl font-bold text-zinc-900">₹{subscription.price.amount.toLocaleString('en-IN')}</span>
                                <span className="text-sm text-zinc-500 font-medium">/mo</span>
                              </div>
                            </>
                          )}
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-3">
                        <button
                          onClick={() => { window.location.href = upgradeHref; }}
                          className="h-9 px-5 bg-[#007FFF] hover:bg-[#0066CC] text-white text-sm font-medium rounded-lg shadow-sm transition-colors"
                        >
                          Change Plan
                        </button>
                        <button className="h-9 px-5 border border-zinc-200 text-zinc-700 hover:bg-zinc-50 text-sm font-medium rounded-lg transition-colors flex items-center gap-2">
                          <FileText className="w-4 h-4 text-zinc-400" /> Invoices
                        </button>
                      </div>
                    </div>
                  </div>
                  <div className="p-6 md:py-8 w-full md:w-[380px] bg-zinc-50/80 border-t md:border-t-0 md:border-l border-zinc-100 flex flex-col justify-center">
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="text-sm font-semibold text-zinc-900">Included in {planName}</h4>
                      <button className="text-xs text-[#007FFF] hover:text-[#0066CC] font-medium">Full comparison</button>
                    </div>
                    <IncludedList items={subscription.included ?? []} />
                  </div>
                </div>
              );
            })()
          ) : (
            <div className="p-8 text-center text-sm text-zinc-400">No active subscription found.</div>
          )}
        </div>
      </Card>

      {/* ── Film subscriptions (producers buy per film) ── */}
      {moviePlans.length > 0 && (
        <Card className="overflow-hidden">
          <div className="border-b border-zinc-100 bg-zinc-50/30 px-6 py-5">
            <h3 className="settings-section-heading">Film Subscriptions</h3>
            <p className="settings-section-subheading">Per-film plans you have purchased.</p>
          </div>
          <CardContent className="pt-5 space-y-3">
            {moviePlans.map((mp, i) => (
              <div
                key={mp.movie?.id ?? i}
                className="flex items-center justify-between p-4 rounded-lg border border-zinc-200 bg-white shadow-sm"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-zinc-900 truncate">
                      {mp.movie?.title ?? 'Untitled film'}
                    </span>
                    {mp.is_active && (
                      <span className="text-[10px] font-bold uppercase tracking-wide text-emerald-600 bg-emerald-50 border border-emerald-100 rounded-full px-2 py-0.5">
                        Active
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-zinc-500 mt-0.5">
                    {mp.plan ?? 'Plan'}
                    {mp.is_lifetime
                      ? ' · Lifetime access'
                      : mp.dates?.valid_until
                        ? ` · Valid until ${new Date(mp.dates.valid_until).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}`
                        : mp.days_left != null
                          ? ` · ${mp.days_left} days left`
                          : ''}
                  </p>
                </div>
                {mp.price != null && (
                  <span className="text-sm font-bold text-zinc-900 shrink-0">
                    ₹{mp.price.toLocaleString('en-IN')}
                  </span>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* ── 2 & 3. Payment Methods + Billing Details — side by side ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Payment Methods - fetched from the API, with default / remove management */}
        <PaymentMethodsCard onChange={invalidateBilling} />

        {/* Billing Details */}
        <Card className="h-full flex flex-col">
          <div className="px-6 py-5 border-b border-zinc-100 space-y-1">
            <h3 className="settings-section-heading">Billing Details</h3>
            <p className="settings-section-subheading">Manage your payment methods and billing information.</p>
          </div>
          <CardContent className="pt-5 flex-1">
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-zinc-700">
                  Username
                </label>
                <input
                  type="text"
                  value={accountHolderName}
                  onChange={e => setAccountHolderName(e.target.value)}
                  className={inputCls}
                  placeholder="Your full name"
                />
              </div>

              {/* GSTIN Collapsible Section */}
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => setShowTaxId(!showTaxId)}
                  className="flex items-center gap-2 text-sm text-zinc-600 hover:text-zinc-900 transition-colors"
                >
                  <svg className="h-4 w-4 text-zinc-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <span className={cn(showTaxId ? 'text-zinc-900 font-medium' : '')}>
                    Have a GSTIN? Add it for Input Tax Credit
                  </span>
                </button>

                {showTaxId && (
                  <div className="mt-4 space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="block text-sm font-medium text-zinc-700">
                          GST Identification Number
                        </label>
                        <input 
                          value={gstinTaxId} 
                          onChange={e => {
                            const value = e.target.value.toUpperCase();
                            if (value.length <= 15) {
                              setGstinTaxId(value);
                            }
                          }} 
                          className={inputCls} 
                          placeholder="22AAAAA0000A1Z5"
                          maxLength={15}
                        />
                        {gstinTaxId && gstinTaxId.trim() && gstinTaxId.length > 0 && gstinTaxId.length < 15 && (
                          <p className="text-xs text-amber-600 mt-1">GSTIN must be 15 characters</p>
                        )}
                        {gstinTaxId && gstinTaxId.trim() && gstinTaxId.length === 15 && (
                          <p className="text-xs text-emerald-600 mt-1">✓ Valid GSTIN format</p>
                        )}
                      </div>
                      <div className="space-y-1.5">
                        <label className="block text-sm font-medium text-zinc-700">
                          Company / Vendor Name
                        </label>
                        <input 
                          value={companyName} 
                          onChange={e => setCompanyName(e.target.value)} 
                          className={inputCls} 
                          placeholder="CineArtery Productions" 
                        />
                        {gstinTaxId && gstinTaxId.trim() && (!companyName || !companyName.trim()) && (
                          <p className="text-xs text-amber-600 mt-1">Company name required when GSTIN is provided</p>
                        )}
                      </div>
                    </div>
                    <p className="text-xs text-zinc-400">Add GSTIN to claim Input Tax Credit on your business subscription.</p>
                  </div>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-zinc-700">
                  Email Address
                </label>
                <input 
                  type="email" 
                  value={billingEmail} 
                  onChange={e => setBillingEmail(e.target.value)} 
                  className={inputCls} 
                  placeholder="billing@company.com"
                />
                {billingEmail && billingEmail.trim() && !/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(billingEmail) && (
                  <p className="text-xs text-red-500 mt-1">Please enter a valid email address</p>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-zinc-700">
                  Street Address
                </label>
                <input value={streetAddress} onChange={e => setStreetAddress(e.target.value)} className={inputCls} placeholder="Enter street address" />
              </div>

              
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-zinc-700">Country</label>
                <input value={country} onChange={e => setCountry(e.target.value)} className={inputCls} disabled />
              </div>
              
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-zinc-700">City</label>
                  <input value={city} onChange={e => setCity(e.target.value)} className={inputCls} placeholder="Mumbai" />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-zinc-700">State</label>
                  <input value={stateName} onChange={e => setStateName(e.target.value)} className={inputCls} placeholder="Maharashtra" />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-zinc-700">Pin Code</label>
                  <input 
                    value={postalCode} 
                    onChange={e => {
                      const value = e.target.value.replace(/\D/g, '');
                      if (value.length <= 6) {
                        setPostalCode(value);
                      }
                    }} 
                    className={inputCls} 
                    placeholder="400065" 
                    maxLength={6}
                  />
                  {postalCode && postalCode.trim() && postalCode.length > 0 && postalCode.length < 6 && (
                    <p className="text-xs text-amber-600 mt-1">Pin code must be 6 digits</p>
                  )}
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
            <div className="space-y-1">
              <h3 className="settings-section-heading">Transaction History</h3>
              <p className="settings-section-subheading">View and manage your recent billing activity.</p>
            </div>
            <button
              onClick={exportTransactionsCsv}
              disabled={transactions.length === 0}
              className="h-8 px-3 border border-zinc-200 bg-white text-zinc-700 text-xs font-medium rounded-lg hover:bg-zinc-50 flex items-center gap-1.5 shadow-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Download className="h-3.5 w-3.5" /> Export CSV
            </button>
          </div>
        </div>
        <CardContent className="p-0">
          {invoiceError && (
            <p className="px-6 py-2 text-xs text-red-600 border-b border-red-100 bg-red-50/50">{invoiceError}</p>
          )}
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-white border-b border-zinc-100">
                <th className="w-8 px-2" />
                <th className="text-left py-3 px-2 text-[11px] font-bold text-zinc-500 uppercase tracking-wider">Due Date</th>
                <th className="text-left py-3 px-2 text-[11px] font-bold text-zinc-500 uppercase tracking-wider">Description</th>
                <th className="text-left py-3 px-2 text-[11px] font-bold text-zinc-500 uppercase tracking-wider">Status</th>
                <th className="text-right py-3 px-2 text-[11px] font-bold text-zinc-500 uppercase tracking-wider">Total Amt</th>
                <th className="text-right py-3 px-6 text-[11px] font-bold text-zinc-500 uppercase tracking-wider">Invoice</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-50">
              {transactions.length === 0 && (
                <tr><td colSpan={6} className="py-10 text-center text-sm text-zinc-400">No transactions yet.</td></tr>
              )}
              {transactions.map(tx => {
                const effStatus = setupStatusOverride[tx.id] ?? tx.status;
                const isSetup = !!tx.is_setup;
                const isOpen = expandedTx === tx.id;
                return (
                <React.Fragment key={tx.id}>
                <tr
                  className={`transition-colors ${isSetup ? 'cursor-pointer' : ''} ${isOpen ? 'bg-[#007FFF]/[0.03]' : 'hover:bg-zinc-50/50'}`}
                  onClick={isSetup ? () => toggleExpand(tx.id) : undefined}
                >
                  <td className="w-8 px-2 text-zinc-400 align-middle">
                    {isSetup && (isOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />)}
                  </td>
                  <td className="py-3.5 px-2 font-medium text-zinc-700 text-sm">{formatDate(tx.created_at)}</td>
                  <td className="py-3.5 px-2 text-zinc-600">
                    <span className="capitalize">{tx.payment_type.replace(/_/g, ' ')}</span>
                    {tx.note && (
                      <span className="block text-[11px] text-zinc-400 mt-0.5 normal-case">{tx.note}</span>
                    )}
                  </td>
                  <td className="py-3.5 px-2">
                    <span className="text-zinc-700 font-medium text-sm capitalize">{String(effStatus).replace(/_/g, ' ')}</span>
                  </td>
                  <td className="py-3.5 px-2 text-right font-bold text-zinc-900 text-sm">{formatAmount(tx.amount, tx.currency)}</td>
                  <td className="py-3.5 px-6 text-right">
                    {['captured', 'success'].includes(String(effStatus).toLowerCase()) && !isSetup ? (
                      <button
                        onClick={(e) => { e.stopPropagation(); handleDownloadInvoice(tx.id); }}
                        disabled={invoiceBusyId === tx.id}
                        className="text-xs font-medium text-[#007FFF] hover:text-[#0066CC] flex items-center gap-1 ml-auto disabled:opacity-50"
                      >
                        {invoiceBusyId === tx.id
                          ? <><Loader2 className="h-3.5 w-3.5 animate-spin" /> Preparing…</>
                          : <><Download className="h-3.5 w-3.5" /> Download</>}
                      </button>
                    ) : (
                      <span className="text-xs text-zinc-300">-</span>
                    )}
                  </td>
                </tr>
                {isSetup && isOpen && (
                  <tr>
                    <td colSpan={6} className="border-b border-zinc-100 bg-zinc-50/60 px-4 py-4">
                      <SetupChargeDetails
                        transactionId={tx.id}
                        onStatusChange={(s) => setSetupStatusOverride((prev) => ({ ...prev, [tx.id]: s }))}
                      />
                    </td>
                  </tr>
                )}
                </React.Fragment>
                );
              })}
            </tbody>
          </table>
          {txTotal > TX_PAGE_SIZE && (() => {
            const totalPages = Math.max(1, Math.ceil(txTotal / TX_PAGE_SIZE));
            const start = txTotal === 0 ? 0 : (txPage - 1) * TX_PAGE_SIZE + 1;
            const end = (txPage - 1) * TX_PAGE_SIZE + transactions.length;
            return (
              <div className="border-t border-zinc-100 p-4 flex items-center justify-between gap-3">
                <span className="text-xs text-zinc-400">
                  Showing {start}-{end} of {txTotal}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setTxPage((p) => Math.max(1, p - 1))}
                    disabled={txPage <= 1 || isFetchingTransactions}
                    className="text-xs font-medium text-zinc-600 border border-zinc-200 rounded-lg px-3 py-1.5 hover:bg-zinc-50 disabled:opacity-40 disabled:hover:bg-transparent transition-colors"
                  >
                    Previous
                  </button>
                  <span className="text-xs text-zinc-500 tabular-nums">
                    {txPage} / {totalPages}
                  </span>
                  <button
                    onClick={() => setTxPage((p) => Math.min(totalPages, p + 1))}
                    disabled={txPage >= totalPages || isFetchingTransactions}
                    className="text-xs font-medium text-zinc-600 border border-zinc-200 rounded-lg px-3 py-1.5 hover:bg-zinc-50 disabled:opacity-40 disabled:hover:bg-transparent transition-colors"
                  >
                    Next
                  </button>
                </div>
              </div>
            );
          })()}
        </CardContent>
      </Card>

    </div>
  );
}
