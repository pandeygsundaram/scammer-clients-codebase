
'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  Camera, Trash2, Check, Loader2, Mail, Phone, Plus, Search,
  Shield, Bell, CreditCard, Users, FileText, HelpCircle, User,
  ExternalLink, Download, AlertTriangle, CheckCircle2, Smartphone,
  Layers, Globe, Edit2
} from 'lucide-react';
import { userAccountAPI, UserAccountData, BillingDetails, PaymentGateway, CompanyStatistic, StatisticOption, OutlineReason, OutlinePhase } from '@/lib/api/userAccountAPI';
import { invalidateProfileCache } from '@/hooks/useSettingsGuard';
import { useRouter, useSearchParams } from 'next/navigation';
import toast from 'react-hot-toast';
import { cn } from '@/lib/utils';

// ─────────────────────────────────────────────
// TAB DEFINITIONS
// ─────────────────────────────────────────────
const TABS = [
  { id: 'profile',       label: 'Profile' },
  { id: 'outline',       label: 'OutLine' },
  { id: 'team',          label: 'Team' },
  { id: 'billing',       label: 'Billing' },
  { id: 'security',      label: 'Security' },
  { id: 'notifications', label: 'Notifications' },
  { id: 'inventory',     label: 'Inventory Terms' },
  { id: 'help',          label: 'Help & Support' },
];

// ─────────────────────────────────────────────
// DEFAULT / SEED DATA
// ─────────────────────────────────────────────
const DEFAULT_BILLING: BillingDetails = {
  registered_company: '',
  gst_number: '', is_gst_verified: false,
  pan_number: '', is_pan_verified: false,
  tan_number: '', is_tan_verified: false,
  tds_type: 'yes',
  business_type: 'private_limited',
  bank_name: '', account_number: '', ifsc_code: '',
  account_type: 'current_account', bank_branch: '',
  address: '', pincode: '', city: '', state: '',
  upi_id: '', payment_qr_code: null,
  is_registered: true, is_digital_invoice: true,
};

const DEFAULT_GATEWAYS: PaymentGateway[] = [
  { name: 'razorpay', payment_link: '' },
  { name: 'paypal',   payment_link: '' },
];

const DEFAULT_REASONS: OutlineReason[] = [
  { title: 'Prime Locations',  description: 'Exclusive access to high-traffic spots.' },
  { title: '24h Turnaround',   description: 'Fastest execution in the market.' },
  { title: 'ROI Transparency', description: 'Detailed reporting on impressions.' },
];

const DEFAULT_PHASES: OutlinePhase[] = [
  { name: 'Planning',      description: 'Route & Vehicle Selection' },
  { name: 'Production',    description: 'High-quality Vinyl Printing' },
  { name: 'Installation',  description: 'Professional Mounting' },
  { name: 'Reporting',     description: 'GPS & Photographic Proof' },
];

const INVENTORY_FORMATS = [
  'Newspaper','Magazine','Web Portal','Radio','TV','OTT Streaming',
  'Paid Advertising','Public Presence & SEO','Social Media',
  'Movie Piracy Control','Hoardings','Transit Media','Flex & Poster','Cinema Hall',
];
interface ProfileSettingsProps {
  onComplete?: () => void;
  isInitialSetup?: boolean;
}

// ─────────────────────────────────────────────
// MAIN COMPONENT
// ─────────────────────────────────────────────
export default function ProfileSettings({
  onComplete,
  isInitialSetup = false,
}: ProfileSettingsProps) {
  // ── tab
  const [activeTab, setActiveTab] = useState('profile');

  // ── routing (redirect-back after save)
  const router       = useRouter();
  const searchParams = useSearchParams();
  const nextRoute    = searchParams.get('next');

  // ── loading / saving
  const [isLoading, setIsLoading]       = useState(true);
  const [isSaving, setIsSaving]         = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // ── profile fields (flat, mirrors API)
  const [formData, setFormData] = useState<Partial<UserAccountData>>({});
  const [sameAsRegistered, setSameAsRegistered] = useState(false);

  // ── billing
  const [billing, setBilling]           = useState<BillingDetails>(DEFAULT_BILLING);
  const [gateways, setGateways]         = useState<PaymentGateway[]>(DEFAULT_GATEWAYS);

  // ── outline
  const [reasons, setReasons]           = useState<OutlineReason[]>(DEFAULT_REASONS);
  const [phases, setPhases]             = useState<OutlinePhase[]>(DEFAULT_PHASES);

  // ── statistics
  const [statistics, setStatistics]     = useState<CompanyStatistic[]>([]);
  const [statisticOptions, setStatisticOptions] = useState<StatisticOption[]>([]);

  // ── inventory
  const [inventoryItems, setInventoryItems] = useState(
    INVENTORY_FORMATS.map(n => ({ name: n, isActive: true }))
  );
  const [isAddFormatOpen, setIsAddFormatOpen] = useState(false);
  const [formatSearch, setFormatSearch]       = useState('');

  // ── team (meet the team cards)
  const [teamMembers, setTeamMembers] = useState([
    { id: 1, name: 'Rajesh Kumar',  role: 'Head of Operations', experience: '15+ Years', image: 'https://images.unsplash.com/photo-1645856046662-6c2116952317?w=400&auto=format&fit=crop&q=60' },
    { id: 2, name: 'Sneha Reddy',   role: 'Booking Manager',    experience: '8+ Years',  image: 'https://images.unsplash.com/photo-1705164454513-d8274719fdf5?w=400&auto=format&fit=crop&q=60' },
    { id: 3, name: 'Vikram Singh',  role: 'Technical Head',     experience: '12+ Years', image: 'https://images.unsplash.com/photo-1737574821698-862e77f044c1?w=400&auto=format&fit=crop&q=60' },
    { id: 4, name: 'Priya Menon',   role: 'Props Curator',      experience: '6+ Years',  image: 'https://images.unsplash.com/photo-1758599543125-0a927f1d7a3b?w=400&auto=format&fit=crop&q=60' },
  ]);
  const [isAddMemberOpen, setIsAddMemberOpen]   = useState(false);
  const [isEditMemberOpen, setIsEditMemberOpen] = useState(false);
  const [currentMember, setCurrentMember]       = useState<any>(null);

  // ── settings team (access / roles)
  const [settingsTeam, setSettingsTeam] = useState([
    { id: 1, name: 'Arjun Mehta',  email: 'arjun@overview.media',  role: 'owner',   status: 'Active',  initials: 'AM', image: 'https://images.unsplash.com/photo-1629507208649-70919ca33793?w=200&auto=format&fit=crop&q=60' },
    { id: 2, name: 'Priya Sharma', email: 'priya@overview.media',  role: 'finance', status: 'Active',  initials: 'PS', image: 'https://images.unsplash.com/photo-1649589244330-09ca58e4fa64?w=200&auto=format&fit=crop&q=60' },
    { id: 3, name: 'Rahul Verma',  email: 'rahul@overview.media',  role: 'media',   status: 'Active',  initials: 'RV', image: 'https://images.unsplash.com/photo-1701463387028-3947648f1337?w=200&auto=format&fit=crop&q=60' },
    { id: 4, name: 'Sneha Gupta',  email: 'sneha@overview.media',  role: 'content', status: 'Invited', initials: 'SG', image: 'https://images.unsplash.com/photo-1752859951149-7d3fc700a7ec?w=200&auto=format&fit=crop&q=60' },
  ]);

  // ── completion
  const completionPercentage = React.useMemo(() => {
    const fields = [
      formData.registered_name, formData.brand_name, formData.established_year,
      formData.about_company, formData.image, formData.location, formData.city,
      formData.address, formData.pincode, formData.state, formData.contact_person,
      formData.contact_person_designation, formData.contact_person_email,
      formData.contact_person_phone, formData.website,
    ];
    const filled = fields.filter(f => f && String(f).trim() !== '').length;
    return Math.round((filled / fields.length) * 100);
  }, [formData]);

  // ─── load from API
  useEffect(() => {
    (async () => {
      try {
        setIsLoading(true);
        const [profile, statOptions] = await Promise.all([
          userAccountAPI.getProfile(),
          userAccountAPI.fetchStatisticsList(),
        ]);
        setStatisticOptions(statOptions);
        if (profile.image && userAccountAPI.isPlaceholderImage(profile.image)) {
          profile.image = null;
        }
        setFormData(profile);
        if (profile.billing_details) {
          const merged = { ...DEFAULT_BILLING };
          for (const [k, v] of Object.entries(profile.billing_details)) {
            if (v !== null && v !== undefined) {
              (merged as any)[k] = v;
            }
          }
          setBilling(merged);
        }
        if (profile.payment_gateway?.length)   setGateways(profile.payment_gateway);
        if (profile.profile_out_line) {
          if (profile.profile_out_line.reasons?.length) setReasons(profile.profile_out_line.reasons);
          if (profile.profile_out_line.phases?.length)  setPhases(profile.profile_out_line.phases);
        }
        if (profile.company_statistics?.length) setStatistics(profile.company_statistics);
        if (profile.brand_name && profile.brand_name === profile.registered_name) {
          setSameAsRegistered(true);
        }
      } catch (err) {
        console.error('Failed to load profile', err);
        toast.error('Failed to load settings');
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  // same-as-registered sync
  useEffect(() => {
    if (sameAsRegistered && formData.registered_name) {
      setFormData(prev => ({ ...prev, brand_name: prev.registered_name }));
    }
  }, [sameAsRegistered, formData.registered_name]);

  // ─── helpers
  const set = (field: string, value: string) =>
    setFormData(prev => ({ ...prev, [field]: value }));

  const setBillingField = (field: keyof BillingDetails, value: any) =>
    setBilling(prev => ({
      ...prev,
      [field]: value ?? (typeof prev[field] === 'boolean' ? false : ''),
    }));

  // ─── save
  const handleSave = async () => {
    try {
      setIsSaving(true);
      await userAccountAPI.updateProfile({
        registered_name:              formData.registered_name,
        brand_name:                   formData.brand_name,
        established_year:             formData.established_year,
        about_company:                formData.about_company,
        location:                     formData.location,
        city:                         formData.city,
        address:                      formData.address,
        pincode:                      formData.pincode,
        state:                        formData.state,
        contact_person:               formData.contact_person,
        contact_person_designation:   formData.contact_person_designation,
        contact_person_email:         formData.contact_person_email,
        contact_person_phone:         formData.contact_person_phone,
        website:                      formData.website,
        linkedin_page:                formData.linkedin_page,
        instagram:                    formData.instagram,
        facebook_page:                formData.facebook_page,
        twitter:                      formData.twitter,
        youtube_channel:              formData.youtube_channel,
        behance_dribbble:             formData.behance_dribbble,
        agency_showreel:              formData.agency_showreel,
        other_link:                   formData.other_link,
        billing_details:              { ...billing, registered_company: formData.registered_name },
        payment_gateway:              gateways,
        company_statistics:           statistics,
        outline: { work_with_us: reasons, execution_process: phases.map(p => ({ title: p.name, description: p.description })) },
        user: {
          email:       formData.contact_person_email,
          designation: formData.contact_person_designation,
          mobile:      formData.contact_person_phone?.replace(/\D/g, '').slice(-10),
          full_name:   formData.contact_person,
        },
        user_type: 'cast',
      });
      toast.success('Settings saved successfully!');
      invalidateProfileCache();
      if (isInitialSetup && onComplete) {
      console.log('✅ Calling onComplete');
      onComplete();
      return; // Don't redirect, let parent handle navigation
    }
      if (nextRoute) {
        router.replace(nextRoute);
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to save');
    } finally {
      setIsSaving(false);
    }
  };

  // ─── image upload
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';
    if (file.size > 2 * 1024 * 1024) { toast.error('Max 2MB'); return; }
    if (!file.type.startsWith('image/')) { toast.error('Images only'); return; }

    const previewUrl = URL.createObjectURL(file);
    setFormData(prev => ({ ...prev, image: previewUrl }));
    try {
      setIsUploadingImage(true);
      const serverUrl = await userAccountAPI.uploadImage(file);
      setFormData(prev => ({ ...prev, image: serverUrl || previewUrl }));
      toast.success('Logo uploaded!');
    } catch (err) {
      setFormData(prev => ({ ...prev, image: null }));
      toast.error(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setIsUploadingImage(false);
      URL.revokeObjectURL(previewUrl);
    }
  };

  const handleRemoveLogo = async () => {
    setIsUploadingImage(true);
    setFormData(prev => ({ ...prev, image: null }));
    try {
      await userAccountAPI.clearImage();
      toast.success('Logo removed successfully.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to remove logo');
    } finally {
      setIsUploadingImage(false);
    }
  };

  // ─────────────────────────────────────────────
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-[#007FFF] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-zinc-500 text-sm">Loading settings…</p>
        </div>
      </div>
    );
  }

  // ─────────────────────────────────────────────
  // RENDER
  // ─────────────────────────────────────────────
  return (
    <div className="space-y-6 pb-24 p-4 md:p-6">

      {/* ── Header ─────────────────────────── */}
      <div className="flex flex-col gap-2 bg-white border border-zinc-200 shadow-sm rounded-xl p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-3xl font-bold tracking-tight text-zinc-900">Agency Settings</h1>
            <p className="text-sm text-zinc-500">Manage your agency profile, security preferences, and operational configurations.</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => window.location.reload()}
              className="h-9 px-4 py-2 rounded-xl border border-zinc-200 text-zinc-700 text-sm font-medium hover:bg-zinc-50 transition-colors shadow-sm"
            >Cancel</button>
            <button
              onClick={handleSave}
              disabled={isSaving}
              className="h-9 px-5 py-2 bg-[#007FFF] hover:bg-[#0066CC] text-white rounded-xl text-sm font-medium shadow-sm disabled:opacity-50 flex items-center gap-2 transition-colors"
            >
              {isSaving ? <><Loader2 className="w-4 h-4 animate-spin" /> Saving…</> : 'Save Changes'}
            </button>
          </div>
        </div>
      </div>

      {/* ── Tab Bar ────────────────────────── */}
      <div className="bg-white border border-zinc-200 shadow-sm rounded-xl overflow-hidden">
        <div className="flex overflow-x-auto border-b border-zinc-200">
          {TABS.map(t => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={cn(
                'whitespace-nowrap px-5 py-3 text-sm font-medium transition-colors border-b-2',
                activeTab === t.id
                  ? 'border-[#007FFF] text-[#007FFF] bg-transparent shadow-none'
                  : 'border-transparent text-zinc-500 hover:text-zinc-800'
              )}
            >{t.label}</button>
          ))}
        </div>

        {/* ── Tab Content ──────────────────── */}
        <div className="p-6 space-y-6">

          {/* ════════════════════════════════════
              PROFILE TAB
              ════════════════════════════════════ */}
          {activeTab === 'profile' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
              {/* left */}
              <div className="lg:col-span-2 space-y-6">

                {/* Company Profile & Address */}
                <SectionCard title="Company Profile & Address" sub="Primary details about your agency identity and registered location.">
                  <Field label="Register Company Name as per Government">
                    <input 
                      value={formData.registered_name || ''} 
                      onChange={e => set('registered_name', e.target.value)} 
                      className="w-full h-9 px-3 text-sm rounded-xl border border-zinc-200 bg-transparent shadow-sm transition-colors placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#007FFF] disabled:cursor-not-allowed disabled:opacity-50" 
                    />
                  </Field>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="md:col-span-2">
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="block text-sm font-medium text-zinc-700">Brand / Company Name people have to see</label>
                        <label className="flex items-center gap-1.5 cursor-pointer">
                          <input type="checkbox" checked={sameAsRegistered} onChange={e => setSameAsRegistered(e.target.checked)} className="h-3.5 w-3.5 rounded border-zinc-300 accent-zinc-900" />
                          <span className="text-xs text-zinc-500">Same as Registered</span>
                        </label>
                      </div>
                      <input 
                        value={formData.brand_name || ''} 
                        disabled={sameAsRegistered} 
                        onChange={e => set('brand_name', e.target.value)} 
                        className="w-full h-9 px-3 text-sm rounded-xl border border-zinc-200 bg-transparent shadow-sm transition-colors placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#007FFF] disabled:cursor-not-allowed disabled:opacity-50" 
                      />
                    </div>
                    <Field label="Established Year">
                      <input 
                        value={formData.established_year || ''} 
                        onChange={e => set('established_year', e.target.value)} 
                        placeholder="YYYY" 
                        maxLength={4} 
                        className="w-full h-9 px-3 text-sm rounded-xl border border-zinc-200 bg-transparent shadow-sm transition-colors placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#007FFF]" 
                      />
                    </Field>
                  </div>

                  <Field label="About Company Bio">
                    <textarea 
                      value={formData.about_company || ''} 
                      onChange={e => set('about_company', e.target.value)} 
                      placeholder="Describe your agency… in 100 words" 
                      rows={3} 
                      className="w-full px-3 py-2 text-sm rounded-md border border-zinc-200 bg-transparent shadow-sm transition-colors placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#007FFF] resize-none" 
                    />
                  </Field>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Field label="Location / Branch Name">
                      <input 
                        value={formData.location || ''} 
                        onChange={e => set('location', e.target.value)} 
                        placeholder="e.g. Head Office" 
                        className="w-full h-9 px-3 text-sm rounded-xl border border-zinc-200 bg-transparent shadow-sm transition-colors placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#007FFF]" 
                      />
                    </Field>
                    <Field label="City">
                      <input 
                        value={formData.city || ''} 
                        onChange={e => set('city', e.target.value)} 
                        className="w-full h-9 px-3 text-sm rounded-xl border border-zinc-200 bg-transparent shadow-sm transition-colors placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#007FFF]" 
                      />
                    </Field>
                  </div>

                  <Field label="Complete Address">
                    <textarea 
                      value={formData.address || ''} 
                      onChange={e => set('address', e.target.value)} 
                      rows={2} 
                      className="w-full px-3 py-2 text-sm rounded-md border border-zinc-200 bg-transparent shadow-sm transition-colors placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#007FFF] resize-none" 
                    />
                  </Field>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Field label="Pincode">
                      <input 
                        value={formData.pincode || ''} 
                        onChange={e => set('pincode', e.target.value)} 
                        maxLength={6} 
                        className="w-full h-9 px-3 text-sm rounded-xl border border-zinc-200 bg-transparent shadow-sm transition-colors placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#007FFF]" 
                      />
                    </Field>
                    <Field label="State">
                      <input 
                        value={formData.state || ''} 
                        onChange={e => set('state', e.target.value)} 
                        className="w-full h-9 px-3 text-sm rounded-xl border border-zinc-200 bg-transparent shadow-sm transition-colors placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#007FFF]" 
                      />
                    </Field>
                  </div>
                </SectionCard>

                {/* Business Billing Details */}
                <SectionCard title="Business Billing Details" sub="Financial information (GST, PAN, Bank) for invoicing and tax purposes.">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* GST */}
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="block text-sm font-medium text-zinc-700">GST Number</label>
                        <VerifiedBadge verified={billing.is_gst_verified} />
                      </div>
                      <div className="relative">
                        <FileText className="absolute left-3 top-2.5 h-4 w-4 text-zinc-400" />
                        <input
                          value={billing.gst_number}
                          onChange={e => setBillingField('gst_number', e.target.value)}
                          className={cn(
                            'w-full h-9 px-3 pl-9 text-sm rounded-xl border border-zinc-200 shadow-sm transition-colors placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#007FFF]',
                            billing.is_gst_verified ? 'bg-zinc-50/50 text-zinc-500' : 'bg-transparent'
                          )}
                          readOnly={billing.is_gst_verified}
                        />
                      </div>
                    </div>

                    {/* PAN */}
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="block text-sm font-medium text-zinc-700">PAN Number</label>
                        <PendingBadge />
                      </div>
                      <div className="relative">
                        <CreditCard className="absolute left-3 top-2.5 h-4 w-4 text-zinc-400" />
                        <input 
                          value={billing.pan_number} 
                          onChange={e => setBillingField('pan_number', e.target.value)} 
                          className="w-full h-9 px-3 pl-9 pr-24 text-sm rounded-xl border border-zinc-200 bg-transparent shadow-sm transition-colors placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#007FFF]" 
                        />
                        <button className="absolute right-1 top-1 bottom-1 px-3 text-xs font-semibold text-[#007FFF] hover:text-[#0066CC]">Verify Now</button>
                      </div>
                    </div>

                    {/* TAN */}
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="block text-sm font-medium text-zinc-700">TAN Number</label>
                        <VerifiedBadge verified={billing.is_tan_verified} />
                      </div>
                      <input 
                        value={billing.tan_number} 
                        onChange={e => setBillingField('tan_number', e.target.value)} 
                        className={cn(
                          'w-full h-9 px-3 text-sm rounded-xl border border-zinc-200 shadow-sm transition-colors placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#007FFF]',
                          billing.is_tan_verified ? 'bg-zinc-50/50 text-zinc-500' : 'bg-transparent'
                        )} 
                        readOnly={billing.is_tan_verified} 
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Field label="TDS Deduction Applicable?">
                      <select 
                        value={billing.tds_type} 
                        onChange={e => setBillingField('tds_type', e.target.value)} 
                        className="w-full h-9 px-3 text-sm rounded-xl border border-zinc-200 bg-white shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#007FFF]"
                      >
                        <option value="yes">Yes – Standard TDS</option>
                        <option value="no">No</option>
                      </select>
                    </Field>
                    <Field label="Business Type">
                      <select 
                        value={billing.business_type} 
                        onChange={e => setBillingField('business_type', e.target.value)} 
                        className="w-full h-9 px-3 text-sm rounded-xl border border-zinc-200 bg-white shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#007FFF]"
                      >
                        <option value="individual">Individual / Freelancer</option>
                        <option value="sole_proprietorship">Sole Proprietorship</option>
                        <option value="partnership">Partnership</option>
                        <option value="llp">LLP</option>
                        <option value="private_limited">Private Limited</option>
                      </select>
                    </Field>
                  </div>

                  <Field label="Bank Name">
                    <input 
                      value={billing.bank_name} 
                      onChange={e => setBillingField('bank_name', e.target.value)} 
                      className="w-full h-9 px-3 text-sm rounded-xl border border-zinc-200 bg-transparent shadow-sm transition-colors placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#007FFF]" 
                    />
                  </Field>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Field label="Account Number">
                      <input 
                        value={billing.account_number} 
                        onChange={e => setBillingField('account_number', e.target.value)} 
                        className="w-full h-9 px-3 text-sm rounded-xl border border-zinc-200 bg-transparent shadow-sm transition-colors placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#007FFF]" 
                      />
                    </Field>
                    <Field label="IFSC Code">
                      <input 
                        value={billing.ifsc_code} 
                        onChange={e => setBillingField('ifsc_code', e.target.value)} 
                        className="w-full h-9 px-3 text-sm rounded-xl border border-zinc-200 bg-transparent shadow-sm transition-colors placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#007FFF]" 
                      />
                    </Field>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Field label="Account Type">
                      <select 
                        value={billing.account_type} 
                        onChange={e => setBillingField('account_type', e.target.value)} 
                        className="w-full h-9 px-3 text-sm rounded-xl border border-zinc-200 bg-white shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#007FFF]"
                      >
                        <option value="current_account">Current Account</option>
                        <option value="savings_account">Savings Account</option>
                        <option value="overdraft">Over Draft</option>
                        <option value="od">Overdraft</option>
                      </select>
                    </Field>
                    <Field label="Bank Branch">
                      <input 
                        value={billing.bank_branch} 
                        onChange={e => setBillingField('bank_branch', e.target.value)} 
                        className="w-full h-9 px-3 text-sm rounded-xl border border-zinc-200 bg-transparent shadow-sm transition-colors placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#007FFF]" 
                      />
                    </Field>
                  </div>

                  <Field label="Billing Address">
                    <textarea 
                      value={billing.address} 
                      onChange={e => setBillingField('address', e.target.value)} 
                      rows={2} 
                      className="w-full px-3 py-2 text-sm rounded-md border border-zinc-200 bg-transparent shadow-sm transition-colors placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#007FFF] resize-none" 
                    />
                  </Field>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Field label="Pincode">
                      <input 
                        value={billing.pincode} 
                        onChange={e => setBillingField('pincode', e.target.value)} 
                        className="w-full h-9 px-3 text-sm rounded-xl border border-zinc-200 bg-transparent shadow-sm transition-colors placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#007FFF]" 
                      />
                    </Field>
                    <Field label="City">
                      <input 
                        value={billing.city} 
                        onChange={e => setBillingField('city', e.target.value)} 
                        className="w-full h-9 px-3 text-sm rounded-xl border border-zinc-200 bg-transparent shadow-sm transition-colors placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#007FFF]" 
                      />
                    </Field>
                    <Field label="State">
                      <input 
                        value={billing.state} 
                        onChange={e => setBillingField('state', e.target.value)} 
                        className="w-full h-9 px-3 text-sm rounded-xl border border-zinc-200 bg-transparent shadow-sm transition-colors placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#007FFF]" 
                      />
                    </Field>
                  </div>

                  {/* Digital Payments */}
                  <div className="pt-5 mt-2 border-t border-zinc-100">
                    <p className="text-sm font-medium text-zinc-900 mb-0.5">Digital Payments</p>
                    <p className="text-xs text-zinc-500 mb-4">Configure your UPI, QR code, and Payment Gateways</p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      <Field label="UPI ID">
                        <input 
                          value={billing.upi_id} 
                          onChange={e => setBillingField('upi_id', e.target.value)} 
                          placeholder="business@hdfcbank" 
                          className="w-full h-9 px-3 text-sm rounded-xl border border-zinc-200 bg-transparent shadow-sm transition-colors placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#007FFF]" 
                        />
                      </Field>
                      <Field label="Payment QR Code">
                        <div className="flex items-center justify-between rounded-xl border border-zinc-200 bg-white p-1 pl-3 h-9">
                          <div className="flex items-center gap-2">
                            <div className="flex h-6 w-6 items-center justify-center rounded bg-zinc-100">
                              <Smartphone className="h-4 w-4 text-zinc-400" />
                            </div>
                            <span className="text-sm font-medium text-zinc-700">Upload QR Image</span>
                          </div>
                          <button className="h-7 px-3 border border-zinc-200 bg-zinc-50 text-xs font-medium text-zinc-700 rounded-md hover:bg-zinc-100">Browse</button>
                        </div>
                      </Field>
                    </div>

                    {/* Payment Gateways list */}
                    <div className="flex items-center justify-between mb-3">
                      <label className="block text-sm font-medium text-zinc-700">Payment Gateways</label>
                      <button 
                        onClick={() => setGateways(g => [...g, { name: 'razorpay', payment_link: '' }])} 
                        className="text-xs font-medium text-indigo-600 hover:text-indigo-700 flex items-center gap-1"
                      >
                        <Plus className="h-3.5 w-3.5" /> Add Gateway
                      </button>
                    </div>
                    <div className="space-y-2">
                      {gateways.map((gw, i) => (
                        <div key={i} className="p-3 bg-zinc-50/50 rounded-xl border border-zinc-200">
                          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
                            <div className="md:col-span-4">
                              <label className="block text-xs text-zinc-500 mb-1">Provider</label>
                              <select 
                                value={gw.name} 
                                onChange={e => { const g = [...gateways]; g[i].name = e.target.value; setGateways(g); }} 
                                className="w-full h-9 px-3 text-sm rounded-xl border border-zinc-200 bg-white shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#007FFF]"
                              >
                                <option value="razorpay">Razorpay</option>
                                <option value="payu">PayU</option>
                                <option value="paypal">Paypal</option>
                                <option value="stripe">Stripe</option>
                                <option value="other">Other / Custom Link</option>
                              </select>
                            </div>
                            <div className="md:col-span-7">
                              <label className="block text-xs text-zinc-500 mb-1">Payment Link / ID</label>
                              <div className="relative">
                                <ExternalLink className="absolute left-3 top-2.5 h-4 w-4 text-zinc-400" />
                                <input 
                                  value={gw.payment_link} 
                                  onChange={e => { const g = [...gateways]; g[i].payment_link = e.target.value; setGateways(g); }} 
                                  className="w-full h-9 px-3 pl-9 text-sm rounded-xl border border-zinc-200 bg-transparent shadow-sm transition-colors placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#007FFF]" 
                                />
                              </div>
                            </div>
                            <div className="md:col-span-1 flex justify-end">
                              <button 
                                onClick={() => setGateways(g => g.filter((_, idx) => idx !== i))} 
                                className="h-8 w-8 p-1.5 text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Badges */}
                  <div className="pt-5 mt-2 border-t border-zinc-100">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <BadgeToggle
                        title="Registered Entity"
                        desc='Display "REGISTERED ENTITY" badge'
                        checked={billing.is_registered}
                        onToggle={v => setBillingField('is_registered', v)}
                        color="indigo"
                      />
                      <BadgeToggle
                        title="Digital Invoice Ready"
                        desc='Display "DIGITAL INVOICE READY" badge'
                        checked={billing.is_digital_invoice}
                        onToggle={v => setBillingField('is_digital_invoice', v)}
                        color="violet"
                      />
                    </div>
                  </div>
                </SectionCard>

                {/* Contact Information */}
                <SectionCard title="Contact Information" sub="How clients and partners can reach you.">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Field label="Contact Person Name">
                      <input 
                        value={formData.contact_person || ''} 
                        onChange={e => set('contact_person', e.target.value)} 
                        className="w-full h-9 px-3 text-sm rounded-xl border border-zinc-200 bg-transparent shadow-sm transition-colors placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#007FFF]" 
                      />
                    </Field>
                    <Field label="Designation">
                      <input 
                        value={formData.contact_person_designation || ''} 
                        onChange={e => set('contact_person_designation', e.target.value)} 
                        className="w-full h-9 px-3 text-sm rounded-xl border border-zinc-200 bg-transparent shadow-sm transition-colors placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#007FFF]" 
                      />
                    </Field>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Field label="Email Address">
                      <div className="relative">
                        <Mail className="absolute left-3 top-2.5 h-4 w-4 text-zinc-400" />
                        <input 
                          type="email" 
                          value={formData.contact_person_email || ''} 
                          onChange={e => set('contact_person_email', e.target.value)} 
                          className="w-full h-9 px-3 pl-9 text-sm rounded-xl border border-zinc-200 bg-transparent shadow-sm transition-colors placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#007FFF]" 
                        />
                      </div>
                    </Field>
                    <Field label="Phone Number">
                      <div className="relative">
                        <Phone className="absolute left-3 top-2.5 h-4 w-4 text-zinc-400" />
                        <input 
                          type="tel" 
                          value={formData.contact_person_phone || ''} 
                          onChange={e => set('contact_person_phone', e.target.value)} 
                          className="w-full h-9 px-3 pl-9 text-sm rounded-xl border border-zinc-200 bg-transparent shadow-sm transition-colors placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#007FFF]" 
                        />
                      </div>
                    </Field>
                  </div>
                </SectionCard>
              </div>

              {/* right – sticky sidebar */}
              <div className="lg:col-span-1">
                <div className="sticky top-6 space-y-6">
                  {/* Agency Logo */}
                  <div className="bg-white border border-zinc-200 shadow-sm rounded-2xl p-6">
                    <h3 className="font-semibold text-zinc-900 mb-0.5">Agency Logo</h3>
                    <p className="text-xs text-zinc-500 mb-4">Visible on invoices and reports.</p>

                    <div className="relative group">
                      <div className="w-32 h-32 mx-auto rounded-full border border-zinc-200 shadow-sm overflow-hidden bg-zinc-100 flex items-center justify-center">
                        {isUploadingImage ? (
                          <Loader2 className="w-8 h-8 text-[#007FFF] animate-spin" />
                        ) : formData.image ? (
                          <img src={formData.image} alt="Logo" className="w-full h-full object-cover" />
                        ) : (
                          <span className="text-2xl font-semibold text-zinc-300">AD</span>
                        )}
                      </div>
                      <button 
                        onClick={() => fileInputRef.current?.click()} 
                        className="absolute bottom-1 right-10 w-8 h-8 bg-[#007FFF] text-white rounded-full flex items-center justify-center hover:bg-[#0066CC] shadow ring-2 ring-white transition-colors"
                      >
                        <Camera className="w-4 h-4" />
                      </button>
                    </div>

                    <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                    <div className="flex gap-2 mt-4">
                      <button 
                        onClick={() => fileInputRef.current?.click()} 
                        className="flex-1 h-9 flex items-center justify-center gap-1.5 px-3 py-2 border border-zinc-200 rounded-xl text-xs font-medium text-zinc-700 hover:bg-zinc-50 shadow-sm transition-colors"
                      >
                        <Edit2 className="h-3.5 w-3.5" /> Upload
                      </button>
                      <button 
                        onClick={handleRemoveLogo} 
                        className="flex-1 h-9 flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50 rounded-xl transition-colors"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Remove
                      </button>
                    </div>
                    <p className="text-center text-[11px] text-zinc-500 mt-3">400×400px · Max 2 MB · JPG/PNG</p>
                  </div>

                  {/* Profile Completion */}
                  <div className="bg-white border border-zinc-200 shadow-sm rounded-2xl p-6">
                    <h3 className="font-semibold text-zinc-900 mb-4">Profile Completion</h3>
                    <div className="flex justify-between text-sm mb-1.5">
                      <span className="text-zinc-500">Overall Progress</span>
                      <span className="font-medium text-[#007FFF]">{completionPercentage}%</span>
                    </div>
                    <div className="h-2 w-full bg-zinc-100 rounded-full overflow-hidden mb-5">
                      <div className="h-full bg-[#007FFF] rounded-full transition-all duration-500" style={{ width: `${completionPercentage}%` }} />
                    </div>
                    <div className="space-y-3.5">
                      <CompletionRow label="Basic Info"       done={!!(formData.registered_name && formData.city && formData.address)} />
                      <CompletionRow label="Billing Details"  done={!!(billing.gst_number)} />
                      <CompletionRow label="Contact Info"     done={!!(formData.contact_person_email && formData.contact_person_phone)} />
                      <CompletionRow label="Agency Portfolio" done={!!(formData.website || formData.behance_dribbble)} pending />
                      <CompletionRow label="Team Members"     done={false} pending />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ════════════════════════════════════
              OUTLINE TAB
              ════════════════════════════════════ */}
          {activeTab === 'outline' && (
            <div className="space-y-6">

              {/* Why Work With Us */}
              <SectionCard title="Why Work With Us?" sub="Highlight your agency's unique value propositions">
                <div className="space-y-3">
                  {reasons.map((r, i) => (
                    <div key={i} className="flex items-start gap-3 p-3 rounded-xl border border-zinc-200 bg-white shadow-sm">
                      <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-xs font-semibold text-zinc-600 mb-1">Title</label>
                          <input 
                            value={r.title} 
                            onChange={e => { const arr = [...reasons]; arr[i].title = e.target.value; setReasons(arr); }} 
                            placeholder="Brief title" 
                            className="w-full h-9 px-3 text-sm rounded-xl border border-zinc-200 bg-transparent shadow-sm transition-colors placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#007FFF]" 
                          />
                        </div>
                        <div className="md:col-span-2">
                          <label className="block text-xs font-semibold text-zinc-600 mb-1">Description</label>
                          <textarea 
                            value={r.description} 
                            onChange={e => { const arr = [...reasons]; arr[i].description = e.target.value; setReasons(arr); }} 
                            placeholder="Enter description…" 
                            rows={2} 
                            className="w-full px-3 py-2 text-sm rounded-md border border-zinc-200 bg-transparent shadow-sm transition-colors placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#007FFF] resize-none" 
                          />
                        </div>
                      </div>
                      <button 
                        onClick={() => setReasons(reasons.filter((_, idx) => idx !== i))} 
                        className="mt-1 h-8 w-8 p-1.5 text-zinc-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
                <button 
                  onClick={() => setReasons(r => [...r, { title: '', description: '' }])} 
                  className="w-full mt-3 border-2 border-dashed border-zinc-200 hover:border-indigo-300 hover:bg-indigo-50 text-zinc-500 hover:text-indigo-600 rounded-xl h-11 text-sm font-medium flex items-center justify-center gap-2 transition-colors"
                >
                  <Plus className="h-4 w-4" /> Add New Reason
                </button>
              </SectionCard>

              {/* Our Execution Process */}
              <SectionCard title="Our Execution Process" sub="End-to-end campaign management workflow">
                <div className="space-y-3">
                  {phases.map((p, i) => (
                    <div key={i} className="flex items-start gap-3 p-3 rounded-xl border border-zinc-200 bg-zinc-50/30 shadow-sm">
                      <div className="pt-2">
                        <div className="h-6 w-6 rounded-full bg-zinc-200 flex items-center justify-center text-[10px] font-bold text-zinc-600">{String(i + 1).padStart(2, '0')}</div>
                      </div>
                      <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs text-zinc-500 mb-1">Phase Name</label>
                          <input 
                            value={p.name} 
                            onChange={e => { const arr = [...phases]; arr[i].name = e.target.value; setPhases(arr); }} 
                            className="w-full h-9 px-3 text-sm rounded-xl border border-zinc-200 bg-white shadow-sm transition-colors placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#007FFF]" 
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-zinc-500 mb-1">Description</label>
                          <textarea 
                            value={p.description} 
                            onChange={e => { const arr = [...phases]; arr[i].description = e.target.value; setPhases(arr); }} 
                            rows={2} 
                            className="w-full px-3 py-2 text-sm rounded-md border border-zinc-200 bg-white shadow-sm transition-colors placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#007FFF] resize-none" 
                          />
                        </div>
                      </div>
                      <button 
                        onClick={() => setPhases(phases.filter((_, idx) => idx !== i))} 
                        className="mt-1 h-8 w-8 p-1.5 text-zinc-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
                <button 
                  onClick={() => setPhases(p => [...p, { name: '', description: '' }])} 
                  className="w-full mt-3 border-2 border-dashed border-zinc-200 hover:border-indigo-300 hover:bg-indigo-50 text-zinc-500 hover:text-indigo-600 rounded-xl h-11 text-sm font-medium flex items-center justify-center gap-2 transition-colors"
                >
                  <Plus className="h-4 w-4" /> Add New Phase
                </button>
              </SectionCard>

              {/* Social Media & Online Presence */}
              <SectionCard title="Social Media & Online Presence" sub="Connect your digital footprint to your agency profile.">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[
                    ['website','Company Website','https://youragency.com'],
                    ['linkedin_page','LinkedIn Company Page','LinkedIn profile URL'],
                    ['instagram','Instagram','@username or profile URL'],
                    ['facebook_page','Facebook Page','Page URL'],
                    ['twitter','Twitter / X','@username or profile URL'],
                    ['youtube_channel','YouTube Channel','Channel URL'],
                    ['behance_dribbble','Behance / Dribbble','Portfolio URL'],
                    ['agency_showreel','Agency Showreel','Vimeo or YouTube URL'],
                  ].map(([key, label, placeholder]) => (
                    <Field key={key} label={label}>
                      <input 
                        value={(formData as any)[key] || ''} 
                        onChange={e => set(key, e.target.value)} 
                        placeholder={placeholder} 
                        className="w-full h-9 px-3 text-sm rounded-xl border border-zinc-200 bg-transparent shadow-sm transition-colors placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#007FFF]" 
                      />
                    </Field>
                  ))}
                </div>
                <Field label="Other Links (Clutch, Glassdoor, etc.)">
                  <input 
                    value={formData.other_link || ''} 
                    onChange={e => set('other_link', e.target.value)} 
                    placeholder="Add other relevant URLs…" 
                    className="w-full h-9 px-3 text-sm rounded-xl border border-zinc-200 bg-transparent shadow-sm transition-colors placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#007FFF]" 
                  />
                </Field>
              </SectionCard>

              {/* Company Statistics */}
              <SectionCard title="Company Statistics" sub="Key metrics displayed on your portfolio header">
                <div className="space-y-3">
                  {statistics.map((s, i) => (
                    <div key={i} className="grid grid-cols-[1fr_1fr_auto] gap-4 items-end">
                      <Field label="Label">
                        <select 
                          value={s.id} 
                          onChange={e => { const arr = [...statistics]; arr[i].id = e.target.value; setStatistics(arr); }} 
                          className="w-full h-9 px-3 text-sm rounded-xl border border-zinc-200 bg-white shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#007FFF]"
                        >
                          {statisticOptions.map(opt => <option key={opt.id} value={opt.id}>{opt.name}</option>)}
                        </select>
                      </Field>
                      <Field label="Value">
                        <input 
                          value={s.value} 
                          onChange={e => { const arr = [...statistics]; arr[i].value = e.target.value; setStatistics(arr); }} 
                          className="w-full h-9 px-3 text-sm rounded-xl border border-zinc-200 bg-transparent shadow-sm transition-colors placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#007FFF]" 
                        />
                      </Field>
                      <button 
                        onClick={() => setStatistics(statistics.filter((_, idx) => idx !== i))} 
                        className="mb-0.5 h-8 w-8 p-1.5 text-zinc-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
                <button 
                  onClick={() => setStatistics(s => [...s, { id: statisticOptions[0]?.id ?? '', value: '' }])} 
                  className="w-full mt-3 border-2 border-dashed border-zinc-200 hover:border-indigo-300 hover:bg-indigo-50 text-zinc-500 hover:text-indigo-600 rounded-xl h-11 text-sm font-medium flex items-center justify-center gap-2 transition-colors"
                >
                  <Plus className="h-4 w-4" /> Add New Statistic
                </button>
              </SectionCard>
            </div>
          )}

          {/* ════════════════════════════════════
              TEAM TAB
              ════════════════════════════════════ */}
          {activeTab === 'team' && (
            <div className="space-y-6">

              {/* Team Management (access roles) */}
              <div className="bg-white border border-zinc-200 shadow-sm rounded-2xl p-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5 pb-5 border-b border-zinc-100">
                  <div>
                    <h3 className="font-semibold text-zinc-900">Team Management</h3>
                    <p className="text-xs text-zinc-500 mt-0.5">Manage access and permissions for your agency members.</p>
                  </div>
                  <button className="h-9 px-4 py-2 bg-[#007FFF] hover:bg-[#0066CC] text-white text-sm font-medium rounded-xl flex items-center gap-2 shadow-sm transition-colors">
                    <Plus className="h-4 w-4" /> Invite Member
                  </button>
                </div>
                <div className="space-y-2">
                  {settingsTeam.map(m => (
                    <div key={m.id} className="flex items-center justify-between p-3 rounded-xl border border-zinc-200 bg-white shadow-sm">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full overflow-hidden border border-zinc-200 bg-blue-50 flex items-center justify-center shrink-0">
                          {m.image ? <img src={m.image} alt={m.name} className="w-full h-full object-cover" /> : <span className="text-xs font-semibold text-[#007FFF]">{m.initials}</span>}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-zinc-900">{m.name}</p>
                          <p className="text-xs text-zinc-500">{m.email}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-1.5 mr-2">
                          <div className={cn('h-2 w-2 rounded-full', m.status === 'Active' ? 'bg-[#007FFF]' : 'bg-orange-400')} />
                          <span className="text-xs font-medium text-zinc-600">{m.status}</span>
                        </div>
                        <select 
                          value={m.role} 
                          onChange={e => setSettingsTeam(prev => prev.map(t => t.id === m.id ? { ...t, role: e.target.value } : t))} 
                          className="h-8 w-36 text-xs border border-zinc-200 bg-zinc-50 rounded-md px-2 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#007FFF]"
                        >
                          <option value="owner">Owner</option>
                          <option value="admin">Admin</option>
                          <option value="editor">Editor</option>
                          <option value="viewer">Viewer</option>
                          <option value="finance">Finance Head</option>
                          <option value="media">Media Planner</option>
                          <option value="content">Content</option>
                        </select>
                        <button 
                          onClick={() => setSettingsTeam(prev => prev.filter(t => t.id !== m.id))} 
                          className="h-8 w-8 p-1.5 text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Meet the Team */}
              <div className="bg-white border border-zinc-200 shadow-sm rounded-2xl p-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5 pb-5 border-b border-zinc-100">
                  <div className="flex items-center gap-3">
                    <div className="h-5 w-1 bg-[#007FFF] rounded-full" />
                    <h3 className="font-bold text-lg text-zinc-900">Meet the Team</h3>
                  </div>
                  <button 
                    onClick={() => setIsAddMemberOpen(true)} 
                    className="h-9 px-4 py-2 bg-[#007FFF] hover:bg-[#0066CC] text-white text-sm font-medium rounded-xl flex items-center gap-2 shadow-sm transition-colors"
                  >
                    <Plus className="h-4 w-4" /> Add Member
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                  {teamMembers.map(m => (
                    <div key={m.id} className="group bg-white rounded-2xl border border-zinc-200 overflow-hidden shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 relative">
                      <div className="absolute top-2 right-2 z-10 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1.5">
                        <button 
                          onClick={() => { setCurrentMember(m); setIsEditMemberOpen(true); }} 
                          className="w-8 h-8 bg-white/90 backdrop-blur shadow-sm rounded-full flex items-center justify-center text-zinc-600 hover:text-[#007FFF] transition-colors"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </button>
                        <button 
                          onClick={() => setTeamMembers(prev => prev.filter(t => t.id !== m.id))} 
                          className="w-8 h-8 bg-white/90 backdrop-blur shadow-sm rounded-full flex items-center justify-center text-zinc-600 hover:text-red-600 transition-colors"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <div className="aspect-square overflow-hidden bg-zinc-100">
                        <img src={m.image || ''} alt={m.name} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500" />
                      </div>
                      <div className="p-4 space-y-2">
                        <div className="flex items-center justify-between">
                          <h4 className="font-bold text-sm text-zinc-900 truncate">{m.name}</h4>
                          <span className="text-[10px] font-medium text-zinc-600 bg-zinc-50 border border-zinc-200 rounded-full px-2 py-0.5 shrink-0">{m.experience}</span>
                        </div>
                        <p className="text-xs text-zinc-500 font-medium">{m.role}</p>
                        <div className="pt-2 border-t border-zinc-100 flex items-center justify-between">
                          <span className="text-xs text-zinc-400 font-medium">View Profile</span>
                          <svg className="h-3.5 w-3.5 text-zinc-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m9 18 6-6-6-6"/></svg>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Add Member Modal */}
              {isAddMemberOpen && (
                <Modal onClose={() => setIsAddMemberOpen(false)} title="Add Team Member" sub="Add a new key member to your agency's public profile.">
                  <form onSubmit={e => {
                    e.preventDefault();
                    const fd = new FormData(e.currentTarget);
                    setTeamMembers(prev => [...prev, { id: Date.now(), name: fd.get('name') as string, role: fd.get('role') as string, experience: fd.get('experience') as string, image: 'https://images.unsplash.com/photo-1633332755192-727a05c4013d?w=400&auto=format&fit=crop&q=60' }]);
                    setIsAddMemberOpen(false);
                  }} className="space-y-4">
                    <div className="flex flex-col items-center">
                      <div className="w-20 h-20 rounded-full bg-zinc-50 border-2 border-dashed border-zinc-300 flex items-center justify-center">
                        <svg className="w-7 h-7 text-zinc-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/></svg>
                      </div>
                      <span className="text-xs text-zinc-500 mt-2">Upload Photo</span>
                    </div>
                    <Field label="Full Name">
                      <input 
                        name="name" 
                        placeholder="e.g. Sarah Connor" 
                        required 
                        className="w-full h-9 px-3 text-sm rounded-xl border border-zinc-200 bg-transparent shadow-sm transition-colors placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#007FFF]" 
                      />
                    </Field>
                    <Field label="Role / Designation">
                      <input 
                        name="role" 
                        placeholder="e.g. Senior Producer" 
                        required 
                        className="w-full h-9 px-3 text-sm rounded-xl border border-zinc-200 bg-transparent shadow-sm transition-colors placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#007FFF]" 
                      />
                    </Field>
                    <Field label="Experience">
                      <input 
                        name="experience" 
                        placeholder="e.g. 5+ Years" 
                        required 
                        className="w-full h-9 px-3 text-sm rounded-xl border border-zinc-200 bg-transparent shadow-sm transition-colors placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#007FFF]" 
                      />
                    </Field>
                    <button 
                      type="submit" 
                      className="w-full h-9 py-2.5 bg-[#007FFF] hover:bg-[#0066CC] text-white rounded-xl text-sm font-medium shadow-sm transition-colors"
                    >
                      Add Member
                    </button>
                  </form>
                </Modal>
              )}

              {/* Edit Member Modal */}
              {isEditMemberOpen && currentMember && (
                <Modal onClose={() => { setIsEditMemberOpen(false); setCurrentMember(null); }} title="Edit Team Member" sub={`Update details for ${currentMember.name}.`}>
                  <form onSubmit={e => {
                    e.preventDefault();
                    const fd = new FormData(e.currentTarget);
                    setTeamMembers(prev => prev.map(m => m.id === currentMember.id ? { ...m, name: fd.get('name') as string, role: fd.get('role') as string, experience: fd.get('experience') as string } : m));
                    setIsEditMemberOpen(false);
                    setCurrentMember(null);
                  }} className="space-y-4">
                    <Field label="Full Name">
                      <input 
                        name="name" 
                        defaultValue={currentMember.name} 
                        required 
                        className="w-full h-9 px-3 text-sm rounded-xl border border-zinc-200 bg-transparent shadow-sm transition-colors placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#007FFF]" 
                      />
                    </Field>
                    <Field label="Role / Designation">
                      <input 
                        name="role" 
                        defaultValue={currentMember.role} 
                        required 
                        className="w-full h-9 px-3 text-sm rounded-xl border border-zinc-200 bg-transparent shadow-sm transition-colors placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#007FFF]" 
                      />
                    </Field>
                    <Field label="Experience">
                      <input 
                        name="experience" 
                        defaultValue={currentMember.experience} 
                        required 
                        className="w-full h-9 px-3 text-sm rounded-xl border border-zinc-200 bg-transparent shadow-sm transition-colors placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#007FFF]" 
                      />
                    </Field>
                    <button 
                      type="submit" 
                      className="w-full h-9 py-2.5 bg-[#007FFF] hover:bg-[#0066CC] text-white rounded-xl text-sm font-medium shadow-sm transition-colors"
                    >
                      Save Changes
                    </button>
                  </form>
                </Modal>
              )}
            </div>
          )}

          {/* ════════════════════════════════════
              BILLING TAB
              ════════════════════════════════════ */}
          {activeTab === 'billing' && (
            <div className="space-y-6">
              {/* Subscription card */}
              <div className="bg-white border border-zinc-200 shadow-sm rounded-2xl overflow-hidden">
                <div className="bg-zinc-50/40 border-b border-zinc-100 p-6 flex justify-between items-start">
                  <div>
                    <h3 className="text-lg font-semibold text-zinc-900">Subscription Status</h3>
                    <p className="text-sm text-zinc-500 mt-0.5">Manage your billing cycle and plan preferences</p>
                  </div>
                  <span className="bg-blue-50 text-blue-700 border border-blue-200 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider">Active</span>
                </div>
                <div className="flex flex-col md:flex-row divide-y md:divide-y-0 md:divide-x divide-zinc-100">
                  <div className="p-6 flex-1">
                    <p className="text-xs font-bold text-zinc-400 uppercase tracking-widest mb-2">Current Plan</p>
                    <div className="flex items-baseline gap-3">
                      <h2 className="text-4xl font-bold text-zinc-900">Pro</h2>
                      <span className="text-2xl text-zinc-300">|</span>
                      <span className="text-xl font-semibold text-zinc-900">₹2,499<span className="text-sm text-zinc-500 font-normal ml-1">/mo</span></span>
                    </div>
                    <div className="flex items-center gap-2 mt-4 text-sm text-zinc-600 bg-blue-50/50 w-fit px-3 py-1.5 rounded-md border border-blue-100/50">
                      <FileText className="w-4 h-4 text-blue-500" />
                      Next invoice: <span className="font-semibold text-zinc-900 ml-1">Dec 1, 2025</span>
                    </div>
                    <div className="flex gap-3 mt-5">
                      <button className="h-9 px-5 py-2 bg-zinc-900 hover:bg-zinc-800 text-white text-sm font-medium rounded-xl shadow-sm transition-colors">Upgrade Plan</button>
                      <button className="h-9 px-5 py-2 border border-zinc-200 text-zinc-600 text-sm font-medium rounded-xl hover:bg-zinc-50 shadow-sm transition-colors">Download Invoice</button>
                    </div>
                  </div>
                  <div className="p-6 w-full md:w-[42%] bg-zinc-50/50">
                    <div className="flex items-center justify-between mb-3">
                      <p className="text-sm font-semibold text-zinc-900">Pro Features</p>
                      <button className="text-xs font-medium text-blue-600 hover:text-blue-700">View all features</button>
                    </div>
                    <ul className="space-y-2.5">
                      {['Unlimited Projects & Teams','Priority 24/7 Support','Advanced Analytics Dashboard','Custom User Roles & Permissions','GST Compliant Invoicing'].map((b, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-zinc-600">
                          <div className="mt-0.5 w-4 h-4 rounded-full bg-zinc-900 flex items-center justify-center shrink-0"><CheckCircle2 className="w-2.5 h-2.5 text-white" /></div>
                          {b}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {/* Payment Methods */}
              <div className="bg-white border border-zinc-200 shadow-sm rounded-2xl p-6">
                <div className="flex items-center justify-between mb-5">
                  <h3 className="font-semibold text-zinc-900">Payment Methods</h3>
                  <button className="h-8 px-3 py-1.5 border border-zinc-200 text-zinc-600 text-xs font-medium rounded-xl flex items-center gap-1.5 hover:bg-zinc-50 shadow-sm transition-colors">
                    <Plus className="h-3.5 w-3.5" /> Add New
                  </button>
                </div>
                <div className="space-y-3">
                  {[{ name: 'Visa •••• 4242', sub: 'Expires 12/25', isDefault: true },{ name: 'UPI', sub: 'jane@upi', isDefault: false }].map((pm, i) => (
                    <div key={i} className="flex items-center justify-between p-4 rounded-xl border border-zinc-100 bg-white shadow-sm">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-14 bg-zinc-100 rounded flex items-center justify-center"><CreditCard className="h-5 w-5 text-zinc-600" /></div>
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="font-medium text-zinc-900 text-sm">{pm.name}</p>
                            {pm.isDefault && <span className="bg-blue-50 text-blue-700 border border-blue-100 text-[10px] font-semibold px-2 py-0.5 rounded-full">Default</span>}
                          </div>
                          <p className="text-xs text-zinc-500">{pm.sub}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {!pm.isDefault && <button className="text-xs text-zinc-600 hover:text-zinc-900 font-medium">Set as Default</button>}
                        <button className="text-xs text-red-600 hover:text-red-700 font-medium">Remove</button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Transaction History */}
              <div className="bg-white border border-zinc-200 shadow-sm rounded-2xl p-6">
                <h3 className="font-semibold text-zinc-900 mb-4">Transaction History</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead><tr className="border-b border-zinc-100 text-left text-zinc-500 text-xs font-medium">
                      <th className="pb-3">Date</th><th className="pb-3">Description</th><th className="pb-3">Amount</th><th className="pb-3">Status</th><th className="pb-3 text-right">Invoice</th>
                    </tr></thead>
                    <tbody>
                      {[['Nov 1, 2025','Pro Plan – Monthly','₹2,499'],['Oct 1, 2025','Pro Plan – Monthly','₹2,499'],['Sep 1, 2025','Pro Plan – Monthly','₹2,499'],['Aug 1, 2025','Pro Plan – Monthly','₹2,499']].map((row, i) => (
                        <tr key={i} className="border-b border-zinc-50">
                          <td className="py-3 font-medium text-zinc-900">{row[0]}</td>
                          <td className="py-3 text-zinc-600">{row[1]}</td>
                          <td className="py-3 text-zinc-600">{row[2]}</td>
                          <td className="py-3"><span className="bg-blue-50 text-blue-600 text-[11px] font-semibold px-2 py-0.5 rounded-full">Paid</span></td>
                          <td className="py-3 text-right"><button className="text-xs text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1 ml-auto"><Download className="h-3 w-3" /> Download</button></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ════════════════════════════════════
              SECURITY TAB
              ════════════════════════════════════ */}
          {activeTab === 'security' && (
            <div className="space-y-6 max-w-3xl">
              {/* Contact Verification */}
              <SectionCard title="Contact Verification" sub="Manage your verified email and phone number.">
                <div className="space-y-4">
                  <div className="flex gap-3 items-end">
                    <Field label="Email Address" className="flex-1">
                      <input 
                        defaultValue="jane.doe@example.com" 
                        className="w-full h-9 px-3 text-sm rounded-xl border border-zinc-200 bg-transparent shadow-sm transition-colors placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#007FFF]" 
                      />
                    </Field>
                    <button className="h-9 px-4 bg-[#007FFF] hover:bg-[#0066CC] text-white text-sm font-medium rounded-xl shrink-0 shadow-sm transition-colors">Send OTP</button>
                  </div>
                  <div className="flex gap-3 items-end">
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="block text-sm font-medium text-zinc-700">Phone Number</label>
                        <span className="flex items-center gap-1 text-[10px] font-medium text-[#007FFF] bg-blue-50 px-2 py-0.5 rounded-full ring-1 ring-blue-100">
                          <CheckCircle2 className="h-3 w-3" /> Verified
                        </span>
                      </div>
                      <input 
                        defaultValue="+1 (555) 123-4567" 
                        className="w-full h-9 px-3 text-sm rounded-xl border border-zinc-200 bg-transparent shadow-sm transition-colors placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#007FFF]" 
                      />
                    </div>
                    <button className="h-9 px-4 border border-zinc-200 text-zinc-700 text-sm font-medium rounded-xl hover:bg-zinc-50 shrink-0 shadow-sm transition-colors">Change</button>
                  </div>
                  <div className="flex gap-3 items-end">
                    <Field label="WhatsApp Number" className="flex-1">
                      <input 
                        placeholder="+1 (555) 987-6543" 
                        className="w-full h-9 px-3 text-sm rounded-xl border border-zinc-200 bg-transparent shadow-sm transition-colors placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#007FFF]" 
                      />
                    </Field>
                    <button className="h-9 px-4 bg-[#25D366] hover:bg-[#128C7E] text-white text-sm font-medium rounded-xl shrink-0 shadow-sm transition-colors">Verify Now</button>
                  </div>
                </div>
              </SectionCard>

              {/* Change Password */}
              <SectionCard title="Change Password" sub="Update your password associated with this account.">
                <Field label="Current Password">
                  <input 
                    type="password" 
                    placeholder="Enter current password" 
                    className="w-full h-9 px-3 text-sm rounded-xl border border-zinc-200 bg-transparent shadow-sm transition-colors placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#007FFF]" 
                  />
                </Field>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Field label="New Password">
                    <input 
                      type="password" 
                      placeholder="Enter new password" 
                      className="w-full h-9 px-3 text-sm rounded-xl border border-zinc-200 bg-transparent shadow-sm transition-colors placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#007FFF]" 
                    />
                  </Field>
                  <Field label="Confirm New Password">
                    <input 
                      type="password" 
                      placeholder="Confirm new password" 
                      className="w-full h-9 px-3 text-sm rounded-xl border border-zinc-200 bg-transparent shadow-sm transition-colors placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#007FFF]" 
                    />
                  </Field>
                </div>
                <div className="flex justify-end">
                  <button className="h-9 px-5 py-2 bg-[#007FFF] hover:bg-[#0066CC] text-white text-sm font-medium rounded-xl shadow-sm transition-colors">Update Password</button>
                </div>
              </SectionCard>

              {/* 2FA */}
              <SectionCard title="2-Step Verification" sub="Add an extra layer of security to your account.">
                <div className="divide-y divide-zinc-100">
                  {[
                    { icon: Shield, label: 'Google Authenticator', sub: 'Use an authenticator app to generate one-time codes.', action: <button className="h-8 px-3 py-1 border border-zinc-200 text-xs font-medium rounded-md hover:bg-zinc-50 transition-colors">Setup</button> },
                    { icon: Smartphone, label: 'SMS / Text Message', sub: 'Receive a code via SMS to your verified phone number.', action: <ToggleSwitch /> },
                    { icon: Mail, label: 'Email Verification', sub: 'Receive a code via email to your verified address.', action: <ToggleSwitch /> },
                  ].map((item, i) => {
                    const Icon = item.icon;
                    return (
                      <div key={i} className="flex items-center justify-between py-4">
                        <div className="flex items-start gap-3">
                          <Icon className="h-5 w-5 text-zinc-500 mt-0.5" />
                          <div>
                            <p className="text-sm font-medium text-zinc-900">{item.label}</p>
                            <p className="text-xs text-zinc-500">{item.sub}</p>
                          </div>
                        </div>
                        {item.action}
                      </div>
                    );
                  })}
                </div>
              </SectionCard>

              {/* Active Sessions */}
              <SectionCard title="Active Sessions" sub="Manage devices logged into your account.">
                <div className="space-y-3">
                  {[
                    { device: 'MacBook Pro 16"', browser: 'Chrome • Hyderabad, IN • 192.168.1.4', isCurrent: true },
                    { device: 'iPhone 15 Pro',   browser: 'Safari • Bangalore, IN • Last active: 2h ago', isCurrent: false },
                    { device: 'Windows PC',      browser: 'Chrome • Delhi, IN • Last active: 5h ago', isCurrent: false },
                    { device: 'iPad Air',        browser: 'Safari • Mumbai, IN • Last active: 22 Jan, 2026', isCurrent: false },
                  ].map((s, i) => (
                    <div key={i} className={cn('flex items-center justify-between p-4 rounded-xl border shadow-sm', s.isCurrent ? 'border-[#007FFF]/20 bg-[#007FFF]/5' : 'border-zinc-200 bg-white')}>
                      <div className="flex items-start gap-3">
                        <svg className={cn('h-5 w-5 mt-0.5', s.isCurrent ? 'text-[#007FFF]' : 'text-zinc-500')} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 16V7a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v9m16 0H4m16 0 1.28 2.55a1 1 0 0 1-.9 1.45H3.62a1 1 0 0 1-.9-1.45L4 16"/></svg>
                        <div>
                          <p className="text-sm font-medium text-zinc-900">{s.device}</p>
                          <p className="text-xs text-zinc-500">{s.browser}</p>
                        </div>
                      </div>
                      {s.isCurrent
                        ? <span className="text-[10px] font-semibold bg-[#007FFF]/10 text-[#007FFF] px-2 py-1 rounded-full">This Device</span>
                        : <button className="text-xs text-red-600 hover:text-red-700 font-medium">Revoke</button>
                      }
                    </div>
                  ))}
                </div>
                <button className="w-full mt-2 h-9 py-2 border border-zinc-200 rounded-xl text-xs font-medium text-zinc-600 hover:bg-zinc-50 flex items-center justify-center gap-2 shadow-sm transition-colors">
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/></svg>
                  Sign out of all other devices
                </button>
              </SectionCard>

              {/* Danger Zone */}
              <div className="bg-white border border-zinc-200 shadow-sm rounded-2xl overflow-hidden">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-6 border-b border-zinc-100 gap-4">
                  <div className="flex gap-3">
                    <div className="h-10 w-10 rounded-full bg-zinc-100 flex items-center justify-center shrink-0">
                      <svg className="h-5 w-5 text-zinc-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="10" y1="15" x2="10" y2="9"/><line x1="14" y1="15" x2="14" y2="9"/></svg>
                    </div>
                    <div>
                      <h4 className="font-semibold text-zinc-900">Deactivate Account</h4>
                      <p className="text-xs text-zinc-500 mt-0.5">Hide your profile and stop all activity. You can reactivate anytime.</p>
                    </div>
                  </div>
                  <button className="h-9 px-4 py-2 border border-zinc-200 text-sm font-medium rounded-xl hover:bg-zinc-50 shadow-sm transition-colors">Deactivate</button>
                </div>
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-6 gap-4 bg-red-50/10">
                  <div className="flex gap-3">
                    <div className="h-10 w-10 rounded-full bg-red-50 flex items-center justify-center shrink-0"><Trash2 className="h-5 w-5 text-red-600" /></div>
                    <div>
                      <h4 className="font-semibold text-red-700">Delete Account</h4>
                      <p className="text-xs text-zinc-500 mt-0.5">Permanently remove your account and all data. This cannot be undone.</p>
                    </div>
                  </div>
                  <button className="h-9 px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-xl shadow-sm shadow-red-200 transition-colors">Delete Account</button>
                </div>
              </div>
            </div>
          )}

          {/* ════════════════════════════════════
              NOTIFICATIONS TAB
              ════════════════════════════════════ */}
          {activeTab === 'notifications' && (
            <div className="space-y-6">
              <div className="bg-white border border-zinc-200 shadow-sm rounded-2xl p-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 pb-5 border-b border-zinc-100">
                  <div>
                    <h3 className="font-semibold text-zinc-900">Notifications</h3>
                    <p className="text-xs text-zinc-500 mt-0.5">Manage delivery channels and granular alert preferences.</p>
                  </div>
                  <span className="bg-zinc-100 text-zinc-900 text-xs font-semibold px-3 py-1 rounded-full">3 Channels Active</span>
                </div>

                {/* Channels */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                  {[
                    { icon: Mail,       label: 'Email',          sub: 'jane.doe@example.com', color: '#007FFF' },
                    { icon: Smartphone, label: 'WhatsApp & SMS', sub: '+91 98*** **210',      color: '#007FFF' },
                    { icon: Bell,       label: 'In-App',         sub: 'Real-time alerts',     color: '#007FFF' },
                  ].map((ch, i) => {
                    const Icon = ch.icon;
                    return (
                      <div key={i} className="rounded-xl border border-zinc-200 p-4 bg-white shadow-sm">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <div className="p-2 rounded-full" style={{ background: ch.color + '15', color: ch.color }}><Icon className="h-4 w-4" /></div>
                            <span className="text-sm font-semibold text-zinc-900">{ch.label}</span>
                          </div>
                          <ToggleSwitch defaultChecked />
                        </div>
                        <p className="text-[10px] text-zinc-500">{ch.sub}</p>
                      </div>
                    );
                  })}
                </div>

                <hr className="border-zinc-100 mb-6" />

                {/* Detailed alerts */}
                <div className="flex items-center gap-2 mb-4">
                  <div className="h-5 w-1 bg-[#007FFF] rounded-full" />
                  <h4 className="text-base font-bold text-zinc-900">Detailed Alert Settings</h4>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {[
                    { title: 'Billing & Compliance', icon: CreditCard, items: [
                      { label: 'Payment Confirmation',  sub: 'When transactions are successful or failed.', critical: false },
                      { label: 'Upcoming Renewals',     sub: '3 days before subscription expiry.',         critical: true },
                      { label: 'GST & Tax Alerts',      sub: 'Monthly invoice generation & TDS certs.',    critical: false },
                    ]},
                    { title: 'Security & System',   icon: Shield, items: [
                      { label: 'New Device Login',  sub: 'Alert when account accessed from unknown IP.', critical: false },
                      { label: 'Team Role Changes', sub: 'Modifications to admin or editor access.',     critical: false },
                    ]},
                    { title: 'Inventory & Media',   icon: Layers, items: [
                      { label: 'Campaign Status Changes', sub: 'When campaigns go live, pause, or complete.', critical: false },
                      { label: 'Creative Approvals',      sub: 'Notifications for assets rejected.',          critical: false },
                    ]},
                    { title: 'Team Management',     icon: Users, items: [
                      { label: 'Access Requests',         sub: 'When members request access to restricted tools.', critical: false },
                      { label: 'Weekly Activity Reports', sub: 'Summary of performance and task completion.',       critical: false },
                    ]},
                  ].map((group, gi) => {
                    const GIcon = group.icon;
                    return (
                      <div key={gi}>
                        <div className="flex items-center gap-2 mb-2 px-1">
                          <GIcon className="h-4 w-4 text-zinc-500" />
                          <span className="text-sm font-medium text-zinc-900">{group.title}</span>
                        </div>
                        <div className="border border-zinc-200 bg-white rounded-xl overflow-hidden shadow-sm">
                          {group.items.map((item, ii) => (
                            <div key={ii} className={cn('flex items-center justify-between p-4 hover:bg-zinc-50/50 transition-colors', ii !== group.items.length - 1 && 'border-b border-zinc-100')}>
                              <div>
                                <div className="flex items-center gap-2">
                                  <span className="text-sm font-medium text-zinc-900">{item.label}</span>
                                  {item.critical && <span className="bg-orange-50 text-orange-600 border border-orange-200 text-[10px] font-semibold px-2 py-0.5 rounded-full">Critical</span>}
                                </div>
                                <p className="text-xs text-zinc-500 mt-0.5">{item.sub}</p>
                              </div>
                              <ToggleSwitch defaultChecked />
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* ════════════════════════════════════
              INVENTORY TERMS TAB
              ════════════════════════════════════ */}
          {activeTab === 'inventory' && (
            <div>
              <div className="bg-white border border-zinc-200 shadow-sm rounded-2xl p-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 pb-5 border-b border-zinc-100">
                  <div>
                    <h3 className="text-lg font-bold text-zinc-900">Inventory Definitions</h3>
                    <p className="text-xs text-zinc-500 mt-0.5">Configure standard terms and manage available inventory types.</p>
                  </div>
                  <button 
                    onClick={() => setIsAddFormatOpen(!isAddFormatOpen)} 
                    className="h-9 px-4 py-2 bg-[#007FFF] hover:bg-[#0066CC] text-white text-xs font-medium rounded-full flex items-center gap-1.5 shadow-sm transition-colors"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Format
                  </button>
                </div>

                {/* Add format dropdown */}
                {isAddFormatOpen && (
                  <div className="mb-4 border border-zinc-200 rounded-xl overflow-hidden shadow-sm">
                    <div className="flex items-center gap-2 p-3 border-b border-zinc-100">
                      <Search className="h-4 w-4 text-zinc-400" />
                      <input 
                        autoFocus 
                        value={formatSearch} 
                        onChange={e => setFormatSearch(e.target.value)} 
                        placeholder="Search formats…" 
                        className="flex-1 text-sm outline-none bg-transparent" 
                      />
                    </div>
                    <div className="max-h-56 overflow-y-auto">
                      {INVENTORY_FORMATS
                        .filter(f => f.toLowerCase().includes(formatSearch.toLowerCase()))
                        .map(f => {
                          const already = inventoryItems.some(i => i.name === f);
                          return (
                            <button
                              key={f}
                              disabled={already}
                              onClick={() => { setInventoryItems(prev => [...prev, { name: f, isActive: true }]); setIsAddFormatOpen(false); setFormatSearch(''); }}
                              className={cn('w-full text-left flex items-center justify-between px-4 py-2.5 hover:bg-zinc-50 transition-colors', already && 'opacity-50 cursor-default')}
                            >
                              <span className="text-sm text-zinc-700">{f}</span>
                              {already && <span className="flex items-center gap-1 text-[#007FFF] bg-blue-50 text-[10px] font-medium px-2 py-0.5 rounded-full ring-1 ring-blue-100"><CheckCircle2 className="h-3 w-3" /> Added</span>}
                            </button>
                          );
                        })
                      }
                    </div>
                  </div>
                )}

                {/* Inventory list */}
                <div className="space-y-2">
                  {inventoryItems.map((item, i) => (
                    <InventoryAccordion
                      key={i}
                      item={item}
                      onToggleActive={() => setInventoryItems(prev => prev.map((it, idx) => idx === i ? { ...it, isActive: !it.isActive } : it))}
                      onDelete={() => setInventoryItems(prev => prev.filter((_, idx) => idx !== i))}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ════════════════════════════════════
              HELP & SUPPORT TAB
              ════════════════════════════════════ */}
          {activeTab === 'help' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Priority Support */}
                <div className="bg-white border border-zinc-200 shadow-sm rounded-2xl overflow-hidden flex flex-col">
                  <div className="bg-zinc-50/50 border-b border-zinc-100 p-5">
                    <h3 className="text-lg font-bold text-zinc-900">Priority Support</h3>
                    <p className="text-xs text-zinc-500 mt-0.5">Direct line to our dedicated agency support team.</p>
                  </div>
                  <div className="p-5 flex-1 space-y-1">
                    {[
                      { icon: Phone, label: '+1 (888) 555-0123', sub: 'Dedicated Agency Line', color: 'blue' },
                      { icon: Globe, label: '+1 (888) 555-0199', sub: 'WhatsApp Support',       color: 'green' },
                      { icon: Mail,  label: 'priority@overview.media', sub: 'Guaranteed 1h response', color: 'indigo' },
                    ].map((c, i) => {
                      const Icon = c.icon;
                      return (
                        <div key={i} className="group flex items-center gap-3 p-3 rounded-xl hover:bg-zinc-50 border border-transparent hover:border-zinc-200 cursor-pointer transition-all">
                          <div className={cn('h-10 w-10 rounded-full flex items-center justify-center border',
                            c.color === 'blue'   && 'bg-blue-50   border-blue-100   group-hover:bg-[#007FFF] group-hover:border-[#007FFF]',
                            c.color === 'green'  && 'bg-green-50  border-green-100  group-hover:bg-[#25D366] group-hover:border-[#25D366]',
                            c.color === 'indigo' && 'bg-indigo-50 border-indigo-100 group-hover:bg-indigo-600 group-hover:border-indigo-600',
                          )}>
                            <Icon className={cn('h-5 w-5',
                              c.color === 'blue'   && 'text-[#007FFF]   group-hover:text-white',
                              c.color === 'green'  && 'text-[#25D366]   group-hover:text-white',
                              c.color === 'indigo' && 'text-indigo-600  group-hover:text-white',
                            )} />
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-zinc-900">{c.label}</p>
                            <p className="text-xs text-zinc-500">{c.sub}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <div className="p-5 pt-0">
                    <button className="w-full h-9 py-2.5 bg-[#007FFF] hover:bg-[#0066CC] text-white text-sm font-semibold rounded-xl shadow-sm transition-colors">Submit Priority Request</button>
                  </div>
                </div>

                {/* Knowledge Base */}
                <div className="bg-white border border-zinc-200 shadow-sm rounded-2xl overflow-hidden flex flex-col">
                  <div className="bg-zinc-50/50 border-b border-zinc-100 p-5">
                    <h3 className="text-lg font-bold text-zinc-900">Knowledge Base</h3>
                    <p className="text-xs text-zinc-500 mt-0.5">Quick answers to common questions.</p>
                  </div>
                  <div className="p-5 flex-1 space-y-4">
                    <div className="relative">
                      <Search className="absolute left-3 top-2.5 h-4 w-4 text-zinc-400" />
                      <input 
                        placeholder="Search help articles…" 
                        className="w-full h-9 px-3 pl-9 text-sm rounded-xl border border-zinc-200 bg-transparent shadow-sm transition-colors placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#007FFF]" 
                      />
                    </div>
                    <div className="space-y-2">
                      {['Integration Guide: Google Ad Manager','Inventory Commission & Payouts','Tax Reports & Financial Auditing','Multi-user Roles & Permissions'].map((a, i) => (
                        <button key={i} className="w-full text-left p-3 rounded-xl border border-zinc-100 hover:border-[#007FFF]/30 hover:bg-blue-50/30 bg-white shadow-sm flex items-center justify-between group transition-all">
                          <span className="text-sm font-medium text-zinc-700 group-hover:text-[#007FFF]">{a}</span>
                          <ExternalLink className="h-3.5 w-3.5 text-zinc-300 group-hover:text-[#007FFF]" />
                        </button>
                      ))}
                    </div>
                    <button className="w-full text-xs text-zinc-500 hover:text-[#007FFF] font-medium">View all 24 articles</button>
                  </div>
                </div>
              </div>

              {/* Legal */}
              <div className="flex flex-col md:flex-row items-center justify-between gap-4 p-5 bg-white rounded-2xl border border-zinc-200 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-zinc-50 rounded-lg border border-zinc-200"><Shield className="h-5 w-5 text-zinc-500" /></div>
                  <div>
                    <h4 className="text-sm font-bold text-zinc-900">Legal Center</h4>
                    <p className="text-xs text-zinc-500">Compliance and policy documents</p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-center md:justify-end gap-x-4 gap-y-2">
                  {['Terms of Service','Privacy Policy','Cookie Policy','Acceptable Use'].map((l, i) => (
                    <React.Fragment key={i}>
                      {i > 0 && <div className="h-3 w-px bg-zinc-300 hidden sm:block" />}
                      <button className="text-zinc-600 hover:text-[#007FFF] text-[13px] font-medium hover:underline transition-colors">{l}</button>
                    </React.Fragment>
                  ))}
                </div>
              </div>
            </div>
          )}

        </div>{/* end tab-content */}
      </div>{/* end tab-shell */}
    </div>
  );
}

// ─────────────────────────────────────────────
// REUSABLE MICRO-COMPONENTS
// ─────────────────────────────────────────────

function SectionCard({ title, sub, children }: { title: string; sub?: string; children: React.ReactNode }) {
  return (
    <div className="bg-white border border-zinc-200 shadow-sm rounded-2xl p-6 space-y-5">
      <div>
        <h3 className="font-semibold text-zinc-900">{title}</h3>
        {sub && <p className="text-xs text-zinc-500 mt-0.5">{sub}</p>}
      </div>
      {children}
    </div>
  );
}

function Field({ label, required, children, className = '' }: { label: string; required?: boolean; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <label className="block text-sm font-medium text-zinc-700">{label}{required && <span className="text-red-500"> *</span>}</label>
      {children}
    </div>
  );
}

function VerifiedBadge({ verified }: { verified: boolean }) {
  if (!verified) return null;
  return (
    <span className="flex items-center gap-1 text-[10px] font-medium text-[#007FFF] bg-blue-50 px-2 py-0.5 rounded-full ring-1 ring-blue-100">
      <CheckCircle2 className="h-3 w-3" /> VERIFIED
    </span>
  );
}
function PendingBadge() {
  return (
    <span className="flex items-center gap-1 text-[10px] font-medium text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full ring-1 ring-amber-100">
      <AlertTriangle className="h-3 w-3" /> Verification Pending
    </span>
  );
}

function BadgeToggle({ title, desc, checked, onToggle, color }: { title: string; desc: string; checked: boolean; onToggle: (v: boolean) => void; color: string }) {
  return (
    <div className="flex items-start justify-between p-4 rounded-xl border border-zinc-200 bg-zinc-50/50 shadow-sm">
      <div className="space-y-2">
        <div>
          <p className="text-sm font-medium text-zinc-900">{title}</p>
          <p className="text-xs text-zinc-500">{desc}</p>
        </div>
        <span className="inline-block bg-white text-zinc-600 border border-zinc-200 rounded px-2.5 py-1 text-[10px] font-bold tracking-wider uppercase shadow-sm">{title}</span>
      </div>
      <ToggleSwitch defaultChecked={checked} onChange={onToggle} />
    </div>
  );
}

function CompletionRow({ label, done, pending }: { label: string; done: boolean; pending?: boolean }) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2.5">
        <div className={cn('w-5 h-5 rounded-full flex items-center justify-center',
          done ? 'bg-blue-100' : pending ? 'border-2 border-orange-200' : 'border border-zinc-200'
        )}>
          {done ? <Check className="w-3 h-3 text-[#007FFF]" /> : pending ? <div className="w-2 h-2 bg-orange-300 rounded-full" /> : null}
        </div>
        <span className="text-sm text-zinc-700">{label}</span>
      </div>
      <span className={cn('text-xs font-medium', done ? 'text-[#007FFF]' : 'text-orange-500')}>{done ? 'Complete' : 'Pending'}</span>
    </div>
  );
}

function Modal({ title, sub, onClose, children }: { title: string; sub: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-[425px] mx-4 p-6">
        <button onClick={onClose} className="absolute top-4 right-4 text-zinc-400 hover:text-zinc-600 transition-colors">
          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6 6 18M6 6l12 12"/></svg>
        </button>
        <h3 className="text-lg font-semibold text-zinc-900 mb-0.5">{title}</h3>
        <p className="text-sm text-zinc-500 mb-5">{sub}</p>
        {children}
      </div>
    </div>
  );
}

function ToggleSwitch({ defaultChecked, onChange }: { defaultChecked?: boolean; onChange?: (v: boolean) => void } = {}) {
  const [on, setOn] = useState(defaultChecked ?? true);
  return (
    <button
      onClick={() => { setOn(!on); onChange?.(!on); }}
      className={cn('relative w-10 h-5 rounded-full transition-colors shrink-0', on ? 'bg-[#007FFF]' : 'bg-zinc-300')}
    >
      <div className={cn('absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform', on ? 'translate-x-5' : 'translate-x-0.5')} />
    </button>
  );
}

function InventoryAccordion({ item, onToggleActive, onDelete }: { item: { name: string; isActive: boolean }; onToggleActive: () => void; onDelete: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <div className={cn('border border-zinc-200 rounded-xl shadow-sm relative overflow-hidden transition-all', open && 'ring-1 ring-[#007FFF] border-[#007FFF]')}>
      <div className={cn('absolute left-0 top-0 bottom-0 w-1', item.isActive ? 'bg-[#007FFF]' : 'bg-zinc-200')} />

      <div className="flex items-center justify-between p-4">
        <span className="pl-3 text-sm font-medium text-zinc-900">{item.name}</span>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <span className={cn('text-[10px] font-bold tracking-wider uppercase', item.isActive ? 'text-[#007FFF]' : 'text-zinc-400')}>{item.isActive ? 'Active' : 'Inactive'}</span>
            <button onClick={onToggleActive} className={cn('relative w-10 h-5 rounded-full transition-colors', item.isActive ? 'bg-[#007FFF]' : 'bg-zinc-300')}>
              <div className={cn('absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform', item.isActive ? 'translate-x-5' : 'translate-x-0.5')} />
            </button>
          </div>
          <div className="h-6 w-px bg-zinc-100" />
          <div className="flex items-center gap-2">
            <button 
              onClick={() => setOpen(!open)} 
              className={cn('h-8 px-3 py-1 border border-zinc-200 text-xs font-medium rounded-md transition-colors', open ? 'bg-[#007FFF] text-white border-[#007FFF]' : 'text-zinc-500 hover:bg-zinc-50')}
            >
              Configure
            </button>
            <button 
              onClick={onDelete} 
              className="h-8 w-8 p-1.5 text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {open && (
        <div className="px-4 pb-4">
          <div className="border-t border-dashed border-zinc-200 mb-4 mx-1" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 px-1 mb-4">
            <Field label="Agency Commission (%)">
              <input 
                defaultValue="15" 
                className="w-full h-9 px-3 text-sm rounded-xl border border-zinc-200 bg-transparent shadow-sm transition-colors placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#007FFF]" 
              />
            </Field>
            <Field label="GST Rate (%)">
              <input 
                defaultValue="18" 
                className="w-full h-9 px-3 text-sm rounded-xl border border-zinc-200 bg-transparent shadow-sm transition-colors placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#007FFF]" 
              />
            </Field>
            <Field label="TDS (%)">
              <input 
                defaultValue="2" 
                className="w-full h-9 px-3 text-sm rounded-xl border border-zinc-200 bg-transparent shadow-sm transition-colors placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#007FFF]" 
              />
            </Field>
          </div>
          <div className="flex justify-end gap-2 px-1">
            <button className="h-8 px-3 py-1.5 text-xs font-medium text-zinc-500 hover:text-zinc-900 rounded-md hover:bg-zinc-50 transition-colors">Reset Default</button>
            <button className="h-8 px-4 py-1.5 bg-[#007FFF] hover:bg-[#0066CC] text-white text-xs font-medium rounded-xl shadow-sm transition-colors">Save Configuration</button>
          </div>
        </div>
      )}
    </div>
  );
}