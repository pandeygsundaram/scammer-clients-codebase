'use client';
// components/workspace/settings/tabs/ProfileTab.tsx
// Handles: Company Profile & Address, Contact Information,
//          Business Billing Details (GST/PAN/Bank/Gateways), Agency sidebar card
// API: getUserAccount, patchUserAccount, getStatisticsList,
//      getPaymentGateways, createPaymentGateway, updatePaymentGateway, deletePaymentGateway
//      — all from accountService

import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  Loader2, Mail, Phone, Plus, ExternalLink,
  AlertTriangle, CheckCircle2, Edit2, FileBadge,
  FileText, CreditCard, Trash2, QrCode
} from 'lucide-react';
import toast from 'react-hot-toast';

import {
  buildUserAccountFormData,
  deleteQrCode,
  type UserAccountData,
  type BusinessBillingDetails,
  type StatisticItem,
  type StatisticOption,
} from '@/lib/api/services/accountService';

import {
  useUserAccount,
  useUpdateUserAccount,
  useStatisticsList,
} from '@/lib/api/hooks';

import ConfirmationModal from '@/components/ui/ConfirmationModal';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

// ─── Helpers ──────────────────────────────────────────────────────────────────
function cn(...c: (string | boolean | undefined | null)[]) { return c.filter(Boolean).join(' '); }
function n(v: string | null | undefined): string { return v ?? ''; }
function parseOutlineField(field: unknown): unknown[] {
  if (!field) return [];
  if (Array.isArray(field)) return field;
  if (typeof field === 'string') { try { return JSON.parse(field); } catch { return []; } }
  if (typeof field === 'object') {
    const keys = Object.keys(field as object);
    if (keys.length === 0) return [];
    if (keys.every(k => !isNaN(Number(k)))) return Object.values(field as object);
    return [field];
  }
  return [];
}

const RESPONSE_TIME_OPTIONS = [
  'Within 30min',
  '1-2 Hrs',
  'Within 24Hrs',
  'After 1 Day',
] as const;

const inputCls = 'w-full h-9 px-3 text-sm rounded-lg border border-zinc-200 bg-zinc-50/50 shadow-sm transition-colors placeholder:text-zinc-400 focus:outline-none focus:ring-1 focus:ring-[#007FFF] focus:ring-offset-0 focus:border-[#007FFF] focus:bg-white';
const selectCls = 'w-full h-9 px-3 text-sm rounded-lg border border-zinc-200 bg-zinc-50/50 shadow-sm transition-colors focus:outline-none focus:ring-1 focus:ring-[#007FFF] focus:ring-offset-0 focus:border-[#007FFF]';
const textareaCls = 'w-full px-3 py-2 text-sm rounded-lg border border-zinc-200 bg-zinc-50/50 shadow-sm focus:outline-none focus:ring-1 focus:ring-[#007FFF] focus:ring-offset-0 focus:border-[#007FFF] focus:bg-white resize-none';

const DEFAULT_BILLING: BusinessBillingDetails = {
  id: '',
  billing_name: null,
  registered_company: null,
  gst_number: '',
  is_gst_verified: false,
  pan_number: '',
  is_pan_verified: false,
  tan_number: '',
  is_tan_verified: false,
  tds_type: '',
  business_type: '',
  bank_name: '',
  account_number: '',
  ifsc_code: '',
  account_type: '',
  account_holder_name: null,
  bank_branch: '',
  address: '',
  pincode: '',
  city: '',
  state: '',
  upi_id: '',
  qr_code: null,
  is_registered: false,
  billing_email: null,
  is_preferred_bank_transfer: false,
  is_preferred_upi: false,
  is_preferred_cheque: false,
  is_preferred_cash: false,
  is_digital_invoice: false,
};

// ─── Micro UI ─────────────────────────────────────────────────────────────────
function Card({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <div className={cn('bg-white border border-zinc-200 shadow-sm rounded-xl', className)}>{children}</div>;
}
function CardHeader({ children }: { children: React.ReactNode }) {
  return <div className="px-6 pt-6 pb-4">{children}</div>;
}
function CardContent({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <div className={cn('px-6 pb-6', className)}>{children}</div>;
}
function Sep() { return <div className="w-full h-px bg-zinc-100 my-1" />; }
function Field({ label, required, children, className = '' }: { label: string; required?: boolean; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn('space-y-1.5', className)}>
      <label className="block text-sm font-medium text-zinc-700">{label}{required && <span className="text-red-500"> *</span>}</label>
      {children}
    </div>
  );
}
function VerifiedBadge({ verified }: { verified: boolean }) {
  if (!verified) return null;
  return <span className="flex items-center gap-1 text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full ring-1 ring-emerald-100"><CheckCircle2 className="h-3 w-3" /> VERIFIED</span>;
}
function PendingBadge() {
  return <span className="flex items-center gap-1 text-xs font-medium text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full ring-1 ring-amber-100"><AlertTriangle className="h-3 w-3" />Pending</span>;
}
function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button onClick={() => onChange(!checked)} className={cn('relative w-10 h-5 rounded-full transition-colors shrink-0', checked ? 'bg-[#007FFF]' : 'bg-zinc-200')}>
      <div className={cn('absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform', checked ? 'translate-x-5' : 'translate-x-0.5')} />
    </button>
  );
}
function BadgeToggle({ title, desc, checked, onToggle }: { title: string; desc: string; checked: boolean; onToggle: (v: boolean) => void }) {
  return (
    <div className="flex items-start justify-between p-4 rounded-xl border border-zinc-200 bg-zinc-50/50 hover:bg-zinc-50 transition-colors">
      <div className="space-y-3">
        <div className="space-y-1">
          <p className="text-sm font-medium text-zinc-900">{title}</p>
          <p className="text-xs text-zinc-500">{desc}</p>
        </div>
        <span className="inline-block bg-white text-zinc-600 border border-zinc-200 rounded px-2.5 py-1 text-xs font-bold tracking-wider uppercase shadow-sm">{title}</span>
      </div>
      <Toggle checked={checked} onChange={onToggle} />
    </div>
  );
}
function CompletionRow({ label, done, pending }: { label: string; done: boolean; pending?: boolean }) {
  return (
    <div className="flex items-center justify-between text-sm">
      <div className="flex items-center gap-3">
        {done ? <CheckCircle2 className="h-5 w-5 text-emerald-500" /> : (
          <div className={cn('h-5 w-5 rounded-full border-2 flex items-center justify-center', pending ? 'border-orange-200' : 'border-zinc-200')}>
            {pending && <div className="h-2 w-2 rounded-full bg-orange-300" />}
          </div>
        )}
        <span className={done ? 'text-zinc-700' : 'text-zinc-600'}>{label}</span>
      </div>
      <span className={cn('font-medium text-xs', done ? 'text-emerald-600' : 'text-orange-500')}>{done ? 'Complete' : 'Pending'}</span>
    </div>
  );
}

function CollapsibleSection({ title, subtitle, isOpen, onToggle, children }: { 
  title: string; 
  subtitle: string; 
  isOpen: boolean; 
  onToggle: (v: boolean) => void; 
  children: React.ReactNode;
}) {
  return (
    <div className="pt-5 mt-2 border-t border-zinc-100">
      <div className="flex items-start justify-between py-3 mb-0">
        <div className="space-y-1">
          <p className="text-base font-semibold text-zinc-900">{title}</p>
          <p className="text-xs text-zinc-500">{subtitle}</p>
        </div>
        <Toggle checked={isOpen} onChange={onToggle} />
      </div>
      <div 
        className={cn(
          'transition-all duration-300 ease-in-out',
          isOpen ? 'max-h-[2000px] opacity-100' : 'max-h-0 opacity-0 overflow-hidden'
        )}
      >
        <div className="space-y-5 px-1">
          {children}
        </div>
      </div>
    </div>
  );
}

// ─── ProfileTab ───────────────────────────────────────────────────────────────
export default function ProfileTab({ onSaved, registerSave }: {
  onSaved?: () => void;
  registerSave?: (fn: () => Promise<void>) => void;
}) {
  // Use TanStack Query hooks for data fetching
  const { data: userData, isLoading: isLoadingUser, error: userError } = useUserAccount();
  // Stable reference: `= []` in a destructure creates a NEW array every render,
  // and statisticOptions is a dependency of the data-sync effect below - an
  // unstable default there caused an infinite setState loop while stats load.
  const { data: statisticsData, isLoading: isLoadingStats } = useStatisticsList();
  const statisticOptions = useMemo(() => statisticsData ?? [], [statisticsData]);
  
  const { mutate: updateAccount, isPending: isSaving } = useUpdateUserAccount();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const qrInputRef = useRef<HTMLInputElement>(null);
  const [pendingImageFile, setPendingImageFile] = useState<File | null>(null);
  const [pendingQrFile, setPendingQrFile] = useState<File | null>(null);

  // Payment gateway fields (hardcoded but scalable)
  const [paymentGateways, setPaymentGateways] = useState([
    { name: 'phonepe', label: 'PhonePe / GPay Number', placeholder: '+91 98765 43210', details: '' },
    { name: 'paytm', label: 'Paytm Number', placeholder: '+91 98765 43210', details: '' },
    { name: 'paypal', label: 'PayPal Email', placeholder: 'email@example.com', details: '' },
    { name: 'razorpay', label: 'Razorpay Linked Account', placeholder: 'Account ID', details: '' },
  ]);

  const [formData, setFormData] = useState({
    registered_name: '', brand_name: '', established_year: '',
    about_company: '', image: null as string | null,
    location: '', city: '', address: '', pincode: '', state: '',
    screen_name: '', whatsapp_number: '', about_user: '',
    availability: '', willing_relocate: '', willing_travel: '',
    contact_person: '', contact_person_designation: '',
    contact_person_email: '', contact_person_phone: '', response_time: '',
    website: '', linkedin_page: '', instagram: '', facebook_page: '',
    twitter: '', youtube_channel: '', behance_dribbble: '',
    agency_showreel: '', other_link: '',
  });

  const [userInfo, setUserInfo]             = useState({ email: '', mobile: '', full_name: '', designation: '' });
  const [completionPct, setCompletionPct]   = useState(0);
  const [sameAsRegistered, setSameAsRegistered] = useState(false);
  const [billing, setBilling]               = useState<BusinessBillingDetails>(DEFAULT_BILLING);
  const [statistics, setStatistics]         = useState<StatisticItem[]>([]);

  // Collapsible sections state
  const [isBankDetailsOpen, setIsBankDetailsOpen] = useState(true);
  const [isDigitalPaymentsOpen, setIsDigitalPaymentsOpen] = useState(true);
  const [isPaymentGatewaysOpen, setIsPaymentGatewaysOpen] = useState(true);
  const [showQrDeleteModal, setShowQrDeleteModal] = useState(false);
  const [isDeletingQr, setIsDeletingQr] = useState(false);

  // Outline state (kept local, saved via patchUserAccount)
  const [reasons, setReasons] = useState([
    { title: 'Prime Locations', subtitle: 'LOCATION', description: 'Exclusive access to high-traffic spots.' },
    { title: '24h Turnaround', subtitle: 'SPEED', description: 'Fastest execution in the market.' },
    { title: 'ROI Transparency', subtitle: 'VALUE', description: 'Detailed reporting on impressions.' },
  ]);
  const [phases, setPhases] = useState([
    { title: 'Planning', description: 'Route & Vehicle Selection' },
    { title: 'Production', description: 'High-quality Vinyl Printing' },
    { title: 'Installation', description: 'Professional Mounting' },
    { title: 'Reporting', description: 'GPS & Photographic Proof' },
  ]);

  // Sync server data to form state when data loads
  useEffect(() => {
    if (!userData) return;
    
    setFormData({
      registered_name: n(userData.registered_name), brand_name: n(userData.brand_name),
      established_year: n(userData.established_year), about_company: n(userData.about_company),
      image: userData.image ?? null,
      location: n(userData.location), city: n(userData.city), address: n(userData.address),
      pincode: n(userData.pincode), state: n(userData.state),
      screen_name: n(userData.screen_name), whatsapp_number: n(userData.whatsapp_number),
      about_user: n(userData.about_user), availability: n(userData.availability),
      willing_relocate: n(userData.willing_relocate), willing_travel: n(userData.willing_travel),
      contact_person: n(userData.contact_person),
      contact_person_designation: n(userData.contact_person_designation),
      contact_person_email: n(userData.contact_person_email),
      contact_person_phone: n(userData.contact_person_phone),
      response_time: n(userData.response_time),
      website: n(userData.website), linkedin_page: n(userData.linkedin_page),
      instagram: n(userData.instagram), facebook_page: n(userData.facebook_page),
      twitter: n(userData.twitter), youtube_channel: n(userData.youtube_channel),
      behance_dribbble: n(userData.behance_dribbble), agency_showreel: n(userData.agency_showreel),
      other_link: n(userData.other_link),
    });

    if (userData.user) {
      setUserInfo({
        email: n(userData.user.email),
        mobile: n(userData.user.mobile),
        full_name: n(userData.user.full_name),
        designation: n(userData.user.designation)
      });
    }

    setCompletionPct(userData.profile_completion_percentage ?? 0);

    // Load payment gateways from userData.payment_gateway
    if (userData.payment_gateway && Array.isArray(userData.payment_gateway)) {
      // Filter to get only the most recent entry for each gateway name (to handle backend duplicates)
      const latestGateways = userData.payment_gateway.reduce((acc: any, g: any) => {
        // Only keep entries that have actual details or payment_link
        if ((g.details && g.details.trim() !== '') || (g.payment_link && g.payment_link.trim() !== '')) {
          // If we haven't seen this name yet, or this entry has more data, use it
          if (!acc[g.name] || (g.details && !acc[g.name].details)) {
            acc[g.name] = g;
          }
        }
        return acc;
      }, {});
      
      setPaymentGateways(prev => prev.map(gateway => {
        const match = latestGateways[gateway.name];
        return match ? { ...gateway, details: match.details || match.payment_link || '' } : gateway;
      }));
    }

    // Try business_billing_details first, fallback to billing_details for backward compatibility
    const billingSource = userData.business_billing_details;
    if (billingSource) {
      const bd = billingSource;
      
      setBilling({
        id: bd.id || '',  // Store billing ID for QR delete
        billing_name: bd.billing_name ?? null,
        registered_company: bd.registered_company ?? null,
        gst_number: bd.gst_number || '',
        is_gst_verified: bd.is_gst_verified ?? false,
        pan_number: bd.pan_number || '',
        is_pan_verified: bd.is_pan_verified ?? false,
        tan_number: bd.tan_number || '',
        is_tan_verified: bd.is_tan_verified ?? false,
        tds_type: bd.tds_type || '',
        business_type: bd.business_type || '',
        bank_name: bd.bank_name || '',
        account_number: bd.account_number || '',
        ifsc_code: bd.ifsc_code || '',
        account_type: bd.account_type || '',
        account_holder_name: bd.account_holder_name ?? null,
        bank_branch: bd.bank_branch || '',
        address: bd.address || '',
        pincode: bd.pincode || '',
        city: bd.city || '',
        state: bd.state || '',
        upi_id: bd.upi_id || '',
        qr_code: bd.qr_code ?? null,
        is_registered: bd.is_registered ?? false,
        billing_email: bd.billing_email ?? null,
        is_preferred_bank_transfer: bd.is_preferred_bank_transfer ?? false,
        is_preferred_upi: bd.is_preferred_upi ?? false,
        is_preferred_cheque: bd.is_preferred_cheque ?? false,
        is_preferred_cash: bd.is_preferred_cash ?? false,
        is_digital_invoice: bd.is_digital_invoice ?? false,
      });
    }

    if (userData.company_statistics?.length) {
      const validStats = userData.company_statistics
        .map((s: any) => {
          let labelId: string;
          let labelName: string;
          
          if (typeof s.label === 'object' && s.label !== null) {
            labelId = s.label.id;
            labelName = s.label.name;
          } else if (typeof s.label === 'string') {
            labelId = s.label;
            const match = statisticOptions.find(o => o.id === labelId);
            labelName = match?.name ?? labelId;
          } else {
            labelId = s.id ?? '';
            const match = statisticOptions.find(o => o.id === labelId);
            labelName = match?.name ?? labelId;
          }
          
          const match = statisticOptions.find(o => o.id === labelId);
          if (!match) {
            return null;
          }
          
          return { id: labelId, name: labelName, value: s.value };
        })
        .filter((s): s is StatisticItem => s !== null && !!s.id && !!s.value);
      
      setStatistics(validStats);
    }

    // Load outline data if present
    if (userData.outline) {
      const ww = parseOutlineField(userData.outline.work_with_us);
      if (ww.length) setReasons(ww as any);
      
      const ep = parseOutlineField((userData.outline as any).execution_process);
      if (ep.length) setPhases(ep as any);
    }
  }, [userData, statisticOptions]);

  useEffect(() => {
    if (sameAsRegistered) setFormData(prev => ({ ...prev, brand_name: prev.registered_name }));
  }, [sameAsRegistered, formData.registered_name]);

  // ── Save ──────────────────────────────────────────────────────────────────
  const handleSave = async () => {
    const s = (v: string) => v.trim() || null;
    const flatFields: Record<string, string | null> = {
      registered_name: s(formData.registered_name), brand_name: s(formData.brand_name),
      established_year: s(formData.established_year), about_company: s(formData.about_company),
      location: s(formData.location), city: s(formData.city), address: s(formData.address),
      pincode: s(formData.pincode), state: s(formData.state),
      screen_name: s(formData.screen_name), whatsapp_number: s(formData.whatsapp_number),
      about_user: s(formData.about_user), availability: s(formData.availability),
      willing_relocate: s(formData.willing_relocate), willing_travel: s(formData.willing_travel),
      contact_person: s(formData.contact_person),
      contact_person_designation: s(formData.contact_person_designation),
      contact_person_email: s(formData.contact_person_email),
      contact_person_phone: s(formData.contact_person_phone),
      response_time: s(formData.response_time),
      website: s(formData.website), linkedin_page: s(formData.linkedin_page),
      instagram: s(formData.instagram), facebook_page: s(formData.facebook_page),
      twitter: s(formData.twitter), youtube_channel: s(formData.youtube_channel),
      behance_dribbble: s(formData.behance_dribbble), agency_showreel: s(formData.agency_showreel),
      other_link: s(formData.other_link),
    };
    
    const fd = buildUserAccountFormData(
      flatFields,
      billing,
      statistics,
      paymentGateways,
      { work_with_us: reasons, execution_process: phases },
      pendingImageFile,
      pendingQrFile
    );
    
    // Use mutation hook instead of direct API call
    return new Promise<void>((resolve, reject) => {
      updateAccount(fd, {
        onSuccess: (updated) => {
          // Update image if present in response
          if (updated && updated.image) {
            setFormData(prev => ({ ...prev, image: updated.image ?? prev.image }));
          }
          
          // Update QR code if present in response
          if (updated?.business_billing_details?.qr_code) {
            setBilling(prev => ({ ...prev, qr_code: updated.business_billing_details!.qr_code ?? prev.qr_code }));
          }
          
          if (pendingImageFile) setPendingImageFile(null);
          if (pendingQrFile) setPendingQrFile(null);
          
          resolve();
        },
        onError: (err) => {
          toast.error(`Save failed: ${(err as Error).message}`);
          reject(err);
        },
      });
    });
  };

  // Register with parent shell so the header "Save Changes" button triggers this
  useEffect(() => { if (registerSave) registerSave(handleSave); });

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { toast.error('Max 2MB'); return; }
    setPendingImageFile(file);
    setFormData(prev => ({ ...prev, image: URL.createObjectURL(file) }));
  };

  const handleQrUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    
    if (!file) {
      return;
    }
    
    // Validate file type
    const validTypes = ['image/png', 'image/jpeg', 'image/jpg'];
    if (!validTypes.includes(file.type)) {
      toast.error('Only PNG or JPG files are allowed');
      return;
    }
    
    // Validate file size (max 2MB)
    if (file.size > 2 * 1024 * 1024) {
      toast.error('Max 2MB');
      return;
    }
    
    setPendingQrFile(file);
    
    const blobUrl = URL.createObjectURL(file);
    setBilling(prev => ({ ...prev, qr_code: blobUrl }));
  };

  const handleQrDelete = async () => {
    // Check if we have a billing ID
    if (!billing.id) {
      toast.error('Billing ID not found. Cannot delete QR code.');
      setShowQrDeleteModal(false);
      return;
    }

    setIsDeletingQr(true);
    try {
      // Call the API to delete QR code from backend
      await deleteQrCode(billing.id);
      
      // Clear the QR code from state
      setBilling(prev => ({ ...prev, qr_code: null }));
      setPendingQrFile(null);
      
      // Clear the file input
      if (qrInputRef.current) {
        qrInputRef.current.value = '';
      }
      
      // Close the modal
      setShowQrDeleteModal(false);
    } catch (error: any) {
      toast.error(`Failed to delete QR code: ${error.message || 'Unknown error'}`);
    } finally {
      setIsDeletingQr(false);
    }
  };

  const set = (field: string, value: string) => setFormData(prev => ({ ...prev, [field]: value }));
  const setBF = (field: keyof BusinessBillingDetails, value: unknown) =>
    setBilling(prev => ({ ...prev, [field]: value ?? (typeof prev[field] === 'boolean' ? false : '') }));

  const completionPctLocal = useMemo(() => {
    const fields = [formData.registered_name, formData.brand_name, formData.established_year, formData.about_company, formData.image, formData.location, formData.city, formData.address, formData.pincode, formData.state, formData.contact_person, formData.contact_person_designation, formData.contact_person_email, formData.contact_person_phone, formData.website];
    return Math.round((fields.filter(f => f && String(f).trim() !== '').length / fields.length) * 100);
  }, [formData]);
  const pct = completionPct || completionPctLocal;

  // Combine loading states from all hooks
  const isLoading = isLoadingUser || isLoadingStats;
  const loadError = userError?.message || null;

  if (isLoading) return <div className="flex items-center justify-center py-20"><Loader2 className="h-7 w-7 animate-spin text-[#007FFF]" /></div>;
  if (loadError) return (
    <div className="flex flex-col items-center gap-3 py-16 text-center">
      <AlertTriangle className="h-8 w-8 text-red-400" />
      <p className="text-sm text-zinc-600 font-medium">Failed to load profile</p>
      <p className="text-xs text-zinc-400">{loadError}</p>
      <button onClick={() => window.location.reload()} className="h-9 px-5 bg-[#007FFF] text-white rounded-lg text-sm font-medium hover:bg-[#0066CC]">Retry</button>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_minmax(330px,380px)] gap-6 items-start">
        <div className="min-w-0 space-y-6">

          {/* Company Profile */}
          <Card data-section="company-profile">
            <CardHeader>
              <div className="settings-section-header">
                <h3 className="settings-section-heading">Company Profile & Address</h3>
                <p className="settings-section-subheading">Primary details about your agency identity and registered location.</p>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-5">
                <Field label="Register Company Name as per Government" required>
                  <input value={formData.registered_name} onChange={e => set('registered_name', e.target.value)} className={inputCls} />
                </Field>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="md:col-span-2">
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-sm font-medium text-zinc-700">Brand / Company Name <span className="text-red-500">*</span></label>
                      <label className="flex items-center gap-1.5 cursor-pointer">
                        <input type="checkbox" checked={sameAsRegistered} onChange={e => setSameAsRegistered(e.target.checked)} className="h-3.5 w-3.5 accent-zinc-900" />
                        <span className="text-xs text-zinc-500">Same as Registered</span>
                      </label>
                    </div>
                    <input value={formData.brand_name} disabled={sameAsRegistered} onChange={e => set('brand_name', e.target.value)} className={cn(inputCls, 'disabled:cursor-not-allowed disabled:opacity-50')} />
                  </div>
                  <Field label="Established Year">
                    <input 
                      value={formData.established_year} 
                      onChange={e => {
                        const value = e.target.value.replace(/\D/g, '');
                        set('established_year', value);
                      }} 
                      placeholder="YYYY" 
                      maxLength={4} 
                      className={inputCls} 
                    />
                  </Field>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-sm font-medium text-zinc-700">About Company Bio</label>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-zinc-500">(To look good, keep max 300 characters)</span>
                      <span className="text-xs font-medium text-zinc-400">{formData.about_company?.length || 0} characters</span>
                    </div>
                  </div>
                  <textarea value={formData.about_company} onChange={e => set('about_company', e.target.value)} placeholder="Describe your agency…" rows={3} className={textareaCls} />
                  <p className="text-xs text-zinc-400 mt-1">Brief description of your agency</p>
                </div>
                <div>
                  <Field label="Map Link" required>
                    <input
                      value={formData.location}
                      onChange={e => set('location', e.target.value)}
                      placeholder="e.g. https://..."
                      className={inputCls}
                    />
                  </Field>
                  <p className="text-xs text-zinc-400 mt-1">
                    Please enter a valid HTTP/HTTPS link to the studio&apos;s map location.
                  </p>
                </div>
                <Field label="Complete Address" required>
                  <textarea value={formData.address} onChange={e => set('address', e.target.value)} rows={2} className={textareaCls} />
                </Field>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Field label="State" required><input value={formData.state} onChange={e => set('state', e.target.value)} className={inputCls} /></Field>
                  <Field label="City" required><input value={formData.city} onChange={e => set('city', e.target.value)} className={inputCls} /></Field>
                  <Field label="Pincode" required><input value={formData.pincode} onChange={e => set('pincode', e.target.value)} maxLength={6} className={inputCls} /></Field>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Contact Info */}
          <Card>
            <CardHeader>
              <div className='settings-section-header'>
                <h3 className="settings-section-heading">Contact Information</h3>
                <p className="settings-section-subheading">How clients and partners can reach you.</p>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4 pt-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Field label="Contact Person Name"><input value={formData.contact_person} onChange={e => set('contact_person', e.target.value)} className={inputCls} /></Field>
                  <Field label="Designation"><input value={formData.contact_person_designation} onChange={e => set('contact_person_designation', e.target.value)} className={inputCls} /></Field>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Field label="Email Address" required>
                      <div className="relative"><Mail className="absolute left-3 top-2.5 h-4 w-4 text-zinc-400" />
                        <input 
                          type="email" 
                          value={formData.contact_person_email} 
                          onChange={e => set('contact_person_email', e.target.value.toLowerCase().trim())} 
                          className={cn(inputCls, 'pl-9')} 
                          placeholder="johndoe@gmail.com"
                        />
                      </div>
                    </Field>
                    {formData.contact_person_email && (
                      /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(formData.contact_person_email) ? (
                        <p className="text-xs text-emerald-600 mt-1">✓ Valid email format</p>
                      ) : (
                        <p className="text-xs text-red-500 mt-1">Invalid email format (e.g., user@example.com)</p>
                      )
                    )}
                    {!formData.contact_person_email && <p className="text-xs text-zinc-400 mt-1">Enter a valid email address for business communication</p>}
                  </div>
                  <div>
                    <Field label="Phone Number" required>
                      <div className="relative"><Phone className="absolute left-3 top-2.5 h-4 w-4 text-zinc-400" />
                        <input 
                          type="tel" 
                          value={formData.contact_person_phone} 
                          onChange={e => {
                            const value = e.target.value.replace(/\D/g, '');
                            if (value.length <= 10) {
                              set('contact_person_phone', value);
                            }
                          }} 
                          placeholder="10-digit mobile number"
                          maxLength={10}
                          className={cn(inputCls, 'pl-9')} 
                        />
                      </div>
                    </Field>
                    {formData.contact_person_phone && (
                      formData.contact_person_phone.length === 10 && /^[6-9][0-9]{9}$/.test(formData.contact_person_phone) ? (
                        <p className="text-xs text-emerald-600 mt-1">✓ Valid mobile number</p>
                      ) : formData.contact_person_phone.length > 0 && formData.contact_person_phone.length < 10 ? (
                        <p className="text-xs text-amber-500 mt-1">Enter 10 digits ({formData.contact_person_phone.length}/10)</p>
                      ) : formData.contact_person_phone.length === 10 ? (
                        <p className="text-xs text-red-500 mt-1">Invalid mobile number (must start with 6, 7, 8, or 9)</p>
                      ) : null
                    )}
                    {!formData.contact_person_phone && <p className="text-xs text-zinc-400 mt-1">Enter 10-digit Indian mobile number</p>}
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Field label="Response Time">
                    <Select
                      value={formData.response_time || undefined}
                      onValueChange={(value) => set('response_time', value)}
                    >
                      <SelectTrigger className={cn(selectCls, 'h-9')}>
                        <SelectValue placeholder="Select response time" />
                      </SelectTrigger>
                      <SelectContent>
                        {RESPONSE_TIME_OPTIONS.map((option) => (
                          <SelectItem key={option} value={option}>
                            {option}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </Field>
                </div>
                {(userInfo.email || userInfo.mobile) && (
                  <div className="pt-4 border-t border-zinc-100">
                    <p className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-3">Account Credentials (read-only)</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {userInfo.email && <Field label="Registered Email"><input value={userInfo.email} readOnly className={cn(inputCls, 'bg-zinc-100 text-zinc-500 cursor-not-allowed')} /></Field>}
                      {userInfo.mobile && <Field label="Registered Mobile"><input value={userInfo.mobile} readOnly className={cn(inputCls, 'bg-zinc-100 text-zinc-500 cursor-not-allowed')} /></Field>}
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Billing Details */}
          <Card>
            <CardHeader>
              <div className='settings-section-header'>
                <h3 className="settings-section-heading">Business Billing Details</h3>
                <p className="settings-section-subheading">Financial information (GST, PAN, Bank) for invoicing and tax purposes.</p>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-5 pt-4">
                {/* Tax IDs */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-sm font-medium text-zinc-700">GST Number <span className="text-red-500">*</span></label>
                      {billing.is_gst_verified ? <VerifiedBadge verified /> : (billing.gst_number ? <PendingBadge /> : null)}
                    </div>
                    <div className="relative"><FileText className="absolute left-3 top-2.5 h-4 w-4 text-zinc-400" />
                      <input 
                        value={billing.gst_number} 
                        onChange={e => {
                          const value = e.target.value.toUpperCase().trim();
                          setBF('gst_number', value);
                        }}
                        readOnly={billing.is_gst_verified}
                        placeholder="22AAAAA0000A1Z5"
                        maxLength={15}
                        className={cn(inputCls, 'pl-9', billing.is_gst_verified && 'text-zinc-500', !billing.is_gst_verified && 'pr-24')} 
                      />
                      {!billing.is_gst_verified && billing.gst_number && <button className="absolute right-1 top-1 bottom-1 px-3 text-xs font-semibold text-emerald-600 hover:text-emerald-700">Verify Now</button>}
                    </div>
                    {billing.gst_number && !billing.is_gst_verified && (
                      /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(billing.gst_number) ? (
                        <p className="text-xs text-emerald-600 mt-1.5">✓ Valid GST format</p>
                      ) : (
                        <p className="text-xs text-red-500 mt-1.5">Invalid GST format (15 characters: 22AAAAA0000A1Z5)</p>
                      )
                    )}
                    {!billing.gst_number && <p className="text-xs text-zinc-400 mt-1.5">Format: 22AAAAA0000A1Z5 (15 characters)</p>}
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-sm font-medium text-zinc-700">PAN Number</label>
                      {billing.is_pan_verified ? <VerifiedBadge verified /> : (billing.pan_number ? <PendingBadge /> : null)}
                    </div>
                    <div className="relative"><CreditCard className="absolute left-3 top-2.5 h-4 w-4 text-zinc-400" />
                      <input 
                        value={billing.pan_number} 
                        onChange={e => {
                          const value = e.target.value.toUpperCase().trim();
                          if (value.length <= 10) {
                            setBF('pan_number', value);
                          }
                        }}
                        readOnly={billing.is_pan_verified}
                        placeholder="ABCDE1234F"
                        maxLength={10}
                        className={cn(inputCls, 'pl-9', billing.is_pan_verified && 'text-zinc-500', !billing.is_pan_verified && 'pr-24')} 
                      />
                      {!billing.is_pan_verified && billing.pan_number && <button className="absolute right-1 top-1 bottom-1 px-3 text-xs font-semibold text-emerald-600 hover:text-emerald-700">Verify Now</button>}
                    </div>
                    {billing.pan_number && !billing.is_pan_verified && (
                      /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(billing.pan_number) ? (
                        <p className="text-xs text-emerald-600 mt-1.5">✓ Valid PAN format</p>
                      ) : (
                        <p className="text-xs text-red-500 mt-1.5">Invalid PAN format (10 characters: ABCDE1234F)</p>
                      )
                    )}
                    {!billing.pan_number && <p className="text-xs text-zinc-400 mt-1.5">Format: ABCDE1234F (10 characters)</p>}
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-sm font-medium text-zinc-700">TAN Number</label>
                      {billing.is_tan_verified ? <VerifiedBadge verified /> : (billing.tan_number ? <PendingBadge /> : null)}
                    </div>
                    <div className="relative">
                      <input 
                        value={billing.tan_number} 
                        onChange={e => {
                          const value = e.target.value.toUpperCase().trim();
                          if (value.length <= 10) {
                            setBF('tan_number', value);
                          }
                        }}
                        readOnly={billing.is_tan_verified}
                        placeholder="ABCD12345E"
                        maxLength={10}
                        className={cn(inputCls, billing.is_tan_verified && 'text-zinc-500', !billing.is_tan_verified && 'pr-24')} 
                      />
                      {!billing.is_tan_verified && billing.tan_number && <button className="absolute right-1 top-1 bottom-1 px-3 text-xs font-semibold text-emerald-600 hover:text-emerald-700">Verify Now</button>}
                    </div>
                    {billing.tan_number && !billing.is_tan_verified && (
                      /^[A-Z]{4}[0-9]{5}[A-Z]{1}$/.test(billing.tan_number) ? (
                        <p className="text-xs text-emerald-600 mt-1.5">✓ Valid TAN format</p>
                      ) : (
                        <p className="text-xs text-red-500 mt-1.5">Invalid TAN format (10 characters: ABCD12345E)</p>
                      )
                    )}
                    {!billing.tan_number && <p className="text-xs text-zinc-400 mt-1.5">Format: ABCD12345E (10 characters)</p>}
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Field label="TDS Deduction Applicable?">
                    <select value={billing.tds_type} onChange={e => setBF('tds_type', e.target.value)} className={selectCls}>
                      <option value="">Select…</option>
                      <option value="yes">Yes – Standard TDS</option>
                      <option value="no">No</option>
                    </select>
                  </Field>
                  <Field label="Business Type">
                    <select value={billing.business_type} onChange={e => setBF('business_type', e.target.value)} className={selectCls}>
                      <option value="">Select…</option>
                      <option value="individual">Individual / Freelancer</option>
                      <option value="sole_proprietorship">Sole Proprietorship</option>
                      <option value="partnership">Partnership</option>
                      <option value="llp">LLP</option>
                      <option value="private_limited">Private Limited</option>
                      <option value="public_limited">Public Limited</option>
                    </select>
                  </Field>
                </div>
                
                <Field label="Billing Address">
                  <textarea value={billing.address} onChange={e => setBF('address', e.target.value)} rows={2} className={textareaCls} />
                </Field>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Field label="State"><input value={billing.state} onChange={e => setBF('state', e.target.value)} className={inputCls} /></Field>
                  <Field label="City"><input value={billing.city} onChange={e => setBF('city', e.target.value)} className={inputCls} /></Field>
                  <Field label="Pincode"><input value={billing.pincode} onChange={e => setBF('pincode', e.target.value)} className={inputCls} /></Field>
                </div>

                {/* Bank Account Details - Collapsible */}
                <CollapsibleSection
                  title="Bank Account Details"
                  subtitle="Link your primary bank account for payouts"
                  isOpen={isBankDetailsOpen}
                  onToggle={setIsBankDetailsOpen}
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Field label="Account Holder Name" required>
                      <input 
                        value={billing.account_holder_name || ''} 
                        onChange={e => setBF('account_holder_name', e.target.value)} 
                        placeholder="Full name as per bank records"
                        className={inputCls} 
                      />
                    </Field>
                    <Field label="Bank Name" required>
                      <input 
                        value={billing.bank_name} 
                        onChange={e => setBF('bank_name', e.target.value)} 
                        placeholder="e.g., HDFC Bank, ICICI Bank"
                        className={inputCls} 
                      />
                    </Field>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Field label="Account Number"><input value={billing.account_number} onChange={e => setBF('account_number', e.target.value)} className={inputCls} /></Field>
                    <Field label="IFSC Code"><input value={billing.ifsc_code} onChange={e => setBF('ifsc_code', e.target.value)} className={inputCls} /></Field>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Field label="Account Type">
                      <select value={billing.account_type} onChange={e => setBF('account_type', e.target.value)} className={selectCls}>
                        <option value="">Select…</option>
                        <option value="current_account">Current Account</option>
                        <option value="savings_account">Savings Account</option>
                        <option value="overdraft">Overdraft</option>
                      </select>
                    </Field>
                    <Field label="Bank Branch"><input value={billing.bank_branch} onChange={e => setBF('bank_branch', e.target.value)} className={inputCls} /></Field>
                  </div>
                {/* Secure Storage Notice */}
                <div className="flex items-start gap-3 px-4 py-3.5 rounded-xl bg-blue-50 border border-blue-100">
                  <svg className="h-5 w-5 text-[#007FFF] shrink-0 mt-0.5" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
                  </svg>
                  <p className="text-sm text-[#3F3F47] leading-relaxed font-normal">
                    <span className="font-semibold text-[#007FFF]">Secure Storage:</span> Your bank details are encrypted and stored securely. They will only be shared with verified production houses after contract signing.
                  </p>
                </div>
                </CollapsibleSection>


                {/* Digital Payments - Collapsible */}
                <CollapsibleSection
                  title="UPI & QR Code"
                  subtitle="For quick small payments and daily allowances"
                  isOpen={isDigitalPaymentsOpen}
                  onToggle={setIsDigitalPaymentsOpen}
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* UPI ID Section */}
                    <div>
                      <label className="block text-sm font-medium text-zinc-700 mb-1.5">UPI ID</label>
                      <input 
                        value={billing.upi_id} 
                        onChange={e => {
                          const value = e.target.value.toLowerCase().trim();
                          setBF('upi_id', value);
                        }}
                        placeholder="artist@paytm" 
                        pattern="[a-zA-Z0-9._-]+@[a-zA-Z]+"
                        className={inputCls} 
                      />
                      {billing.upi_id && /^[a-zA-Z0-9._-]+@[a-zA-Z]+$/.test(billing.upi_id) ? (
                        <p className="text-xs text-emerald-600 mt-1.5">✓ Valid UPI ID format</p>
                      ) : billing.upi_id ? (
                        <p className="text-xs text-red-500 mt-1.5">Invalid UPI ID format (e.g., username@bank)</p>
                      ) : (
                        <p className="text-xs text-zinc-400 mt-1.5">Enter your VPA (Virtual Payment Address) for direct UPI transfers.</p>
                      )}
                    </div>

                    {/* QR Code Upload Section */}
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="block text-sm font-medium text-zinc-700">UPI QR Code</label>
                        {billing.qr_code && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.preventDefault();
                              setShowQrDeleteModal(true);
                            }}
                            className="text-xs font-medium text-red-500 hover:text-red-600 transition-colors flex items-center gap-1"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Delete
                          </button>
                        )}
                      </div>
                      <input 
                        ref={qrInputRef}
                        type="file" 
                        accept="image/png,image/jpeg,image/jpg" 
                        onChange={handleQrUpload} 
                        className="hidden" 
                      />
                      <button
                        type="button"
                        onClick={() => qrInputRef.current?.click()}
                        className="relative w-full h-[150px] flex flex-col items-center justify-center gap-3 border-2 border-dashed border-zinc-200 rounded-xl hover:border-[#007FFF] hover:bg-blue-50/30 transition-all group overflow-hidden"
                      >
                        {billing.qr_code ? (
                          <>
                            <img 
                              src={billing.qr_code} 
                              alt="QR Code" 
                              className="absolute inset-0 w-full h-full object-contain p-2"
                            />
                            {/* Hover overlay with replace icon */}
                            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors flex items-center justify-center">
                              <div className="opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center gap-2">
                                <div className="h-10 w-10 rounded-full bg-white flex items-center justify-center">
                                  <svg className="h-5 w-5 text-zinc-700" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                  </svg>
                                </div>
                                <span className="text-xs font-medium text-white bg-black/70 px-3 py-1 rounded-full">Replace QR Code</span>
                              </div>
                            </div>
                          </>
                        ) : (
                          <>
                            <QrCode className="h-8 w-8 text-[#007FFF]" strokeWidth={1.5} />
                            <div className="text-center">
                              <p className="text-sm font-medium text-zinc-700">Upload QR Code</p>
                              <p className="text-xs text-zinc-400 mt-0.5">PNG or JPG</p>
                            </div>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </CollapsibleSection>

                {/* Payment Gateways & Wallets - Collapsible */}
                <CollapsibleSection
                  title="Payment Gateways & Wallets"
                  subtitle="Alternative payment methods"
                  isOpen={isPaymentGatewaysOpen}
                  onToggle={setIsPaymentGatewaysOpen}
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {paymentGateways.map((gateway, index) => (
                      <div key={gateway.name}>
                        <label className="block text-sm font-medium text-zinc-700 mb-1.5">
                          {gateway.label}
                          {(gateway.name === 'paypal' || gateway.name === 'razorpay') && (
                            <span className="text-xs text-zinc-400 font-normal"> (Optional)</span>
                          )}
                        </label>
                        <input 
                          value={gateway.details} 
                          onChange={e => {
                            let value = e.target.value;
                            
                            // Handle email formatting for PayPal
                            if (gateway.name === 'paypal') {
                              value = value.toLowerCase().trim();
                            }
                            
                            // Handle phone number formatting for PhonePe and Paytm
                            if (gateway.name === 'phonepe' || gateway.name === 'paytm') {
                              // If user is typing and field is empty, auto-add +91
                              if (!value || value === '') {
                                value = '';
                              } else {
                                // Remove all spaces first
                                value = value.replace(/\s/g, '');
                                
                                // If user hasn't started with +91, prepend it
                                if (!value.startsWith('+91') && !value.startsWith('+')) {
                                  value = '+91' + value;
                                } else if (value.startsWith('+') && !value.startsWith('+91')) {
                                  // If they typed + but not 91, prepend 91
                                  value = '+91' + value.slice(1);
                                }
                                
                                // Only allow +91 followed by digits
                                if (value && !value.startsWith('+91')) {
                                  return; // Don't update if doesn't start with +91
                                }
                                
                                // Extract digits after +91
                                const digitsOnly = value.slice(3).replace(/\D/g, '');
                                
                                // Limit to 10 digits after +91
                                if (digitsOnly.length > 10) {
                                  return;
                                }
                                
                                // Format as +91 XXXXX XXXXX
                                let formatted = '+91';
                                if (digitsOnly.length > 0) {
                                  formatted += ' ' + digitsOnly.slice(0, 5);
                                  if (digitsOnly.length > 5) {
                                    formatted += ' ' + digitsOnly.slice(5, 10);
                                  }
                                }
                                value = formatted;
                              }
                            }
                            
                            // Update the gateway details in state array
                            setPaymentGateways(prev => prev.map((g, i) => 
                              i === index ? { ...g, details: value } : g
                            ));
                          }}
                          placeholder={gateway.placeholder}
                          type={gateway.name === 'paypal' ? 'email' : 'text'}
                          className={inputCls} 
                        />
                        {/* Validation feedback for phone numbers */}
                        {(gateway.name === 'phonepe' || gateway.name === 'paytm') && gateway.details && gateway.details.trim() !== '' && (
                          gateway.details.replace(/\s/g, '').length === 13 ? (
                            <p className="text-xs text-emerald-600 mt-1">✓ Valid format</p>
                          ) : gateway.details.replace(/\s/g, '').slice(3).length > 0 && gateway.details.replace(/\s/g, '').length < 13 ? (
                            <p className="text-xs text-red-500 mt-1">Format: +91 XXXXX XXXXX (10 digits)</p>
                          ) : null
                        )}
                        {/* Validation feedback for PayPal email */}
                        {gateway.name === 'paypal' && gateway.details && (
                          /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(gateway.details) ? (
                            <p className="text-xs text-emerald-600 mt-1">✓ Valid email format</p>
                          ) : (
                            <p className="text-xs text-red-500 mt-1">Invalid email format (e.g., user@example.com)</p>
                          )
                        )}
                        {gateway.name === 'paypal' && !gateway.details && (
                          <p className="text-xs text-zinc-400 mt-1">Enter your PayPal registered email address</p>
                        )}
                      </div>
                    ))}
                  </div>
                  <p className="text-xs text-zinc-400 mt-4">Digital payment options for quick advances or international payments.</p>
                </CollapsibleSection>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="md:col-span-1 min-w-0">
          <div className="sticky top-6 space-y-6 w-full">
            {/* Agency card - Show welcome state for new users, full card for existing users */}
            {(!formData.image && !formData.established_year) ? (
              /* Welcome State for First-Time Users */
              <Card className="w-full">
                <CardContent className="flex flex-col items-center py-8 px-6">
                  {/* Upload Circle with Dashed Border */}
                  <div className="relative mb-8">
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="w-32 h-32 rounded-full border-2 border-dashed border-zinc-300 bg-zinc-50 flex flex-col items-center justify-center hover:border-[#007FFF] hover:bg-blue-50/30 transition-all group cursor-pointer"
                    >
                      <svg className="w-8 h-8 text-zinc-400 group-hover:text-[#007FFF] transition-colors mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      <span className="text-[10px] font-bold text-zinc-400 group-hover:text-[#007FFF] transition-colors uppercase tracking-wide">Upload</span>
                    </button>
                    {/* Blue Plus Button */}
                    <div 
                    onClick={() => fileInputRef.current?.click()}
                    className="absolute bottom-0 right-0 w-8 h-8 bg-[#007FFF] cursor-pointer rounded-full flex items-center justify-center shadow-lg ring-4 ring-white">
                      <Plus className="w-4 h-4 text-white" strokeWidth={3} />
                    </div>
                  </div>
                  <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />

                  {/* Welcome Message */}
                  <div className="text-center space-y-3 mb-7">
                    <h3 className="text-2xl font-bold text-zinc-900">Welcome, {formData.registered_name || formData.brand_name || 'Name'}!</h3>
                    <p className="text-sm text-[#71717B] font-medium max-w-xs">Complete your profile to increase your visibility.</p>
                  </div>

                  {/* Encouragement Text */}
                  <p className="text-sm text-[#71717B] font-normal text-center max-w-xs mb-8">
                    A professional logo is your first impression. Make it count!
                  </p>

                  {/* Complete Profile Button */}
                  <button 
                    onClick={() => {
                      // Scroll to Company Profile section
                      const companyProfileSection = document.querySelector('[data-section="company-profile"]');
                      if (companyProfileSection) {
                        companyProfileSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
                      }
                    }}
                    className="w-full h-12 bg-[#007FFF] hover:bg-[#0066CC] text-white rounded-xl text-sm font-semibold transition-colors shadow-sm"
                  >
                    Complete Profile Setup
                  </button>
                </CardContent>
              </Card>
            ) : (
              /* Full Agency Card for Users with Image or Established Year */
              <Card className="w-full">
                <CardContent className="flex flex-col items-center py-8 px-6">
                  <div className="relative mb-5">
                    <div className="w-28 h-28 rounded-full border border-zinc-200 shadow-md overflow-hidden bg-zinc-100 flex items-center justify-center">
                      {formData.image
                        ? <img src={formData.image} alt="Logo" className="w-full h-full object-cover" />
                        : <span className="text-3xl font-bold text-zinc-300">{(formData.brand_name || formData.registered_name || 'AG').slice(0, 2).toUpperCase()}</span>}
                    </div>
                    <button onClick={() => fileInputRef.current?.click()}
                      className="absolute bottom-0 right-0 p-2 bg-white text-zinc-900 rounded-full hover:bg-zinc-100 transition-colors shadow-sm ring-2 ring-white cursor-pointer border border-zinc-200">
                      <Edit2 className="h-4 w-4" />
                    </button>
                  </div>
                  <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                  <div className="text-center space-y-1.5">
                    <h3 className="text-2xl font-bold text-zinc-900 tracking-tight">{formData.brand_name || formData.registered_name || 'Your Agency'}</h3>
                    <div className="flex items-center justify-center gap-2 my-6">
                      <span className="inline-flex items-center px-3 py-0.5 rounded-full text-xs font-bold bg-white text-zinc-900 border border-zinc-900">Pro Plan</span>
                      <span className="flex items-center gap-1.5 text-xs text-zinc-500 font-bold uppercase tracking-wider"><span className="h-2 w-2 rounded-full bg-emerald-500" /> Active</span>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 bg-[#FAFAFACC] rounded-2xl w-full border-[#F4F4F5CC] py-6 mb-6">
                    <div className="flex flex-col items-center gap-1 border-r border-zinc-100">
                      <span className="text-lg font-bold text-zinc-900">500+</span>
                      <span className="text-xs text-zinc-400 uppercase font-medium">Inventory</span>
                    </div>
                    <div className="flex flex-col items-center gap-1 border-r border-zinc-100">
                      <span className="text-lg font-bold text-zinc-900">4.9</span>
                      <span className="text-xs text-zinc-400 uppercase font-medium">Rating</span>
                    </div>
                    <div className="flex flex-col items-center gap-1">
                      <span className="text-lg font-bold text-zinc-900">{formData.established_year ? `${new Date().getFullYear() - parseInt(formData.established_year)}y` : '—'}</span>
                      <span className="text-xs text-zinc-400 uppercase font-medium">EXP</span>
                    </div>
                  </div>
                  <button className="w-full md:w-[300px] h-10 shadow-sm border border-zinc-200 hover:bg-zinc-50 text-zinc-700 rounded-lg text-sm font-medium transition-colors">View Public Profile</button>
                </CardContent>
              </Card>
            )}

            {/* Profile completion */}
            <Card className="w-full">
              <CardHeader><h3 className="text-xl font-bold text-zinc-900">Profile Completion</h3></CardHeader>
              <CardContent>
                <div className="space-y-2 mb-5">
                  <div className="flex items-center justify-between text-sm font-medium">
                    <span className="text-zinc-500">Overall Progress</span>
                    <span className="text-[#007FFF]">{pct}%</span>
                  </div>
                  <div className="h-2 w-full bg-zinc-100 rounded-full overflow-hidden">
                    <div className="h-full bg-[#007FFF] rounded-full transition-all duration-500" style={{ width: `${pct}%` }} />
                  </div>
                </div>
                <div className="space-y-4">
                  <CompletionRow label="Basic Info" done={!!(formData.registered_name && formData.city && formData.address)} />
                  <CompletionRow label="Billing Details" done={!!billing.gst_number} />
                  <CompletionRow label="Contact Info" done={!!(formData.contact_person_email && formData.contact_person_phone)} />
                  <CompletionRow label="Agency Portfolio" done={!!(formData.website || formData.behance_dribbble)} pending />
                  <CompletionRow label="Team Members" done={false} pending />
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Save is handled by the ProfileSettings header button */}

      {/* QR Code Delete Confirmation Modal */}
      <ConfirmationModal
        isOpen={showQrDeleteModal}
        onClose={() => setShowQrDeleteModal(false)}
        onConfirm={handleQrDelete}
        title="Delete QR Code"
        message="Are you sure you want to delete this QR code? All associated data will be permanently removed."
        confirmText="Delete Item"
        cancelText="Cancel"
        variant="danger"
        isLoading={isDeletingQr}
      />
    </div>
  );
}
