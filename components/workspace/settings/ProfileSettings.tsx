'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  Camera, Trash2, Check, Loader2, Mail, Phone, Plus, Search,
  Shield, Bell, CreditCard, Users, FileText, HelpCircle, User,
  ExternalLink, Download, AlertTriangle, CheckCircle2, Smartphone,
  Layers, Globe, Edit2, Lock, Save, Building2, FileBadge,
  ChevronDown, ChevronRight, X, MoreHorizontal
} from 'lucide-react';

// ─── Types ────────────────────────────────────────────────────────────────────
interface StatisticItem { label: string; value: string; }

interface OutlineReason { title: string; description: string; subtitle?: string; }
interface OutlinePhase { name: string; description: string; }
interface PaymentGateway { name: string; payment_link: string; }

interface BillingDetails {
  registered_company: string;
  gst_number: string; is_gst_verified: boolean;
  pan_number: string; is_pan_verified: boolean;
  tan_number: string; is_tan_verified: boolean;
  tds_type: string; business_type: string;
  bank_name: string; account_number: string; ifsc_code: string;
  account_type: string; bank_branch: string;
  address: string; pincode: string; city: string; state: string;
  upi_id: string; payment_qr_code: null | string;
  is_registered: boolean; is_digital_invoice: boolean;
}
type NotificationKey =
  | 'payment'
  | 'renewals'
  | 'gst'
  | 'newDevice'
  | 'roleChanges'
  | 'campaignStatus'
  | 'creativeApprovals'
  | 'accessRequests'
  | 'weeklyReports';
// ─── Constants ────────────────────────────────────────────────────────────────
const TABS = [
  { id: 'profile', label: 'Profile' },
  { id: 'outline', label: 'OutLine' },
  { id: 'team', label: 'Team' },
  { id: 'billing', label: 'Billing' },
  { id: 'security', label: 'Security' },
  { id: 'notifications', label: 'Notifications' },
  { id: 'inventory', label: 'Inventory Terms' },
  { id: 'help', label: 'Help & Support' },
];

const STATISTIC_OPTIONS = [
  { value: 'inventory_items', label: 'Inventory Items' },
  { value: 'total_assets', label: 'Total Assets' },
  { value: 'equipment_pieces', label: 'Equipment Pieces' },
  { value: 'films_supported', label: 'Films Supported' },
  { value: 'projects_completed', label: 'Projects Completed' },
  { value: 'productions_served', label: 'Productions Served' },
  { value: 'market_presence', label: 'Market Presence' },
  { value: 'years_experience', label: 'Years of Experience' },
  { value: 'industry_experience', label: 'Industry Experience' },
  { value: 'support', label: 'Support' },
  { value: 'customer_support', label: 'Customer Support' },
  { value: 'availability', label: 'Availability' },
  { value: 'response_time', label: 'Response Time' },
  { value: 'warehouses', label: 'Warehouses' },
  { value: 'locations', label: 'Locations' },
  { value: 'service_cities', label: 'Service Cities' },
  { value: 'coverage_area', label: 'Coverage Area' },
  { value: 'vehicles', label: 'Vehicles' },
  { value: 'production_vehicles', label: 'Production Vehicles' },
  { value: 'studios', label: 'Studios' },
  { value: 'shooting_locations', label: 'Shooting Locations' },
  { value: 'happy_clients', label: 'Happy Clients' },
  { value: 'repeat_customers', label: 'Repeat Customers' },
  { value: 'client_satisfaction', label: 'Client Satisfaction' },
  { value: 'delivery_success', label: 'Delivery Success Rate' },
  { value: 'equipment_uptime', label: 'Equipment Uptime' },
  { value: 'team_size', label: 'Team Size' },
];

const INVENTORY_FORMATS = [
  'Newspaper', 'Magazine', 'Web Portal', 'Radio', 'TV', 'OTT Streaming',
  'Paid Advertising', 'Public Presence & SEO', 'Social Media',
  'Movie Piracy Control', 'Hoardings', 'Transit Media', 'Flex & Poster', 'Cinema Hall',
];

const DEFAULT_BILLING: BillingDetails = {
  registered_company: '',
  gst_number: '27AABCP1234F1Z5', is_gst_verified: true,
  pan_number: 'AABCP1234F', is_pan_verified: false,
  tan_number: 'MUMR12345C', is_tan_verified: true,
  tds_type: 'yes', business_type: 'private_limited',
  bank_name: 'HDFC Bank', account_number: '50100123456789', ifsc_code: 'HDFC0001234',
  account_type: 'current_account', bank_branch: 'Indiranagar, Bengaluru',
  address: 'Phoenix Marketcity, LBS Marg, Kurla West, Mumbai - 400070, Maharashtra',
  pincode: '400070', city: 'Bengaluru', state: 'Maharashtra',
  upi_id: 'business@hdfcbank', payment_qr_code: null,
  is_registered: true, is_digital_invoice: true,
};

function cn(...classes: (string | boolean | undefined | null)[]) {
  return classes.filter(Boolean).join(' ');
}

// ─── Sub-components ───────────────────────────────────────────────────────────
function SectionCard({ title, sub, children }: { title: string; sub?: string; children: React.ReactNode }) {
  return (
    <div className="bg-white border border-zinc-200 shadow-sm rounded-2xl p-6 space-y-5">
      <div>
        <h3 className="font-semibold text-[20px] text-zinc-900">{title}</h3>
        {sub && <p className="text-[14px] text-zinc-500 mt-0.5">{sub}</p>}
      </div>
      {children}
    </div>
  );
}

function Field({ label, required, children, className = '' }: { label: string; required?: boolean; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn('space-y-1.5', className)}>
      <label className="block text-sm font-medium text-zinc-700">
        {label}{required && <span className="text-red-500"> *</span>}
      </label>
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

function ToggleSwitch({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      onClick={() => onChange(!checked)}
      className={cn('relative w-10 h-5 rounded-full transition-colors shrink-0', checked ? 'bg-[#007FFF]' : 'bg-zinc-300')}
    >
      <div className={cn('absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform', checked ? 'translate-x-5' : 'translate-x-0.5')} />
    </button>
  );
}

function BadgeToggle({ title, desc, checked, onToggle }: { title: string; desc: string; checked: boolean; onToggle: (v: boolean) => void }) {
  return (
    <div className="flex items-start justify-between p-4 rounded-xl border border-zinc-200 bg-zinc-50/50 shadow-sm">
      <div className="space-y-2">
        <div>
          <p className="text-sm font-medium text-zinc-900">{title}</p>
          <p className="text-xs text-zinc-500">{desc}</p>
        </div>
        <span className="inline-block bg-white text-zinc-600 border border-zinc-200 rounded px-2.5 py-1 text-[10px] font-bold tracking-wider uppercase shadow-sm">{title}</span>
      </div>
      <ToggleSwitch checked={checked} onChange={onToggle} />
    </div>
  );
}

function CompletionRow({ label, done, pending }: { label: string; done: boolean; pending?: boolean }) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2.5">
        <div className={cn('w-5 h-5 rounded-full flex items-center justify-center',
          done ? 'bg-blue-100' : pending ? 'border-2 border-orange-200' : 'border border-zinc-200')}>
          {done ? <Check className="w-3 h-3 text-[#007FFF]" />
            : pending ? <div className="w-2 h-2 bg-orange-300 rounded-full" /> : null}
        </div>
        <span className="text-sm text-zinc-700">{label}</span>
      </div>
      <span className={cn('text-xs font-medium', done ? 'text-[#007FFF]' : 'text-orange-500')}>
        {done ? 'Complete' : 'Pending'}
      </span>
    </div>
  );
}

function SimpleModal({ title, desc, children, onClose }: { title: string; desc: string; children: React.ReactNode; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-[480px] p-6" onClick={e => e.stopPropagation()}>
        <div className="mb-5">
          <h3 className="text-lg font-semibold text-zinc-900">{title}</h3>
          {desc && <p className="text-sm text-zinc-500 mt-1">{desc}</p>}
        </div>
        {children}
      </div>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function ProfileSettings({ onComplete, isInitialSetup = false }: { onComplete?: () => void; isInitialSetup?: boolean }) {
  const [activeTab, setActiveTab] = useState('profile');
  const [isSaving, setIsSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Profile state
  const [formData, setFormData] = useState({
    registered_name: 'Pixel Perfect Digital Agency Pvt Ltd',
    brand_name: 'Pixel Perfect',
    established_year: '2015',
    about_company: '',
    image: null as string | null,
    location: '', city: 'Bengaluru', address: 'WeWork Galaxy, 43, Residency Road, Bengaluru, Karnataka 560025',
    pincode: '560025', state: 'Karnataka',
    contact_person: 'Rajesh Kumar', contact_person_designation: 'Marketing Manager',
    contact_person_email: 'phoenix@pvr.com', contact_person_phone: '+91 22 6655 4455',
    website: '', linkedin_page: '', instagram: '', facebook_page: '',
    twitter: '', youtube_channel: '', behance_dribbble: '', agency_showreel: '', other_link: '',
  });
  const [sameAsRegistered, setSameAsRegistered] = useState(false);
  const [billing, setBilling] = useState<BillingDetails>(DEFAULT_BILLING);
  const [gateways, setGateways] = useState<PaymentGateway[]>([
    { name: 'razorpay', payment_link: 'https://rzp.io/l/business' },
    { name: 'paypal', payment_link: 'paypal.me/business' },
  ]);
  const [reasons, setReasons] = useState<OutlineReason[]>([
    { title: 'Prime Locations', subtitle: 'LOCATION', description: 'Exclusive access to high-traffic spots.' },
    { title: '24h Turnaround', subtitle: 'SPEED', description: 'Fastest execution in the market.' },
    { title: 'ROI Transparency', subtitle: 'VALUE', description: 'Detailed reporting on impressions.' },
  ]);
  const [phases, setPhases] = useState<OutlinePhase[]>([
    { name: 'Planning', description: 'Route & Vehicle Selection' },
    { name: 'Production', description: 'High-quality Vinyl Printing' },
    { name: 'Installation', description: 'Professional Mounting' },
    { name: 'Reporting', description: 'GPS & Photographic Proof' },
  ]);
  const [statistics, setStatistics] = useState<StatisticItem[]>([
    { label: 'inventory_items', value: '500+' },
    { label: 'films_supported', value: '500+' },
    { label: 'market_presence', value: '15 Years' },
    { label: 'support', value: '24/7 On-Call' },
  ]);

  // Team state
  const [teamMembers, setTeamMembers] = useState([
    { id: 1, name: 'Rajesh Kumar', role: 'Head of Operations', experience: '15+ Years', image: 'https://images.unsplash.com/photo-1645856046662-6c2116952317?w=400&auto=format&fit=crop&q=60' },
    { id: 2, name: 'Sneha Reddy', role: 'Booking Manager', experience: '8+ Years', image: 'https://images.unsplash.com/photo-1705164454513-d8274719fdf5?w=400&auto=format&fit=crop&q=60' },
    { id: 3, name: 'Vikram Singh', role: 'Technical Head', experience: '12+ Years', image: 'https://images.unsplash.com/photo-1737574821698-862e77f044c1?w=400&auto=format&fit=crop&q=60' },
    { id: 4, name: 'Priya Menon', role: 'Props Curator', experience: '6+ Years', image: 'https://images.unsplash.com/photo-1758599543125-0a927f1d7a3b?w=400&auto=format&fit=crop&q=60' },
  ]);
  const [settingsTeam, setSettingsTeam] = useState([
    { id: 1, name: 'Arjun Mehta', email: 'arjun@overview.media', role: 'owner', status: 'Active', initials: 'AM', image: 'https://images.unsplash.com/photo-1629507208649-70919ca33793?w=200&auto=format&fit=crop&q=60' },
    { id: 2, name: 'Priya Sharma', email: 'priya@overview.media', role: 'finance', status: 'Active', initials: 'PS', image: 'https://images.unsplash.com/photo-1649589244330-09ca58e4fa64?w=200&auto=format&fit=crop&q=60' },
    { id: 3, name: 'Rahul Verma', email: 'rahul@overview.media', role: 'media', status: 'Active', initials: 'RV', image: 'https://images.unsplash.com/photo-1701463387028-3947648f1337?w=200&auto=format&fit=crop&q=60' },
    { id: 4, name: 'Sneha Gupta', email: 'sneha@overview.media', role: 'content', status: 'Invited', initials: 'SG', image: 'https://images.unsplash.com/photo-1752859951149-7d3fc700a7ec?w=200&auto=format&fit=crop&q=60' },
  ]);
  const [isAddMemberOpen, setIsAddMemberOpen] = useState(false);
  const [isEditMemberOpen, setIsEditMemberOpen] = useState(false);
  const [currentMember, setCurrentMember] = useState<any>(null);
  const [newMemberForm, setNewMemberForm] = useState({ name: '', role: '', experience: '' });

  // Inventory state
  const [inventoryItems, setInventoryItems] = useState(
    INVENTORY_FORMATS.map(n => ({ name: n, isActive: true, commission: '15', gst: '18', deposit: '10', expanded: false }))
  );
  const [isAddFormatOpen, setIsAddFormatOpen] = useState(false);
  const [formatSearch, setFormatSearch] = useState('');

  // Notifications state
  const [notifChannels, setNotifChannels] = useState({ email: true, whatsapp: true, inapp: true });
 const [notifAlerts, setNotifAlerts] = useState<Record<NotificationKey, boolean>>({
  payment: true,
  renewals: true,
  gst: true,
  newDevice: true,
  roleChanges: true,
  campaignStatus: true,
  creativeApprovals: true,
  accessRequests: true,
  weeklyReports: false,
});
  // Security modals
  const [showOtpModal, setShowOtpModal] = useState<string | null>(null);
  const [showPasswordSuccess, setShowPasswordSuccess] = useState(false);
  const [passwords, setPasswords] = useState({ current: '', new: '', confirm: '' });

  const set = (field: string, value: string) => setFormData(prev => ({ ...prev, [field]: value }));
  const setBillingField = (field: keyof BillingDetails, value: any) =>
    setBilling(prev => ({ ...prev, [field]: value ?? (typeof prev[field] === 'boolean' ? false : '') }));

  const bioLength = formData.about_company?.length || 0;

  const completionPercentage = React.useMemo(() => {
    const fields = [
      formData.registered_name, formData.brand_name, formData.established_year,
      formData.about_company, formData.image, formData.location, formData.city,
      formData.address, formData.pincode, formData.state, formData.contact_person,
      formData.contact_person_designation, formData.contact_person_email,
      formData.contact_person_phone, formData.website,
    ];
    return Math.round((fields.filter(f => f && String(f).trim() !== '').length / fields.length) * 100);
  }, [formData]);

  useEffect(() => {
    if (sameAsRegistered) setFormData(prev => ({ ...prev, brand_name: prev.registered_name }));
  }, [sameAsRegistered, formData.registered_name]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { alert('Max 2MB'); return; }
    const url = URL.createObjectURL(file);
    setFormData(prev => ({ ...prev, image: url }));
  };

  const inputCls = "w-full h-9 px-3 text-sm rounded-xl border border-zinc-200 bg-transparent shadow-sm transition-colors placeholder:text-zinc-500 focus:outline-none focus:ring-1 focus:ring-[#007FFF]";
  const selectCls = "w-full h-9 px-3 text-sm rounded-xl border border-zinc-200 bg-white shadow-sm transition-colors focus:outline-none focus:ring-1 focus:ring-[#007FFF]";

  return (
    <div className="space-y-6 pb-24 p-4 md:p-6">
      {/* ── Header ── */}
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
              onClick={() => { setIsSaving(true); setTimeout(() => setIsSaving(false), 1200); }}
              disabled={isSaving}
              className="h-9 px-5 py-2 bg-[#007FFF] hover:bg-[#0066CC] text-white rounded-xl text-sm font-medium shadow-sm disabled:opacity-50 flex items-center gap-2 transition-colors"
            >
              {isSaving ? <><Loader2 className="w-4 h-4 animate-spin" /> Saving…</> : 'Save Changes'}
            </button>
          </div>
        </div>
      </div>

      {/* ── Tab Bar + Content ── */}
      <div className="bg-white border border-zinc-200 shadow-sm rounded-xl overflow-hidden">
        <div className="flex overflow-x-auto border-b border-zinc-200">
          {TABS.map(t => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={cn(
                'whitespace-nowrap px-5 py-3 text-sm font-medium transition-colors border-b-2',
                activeTab === t.id
                  ? 'border-[#007FFF] text-[#007FFF] bg-transparent'
                  : 'border-transparent text-zinc-500 hover:text-zinc-800'
              )}
            >{t.label}</button>
          ))}
        </div>

        <div className="p-6 space-y-6">

          {/* ════════════════ PROFILE TAB ════════════════ */}
          {activeTab === 'profile' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
              <div className="lg:col-span-2 space-y-6">

                <SectionCard title="Company Profile & Address" sub="Primary details about your agency identity and registered location.">
                  <Field label="Register Company Name as per Government">
                    <input value={formData.registered_name} onChange={e => set('registered_name', e.target.value)} className={inputCls} />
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
                      <input value={formData.brand_name} disabled={sameAsRegistered} onChange={e => set('brand_name', e.target.value)} className={cn(inputCls, 'disabled:cursor-not-allowed disabled:opacity-50')} />
                    </div>
                    <Field label="Established Year">
                      <input value={formData.established_year} onChange={e => set('established_year', e.target.value)} placeholder="YYYY" maxLength={4} className={inputCls} />
                    </Field>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-zinc-700 mb-1.5">About Company Bio</label>
                    <textarea value={formData.about_company} onChange={e => set('about_company', e.target.value)} placeholder="Describe your agency… in 100 words" rows={3}
                      className="w-full px-3 py-2 text-sm rounded-md border border-zinc-200 bg-transparent shadow-sm transition-colors placeholder:text-zinc-500 focus:outline-none focus:ring-1 focus:ring-[#007FFF] resize-none" />
                    <div className="flex justify-between mt-1">
                      <p className="text-xs text-zinc-400">Brief description of your agency</p>
                      <span className="text-xs font-medium text-zinc-400">{bioLength} characters</span>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Field label="Location / Branch Name">
                      <input value={formData.location} onChange={e => set('location', e.target.value)} placeholder="e.g. Head Office" className={inputCls} />
                    </Field>
                    <Field label="City">
                      <input value={formData.city} onChange={e => set('city', e.target.value)} className={inputCls} />
                    </Field>
                  </div>
                  <Field label="Complete Address">
                    <textarea value={formData.address} onChange={e => set('address', e.target.value)} rows={2}
                      className="w-full px-3 py-2 text-sm rounded-md border border-zinc-200 bg-transparent shadow-sm focus:outline-none focus:ring-1 focus:ring-[#007FFF] resize-none" />
                  </Field>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Field label="Pincode"><input value={formData.pincode} onChange={e => set('pincode', e.target.value)} maxLength={6} className={inputCls} /></Field>
                    <Field label="State"><input value={formData.state} onChange={e => set('state', e.target.value)} className={inputCls} /></Field>
                  </div>
                </SectionCard>

                {/* Billing Details in Profile */}
                <SectionCard title="Business Billing Details" sub="Financial information (GST, PAN, Bank) for invoicing and tax purposes.">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="block text-sm font-medium text-zinc-700">GST Number</label>
                        <VerifiedBadge verified={billing.is_gst_verified} />
                      </div>
                      <div className="relative">
                        <FileText className="absolute left-3 top-2.5 h-4 w-4 text-zinc-400" />
                        <input value={billing.gst_number} onChange={e => setBillingField('gst_number', e.target.value)}
                          className={cn(inputCls, 'pl-9', billing.is_gst_verified ? 'bg-zinc-50/50 text-zinc-500' : '')}
                          readOnly={billing.is_gst_verified} />
                      </div>
                    </div>
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="block text-sm font-medium text-zinc-700">PAN Number</label>
                        <PendingBadge />
                      </div>
                      <div className="relative">
                        <CreditCard className="absolute left-3 top-2.5 h-4 w-4 text-zinc-400" />
                        <input value={billing.pan_number} onChange={e => setBillingField('pan_number', e.target.value)}
                          className={cn(inputCls, 'pl-9 pr-24')} />
                        <button className="absolute right-1 top-1 bottom-1 px-3 text-xs font-semibold text-[#007FFF] hover:text-[#0066CC]">Verify Now</button>
                      </div>
                    </div>
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="block text-sm font-medium text-zinc-700">TAN Number</label>
                        <VerifiedBadge verified={billing.is_tan_verified} />
                      </div>
                      <input value={billing.tan_number} onChange={e => setBillingField('tan_number', e.target.value)}
                        className={cn(inputCls, billing.is_tan_verified ? 'bg-zinc-50/50 text-zinc-500' : '')}
                        readOnly={billing.is_tan_verified} />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Field label="TDS Deduction Applicable?">
                      <select value={billing.tds_type} onChange={e => setBillingField('tds_type', e.target.value)} className={selectCls}>
                        <option value="yes">Yes – Standard TDS</option>
                        <option value="no">No</option>
                      </select>
                    </Field>
                    <Field label="Business Type">
                      <select value={billing.business_type} onChange={e => setBillingField('business_type', e.target.value)} className={selectCls}>
                        <option value="individual">Individual / Freelancer</option>
                        <option value="sole_proprietorship">Sole Proprietorship</option>
                        <option value="partnership">Partnership</option>
                        <option value="llp">LLP</option>
                        <option value="private_limited">Private Limited</option>
                      </select>
                    </Field>
                  </div>
                  <Field label="Bank Name"><input value={billing.bank_name} onChange={e => setBillingField('bank_name', e.target.value)} className={inputCls} /></Field>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Field label="Account Number"><input value={billing.account_number} onChange={e => setBillingField('account_number', e.target.value)} className={inputCls} /></Field>
                    <Field label="IFSC Code"><input value={billing.ifsc_code} onChange={e => setBillingField('ifsc_code', e.target.value)} className={inputCls} /></Field>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Field label="Account Type">
                      <select value={billing.account_type} onChange={e => setBillingField('account_type', e.target.value)} className={selectCls}>
                        <option value="current_account">Current Account</option>
                        <option value="savings_account">Savings Account</option>
                        <option value="overdraft">Overdraft</option>
                      </select>
                    </Field>
                    <Field label="Bank Branch"><input value={billing.bank_branch} onChange={e => setBillingField('bank_branch', e.target.value)} className={inputCls} /></Field>
                  </div>
                  <Field label="Billing Address">
                    <textarea value={billing.address} onChange={e => setBillingField('address', e.target.value)} rows={2}
                      className="w-full px-3 py-2 text-sm rounded-md border border-zinc-200 bg-transparent shadow-sm focus:outline-none focus:ring-1 focus:ring-[#007FFF] resize-none" />
                  </Field>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Field label="Pincode"><input value={billing.pincode} onChange={e => setBillingField('pincode', e.target.value)} className={inputCls} /></Field>
                    <Field label="City"><input value={billing.city} onChange={e => setBillingField('city', e.target.value)} className={inputCls} /></Field>
                    <Field label="State"><input value={billing.state} onChange={e => setBillingField('state', e.target.value)} className={inputCls} /></Field>
                  </div>

                  {/* Digital Payments */}
                  <div className="pt-5 mt-2 border-t border-zinc-100">
                    <p className="text-sm font-medium text-zinc-900 mb-0.5">Digital Payments</p>
                    <p className="text-xs text-zinc-500 mb-4">Configure your UPI, QR code, and Payment Gateways</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      <Field label="UPI ID">
                        <input value={billing.upi_id} onChange={e => setBillingField('upi_id', e.target.value)} placeholder="business@hdfcbank" className={inputCls} />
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
                    <div className="flex items-center justify-between mb-3">
                      <label className="block text-sm font-medium text-zinc-700">Payment Gateways</label>
                      <button onClick={() => setGateways(g => [...g, { name: 'razorpay', payment_link: '' }])}
                        className="text-xs font-medium text-indigo-600 hover:text-indigo-700 flex items-center gap-1">
                        <Plus className="h-3.5 w-3.5" /> Add Gateway
                      </button>
                    </div>
                    <div className="space-y-2">
                      {gateways.map((gw, i) => (
                        <div key={i} className="p-3 bg-zinc-50/50 rounded-xl border border-zinc-200">
                          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
                            <div className="md:col-span-4">
                              <label className="block text-xs text-zinc-500 mb-1">Provider</label>
                              <select value={gw.name} onChange={e => { const g = [...gateways]; g[i].name = e.target.value; setGateways(g); }} className={selectCls}>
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
                                <input value={gw.payment_link} onChange={e => { const g = [...gateways]; g[i].payment_link = e.target.value; setGateways(g); }} className={cn(inputCls, 'pl-9')} />
                              </div>
                            </div>
                            <div className="md:col-span-1 flex justify-end">
                              <button onClick={() => setGateways(g => g.filter((_, idx) => idx !== i))} className="h-8 w-8 p-1.5 text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded">
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="pt-5 mt-2 border-t border-zinc-100">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <BadgeToggle title="Registered Entity" desc='Display "REGISTERED ENTITY" badge' checked={billing.is_registered} onToggle={v => setBillingField('is_registered', v)} />
                      <BadgeToggle title="Digital Invoice Ready" desc='Display "DIGITAL INVOICE READY" badge' checked={billing.is_digital_invoice} onToggle={v => setBillingField('is_digital_invoice', v)} />
                    </div>
                  </div>
                </SectionCard>

                <SectionCard title="Contact Information" sub="How clients and partners can reach you.">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Field label="Contact Person Name"><input value={formData.contact_person} onChange={e => set('contact_person', e.target.value)} className={inputCls} /></Field>
                    <Field label="Designation"><input value={formData.contact_person_designation} onChange={e => set('contact_person_designation', e.target.value)} className={inputCls} /></Field>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Field label="Email Address">
                      <div className="relative">
                        <Mail className="absolute left-3 top-2.5 h-4 w-4 text-zinc-400" />
                        <input type="email" value={formData.contact_person_email} onChange={e => set('contact_person_email', e.target.value)} className={cn(inputCls, 'pl-9')} />
                      </div>
                    </Field>
                    <Field label="Phone Number">
                      <div className="relative">
                        <Phone className="absolute left-3 top-2.5 h-4 w-4 text-zinc-400" />
                        <input type="tel" value={formData.contact_person_phone} onChange={e => set('contact_person_phone', e.target.value)} className={cn(inputCls, 'pl-9')} />
                      </div>
                    </Field>
                  </div>
                </SectionCard>
              </div>

              {/* Sidebar */}
              <div className="lg:col-span-1">
                <div className="sticky top-6 space-y-6">
                  <div className="bg-white border border-zinc-200 shadow-sm rounded-2xl p-6">
                    <h3 className="font-semibold text-zinc-900 mb-0.5">Agency Logo</h3>
                    <p className="text-xs text-zinc-500 mb-4">Visible on invoices and reports.</p>
                    <div className="relative group">
                      <div className="w-32 h-32 mx-auto rounded-full border border-zinc-200 shadow-sm overflow-hidden bg-zinc-100 flex items-center justify-center">
                        {formData.image
                          ? <img src={formData.image} alt="Logo" className="w-full h-full object-cover" />
                          : <span className="text-2xl font-semibold text-zinc-300">AG</span>}
                      </div>
                      <button onClick={() => fileInputRef.current?.click()}
                        className="absolute bottom-1 right-10 w-8 h-8 bg-[#007FFF] text-white rounded-full flex items-center justify-center hover:bg-[#0066CC] shadow ring-2 ring-white transition-colors">
                        <Camera className="w-4 h-4" />
                      </button>
                    </div>
                    <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                    <div className="flex gap-2 mt-4">
                      <button onClick={() => fileInputRef.current?.click()}
                        className="flex-1 h-9 flex items-center justify-center gap-1.5 px-3 py-2 border border-zinc-200 rounded-xl text-xs font-medium text-zinc-700 hover:bg-zinc-50 shadow-sm transition-colors">
                        <Edit2 className="h-3.5 w-3.5" /> Upload
                      </button>
                      <button onClick={() => setFormData(prev => ({ ...prev, image: null }))}
                        className="flex-1 h-9 flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50 rounded-xl transition-colors">
                        <Trash2 className="h-3.5 w-3.5" /> Remove
                      </button>
                    </div>
                    <p className="text-center text-[11px] text-zinc-500 mt-3">400×400px · Max 2 MB · JPG/PNG</p>
                  </div>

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
                      <CompletionRow label="Basic Info" done={!!(formData.registered_name && formData.city && formData.address)} />
                      <CompletionRow label="Billing Details" done={!!(billing.gst_number)} />
                      <CompletionRow label="Contact Info" done={!!(formData.contact_person_email && formData.contact_person_phone)} />
                      <CompletionRow label="Agency Portfolio" done={!!(formData.website || formData.behance_dribbble)} pending />
                      <CompletionRow label="Team Members" done={false} pending />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ════════════════ OUTLINE TAB ════════════════ */}
          {activeTab === 'outline' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Why Work With Us */}
              <div className="bg-white border border-zinc-200 shadow-sm rounded-xl">
                <div className="px-6 pt-6 pb-4">
                  <h3 className="font-semibold text-zinc-900 text-[20px]">Why Work With Us?</h3>
                  <p className="text-[14px] text-zinc-500 mt-0.5">Highlight your agency&apos;s unique value propositions</p>
                </div>
                <div className="px-6 pb-6 space-y-5">
                  <div className="w-full h-px bg-zinc-100" />
                  <div className="flex flex-col gap-4">
                    {reasons.map((reason, idx) => (
                      <div key={idx} className="group relative p-4 rounded-lg border border-zinc-200 bg-white hover:border-zinc-300 transition-all">
                        <div className="absolute top-3 right-3 z-10">
                          <button onClick={() => setReasons(reasons.filter((_, i) => i !== idx))} className="h-8 w-8 flex items-center justify-center text-zinc-400 hover:text-red-400 hover:bg-red-50 rounded-lg">
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                        <div className="space-y-4">
                          <div className="grid grid-cols-2 gap-4 pr-8">
                            <div className="space-y-2">
                              <label className="block text-xs font-semibold text-zinc-600">Category</label>
                              <input value={(reason as any).subtitle || ''} onChange={e => { const r = [...reasons]; (r[idx] as any).subtitle = e.target.value; setReasons(r); }} placeholder="e.g. COST" className={inputCls} />
                            </div>
                            <div className="space-y-2">
                              <label className="block text-xs font-semibold text-zinc-600">Title</label>
                              <input value={reason.title} onChange={e => { const r = [...reasons]; r[idx].title = e.target.value; setReasons(r); }} placeholder="e.g. Best Price Guarantee" className={inputCls} />
                            </div>
                          </div>
                          <div className="space-y-2">
                            <label className="block text-xs font-semibold text-zinc-600">Description</label>
                            <textarea value={reason.description} onChange={e => { const r = [...reasons]; r[idx].description = e.target.value; setReasons(r); }} placeholder="Enter a description..." rows={2}
                              className="w-full px-3 py-2 text-sm rounded-md border border-zinc-200 bg-zinc-50/50 shadow-sm focus:outline-none focus:ring-1 focus:ring-[#007FFF] resize-none" />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  <button onClick={() => setReasons([...reasons, { title: '', description: '' }])}
                    className="w-full h-12 border-2 border-dashed border-zinc-200 hover:border-indigo-300 hover:bg-indigo-50 text-zinc-500 hover:text-indigo-600 text-sm font-medium flex items-center justify-center gap-2 transition-all duration-200 rounded-lg">
                    <Plus className="w-4 h-4" /> Add New Reason
                  </button>
                </div>
              </div>

              {/* Execution Process */}
              <div className="bg-white border border-zinc-200 shadow-sm rounded-xl">
                <div className="px-6 pt-6 pb-4">
                  <h3 className="font-semibold text-[20px] text-zinc-900">Our Execution Process</h3>
                  <p className="text-[14px] text-zinc-500 mt-0.5">End-to-end campaign management workflow</p>
                </div>
                <div className="px-6 pb-6 space-y-5">
                  <div className="w-full h-px bg-zinc-100" />
                  <div className="space-y-3">
                    {phases.map((phase, idx) => (
                      <div key={idx} className="group relative flex items-start gap-4 p-3 rounded-lg border border-zinc-200 bg-zinc-50/30 hover:bg-zinc-50 hover:border-zinc-300 transition-all duration-200">
                        <div className="pt-2.5 shrink-0">
                          <div className="h-6 w-6 rounded-full bg-zinc-200 flex items-center justify-center text-[10px] font-bold text-zinc-600">
                            {String(idx + 1).padStart(2, '0')}
                          </div>
                        </div>
                        <div className="flex-1 grid grid-cols-2 gap-4">
                          <div className="space-y-1.5">
                            <label className="block text-xs font-medium text-zinc-500">Phase Name</label>
                            <input value={phase.name} onChange={e => { const p = [...phases]; p[idx].name = e.target.value; setPhases(p); }} className={inputCls} />
                          </div>
                          <div className="space-y-1.5">
                            <label className="block text-xs font-medium text-zinc-500">Description</label>
                            <input value={phase.description} onChange={e => { const p = [...phases]; p[idx].description = e.target.value; setPhases(p); }} className={inputCls} />
                          </div>
                        </div>
                        <button onClick={() => setPhases(phases.filter((_, i) => i !== idx))} className="h-8 w-8 flex items-center justify-center text-zinc-400 hover:text-red-500 hover:bg-red-50 rounded-lg mt-1 shrink-0">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                  <button onClick={() => setPhases([...phases, { name: '', description: '' }])}
                    className="w-full h-12 border-2 border-dashed border-zinc-200 hover:border-indigo-300 hover:bg-indigo-50 text-zinc-500 hover:text-indigo-600 rounded-lg font-medium flex items-center justify-center gap-2 transition-all duration-200">
                    <Plus className="h-4 w-4" /> Add New Phase
                  </button>
                </div>
              </div>

              {/* Social Media */}
              <div className="bg-white border border-zinc-200 shadow-sm rounded-xl">
                <div className="px-6 pt-6 pb-4">
                  <h3 className="font-semibold text-zinc-900 text-[20px]">Social Media & Online Presence</h3>
                  <p className="text-[14px] text-zinc-500 mt-0.5">Connect your digital footprint to your agency profile.</p>
                </div>
                <div className="px-6 pb-6 space-y-5">
                  <div className="w-full h-px bg-zinc-100" />
                  <div className="grid grid-cols-2 gap-4">
                    {[
                      { label: 'Company Website', field: 'website', placeholder: 'https://youragency.com' },
                      { label: 'LinkedIn Company Page', field: 'linkedin_page', placeholder: 'LinkedIn profile URL' },
                      { label: 'Instagram', field: 'instagram', placeholder: '@username or profile URL' },
                      { label: 'Facebook Page', field: 'facebook_page', placeholder: 'Page URL' },
                      { label: 'Twitter / X', field: 'twitter', placeholder: '@username or profile URL' },
                      { label: 'YouTube Channel', field: 'youtube_channel', placeholder: 'Channel URL' },
                      { label: 'Behance / Dribbble', field: 'behance_dribbble', placeholder: 'Portfolio URL' },
                      { label: 'Agency Showreel', field: 'agency_showreel', placeholder: 'Vimeo or YouTube URL' },
                    ].map(({ label, field, placeholder }) => (
                      <div key={field} className="space-y-1.5">
                        <label className="block text-sm font-medium text-zinc-900">{label}</label>
                        <input value={(formData as any)[field] || ''} onChange={e => set(field, e.target.value)} placeholder={placeholder} className={inputCls} />
                      </div>
                    ))}
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-sm font-medium text-zinc-700">Other Links</label>
                    <input value={formData.other_link} onChange={e => set('other_link', e.target.value)} placeholder="Add other relevant URLs…" className={inputCls} />
                  </div>
                </div>
              </div>

              {/* Company Statistics */}
              <div className="bg-white border border-zinc-200 shadow-sm rounded-xl">
                <div className="px-6 pt-6 pb-4">
                  <h3 className="font-semibold text-zinc-900 text-[20px]">Company Statistics</h3>
                  <p className="text-xs text-zinc-500 mt-0.5">Key metrics displayed on your portfolio header</p>
                </div>
                <div className="px-6 pb-6 space-y-4">
                  <div className="w-full h-px bg-zinc-100" />
                  {statistics.map((stat, idx) => (
                    <div key={idx} className="grid grid-cols-[1fr_1fr_auto] gap-4 items-end">
                      <div className="space-y-1.5">
                        <label className="block text-sm font-medium text-zinc-700">Label</label>
                        <select value={stat.label} onChange={e => { const s = [...statistics]; s[idx].label = e.target.value; setStatistics(s); }} className={selectCls}>
                          {STATISTIC_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                        </select>
                      </div>
                      <div className="space-y-1.5">
                        <label className="block text-sm font-medium text-zinc-700">Value</label>
                        <input value={stat.value} onChange={e => { const s = [...statistics]; s[idx].value = e.target.value; setStatistics(s); }} className={inputCls} />
                      </div>
                      <button onClick={() => setStatistics(statistics.filter((_, i) => i !== idx))}
                        className="h-9 w-9 flex items-center justify-center text-zinc-400 hover:text-red-500 hover:bg-red-50 rounded-lg mb-0.5">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                  <button onClick={() => setStatistics([...statistics, { label: 'inventory_items', value: '' }])}
                    className="w-full h-12 border-2 border-dashed border-zinc-200 hover:border-indigo-300 hover:bg-indigo-50 text-zinc-500 hover:text-indigo-600 rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition-all duration-200">
                    <Plus className="h-4 w-4" /> Add New Statistic
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ════════════════ TEAM TAB ════════════════ */}
          {activeTab === 'team' && (
            <div className="space-y-8">
              {/* Settings Team Management */}
              <SectionCard title="Team Management" sub="Manage access and permissions for your agency members.">
                <div className="flex items-center justify-between mb-4">
                  <span />
                  <button
                    onClick={() => setSettingsTeam(t => [...t, { id: Date.now(), name: 'New Member', email: 'member@overview.media', role: 'viewer', status: 'Invited', initials: 'NM', image: '' }])}
                    className="h-9 px-4 bg-[#007FFF] hover:bg-[#0066CC] text-white rounded-xl text-sm font-medium flex items-center gap-2 shadow-sm transition-colors">
                    <Plus className="h-4 w-4" /> Invite Member
                  </button>
                </div>
                <div className="space-y-3">
                  {settingsTeam.map(member => (
                    <div key={member.id} className="flex items-center justify-between p-3 rounded-lg border border-zinc-200 bg-white hover:border-zinc-300 transition-all">
                      <div className="flex items-center gap-4">
                        <div className="h-9 w-9 rounded-full bg-blue-50 border border-blue-100 overflow-hidden flex items-center justify-center text-sm font-semibold text-blue-600">
                          {member.image ? <img src={member.image} alt={member.name} className="w-full h-full object-cover" /> : member.initials}
                        </div>
                        <div>
                          <p className="font-medium text-sm text-zinc-900">{member.name}</p>
                          <p className="text-xs text-zinc-500">{member.email}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-2 mr-2">
                          <div className={cn("h-2 w-2 rounded-full", member.status === "Active" ? "bg-[#007FFF]" : "bg-orange-400")} />
                          <span className="text-xs font-medium text-zinc-600">{member.status}</span>
                        </div>
                        <select value={member.role}
                          onChange={e => setSettingsTeam(t => t.map(m => m.id === member.id ? { ...m, role: e.target.value } : m))}
                          className="h-8 w-36 px-2 text-xs rounded-lg border border-zinc-200 bg-zinc-50/50 focus:outline-none focus:ring-1 focus:ring-[#007FFF]">
                          <option value="owner">Owner</option>
                          <option value="admin">Admin</option>
                          <option value="editor">Editor</option>
                          <option value="viewer">Viewer</option>
                          <option value="finance">Finance Head</option>
                          <option value="media">Media Planner</option>
                          <option value="content">Content</option>
                        </select>
                        <button onClick={() => setSettingsTeam(t => t.filter(m => m.id !== member.id))}
                          className="h-8 w-8 flex items-center justify-center text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded-lg">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </SectionCard>

              {/* Meet the Team */}
              <div className="bg-white border border-zinc-200 shadow-sm rounded-2xl p-6">
                <div className="flex items-center justify-between pb-5 border-b border-zinc-100 mb-6">
                  <div>
                    <div className="flex items-center gap-3">
                      <div className="h-6 w-1 bg-[#007FFF] rounded-full" />
                      <h3 className="text-lg font-bold text-zinc-900 tracking-tight">Meet the Team</h3>
                    </div>
                    <p className="text-sm text-zinc-500 pl-4 mt-0.5">The experts managing your production needs.</p>
                  </div>
                  <button onClick={() => setIsAddMemberOpen(true)}
                    className="h-9 px-4 bg-[#007FFF] hover:bg-[#0066CC] text-white rounded-xl text-sm font-medium flex items-center gap-2 shadow-sm transition-colors">
                    <Plus className="h-4 w-4" /> Add Member
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  {teamMembers.map(member => (
                    <div key={member.id} className="bg-white rounded-2xl border border-zinc-200 overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 group hover:-translate-y-1 relative">
                      <div className="absolute top-2 right-2 z-10 opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
                        <button onClick={() => { setCurrentMember(member); setIsEditMemberOpen(true); }}
                          className="h-8 w-8 bg-white/90 backdrop-blur shadow-sm hover:bg-white text-zinc-600 hover:text-[#007FFF] rounded-full flex items-center justify-center border border-zinc-200">
                          <Edit2 className="h-3.5 w-3.5" />
                        </button>
                        <button onClick={() => setTeamMembers(teamMembers.filter(m => m.id !== member.id))}
                          className="h-8 w-8 bg-white/90 backdrop-blur shadow-sm hover:bg-white text-zinc-600 hover:text-red-600 rounded-full flex items-center justify-center border border-zinc-200">
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <div className="aspect-square overflow-hidden bg-zinc-100 relative">
                        <img src={member.image} alt={member.name} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                      <div className="p-5 space-y-4">
                        <div className="space-y-1">
                          <div className="flex items-center justify-between">
                            <h4 className="font-bold text-base text-zinc-900 truncate pr-2">{member.name}</h4>
                            <div className="px-2 py-0.5 rounded-full border border-zinc-200 bg-zinc-50 text-[10px] font-medium text-zinc-600 shrink-0">{member.experience}</div>
                          </div>
                          <p className="text-sm text-zinc-500 font-medium">{member.role}</p>
                        </div>
                        <button className="w-full flex justify-between items-center px-0 text-zinc-400 hover:text-[#007FFF] font-medium text-xs pt-2 border-t border-zinc-100 mt-2 transition-colors">
                          View Profile <span>›</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {isAddMemberOpen && (
                <SimpleModal title="Add Team Member" desc="Add a new key member to your agency's public profile." onClose={() => setIsAddMemberOpen(false)}>
                  <div className="space-y-4 py-4">
                    <Field label="Full Name"><input value={newMemberForm.name} onChange={e => setNewMemberForm(f => ({ ...f, name: e.target.value }))} placeholder="e.g. Sarah Connor" className={inputCls} /></Field>
                    <Field label="Role / Designation"><input value={newMemberForm.role} onChange={e => setNewMemberForm(f => ({ ...f, role: e.target.value }))} placeholder="e.g. Senior Producer" className={inputCls} /></Field>
                    <Field label="Experience"><input value={newMemberForm.experience} onChange={e => setNewMemberForm(f => ({ ...f, experience: e.target.value }))} placeholder="e.g. 5+ Years" className={inputCls} /></Field>
                  </div>
                  <div className="flex gap-3 justify-end pt-2">
                    <button onClick={() => setIsAddMemberOpen(false)} className="h-9 px-4 rounded-xl border border-zinc-200 text-sm text-zinc-700 hover:bg-zinc-50">Cancel</button>
                    <button onClick={() => {
                      setTeamMembers(t => [...t, { id: Date.now(), name: newMemberForm.name, role: newMemberForm.role, experience: newMemberForm.experience, image: 'https://images.unsplash.com/photo-1633332755192-727a05c4013d?w=400&auto=format&fit=crop&q=60' }]);
                      setNewMemberForm({ name: '', role: '', experience: '' });
                      setIsAddMemberOpen(false);
                    }} className="h-9 px-5 bg-[#007FFF] hover:bg-[#0066CC] text-white rounded-xl text-sm font-medium">Add Member</button>
                  </div>
                </SimpleModal>
              )}

              {isEditMemberOpen && currentMember && (
                <SimpleModal title="Edit Team Member" desc={`Update details for ${currentMember.name}.`} onClose={() => setIsEditMemberOpen(false)}>
                  <div className="space-y-4 py-4">
                    <Field label="Full Name"><input id="edit-name" defaultValue={currentMember.name} className={inputCls} /></Field>
                    <Field label="Role / Designation"><input id="edit-role" defaultValue={currentMember.role} className={inputCls} /></Field>
                    <Field label="Experience"><input id="edit-exp" defaultValue={currentMember.experience} className={inputCls} /></Field>
                  </div>
                  <div className="flex gap-3 justify-end pt-2">
                    <button onClick={() => setIsEditMemberOpen(false)} className="h-9 px-4 rounded-xl border border-zinc-200 text-sm text-zinc-700 hover:bg-zinc-50">Cancel</button>
                    <button onClick={() => {
                      const name = (document.getElementById('edit-name') as HTMLInputElement)?.value;
                      const role = (document.getElementById('edit-role') as HTMLInputElement)?.value;
                      const exp = (document.getElementById('edit-exp') as HTMLInputElement)?.value;
                      setTeamMembers(t => t.map(m => m.id === currentMember.id ? { ...m, name, role, experience: exp } : m));
                      setIsEditMemberOpen(false);
                    }} className="h-9 px-5 bg-[#007FFF] hover:bg-[#0066CC] text-white rounded-xl text-sm font-medium">Save Changes</button>
                  </div>
                </SimpleModal>
              )}
            </div>
          )}

          {/* ════════════════ BILLING TAB ════════════════ */}
          {activeTab === 'billing' && (
            <div className="space-y-6">
              {/* Subscription Status */}
              <div className="bg-white border border-zinc-200 shadow-sm rounded-xl overflow-hidden">
                <div className="bg-zinc-50/40 border-b border-zinc-100 px-6 md:px-8 py-8 flex justify-between items-start">
                  <div>
                    <h3 className="text-lg font-semibold text-zinc-900">Subscription Status</h3>
                    <p className="text-sm text-zinc-700 mt-1">Manage your billing cycle and plan preferences</p>
                  </div>
                  <span className="inline-flex items-center px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold uppercase tracking-wider">Active</span>
                </div>
                <div className="flex flex-col md:flex-row divide-y md:divide-y-0 md:divide-x divide-zinc-100">
                  <div className="p-6 md:p-8 flex-1">
                    <div className="mb-6">
                      <p className="text-xs font-bold text-zinc-600 uppercase tracking-widest mb-2">Current Plan</p>
                      <div className="flex items-baseline gap-3">
                        <h2 className="text-4xl font-bold text-zinc-900">Pro</h2>
                        <span className="text-2xl text-zinc-300 font-light">|</span>
                        <span className="text-xl font-semibold text-zinc-900">₹2,499<span className="text-sm text-zinc-700 font-normal ml-1">/mo</span></span>
                      </div>
                      <div className="flex items-center gap-2 mt-4 text-sm text-zinc-600 bg-blue-50/50 w-fit px-3 py-1.5 rounded-md border border-blue-100/50">
                        <FileText className="w-4 h-4 text-blue-500" />
                        <span>Next invoice: <span className="font-semibold text-zinc-900">Dec 1, 2025</span></span>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-3">
                      <button className="h-9 px-5 bg-zinc-900 hover:bg-zinc-800 text-white text-sm font-medium rounded-xl shadow-sm">Upgrade Plan</button>
                      <button className="h-9 px-5 border border-zinc-200 text-zinc-600 hover:text-zinc-900 hover:bg-zinc-50 text-sm font-medium rounded-xl flex items-center gap-2">
                        <Download className="h-4 w-4" /> Download Invoice
                      </button>
                    </div>
                  </div>
                  <div className="p-6 md:p-8 w-full md:w-[42%] bg-zinc-50/40">
                    <div className="flex items-center justify-between mb-4">
                      <p className="text-sm font-semibold text-zinc-900">Pro</p>
                      <button className="text-xs font-medium text-[#007FFF] hover:text-[#0066CC]">View all features</button>
                    </div>
                    <ul className="space-y-3">
                      {['Unlimited Projects & Teams', 'Priority 24/7 Support', 'Advanced Analytics Dashboard', 'Custom User Roles & Permissions', 'GST Compliant Invoicing'].map((b, i) => (
                        <li key={i} className="flex items-start gap-2.5 text-sm text-zinc-600">
                          <div className="mt-0.5 min-w-[16px] h-4 w-4 rounded-full bg-zinc-900 flex items-center justify-center">
                            <Check className="w-2.5 h-2.5 text-white" />
                          </div>
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {/* Payment Methods */}
              <SectionCard title="Payment Method" sub="">
                <div className="flex items-center justify-between mb-2">
                  <span />
                  <button className="h-9 px-4 border border-zinc-200 text-sm font-medium text-zinc-700 hover:bg-zinc-50 rounded-xl flex items-center gap-2">
                    <Plus className="h-4 w-4" /> Add New
                  </button>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-4 rounded-xl border border-zinc-100 bg-white hover:border-zinc-200 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="h-10 w-16 bg-zinc-100 rounded flex items-center justify-center text-zinc-600">
                        <CreditCard className="h-6 w-6" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-medium text-zinc-900">Visa •••• 4242</p>
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-100 text-[10px] font-medium">Default</span>
                        </div>
                        <p className="text-sm text-zinc-500">Expires 12/25</p>
                      </div>
                    </div>
                    <button className="text-sm text-red-600 hover:text-red-700 font-medium hover:bg-red-50 px-3 py-1 rounded-lg">Remove</button>
                  </div>
                  <div className="flex items-center justify-between p-4 rounded-xl border border-zinc-100 bg-white hover:border-zinc-200 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="h-10 w-16 bg-zinc-100 rounded flex items-center justify-center text-zinc-600">
                        <Smartphone className="h-6 w-6" />
                      </div>
                      <div>
                        <p className="font-medium text-zinc-900">UPI</p>
                        <p className="text-sm text-zinc-500">jane@upi</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button className="text-sm text-zinc-600 hover:text-zinc-900 font-medium hover:bg-zinc-50 px-3 py-1 rounded-lg">Set as Default</button>
                      <button className="text-sm text-red-600 hover:text-red-700 font-medium hover:bg-red-50 px-3 py-1 rounded-lg">Remove</button>
                    </div>
                  </div>
                </div>
              </SectionCard>

              {/* Billing Details */}
              <SectionCard title="Billing Details" sub="">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <Field label="Company Name">
                      <input defaultValue="Overview Media Pvt Ltd" className={inputCls} />
                    </Field>
                  </div>
                  <Field label="GSTIN / Tax ID"><input defaultValue="27AABCU9603R1ZN" className={inputCls} /></Field>
                  <Field label="Billing Email"><input type="email" defaultValue="finance@overview.media" className={inputCls} /></Field>
                </div>
                <div className="border-t border-zinc-100 pt-4 mt-2">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="md:col-span-2">
                      <Field label="Street Address"><input defaultValue="123 Main Street, Andheri West" className={inputCls} /></Field>
                    </div>
                    <Field label="City"><input defaultValue="Mumbai" className={inputCls} /></Field>
                    <Field label="Postal Code"><input defaultValue="400053" className={inputCls} /></Field>
                    <Field label="State"><input defaultValue="Maharashtra" className={inputCls} /></Field>
                    <Field label="Country"><input defaultValue="India" className={inputCls} /></Field>
                  </div>
                </div>
                <button className="w-full h-10 bg-[#007FFF] hover:bg-[#0066CC] text-white rounded-xl text-sm font-medium mt-2 transition-colors">Save Changes</button>
              </SectionCard>

              {/* Transaction History */}
              <SectionCard title="Transaction History" sub="">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-zinc-200">
                        {['Date', 'Description', 'Amount', 'Status', 'Invoice'].map(h => (
                          <th key={h} className={cn("text-left py-3 px-4 text-xs font-semibold text-zinc-500 uppercase tracking-wider", h === 'Invoice' && 'text-right')}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {[
                        { date: 'Nov 1, 2025', desc: 'Pro Plan - Monthly', amount: '₹2,499' },
                        { date: 'Oct 1, 2025', desc: 'Pro Plan - Monthly', amount: '₹2,499' },
                        { date: 'Sep 1, 2025', desc: 'Pro Plan - Monthly', amount: '₹2,499' },
                        { date: 'Aug 1, 2025', desc: 'Pro Plan - Monthly', amount: '₹2,499' },
                      ].map((row, i) => (
                        <tr key={i} className="border-b border-zinc-100 hover:bg-zinc-50/50">
                          <td className="py-3 px-4 font-medium text-zinc-900">{row.date}</td>
                          <td className="py-3 px-4 text-zinc-600">{row.desc}</td>
                          <td className="py-3 px-4 text-zinc-900">{row.amount}</td>
                          <td className="py-3 px-4">
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-600 text-[10px] font-semibold">Paid</span>
                          </td>
                          <td className="py-3 px-4 text-right">
                            <button className="text-xs font-medium text-[#007FFF] hover:text-[#0066CC] flex items-center gap-1 ml-auto">
                              <Download className="h-3.5 w-3.5" /> Download
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </SectionCard>
            </div>
          )}

          {/* ════════════════ SECURITY TAB ════════════════ */}
          {activeTab === 'security' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
              <div className="lg:col-span-2 space-y-6">

                {/* Contact Verification */}
                <SectionCard title="Contact Verification" sub="Manage your verified email and phone number for account security.">
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-zinc-700">Email Address</label>
                    <div className="flex gap-3">
                      <input defaultValue="jane.doe@example.com" className={cn(inputCls, 'flex-1')} />
                      <button onClick={() => setShowOtpModal('email')} className="h-9 px-4 bg-[#007FFF] hover:bg-[#0066CC] text-white text-sm font-medium rounded-xl shadow-sm transition-colors shrink-0">Send OTP</button>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="block text-sm font-medium text-zinc-700">Phone Number</label>
                      <span className="flex items-center gap-1 text-[10px] font-medium text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full ring-1 ring-emerald-100">
                        <CheckCircle2 className="h-3 w-3" /> Verified
                      </span>
                    </div>
                    <div className="flex gap-3">
                      <input defaultValue="+1 (555) 123-4567" className={cn(inputCls, 'flex-1')} />
                      <button className="h-9 px-4 border border-zinc-200 text-sm font-medium text-zinc-700 hover:bg-zinc-50 rounded-xl shrink-0">Change</button>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-zinc-700">WhatsApp Number</label>
                    <div className="flex gap-3">
                      <input placeholder="+1 (555) 987-6543" className={cn(inputCls, 'flex-1')} />
                      <button className="h-9 px-4 bg-[#25D366] hover:bg-[#128C7E] text-white text-sm font-medium rounded-xl shrink-0 transition-colors">Verify Now</button>
                    </div>
                  </div>
                </SectionCard>

                {/* Change Password */}
                <SectionCard title="Change Password" sub="Update your password associated with this account.">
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
                    <button onClick={() => setShowPasswordSuccess(true)} className="h-9 px-5 bg-[#007FFF] hover:bg-[#0066CC] text-white text-sm font-medium rounded-xl shadow-sm transition-colors">Update Password</button>
                  </div>
                </SectionCard>

                {/* 2-Step Verification */}
                <SectionCard title="2-Step Verification" sub="Add an extra layer of security to your account.">
                  {[
                    { icon: Shield, label: 'Google Authenticator', desc: 'Use an authenticator app to generate one-time codes.', action: <button className="h-8 px-3 border border-zinc-200 text-xs font-medium text-zinc-700 hover:bg-zinc-50 rounded-lg">Setup</button> },
                    { icon: Smartphone, label: 'SMS / Text Message', desc: 'Receive a code via SMS to your verified phone number.', action: <ToggleSwitch checked={false} onChange={() => {}} /> },
                    { icon: Mail, label: 'Email Verification', desc: 'Receive a code via email to your verified address.', action: <ToggleSwitch checked={false} onChange={() => {}} /> },
                  ].map(({ icon: Icon, label, desc, action }, i) => (
                    <div key={i} className={cn("flex items-center justify-between py-3", i < 2 && "border-b border-zinc-100")}>
                      <div className="space-y-0.5">
                        <p className="font-medium flex items-center gap-2 text-[14px]"><Icon className="h-4 w-4 text-zinc-500" />{label}</p>
                        <p className="text-sm text-zinc-500">{desc}</p>
                      </div>
                      {action}
                    </div>
                  ))}
                </SectionCard>

                {/* Active Sessions */}
                <SectionCard title="Active Sessions" sub="Manage devices logged into your account.">
                  <div className="space-y-3">
                    {[
                      { device: 'MacBook Pro 16"', info: 'Chrome • Hyderabad, IN • 192.168.1.4', isCurrent: true },
                      { device: 'iPhone 15 Pro', info: 'Safari • Bangalore, IN • Last active: 2h ago', isCurrent: false },
                      { device: 'Windows PC', info: 'Chrome • Delhi, IN • Last active: 5h ago', isCurrent: false },
                      { device: 'iPad Air', info: 'Safari • Mumbai, IN • Last active: 22 Jan, 2026', isCurrent: false },
                    ].map(({ device, info, isCurrent }, i) => (
                      <div key={i} className={cn("flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-xl border gap-4",
                        isCurrent ? "border-[#007FFF]/20 bg-[#007FFF]/5" : "border-zinc-200 bg-white")}>
                        <div className="flex items-start gap-4">
                          <div className="mt-1">
                            {isCurrent ? <Smartphone className="h-5 w-5 text-[#007FFF]" /> : <Smartphone className="h-5 w-5 text-zinc-500" />}
                          </div>
                          <div>
                            <p className="font-medium text-sm text-zinc-900">{device}</p>
                            <p className="text-xs text-zinc-500 mt-1">{info}</p>
                          </div>
                        </div>
                        {isCurrent
                          ? <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#007FFF]/10 text-[#007FFF] text-xs font-semibold shrink-0">This Device</span>
                          : <button className="text-red-600 hover:text-red-700 font-medium text-sm hover:bg-red-50 px-3 py-1 rounded-lg shrink-0">Revoke</button>
                        }
                      </div>
                    ))}
                  </div>
                  <button className="w-full h-10 border border-zinc-200 text-zinc-600 hover:text-zinc-900 hover:bg-zinc-50 text-sm font-medium rounded-xl mt-2 flex items-center justify-center gap-2">
                    Sign out of all other devices
                  </button>
                </SectionCard>

                {/* Danger Zone */}
                <div className="bg-white border border-zinc-200 shadow-sm rounded-2xl overflow-hidden">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-6 border-b border-zinc-100 gap-4">
                    <div className="flex gap-4">
                      <div className="h-10 w-10 rounded-full bg-zinc-100 flex items-center justify-center shrink-0">
                        <User className="h-5 w-5 text-zinc-600" />
                      </div>
                      <div className="space-y-1">
                        <h4 className="font-semibold text-zinc-900">Deactivate Account</h4>
                        <p className="text-sm text-zinc-500 max-w-xl">Hide your profile and stop all activity. You can reactivate anytime by logging back in.</p>
                      </div>
                    </div>
                    <button className="h-9 px-4 border border-zinc-200 text-sm font-medium text-zinc-700 hover:bg-zinc-50 rounded-xl shrink-0">Deactivate</button>
                  </div>
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-6 gap-4 bg-red-50/10">
                    <div className="flex gap-4">
                      <div className="h-10 w-10 rounded-full bg-red-50 flex items-center justify-center shrink-0">
                        <Trash2 className="h-5 w-5 text-red-600" />
                      </div>
                      <div className="space-y-1">
                        <h4 className="font-semibold text-red-700">Delete Account</h4>
                        <p className="text-sm text-zinc-500 max-w-xl">Permanently remove your account and all data. This action is irreversible and cannot be undone.</p>
                      </div>
                    </div>
                    <button className="h-9 px-4 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-xl shadow-sm border-0 shrink-0">Delete Account</button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ════════════════ NOTIFICATIONS TAB ════════════════ */}
          {activeTab === 'notifications' && (
            <div className="bg-white border border-zinc-200 shadow-sm rounded-xl">
              <div className="flex flex-row items-center justify-between px-6 py-5 border-b border-zinc-100">
                <div className="space-y-1">
                  <h3 className="font-semibold text-[20px] text-zinc-900">Notifications</h3>
                  <p className="text-[14px] text-zinc-500">Manage delivery channels and granular alert preferences.</p>
                </div>
                <span className="inline-flex items-center px-3 py-1 rounded-full bg-zinc-100 text-zinc-700 text-[10px] font-bold uppercase tracking-wider">3 Channels Active</span>
              </div>
              <div className="p-6 space-y-8">
                {/* Channels */}
                <div className="space-y-4">
                  <h3 className="text-sm font-semibold text-zinc-900">Delivery Channels</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {[
                      { key: 'email' as const, icon: Mail, label: 'Email', sub: 'Reports sent to jane.doe@example.com.' },
                      { key: 'whatsapp' as const, icon: Smartphone, label: 'WhatsApp & SMS', sub: 'Alerts sent to +91 98*** **210.' },
                      { key: 'inapp' as const, icon: Bell, label: 'In-App', sub: 'Dashboard alerts & notifications.' },
                    ].map(({ key, icon: Icon, label, sub }) => (
                      <div key={key} className="rounded-xl border border-zinc-200 p-4 space-y-3 bg-white hover:border-zinc-300 transition-colors shadow-sm">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div className="p-2 bg-[#007FFF]/10 text-[#007FFF] rounded-full border border-[#007FFF]/20">
                              <Icon className="h-4 w-4" />
                            </div>
                            <span className="font-semibold text-sm text-zinc-900">{label}</span>
                          </div>
                          <ToggleSwitch checked={notifChannels[key]} onChange={v => setNotifChannels(c => ({ ...c, [key]: v }))} />
                        </div>
                        <p className="text-[12px] text-zinc-500">{sub}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="w-full h-px bg-zinc-100" />

                {/* Detailed Alerts */}
                <div className="space-y-6">
                  <div className="flex items-center gap-3">
                    <div className="h-6 w-1 bg-[#007FFF] rounded-full" />
                    <h3 className="text-lg font-bold text-zinc-900 tracking-tight">Detailed Alert Settings</h3>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {[
                      {
                        icon: CreditCard, title: 'Billing & Compliance', items: [
                          { key: 'payment' as const, label: 'Payment Confirmation', desc: 'When transactions are successful or failed.' },
                          { key: 'renewals' as const, label: 'Upcoming Renewals', desc: '3 days before subscription expiry.', badge: 'Critical' },
                          { key: 'gst' as const, label: 'GST & Tax Alerts', desc: 'Monthly invoice generation & TDS certificates.' },
                        ]
                      },
                      {
                        icon: Shield, title: 'Security & System', items: [
                          { key: 'newDevice' as const, label: 'New Device Login', desc: 'Alert when account accessed from unknown IP.' },
                          { key: 'roleChanges' as const, label: 'Team Role Changes', desc: 'Modifications to admin or editor access.' },
                        ]
                      },
                      {
                        icon: Layers, title: 'Inventory & Media', items: [
                          { key: 'campaignStatus' as const, label: 'Campaign Status Changes', desc: 'When campaigns go live, pause, or complete.' },
                          { key: 'creativeApprovals' as const, label: 'Creative Approvals', desc: 'Notifications for assets rejected by ad platforms.' },
                        ]
                      },
                      {
                        icon: Users, title: 'Team Management', items: [
                          { key: 'accessRequests' as const, label: 'Access Requests', desc: 'When team members request access to restricted tools.' },
                          { key: 'weeklyReports' as const, label: 'Weekly Activity Reports', desc: 'Summary of team performance and task completion.' },
                        ]
                      },
                    ].map(({ icon: Icon, title, items }) => (
                      <div key={title} className="space-y-3">
                        <div className="flex items-center gap-2 px-1">
                          <Icon className="h-4 w-4 text-zinc-500" />
                          <h4 className="text-sm font-medium text-zinc-900">{title}</h4>
                        </div>
                        <div className="border border-zinc-200 bg-white rounded-xl overflow-hidden shadow-sm">
                          <div className="divide-y divide-zinc-100">
                            {items.map(
  ({ key, label, desc, badge }: { key: NotificationKey; label: string; desc: string; badge?: string }) => (
                              <div key={key} className="flex items-center justify-between p-4 bg-white hover:bg-zinc-50/50 transition-colors">
                                <div className="space-y-0.5">
                                  <div className="flex items-center gap-2">
                                    <label className="text-sm font-medium text-zinc-900">{label}</label>
                                    {badge && <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-orange-50 text-orange-600 border border-orange-200 text-[10px] font-medium">{badge}</span>}
                                  </div>
                                  <p className="text-xs text-zinc-500">{desc}</p>
                                </div>
                                <ToggleSwitch checked={notifAlerts[key]} onChange={v => setNotifAlerts(a => ({ ...a, [key]: v }))} />
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ════════════════ INVENTORY TERMS TAB ════════════════ */}
          {activeTab === 'inventory' && (
            <div className="bg-white border border-zinc-200 shadow-sm rounded-xl min-h-[600px]">
              <div className="flex flex-row items-center justify-between px-6 py-5 border-b border-zinc-100">
                <div className="space-y-1">
                  <h3 className="text-xl font-bold text-zinc-900">Inventory Definitions</h3>
                  <p className="text-sm text-zinc-500">Configure rental terms and manage available inventory categories.</p>
                </div>
                <button onClick={() => setIsAddFormatOpen(true)}
                  className="h-9 px-4 bg-[#007FFF] hover:bg-[#0066CC] text-white text-xs font-medium rounded-full flex items-center gap-1.5 shadow-sm transition-colors">
                  <Plus className="h-3.5 w-3.5" /> Add Category
                </button>
              </div>
              <div className="p-6 space-y-3">
                {inventoryItems.map((item, index) => (
                  <div key={index} className={cn("group bg-white border rounded-xl shadow-sm hover:shadow-md hover:border-[#007FFF]/30 transition-all duration-200 relative overflow-hidden",
                    item.expanded ? "ring-1 ring-[#007FFF] border-[#007FFF]" : "border-zinc-200")}>
                    <div className={cn("absolute left-0 top-0 bottom-0 w-1 transition-all duration-300", item.isActive ? "bg-[#007FFF]" : "bg-zinc-200")} />
                    <div className="flex items-center justify-between p-4 pl-5">
                      <span className="font-medium text-sm text-zinc-900">{item.name}</span>
                      <div className="flex items-center gap-4 md:gap-6">
                        <div className="flex items-center gap-3">
                          <span className={cn("text-[10px] font-bold tracking-wider uppercase transition-colors", item.isActive ? "text-emerald-600" : "text-zinc-400")}>
                            {item.isActive ? "Active" : "Inactive"}
                          </span>
                          <ToggleSwitch checked={item.isActive} onChange={v => setInventoryItems(items => items.map((it, i) => i === index ? { ...it, isActive: v } : it))} />
                        </div>
                        <div className="h-8 w-px bg-zinc-100 mx-2 hidden md:block" />
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => setInventoryItems(items => items.map((it, i) => i === index ? { ...it, expanded: !it.expanded } : it))}
                            className={cn("hidden md:flex h-8 px-4 border text-xs font-medium rounded-lg transition-colors",
                              item.expanded ? "bg-[#007FFF] text-white border-[#007FFF]" : "border-zinc-200 text-zinc-500 hover:text-zinc-900 hover:bg-zinc-50")}>
                            Configure
                          </button>
                          <button onClick={() => setInventoryItems(items => items.filter((_, i) => i !== index))}
                            className="h-8 w-8 flex items-center justify-center text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded-lg">
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                    {item.expanded && (
                      <div className="px-5 pb-4 pt-0">
                        <div className="border-t border-dashed border-zinc-200 mb-5 mx-1" />
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 px-1 mb-6">
                          <div className="space-y-1.5">
                            <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Rental Commission (%)</label>
                            <input value={item.commission} onChange={e => setInventoryItems(items => items.map((it, i) => i === index ? { ...it, commission: e.target.value } : it))} className={inputCls} />
                          </div>
                          <div className="space-y-1.5">
                            <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">GST / Tax Rate (%)</label>
                            <input value={item.gst} onChange={e => setInventoryItems(items => items.map((it, i) => i === index ? { ...it, gst: e.target.value } : it))} className={inputCls} />
                          </div>
                          <div className="space-y-1.5">
                            <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Security Deposit (%)</label>
                            <input value={item.deposit} onChange={e => setInventoryItems(items => items.map((it, i) => i === index ? { ...it, deposit: e.target.value } : it))} className={inputCls} />
                          </div>
                        </div>
                        <div className="flex justify-end gap-3 items-center px-1">
                          <button className="h-8 px-3 text-zinc-500 hover:text-zinc-900 text-xs">Reset Default</button>
                          <button className="h-8 px-4 bg-[#007FFF] hover:bg-[#0066CC] text-white text-xs font-medium rounded-lg shadow-sm transition-colors">Save Configuration</button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Add Format Modal */}
              {isAddFormatOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={() => setIsAddFormatOpen(false)}>
                  <div className="bg-white rounded-2xl shadow-xl w-full max-w-[480px] p-0 overflow-hidden" onClick={e => e.stopPropagation()}>
                    <div className="p-6 pb-4">
                      <h3 className="text-xl font-semibold text-zinc-900">Add Rental Category</h3>
                      <p className="text-sm text-zinc-500 mt-1">Select a standard rental category to add to your inventory configuration.</p>
                    </div>
                    <div className="px-4 pb-2">
                      <div className="relative mb-2">
                        <Search className="absolute left-3 top-2.5 h-4 w-4 text-zinc-400" />
                        <input value={formatSearch} onChange={e => setFormatSearch(e.target.value)} placeholder="Search categories..." className={cn(inputCls, 'pl-9')} />
                      </div>
                      <div className="max-h-[300px] overflow-y-auto space-y-1 py-2">
                        {INVENTORY_FORMATS.filter(f => f.toLowerCase().includes(formatSearch.toLowerCase())).map(format => {
                          const isAdded = inventoryItems.some(item => item.name === format);
                          return (
                            <button key={format} onClick={() => {
                              if (!isAdded) {
                                setInventoryItems(items => [...items, { name: format, isActive: true, commission: '15', gst: '18', deposit: '10', expanded: false }]);
                                setIsAddFormatOpen(false);
                                setFormatSearch('');
                              }
                            }}
                              className={cn("w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm transition-colors",
                                isAdded ? "opacity-60 cursor-default" : "hover:bg-zinc-100 cursor-pointer")}>
                              <span className="font-medium text-zinc-700">{format}</span>
                              {isAdded && (
                                <span className="flex items-center gap-1 text-[10px] font-medium text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">
                                  <CheckCircle2 className="h-3 w-3" /> Added
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                    <div className="p-4 border-t border-zinc-100">
                      <button onClick={() => { setIsAddFormatOpen(false); setFormatSearch(''); }} className="w-full h-9 border border-zinc-200 text-sm text-zinc-700 hover:bg-zinc-50 rounded-xl">Cancel</button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ════════════════ HELP TAB ════════════════ */}
          {activeTab === 'help' && (
            <div className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Priority Support */}
                <div className="bg-white border border-zinc-200 shadow-sm rounded-xl flex flex-col">
                  <div className="px-6 pt-6 pb-4 border-b border-zinc-100 bg-zinc-50/50">
                    <h3 className="text-lg font-bold text-zinc-900">Priority Support</h3>
                    <p className="text-zinc-500 text-sm mt-0.5">Direct line to our dedicated agency support team.</p>
                  </div>
                  <div className="flex-1 px-3 py-4 space-y-1">
                    {[
                      { icon: Phone, color: 'blue', label: '+1 (888) 555-0123', sub: 'Dedicated Agency Line' },
                      { icon: Smartphone, color: 'green', label: '+1 (888) 555-0199', sub: 'WhatsApp Support' },
                      { icon: Mail, color: 'indigo', label: 'priority@overview.media', sub: 'Guaranteed 1h response' },
                    ].map(({ icon: Icon, color, label, sub }) => (
                      <div key={label} className="group flex items-center gap-4 p-3 rounded-lg hover:bg-zinc-50 transition-all border border-transparent hover:border-zinc-200 cursor-pointer">
                        <div className={cn("h-10 w-10 rounded-full flex items-center justify-center shrink-0 border transition-colors",
                          color === 'blue' ? "bg-blue-50 border-blue-100 group-hover:bg-[#007FFF] group-hover:border-[#007FFF]" :
                            color === 'green' ? "bg-green-50 border-green-100 group-hover:bg-[#25D366] group-hover:border-[#25D366]" :
                              "bg-indigo-50 border-indigo-100 group-hover:bg-indigo-600 group-hover:border-indigo-600")}>
                          <Icon className={cn("h-5 w-5 transition-colors group-hover:text-white",
                            color === 'blue' ? "text-[#007FFF]" : color === 'green' ? "text-[#25D366]" : "text-indigo-600")} />
                        </div>
                        <div>
                          <p className="font-semibold text-base text-zinc-900">{label}</p>
                          <p className="text-zinc-500 text-xs mt-0.5">{sub}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="px-5 pb-5 pt-2">
                    <button className="w-full h-10 bg-[#007FFF] hover:bg-[#0066CC] text-white font-semibold rounded-xl shadow-sm transition-colors">
                      Submit Priority Request
                    </button>
                  </div>
                </div>

                {/* Knowledge Base */}
                <div className="bg-white border border-zinc-200 shadow-sm rounded-xl flex flex-col">
                  <div className="px-6 pt-6 pb-4 border-b border-zinc-100 bg-zinc-50/50">
                    <h3 className="text-lg font-bold text-zinc-900">Knowledge Base</h3>
                    <p className="text-zinc-500 text-sm mt-0.5">Quick answers to common questions.</p>
                  </div>
                  <div className="flex-1 px-6 py-5 space-y-4">
                    <div className="relative">
                      <Search className="absolute left-3 top-2.5 h-4 w-4 text-zinc-400" />
                      <input placeholder="Search help articles..." className={cn(inputCls, 'pl-9 bg-zinc-50')} />
                    </div>
                    <div className="space-y-2 pt-1">
                      {[
                        "Integration Guide: Google Ad Manager",
                        "Inventory Commission & Payouts",
                        "Tax Reports & Financial Auditing",
                        "Multi-user Roles & Permissions",
                      ].map((article, i) => (
                        <button key={i}
                          className="w-full text-left p-3 rounded-lg border border-zinc-100 hover:border-[#007FFF]/30 hover:bg-blue-50/30 transition-all flex items-center justify-between group bg-white shadow-sm hover:shadow-md">
                          <span className="text-sm font-medium text-zinc-700 group-hover:text-[#007FFF] transition-colors">{article}</span>
                          <ExternalLink className="h-3.5 w-3.5 text-zinc-300 group-hover:text-[#007FFF] transition-colors" />
                        </button>
                      ))}
                    </div>
                    <div className="pt-2">
                      <button className="w-full text-xs text-zinc-400 hover:text-zinc-900 hover:underline transition-all h-8">View all 24 articles</button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Legal & Policies */}
              <div className="flex flex-col md:flex-row items-center justify-between gap-4 p-6 bg-white rounded-xl border border-zinc-200 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-zinc-50 rounded-lg border border-zinc-200">
                    <Shield className="h-5 w-5 text-zinc-500" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-zinc-900">Legal Center</h3>
                    <p className="text-xs text-zinc-500">Compliance and policy documents</p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-center md:justify-end gap-x-4 gap-y-2">
                  {['Terms of Service', 'Privacy Policy', 'Cookie Policy', 'Acceptable Use'].map((link, i) => (
                    <React.Fragment key={link}>
                      <button className="text-zinc-600 hover:text-[#007FFF] hover:underline font-medium text-[13px] transition-colors">{link}</button>
                      {i < 3 && <div className="h-3 w-px bg-zinc-300 hidden sm:block" />}
                    </React.Fragment>
                  ))}
                </div>
              </div>
            </div>
          )}

        </div>
      </div>

      {/* OTP Modal */}
      {showOtpModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={() => setShowOtpModal(null)}>
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-[400px] p-6" onClick={e => e.stopPropagation()}>
            <h3 className="text-lg font-semibold text-zinc-900 mb-1">Verify {showOtpModal === 'email' ? 'Email' : 'Phone'}</h3>
            <p className="text-sm text-zinc-500 mb-4">Enter the 6-digit verification code sent to your {showOtpModal === 'email' ? 'email' : 'phone'}.</p>
            <input placeholder="000000" maxLength={6} className={cn(inputCls, 'text-center text-lg tracking-widest font-mono mb-4')} />
            <div className="flex gap-3">
              <button onClick={() => setShowOtpModal(null)} className="flex-1 h-9 border border-zinc-200 text-sm text-zinc-700 hover:bg-zinc-50 rounded-xl">Cancel</button>
              <button onClick={() => setShowOtpModal(null)} className="flex-1 h-9 bg-[#007FFF] hover:bg-[#0066CC] text-white text-sm font-medium rounded-xl">Verify</button>
            </div>
          </div>
        </div>
      )}

      {/* Password Success Modal */}
      {showPasswordSuccess && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={() => setShowPasswordSuccess(false)}>
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-[400px] p-6 text-center" onClick={e => e.stopPropagation()}>
            <div className="h-12 w-12 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="h-6 w-6 text-green-600" />
            </div>
            <h3 className="text-lg font-semibold text-zinc-900 mb-1">Password Updated!</h3>
            <p className="text-sm text-zinc-500 mb-4">Your password has been updated successfully.</p>
            <button onClick={() => setShowPasswordSuccess(false)} className="w-full h-9 bg-[#007FFF] hover:bg-[#0066CC] text-white text-sm font-medium rounded-xl">Done</button>
          </div>
        </div>
      )}
    </div>
  );
}