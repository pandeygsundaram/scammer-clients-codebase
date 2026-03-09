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
  | 'payment' | 'renewals' | 'gst' | 'newDevice' | 'roleChanges'
  | 'campaignStatus' | 'creativeApprovals' | 'accessRequests' | 'weeklyReports';

// ─── Constants ────────────────────────────────────────────────────────────────
const TABS = [
  { id: 'profile', label: 'Profile' },
  { id: 'outline', label: 'OutLine' },
  { id: 'team', label: 'Team' },
  { id: 'billing', label: 'Billing' },
  { id: 'security', label: 'Security' },
  { id: 'notifications', label: 'Notifications' },
  // { id: 'inventory', label: 'Inventory Terms' },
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

// ─── Shared UI Components ─────────────────────────────────────────────────────

function Card({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn('bg-white border border-zinc-200 shadow-sm rounded-xl', className)}>
      {children}
    </div>
  );
}

function CardHeader({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <div className={cn('px-6 pt-6 pb-4', className)}>{children}</div>;
}

function CardContent({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <div className={cn('px-6 pb-6', className)}>{children}</div>;
}

function CardTitle({ children }: { children: React.ReactNode }) {
  return <h3 className="text-xl font-bold text-zinc-900">{children}</h3>;
}

function CardDescription({ children }: { children: React.ReactNode }) {
  return <p className="text-sm text-zinc-500 mt-0.5">{children}</p>;
}

function Separator() {
  return <div className="w-full h-px bg-zinc-100 my-1" />;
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
    <span className="flex items-center gap-1 text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full ring-1 ring-emerald-100">
      <CheckCircle2 className="h-3 w-3" /> VERIFIED
    </span>
  );
}

function PendingBadge() {
  return (
    <span className="flex items-center gap-1 text-xs font-medium text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full ring-1 ring-amber-100">
      <AlertTriangle className="h-3 w-3" /> Verification Pending
    </span>
  );
}

function ToggleSwitch({ checked, onChange, color = 'blue' }: { checked: boolean; onChange: (v: boolean) => void; color?: string }) {
  const bg = checked
    ? color === 'emerald' ? 'bg-emerald-600' : 'bg-[#007FFF]'
    : 'bg-zinc-200';
  return (
    <button
      onClick={() => onChange(!checked)}
      className={cn('relative w-10 h-5 rounded-full transition-colors shrink-0', bg)}
    >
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
      <ToggleSwitch checked={checked} onChange={onToggle} />
    </div>
  );
}

function CompletionRow({ label, done, pending }: { label: string; done: boolean; pending?: boolean }) {
  return (
    <div className="flex items-center justify-between text-sm">
      <div className="flex items-center gap-3">
        {done ? (
          <CheckCircle2 className="h-5 w-5 text-emerald-500" />
        ) : (
          <div className={cn('h-5 w-5 rounded-full border-2 flex items-center justify-center', pending ? 'border-orange-200' : 'border-zinc-200')}>
            {pending && <div className="h-2 w-2 rounded-full bg-orange-300" />}
          </div>
        )}
        <span className={done ? 'text-zinc-700' : 'text-zinc-600'}>{label}</span>
      </div>
      <span className={cn('font-medium text-xs', done ? 'text-emerald-600' : 'text-orange-500')}>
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

const inputCls = "w-full h-9 px-3 text-sm rounded-lg border border-zinc-200 bg-zinc-50/50 shadow-sm transition-colors placeholder:text-zinc-400 focus:outline-none focus:ring-1 focus:ring-[#007FFF] focus:bg-white";
const selectCls = "w-full h-9 px-3 text-sm rounded-lg border border-zinc-200 bg-zinc-50/50 shadow-sm transition-colors focus:outline-none focus:ring-1 focus:ring-[#007FFF]";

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

  const [inventoryItems, setInventoryItems] = useState(
    INVENTORY_FORMATS.map(n => ({ name: n, isActive: true, commission: '15', gst: '18', deposit: '10', expanded: false }))
  );
  const [isAddFormatOpen, setIsAddFormatOpen] = useState(false);
  const [formatSearch, setFormatSearch] = useState('');

  const [notifChannels, setNotifChannels] = useState({ email: true, whatsapp: true, inapp: true });
  const [notifAlerts, setNotifAlerts] = useState<Record<NotificationKey, boolean>>({
    payment: true, renewals: true, gst: true, newDevice: true, roleChanges: true,
    campaignStatus: true, creativeApprovals: true, accessRequests: true, weeklyReports: false,
  });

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

  return (
    <div className="space-y-6 pb-24">

      {/* ── Header (Figma style) ── */}
      <div className="flex flex-col gap-2 bg-white border border-zinc-200 shadow-sm rounded-xl p-6 mb-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-3xl font-bold tracking-tight text-zinc-900">Agency Settings</h1>
            <p className="text-zinc-500">Manage your agency profile, security preferences, and operational configurations.</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => window.location.reload()}
              className="h-9 px-4 rounded-lg border border-zinc-200 text-zinc-700 text-sm font-medium hover:bg-zinc-50 transition-colors shadow-sm"
            >Cancel</button>
          <button
              onClick={() => {
                setIsSaving(true);
                setTimeout(() => {
                  setIsSaving(false);
                  if (onComplete) onComplete();
                }, 1200);
              }}
              disabled={isSaving}
              className="h-9 px-5 bg-[#007FFF] hover:bg-[#0066CC]  text-white rounded-lg text-sm font-medium shadow-sm disabled:opacity-50 flex items-center gap-2 transition-colors"
            >
              {isSaving ? <><Loader2 className="w-4 h-4 animate-spin" /> Saving…</> : 'Save Changes'}
            </button>
          </div>
        </div>
      </div>

      {/* ── Tab Bar (Figma underline style, outside the card) ── */}
      <div className="relative">
        <div className="flex overflow-x-auto bg-white gap-0">
          {TABS.map(t => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={cn(
                'whitespace-nowrap px-14.5 py-3 text-sm font-medium transition-colors border-b-2 rounded-none focus:outline-none',
                activeTab === t.id
                  ? 'border-[#007FFF] text-[#007FFF] bg-transparent'
                  : 'border-transparent text-zinc-500 hover:text-zinc-800 bg-transparent'
              )}
            >{t.label}</button>
          ))}
        </div>
        <div className="w-full h-px bg-zinc-200" />
      </div>

      {/* ── Tab Content ── */}
      <div className="space-y-6">

        {/* ════════════════ PROFILE TAB (existing code unchanged) ════════════════ */}
        {activeTab === 'profile' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
            <div className="lg:col-span-2 space-y-6">

              <Card>
                <CardHeader>
                  <CardTitle>Company Profile & Address</CardTitle>
                  <CardDescription>Primary details about your agency identity and registered location.</CardDescription>
                </CardHeader>
                <CardContent>
                  <Separator />
                  <div className="space-y-5 pt-4">
                    <Field label="Register Company Name as per Government" required>
                      <input value={formData.registered_name} onChange={e => set('registered_name', e.target.value)} className={inputCls} />
                    </Field>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="md:col-span-2">
                        <div className="flex items-center justify-between mb-1.5">
                          <label className="block text-sm font-medium text-zinc-700">Brand / Company Name people have to see <span className="text-red-500">*</span></label>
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
                        className="w-full px-3 py-2 text-sm rounded-lg border border-zinc-200 bg-zinc-50/50 shadow-sm transition-colors placeholder:text-zinc-400 focus:outline-none focus:ring-1 focus:ring-[#007FFF] focus:bg-white resize-none" />
                      <div className="flex justify-between mt-1">
                        <p className="text-xs text-zinc-400">Brief description of your agency</p>
                        <span className="text-xs font-medium text-zinc-400">{bioLength} characters</span>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Field label="Location / Branch Name">
                        <input value={formData.location} onChange={e => set('location', e.target.value)} placeholder="e.g. Head Office" className={inputCls} />
                      </Field>
                      <Field label="City" required>
                        <input value={formData.city} onChange={e => set('city', e.target.value)} className={inputCls} />
                      </Field>
                    </div>
                    <Field label="Complete Address" required>
                      <textarea value={formData.address} onChange={e => set('address', e.target.value)} rows={2}
                        className="w-full px-3 py-2 text-sm rounded-lg border border-zinc-200 bg-zinc-50/50 shadow-sm focus:outline-none focus:ring-1 focus:ring-[#007FFF] focus:bg-white resize-none" />
                    </Field>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Field label="Pincode"><input value={formData.pincode} onChange={e => set('pincode', e.target.value)} maxLength={6} className={inputCls} /></Field>
                      <Field label="State"><input value={formData.state} onChange={e => set('state', e.target.value)} className={inputCls} /></Field>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Business Billing Details</CardTitle>
                  <CardDescription>Financial information (GST, PAN, Bank) for invoicing and tax purposes.</CardDescription>
                </CardHeader>
                <CardContent>
                  <Separator />
                  <div className="space-y-5 pt-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <label className="block text-sm font-medium text-zinc-700">GST Number <span className="text-red-500">*</span></label>
                          <VerifiedBadge verified={billing.is_gst_verified} />
                        </div>
                        <div className="relative">
                          <FileText className="absolute left-3 top-2.5 h-4 w-4 text-zinc-400" />
                          <input value={billing.gst_number} onChange={e => setBillingField('gst_number', e.target.value)}
                            className={cn(inputCls, 'pl-9', billing.is_gst_verified ? 'text-zinc-500' : '')}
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
                          <input value={billing.pan_number} onChange={e => setBillingField('pan_number', e.target.value)} className={cn(inputCls, 'pl-9 pr-24')} />
                          <button className="absolute right-1 top-1 bottom-1 px-3 text-xs font-semibold text-emerald-600 hover:text-emerald-700">Verify Now</button>
                        </div>
                      </div>
                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <label className="block text-sm font-medium text-zinc-700">TAN Number</label>
                          <VerifiedBadge verified={billing.is_tan_verified} />
                        </div>
                        <input value={billing.tan_number} onChange={e => setBillingField('tan_number', e.target.value)}
                          className={cn(inputCls, billing.is_tan_verified ? 'text-zinc-500' : '')}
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
                        className="w-full px-3 py-2 text-sm rounded-lg border border-zinc-200 bg-zinc-50/50 shadow-sm focus:outline-none focus:ring-1 focus:ring-[#007FFF] focus:bg-white resize-none" />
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
                          <div className="flex items-center justify-between rounded-lg border border-zinc-200 bg-zinc-50/50 p-1 pl-3 h-9 shadow-sm">
                            <div className="flex items-center gap-2">
                              <div className="flex h-6 w-6 items-center justify-center rounded bg-zinc-100"><Smartphone className="h-4 w-4 text-zinc-400" /></div>
                              <span className="text-sm font-medium text-zinc-700">Upload QR Image</span>
                            </div>
                            <button className="h-7 px-3 border border-zinc-200 bg-white text-xs font-medium text-zinc-700 rounded-md hover:bg-zinc-100 shadow-sm">Browse</button>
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
                          <div key={i} className="p-3 bg-zinc-50/50 rounded-xl border border-zinc-200 hover:border-zinc-300 transition-colors">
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
                                <button onClick={() => setGateways(g => g.filter((_, idx) => idx !== i))} className="h-8 w-8 flex items-center justify-center text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded-lg">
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
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Contact Information</CardTitle>
                  <CardDescription>How clients and partners can reach you.</CardDescription>
                </CardHeader>
                <CardContent>
                  <Separator />
                  <div className="space-y-4 pt-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Field label="Contact Person Name"><input value={formData.contact_person} onChange={e => set('contact_person', e.target.value)} className={inputCls} /></Field>
                      <Field label="Designation"><input value={formData.contact_person_designation} onChange={e => set('contact_person_designation', e.target.value)} className={inputCls} /></Field>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Field label="Email Address" required>
                        <div className="relative">
                          <Mail className="absolute left-3 top-2.5 h-4 w-4 text-zinc-400" />
                          <input type="email" value={formData.contact_person_email} onChange={e => set('contact_person_email', e.target.value)} className={cn(inputCls, 'pl-9')} />
                        </div>
                      </Field>
                      <Field label="Phone Number" required>
                        <div className="relative">
                          <Phone className="absolute left-3 top-2.5 h-4 w-4 text-zinc-400" />
                          <input type="tel" value={formData.contact_person_phone} onChange={e => set('contact_person_phone', e.target.value)} className={cn(inputCls, 'pl-9')} />
                        </div>
                      </Field>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Sidebar */}
            <div className="lg:col-span-1">
              <div className="sticky top-6 space-y-6">
                <Card>
                  <CardContent className="flex flex-col items-center py-8 px-6">
                    <div className="relative mb-5">
                      <div className="w-28 h-28 rounded-full border border-zinc-200 shadow-md overflow-hidden bg-zinc-100 flex items-center justify-center">
                        {formData.image
                          ? <img src={formData.image} alt="Logo" className="w-full h-full object-cover" />
                          : <span className="text-3xl font-bold text-zinc-300">AG</span>}
                      </div>
                      <button onClick={() => fileInputRef.current?.click()}
                        className="absolute bottom-0 right-0 p-2 bg-white text-zinc-900 rounded-full hover:bg-zinc-100 transition-colors shadow-sm ring-2 ring-white cursor-pointer border border-zinc-200">
                        <Edit2 className="h-4 w-4" />
                      </button>
                    </div>
                    <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                    <div className="text-center space-y-1.5 mb-5">
                      <h3 className="text-2xl font-bold text-zinc-900 tracking-tight">CineRentals Agency</h3>
                      <div className="flex items-center justify-center gap-2 mt-1">
                        <span className="inline-flex items-center px-3 py-0.5 rounded-full text-xs font-bold bg-white text-zinc-900 border border-zinc-900">Pro Plan</span>
                        <span className="flex items-center gap-1.5 text-xs text-zinc-500 font-bold uppercase tracking-wider">
                          <span className="h-2 w-2 rounded-full bg-emerald-500" /> Active
                        </span>
                      </div>
                    </div>
                    <div className="mb-8">
                      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-[#007FFF] border border-blue-100">
                        <FileBadge className="h-3.5 w-3.5" />
                        <span className="text-xs font-semibold tracking-wide uppercase">Verified Rental Company</span>
                      </div>
                    </div>
                    <div className="grid grid-cols-3 w-full border-y border-zinc-100 py-6 mb-6">
                      <div className="flex flex-col items-center gap-1 border-r border-zinc-100">
                        <span className="text-lg font-bold text-zinc-900">500+</span>
                        <span className="text-xs text-zinc-400 uppercase font-medium">Inventory</span>
                      </div>
                      <div className="flex flex-col items-center gap-1 border-r border-zinc-100">
                        <span className="text-lg font-bold text-zinc-900">4.9</span>
                        <span className="text-xs text-zinc-400 uppercase font-medium">Rating</span>
                      </div>
                      <div className="flex flex-col items-center gap-1">
                        <span className="text-lg font-bold text-zinc-900">12y</span>
                        <span className="text-xs text-zinc-400 uppercase font-medium">Experience</span>
                      </div>
                    </div>
                    <div className="flex flex-col gap-3 w-full">
                      <button className="w-full h-10 border border-zinc-200 hover:bg-zinc-50 text-zinc-700 rounded-lg text-sm font-medium transition-colors">View Public Storefront</button>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader><CardTitle>Profile Completion</CardTitle></CardHeader>
                  <CardContent>
                    <div className="space-y-2 mb-5">
                      <div className="flex items-center justify-between text-sm font-medium">
                        <span className="text-zinc-500">Overall Progress</span>
                        <span className="text-[#007FFF]">{completionPercentage}%</span>
                      </div>
                      <div className="h-2 w-full bg-zinc-100 rounded-full overflow-hidden">
                        <div className="h-full bg-[#007FFF] rounded-full transition-all duration-500" style={{ width: `${completionPercentage}%` }} />
                      </div>
                    </div>
                    <div className="space-y-4">
                      <CompletionRow label="Basic Info" done={!!(formData.registered_name && formData.city && formData.address)} />
                      <CompletionRow label="Billing Details" done={!!(billing.gst_number)} />
                      <CompletionRow label="Contact Info" done={!!(formData.contact_person_email && formData.contact_person_phone)} />
                      <CompletionRow label="Agency Portfolio" done={!!(formData.website || formData.behance_dribbble)} pending />
                      <CompletionRow label="Team Members" done={false} pending />
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        )}

        {/* ════════════════ OUTLINE TAB ════════════════ */}
        {activeTab === 'outline' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Why Work With Us */}
            <Card>
              <CardHeader className="pb-4">
                <CardTitle>Why Work With Us?</CardTitle>
                <CardDescription>Highlight your agency&apos;s unique value propositions</CardDescription>
              </CardHeader>
              <CardContent>
                <Separator />
                <div className="flex flex-col gap-4 mt-4">
                  {reasons.map((reason, idx) => (
                    <div key={idx} className="group relative p-4 rounded-lg border border-zinc-200 bg-white hover:border-zinc-300 transition-all">
                      <div className="absolute top-3 right-3 z-10">
                        <button onClick={() => setReasons(reasons.filter((_, i) => i !== idx))}
                          className="h-8 w-8 flex items-center justify-center text-zinc-400 hover:text-red-500 hover:bg-red-50 rounded-lg">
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
                            className="w-full px-3 py-2 text-sm rounded-lg border border-zinc-200 bg-zinc-50/50 shadow-sm focus:outline-none focus:ring-1 focus:ring-[#007FFF] focus:bg-white resize-none" />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <button onClick={() => setReasons([...reasons, { title: '', description: '' }])}
                  className="w-full mt-4 h-12 border-2 border-dashed border-zinc-200 hover:border-indigo-300 hover:bg-indigo-50 text-zinc-500 hover:text-indigo-600 text-sm font-medium flex items-center justify-center gap-2 transition-all duration-200 rounded-lg">
                  <Plus className="w-4 h-4" /> Add New Reason
                </button>
              </CardContent>
            </Card>

            {/* Execution Process */}
            <Card>
              <CardHeader className="pb-4">
                <CardTitle>Our Execution Process</CardTitle>
                <CardDescription>End-to-end campaign management workflow</CardDescription>
              </CardHeader>
              <CardContent>
                <Separator />
                <div className="space-y-3 mt-4">
                  {phases.map((phase, idx) => (
                    <div key={idx} className="group relative flex items-start gap-4 p-3 rounded-lg border border-zinc-200 bg-zinc-50/30 hover:bg-zinc-50 hover:border-zinc-300 transition-all duration-200">
                      <div className="pt-2.5 shrink-0">
                        <div className="h-6 w-6 rounded-full bg-zinc-200 flex items-center justify-center text-xs font-bold text-zinc-600">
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
                      <button onClick={() => setPhases(phases.filter((_, i) => i !== idx))}
                        className="h-8 w-8 flex items-center justify-center text-zinc-400 hover:text-red-500 hover:bg-red-50 rounded-lg mt-1 shrink-0">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
                <button onClick={() => setPhases([...phases, { name: '', description: '' }])}
                  className="w-full mt-4 h-12 border-2 border-dashed border-zinc-200 hover:border-indigo-300 hover:bg-indigo-50 text-zinc-500 hover:text-indigo-600 rounded-lg font-medium flex items-center justify-center gap-2 transition-all duration-200">
                  <Plus className="h-4 w-4" /> Add New Phase
                </button>
              </CardContent>
            </Card>

            {/* Social Media */}
            <Card>
              <CardHeader className="pb-4">
                <CardTitle>Social Media & Online Presence</CardTitle>
                <CardDescription>Connect your digital footprint to your agency profile.</CardDescription>
              </CardHeader>
              <CardContent>
                <Separator />
                <div className="grid grid-cols-2 gap-4 mt-4">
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
                      <label className="block text-sm font-medium text-zinc-700">{label}</label>
                      <input value={(formData as any)[field] || ''} onChange={e => set(field, e.target.value)} placeholder={placeholder} className={inputCls} />
                    </div>
                  ))}
                </div>
                <div className="mt-4 space-y-1.5">
                  <label className="block text-sm font-medium text-zinc-700">Other Links (Clutch, Glassdoor, etc.)</label>
                  <input value={formData.other_link} onChange={e => set('other_link', e.target.value)} placeholder="Add other relevant URLs…" className={inputCls} />
                </div>
              </CardContent>
            </Card>

            {/* Company Statistics */}
            <Card>
              <CardHeader className="pb-4">
                <CardTitle>Company Statistics</CardTitle>
                <CardDescription>Key metrics displayed on your portfolio header</CardDescription>
              </CardHeader>
              <CardContent>
                <Separator />
                <div className="space-y-4 mt-4">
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
              </CardContent>
            </Card>
          </div>
        )}

        {/* ════════════════ TEAM TAB ════════════════ */}
        {activeTab === 'team' && (
          <div className="space-y-8">
            {/* Team Management */}
            <Card>
              <div className="flex flex-row items-center justify-between px-6 py-5 border-b border-zinc-100">
                <div className="space-y-1">
                  <CardTitle>Team Management</CardTitle>
                  <CardDescription>Manage access and permissions for your agency members.</CardDescription>
                </div>
                <button
                  onClick={() => setSettingsTeam(t => [...t, { id: Date.now(), name: 'New Member', email: 'member@overview.media', role: 'viewer', status: 'Invited', initials: 'NM', image: '' }])}
                  className="h-9 px-4 bg-[#007FFF] hover:bg-[#0066CC] text-white rounded-lg text-sm font-medium flex items-center gap-2 shadow-sm transition-colors">
                  <Plus className="h-4 w-4" /> Invite Member
                </button>
              </div>
              <CardContent className="pt-5">
                <div className="space-y-4">
                  {settingsTeam.map(member => (
                    <div key={member.id} className="group relative flex items-center justify-between p-4 rounded-lg border border-zinc-200 bg-white hover:border-zinc-300 transition-all duration-200">
                      <div className="flex items-center gap-4">
                        <div className={cn("h-9 w-9 rounded-full border overflow-hidden flex items-center justify-center text-sm font-semibold",
                          member.status === 'Active' ? "bg-emerald-50 text-emerald-600 border-emerald-100" : "bg-orange-50 text-orange-600 border-orange-100")}>
                          {member.image ? <img src={member.image} alt={member.name} className="w-full h-full object-cover" /> : member.initials}
                        </div>
                        <div>
                          <p className="font-medium text-sm text-zinc-900">{member.name}</p>
                          <p className="text-xs text-zinc-500">{member.email}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-2">
                          <div className={cn("h-2.5 w-2.5 rounded-full", member.status === "Active" ? "bg-emerald-500" : "bg-orange-400")} />
                          <span className={cn("text-xs font-bold", member.status === 'Invited' ? 'text-orange-600' : 'text-zinc-600')}>{member.status}</span>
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
                        <div className="h-4 w-px bg-zinc-200" />
                        <button onClick={() => setSettingsTeam(t => t.filter(m => m.id !== member.id))}
                          className="h-8 w-8 flex items-center justify-center text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded-lg">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Meet the Team */}
            <Card>
              <div className="flex flex-row items-center justify-between px-6 py-5 border-b border-zinc-100">
                <div className="space-y-1">
                  <div className="flex items-center gap-3">
                    <div className="h-6 w-1 bg-[#007FFF] rounded-full" />
                    <h3 className="text-lg font-bold text-zinc-900 tracking-tight">Meet the Team</h3>
                  </div>
                  <p className="text-sm text-zinc-500 pl-4">The experts managing your production needs.</p>
                </div>
                <button onClick={() => setIsAddMemberOpen(true)}
                  className="h-9 px-4 bg-[#007FFF] hover:bg-[#0066CC] text-white rounded-lg text-sm font-medium flex items-center gap-2 shadow-sm transition-colors">
                  <Plus className="h-4 w-4" /> Add Member
                </button>
              </div>
              <CardContent className="pt-6">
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
                            <div className="px-2 py-0.5 rounded-full border border-zinc-200 bg-zinc-50 text-xs font-medium text-zinc-600 shrink-0">{member.experience}</div>
                          </div>
                          <p className="text-sm text-zinc-500 font-medium">{member.role}</p>
                        </div>
                        <button className="w-full flex justify-between items-center text-zinc-400 hover:text-[#007FFF] font-medium text-xs pt-2 border-t border-zinc-100 transition-colors">
                          View Profile <ChevronRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {isAddMemberOpen && (
              <SimpleModal title="Add Team Member" desc="Add a new key member to your agency's public profile." onClose={() => setIsAddMemberOpen(false)}>
                <div className="space-y-4 py-4">
                  <Field label="Full Name"><input value={newMemberForm.name} onChange={e => setNewMemberForm(f => ({ ...f, name: e.target.value }))} placeholder="e.g. Sarah Connor" className={inputCls} /></Field>
                  <Field label="Role / Designation"><input value={newMemberForm.role} onChange={e => setNewMemberForm(f => ({ ...f, role: e.target.value }))} placeholder="e.g. Senior Producer" className={inputCls} /></Field>
                  <Field label="Experience"><input value={newMemberForm.experience} onChange={e => setNewMemberForm(f => ({ ...f, experience: e.target.value }))} placeholder="e.g. 5+ Years" className={inputCls} /></Field>
                </div>
                <div className="flex gap-3 justify-end pt-2">
                  <button onClick={() => setIsAddMemberOpen(false)} className="h-9 px-4 rounded-lg border border-zinc-200 text-sm text-zinc-700 hover:bg-zinc-50">Cancel</button>
                  <button onClick={() => {
                    setTeamMembers(t => [...t, { id: Date.now(), name: newMemberForm.name, role: newMemberForm.role, experience: newMemberForm.experience, image: 'https://images.unsplash.com/photo-1633332755192-727a05c4013d?w=400&auto=format&fit=crop&q=60' }]);
                    setNewMemberForm({ name: '', role: '', experience: '' });
                    setIsAddMemberOpen(false);
                  }} className="h-9 px-5 bg-[#007FFF] hover:bg-[#0066CC] text-white rounded-lg text-sm font-medium">Add Member</button>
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
                  <button onClick={() => setIsEditMemberOpen(false)} className="h-9 px-4 rounded-lg border border-zinc-200 text-sm text-zinc-700 hover:bg-zinc-50">Cancel</button>
                  <button onClick={() => {
                    const name = (document.getElementById('edit-name') as HTMLInputElement)?.value;
                    const role = (document.getElementById('edit-role') as HTMLInputElement)?.value;
                    const exp = (document.getElementById('edit-exp') as HTMLInputElement)?.value;
                    setTeamMembers(t => t.map(m => m.id === currentMember.id ? { ...m, name, role, experience: exp } : m));
                    setIsEditMemberOpen(false);
                  }} className="h-9 px-5 bg-[#007FFF] hover:bg-[#0066CC] text-white rounded-lg text-sm font-medium">Save Changes</button>
                </div>
              </SimpleModal>
            )}
          </div>
        )}

        {/* ════════════════ BILLING TAB ════════════════ */}
        {activeTab === 'billing' && (
          <div className="space-y-6">
            {/* Current Plan */}
            <Card className="overflow-hidden">
              <div className="flex items-center justify-between px-6 py-5 border-b border-zinc-100">
                <div className="space-y-1">
                  <h3 className="text-base font-semibold text-zinc-900">Subscription & Billing</h3>
                  <p className="text-sm text-zinc-500">Manage your plan, billing details and invoices.</p>
                </div>
                <div className="flex items-center gap-1.5 bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-full border border-emerald-100">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-xs font-semibold uppercase tracking-wide">Active</span>
                </div>
              </div>
              <div className="flex flex-col md:flex-row">
                <div className="p-6 md:p-8 flex-1 flex flex-col justify-center">
                  <div className="flex flex-col gap-6">
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-sm font-medium text-zinc-500">Current Plan</span>
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-100 text-xs font-normal">Renews Dec 1, 2025</span>
                      </div>
                      <div className="flex items-baseline gap-1.5">
                        <h2 className="text-3xl font-bold text-zinc-900">Pro Plan</h2>
                        <span className="text-2xl text-zinc-300 font-light mx-2">|</span>
                        <div className="flex items-baseline gap-0.5">
                          <span className="text-2xl font-bold text-zinc-900">₹2,499</span>
                          <span className="text-sm text-zinc-500 font-medium">/mo</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-3">
                      <button className="h-9 px-5 bg-[#007FFF] hover:bg-[#0066CC] text-white text-sm font-medium rounded-lg shadow-sm transition-colors">Upgrade Plan</button>
                      <button className="h-9 px-5 border border-zinc-200 text-zinc-700 hover:bg-zinc-50 text-sm font-medium rounded-lg flex items-center gap-2 transition-colors">
                        <FileText className="w-4 h-4 text-zinc-400" /> Invoices
                      </button>
                    </div>
                  </div>
                </div>
                <div className="p-6 md:py-8 w-full md:w-80 bg-zinc-50/80 border-t md:border-t-0 md:border-l border-zinc-100 flex flex-col justify-center">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="text-sm font-semibold text-zinc-900">Included in Pro</h4>
                    <button className="text-xs font-medium text-[#007FFF] hover:text-[#0066CC]">Full comparison</button>
                  </div>
                  <ul className="space-y-3">
                    {['Unlimited Projects & Teams', 'Priority 24/7 Support', 'Advanced Analytics Dashboard', 'Custom User Roles & Permissions', 'GST Compliant Invoicing'].map((benefit, i) => (
                      <li key={i} className="flex items-start gap-2.5 text-sm text-zinc-600">
                        <CheckCircle2 className="w-4 h-4 text-[#007FFF] shrink-0 mt-0.5" />
                        <span className="leading-tight">{benefit}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </Card>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Payment Methods */}
              <Card className="flex flex-col">
                <div className="flex items-center justify-between px-6 py-5 border-b border-zinc-100 bg-zinc-50/30">
                  <div className="space-y-1">
                    <h3 className="text-base font-semibold text-zinc-900">Payment Methods</h3>
                    <p className="text-sm text-zinc-500">Manage your saved cards and billing options.</p>
                  </div>
                  <button className="h-8 px-3 border border-zinc-200 bg-white text-zinc-700 text-xs font-medium hover:bg-zinc-50 rounded-lg flex items-center gap-1.5 shadow-sm">
                    <Plus className="h-3.5 w-3.5" /> Add New
                  </button>
                </div>
                <CardContent className="pt-5 space-y-4 flex-1">
                  <div className="flex items-center justify-between p-4 rounded-lg border border-zinc-200 bg-white shadow-sm hover:border-zinc-300 transition-all group">
                    <div className="flex items-center gap-4">
                      <div className="h-10 w-16 bg-zinc-100 border border-zinc-200 rounded flex items-center justify-center text-zinc-500">
                        <CreditCard className="h-5 w-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-medium text-sm text-zinc-900">Visa ending in 4242</p>
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-zinc-100 text-zinc-600 border border-zinc-200 text-xs font-medium">Default</span>
                        </div>
                        <p className="text-xs text-zinc-500 mt-0.5">Expires 12/2025</p>
                      </div>
                    </div>
                    <button className="text-zinc-400 hover:text-red-600 hover:bg-red-50 px-3 py-1 rounded-lg text-xs font-medium transition-colors">Remove</button>
                  </div>
                  <div className="flex items-center justify-between p-4 rounded-lg border border-zinc-200 bg-white hover:border-zinc-300 transition-all group">
                    <div className="flex items-center gap-4">
                      <div className="h-10 w-16 bg-zinc-100 border border-zinc-200 rounded flex items-center justify-center text-zinc-500">
                        <Smartphone className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="font-medium text-sm text-zinc-900">UPI</p>
                        <p className="text-xs text-zinc-500 mt-0.5">jane@upi</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button className="text-zinc-500 hover:text-zinc-900 text-xs font-medium px-2 py-1 rounded-lg hover:bg-zinc-50">Set as Default</button>
                      <div className="h-4 w-px bg-zinc-200" />
                      <button className="text-zinc-400 hover:text-red-600 hover:bg-red-50 px-3 py-1 rounded-lg text-xs font-medium transition-colors">Remove</button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Billing Details */}
              <Card className="flex flex-col">
                <div className="px-6 py-5 border-b border-zinc-100">
                  <h3 className="text-base font-semibold text-zinc-900">Billing Details</h3>
                  <p className="text-sm text-zinc-500">Manage your payment methods and billing information.</p>
                </div>
                <CardContent className="pt-5 flex-1">
                  <div className="space-y-4">
                    <Field label="Company Name"><input defaultValue="Overview Media Pvt Ltd" className={inputCls} /></Field>
                    <div className="space-y-4 pt-1">
                      <Field label="GSTIN / Tax ID"><input defaultValue="27AABCU9603R1ZN" className={inputCls} /></Field>
                    </div>
                    <div className="w-full h-px bg-zinc-100" />
                    <Field label="Street Address"><input defaultValue="123 Main Street, Andheri West" className={inputCls} /></Field>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Field label="City"><input defaultValue="Mumbai" className={inputCls} /></Field>
                      <Field label="Postal Code"><input defaultValue="400053" className={inputCls} /></Field>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Field label="State"><input defaultValue="Maharashtra" className={inputCls} /></Field>
                      <Field label="Country"><input defaultValue="India" className={inputCls} /></Field>
                    </div>
                    <button className="w-full h-10 bg-[#007FFF] hover:bg-[#0066CC] text-white rounded-lg text-sm font-medium mt-2 transition-colors">Save Changes</button>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Transaction History */}
            <Card className="overflow-hidden">
              <div className="flex items-center justify-between px-6 py-5 border-b border-zinc-100 bg-white">
                <div className="space-y-1">
                  <h3 className="text-base font-semibold text-zinc-900">Transaction History</h3>
                  <p className="text-sm text-zinc-500">View and manage your recent billing activity.</p>
                </div>
                <button className="h-8 px-3 border border-zinc-200 bg-white text-zinc-700 text-xs font-medium hover:bg-zinc-50 rounded-lg flex items-center gap-1.5 shadow-sm transition-colors">
                  <Download className="h-3.5 w-3.5" /> Export CSV
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-white border-b border-zinc-100">
                      {['Due Date', 'Description', 'Status', 'Total Amt', 'Invoice'].map((h, i) => (
                        <th key={h} className={cn("py-3 text-xs font-bold text-zinc-500 uppercase tracking-wider", i === 0 ? 'pl-6 text-left' : i === 4 ? 'pr-6 text-right' : 'px-4 text-left')}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      { date: 'Nov 01, 2025', desc: 'Pro Plan - Monthly Subscription', amount: '₹2,499.00' },
                      { date: 'Oct 01, 2025', desc: 'Pro Plan - Monthly Subscription', amount: '₹2,499.00' },
                      { date: 'Sep 01, 2025', desc: 'Pro Plan - Monthly Subscription', amount: '₹2,499.00' },
                      { date: 'Aug 01, 2025', desc: 'Pro Plan - Monthly Subscription', amount: '₹2,499.00' },
                    ].map((row, i) => (
                      <tr key={i} className="border-b border-zinc-100 hover:bg-zinc-50/40 transition-colors">
                        <td className="pl-6 py-4 font-medium text-zinc-700">{row.date}</td>
                        <td className="px-4 py-4 text-zinc-600">{row.desc}</td>
                        <td className="px-4 py-4 font-medium text-zinc-700">Paid</td>
                        <td className="px-4 py-4 font-bold text-zinc-900">{row.amount}</td>
                        <td className="pr-6 py-4 text-right">
                          <button className="flex items-center gap-1.5 text-zinc-500 hover:text-zinc-900 transition-colors ml-auto text-sm font-medium">
                            <Download className="h-4 w-4" /> Download
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="flex justify-center py-4 border-t border-zinc-100 bg-white">
                <button className="text-xs text-zinc-400 hover:text-zinc-900 font-normal hover:underline transition-all">View all transactions</button>
              </div>
            </Card>
          </div>
        )}

        {/* ════════════════ SECURITY TAB ════════════════ */}
        {activeTab === 'security' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
            <div className="lg:col-span-2 space-y-6">

              {/* Contact Verification */}
              <Card>
                <div className="flex flex-row items-center justify-between px-6 py-5 border-b border-zinc-100">
                  <div className="space-y-1">
                    <CardTitle>Contact Verification</CardTitle>
                    <CardDescription>Manage your verified email and phone number for account security.</CardDescription>
                  </div>
                </div>
                <CardContent className="pt-5 space-y-6">
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-zinc-700">Email Address</label>
                    <div className="flex gap-3">
                      <input defaultValue="jane.doe@example.com" className={cn(inputCls, 'flex-1')} />
                      <button onClick={() => setShowOtpModal('email')} className="h-9 px-4 bg-[#007FFF] hover:bg-[#0066CC] text-white text-sm font-medium rounded-lg shadow-sm transition-colors shrink-0">Send OTP</button>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="block text-sm font-medium text-zinc-700">Phone Number</label>
                      <span className="flex items-center gap-1 text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full ring-1 ring-emerald-100">
                        <CheckCircle2 className="h-3 w-3" /> Verified
                      </span>
                    </div>
                    <div className="flex gap-3">
                      <input defaultValue="+1 (555) 123-4567" className={cn(inputCls, 'flex-1')} />
                      <button className="h-9 px-4 border border-zinc-200 text-sm font-medium text-zinc-700 hover:bg-zinc-50 rounded-lg shrink-0">Change</button>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-zinc-700">WhatsApp Number</label>
                    <div className="flex gap-3">
                      <input placeholder="+1 (555) 987-6543" className={cn(inputCls, 'flex-1')} />
                      <button className="h-9 px-4 bg-[#25D366] hover:bg-[#128C7E] text-white text-sm font-medium rounded-lg shrink-0 transition-colors shadow-sm">Verify Now</button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Change Password */}
              <Card>
                <div className="flex flex-row items-center justify-between px-6 py-5 border-b border-zinc-100">
                  <div className="space-y-1">
                    <CardTitle>Change Password</CardTitle>
                    <CardDescription>Update your password associated with this account.</CardDescription>
                  </div>
                </div>
                <CardContent className="pt-5 space-y-4">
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
                </CardContent>
              </Card>

              {/* 2-Step Verification */}
              <Card>
                <div className="flex flex-row items-center justify-between px-6 py-5 border-b border-zinc-100">
                  <div className="space-y-1">
                    <CardTitle>2-Step Verification</CardTitle>
                    <CardDescription>Add an extra layer of security to your account.</CardDescription>
                  </div>
                </div>
                <CardContent className="pt-2 space-y-0">
                  {[
                    { icon: Shield, label: 'Google Authenticator', desc: 'Use an authenticator app to generate one-time codes.', action: <button className="h-8 px-3 border border-zinc-200 text-xs font-medium text-zinc-700 hover:bg-zinc-50 rounded-lg">Setup</button> },
                    { icon: Smartphone, label: 'SMS / Text Message', desc: 'Receive a code via SMS to your verified phone number.', action: <ToggleSwitch checked={false} onChange={() => {}} /> },
                    { icon: Mail, label: 'Email Verification', desc: 'Receive a code via email to your verified address.', action: <ToggleSwitch checked={false} onChange={() => {}} /> },
                  ].map(({ icon: Icon, label, desc, action }, i) => (
                    <div key={i} className={cn("flex items-center justify-between py-4", i < 2 && "border-b border-zinc-100")}>
                      <div className="space-y-0.5">
                        <p className="font-medium flex items-center gap-2 text-sm"><Icon className="h-4 w-4 text-zinc-500" />{label}</p>
                        <p className="text-sm text-zinc-500">{desc}</p>
                      </div>
                      {action}
                    </div>
                  ))}
                </CardContent>
              </Card>

              {/* Active Sessions */}
              <Card>
                <div className="flex flex-row items-center justify-between px-6 py-5 border-b border-zinc-100">
                  <div className="space-y-1">
                    <CardTitle>Active Sessions</CardTitle>
                    <CardDescription>Manage devices logged into your account.</CardDescription>
                  </div>
                  <div className="h-10 w-10 rounded-full bg-[#007FFF]/10 flex items-center justify-center">
                    <Smartphone className="h-5 w-5 text-[#007FFF]" />
                  </div>
                </div>
                <CardContent className="pt-5 space-y-4">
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
                          <Smartphone className={cn("h-6 w-6", isCurrent ? "text-[#007FFF]" : "text-zinc-500")} />
                        </div>
                        <div>
                          <p className="font-medium text-sm text-zinc-900">{device}</p>
                          <p className="text-xs text-zinc-500 mt-1">{info}</p>
                        </div>
                      </div>
                      {isCurrent
                        ? <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#007FFF]/10 text-[#007FFF] text-xs font-semibold shrink-0">This Device</span>
                        : <button className="text-red-600 hover:text-red-700 font-medium text-sm hover:bg-red-50 px-3 py-1 rounded-lg shrink-0 transition-colors">Revoke</button>
                      }
                    </div>
                  ))}
                  <button className="w-full h-10 border border-zinc-200 text-zinc-600 hover:text-zinc-900 hover:bg-zinc-50 text-sm font-medium rounded-lg mt-2 flex items-center justify-center gap-2 transition-colors">
                    Sign out of all other devices
                  </button>
                </CardContent>
              </Card>

              {/* Danger Zone */}
              <Card className="overflow-hidden">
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
                  <button className="h-9 px-4 border border-zinc-200 text-sm font-medium text-zinc-700 hover:bg-zinc-50 rounded-lg shrink-0 transition-colors">Deactivate</button>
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
                  <button className="h-9 px-4 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-lg shrink-0 shadow-sm transition-colors">Delete Account</button>
                </div>
              </Card>
            </div>
          </div>
        )}

        {/* ════════════════ NOTIFICATIONS TAB ════════════════ */}
        {activeTab === 'notifications' && (
          <Card>
            <div className="flex flex-row items-center justify-between px-6 py-5 border-b border-zinc-100">
              <div className="space-y-1">
                <CardTitle>Notifications</CardTitle>
                <CardDescription>Manage delivery channels and granular alert preferences.</CardDescription>
              </div>
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-zinc-100 text-zinc-900 border border-zinc-200 text-xs font-bold">3 Channels Active</span>
            </div>
            <CardContent className="pt-6 space-y-8">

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
                      <p className="text-xs text-zinc-500">{sub}</p>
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
                        { key: 'payment' as NotificationKey, label: 'Payment Confirmation', desc: 'When transactions are successful or failed.' },
                        { key: 'renewals' as NotificationKey, label: 'Upcoming Renewals', desc: '3 days before subscription expiry.', badge: 'Critical' },
                        { key: 'gst' as NotificationKey, label: 'GST & Tax Alerts', desc: 'Monthly invoice generation & TDS certificates.' },
                      ]
                    },
                    {
                      icon: Shield, title: 'Security & System', items: [
                        { key: 'newDevice' as NotificationKey, label: 'New Device Login', desc: 'Alert when account accessed from unknown IP.' },
                        { key: 'roleChanges' as NotificationKey, label: 'Team Role Changes', desc: 'Modifications to admin or editor access.' },
                      ]
                    },
                    {
                      icon: Layers, title: 'Inventory & Media', items: [
                        { key: 'campaignStatus' as NotificationKey, label: 'Campaign Status Changes', desc: 'When campaigns go live, pause, or complete.' },
                        { key: 'creativeApprovals' as NotificationKey, label: 'Creative Approvals', desc: 'Notifications for assets rejected by ad platforms.' },
                      ]
                    },
                    {
                      icon: Users, title: 'Team Management', items: [
                        { key: 'accessRequests' as NotificationKey, label: 'Access Requests', desc: 'When team members request access to restricted tools.' },
                        { key: 'weeklyReports' as NotificationKey, label: 'Weekly Activity Reports', desc: 'Summary of team performance and task completion.' },
                      ]
                    },
                  ].map(({ icon: Icon, title, items }) => (
                    <div key={title} className="space-y-3">
                      <div className="flex items-center gap-2 px-1">
                        <Icon className="h-4 w-4 text-zinc-500" />
                        <h4 className="text-sm font-medium text-zinc-900">{title}</h4>
                      </div>
                      <div className="border border-zinc-200 bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-200">
                        <div className="divide-y divide-zinc-100">
                          {items.map(({ key, label, desc, badge }: { key: NotificationKey; label: string; desc: string; badge?: string }) => (
                            <div key={key} className="flex items-center justify-between p-4 bg-white hover:bg-zinc-50/50 transition-colors">
                              <div className="space-y-0.5">
                                <div className="flex items-center gap-2">
                                  <label className="text-sm font-medium text-zinc-900">{label}</label>
                                  {badge && <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-orange-50 text-orange-600 border border-orange-200 text-xs font-medium">{badge}</span>}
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
            </CardContent>
          </Card>
        )}

        {/* ════════════════ INVENTORY TERMS TAB ════════════════ */}
        {activeTab === 'inventory' && (
          <Card className="min-h-96">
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
            <CardContent className="pt-5 space-y-3">
              {inventoryItems.map((item, index) => (
                <div key={index} className={cn(
                  "group bg-white border rounded-xl shadow-sm hover:shadow-md hover:border-[#007FFF]/30 transition-all duration-200 relative overflow-hidden",
                  item.expanded ? "ring-1 ring-[#007FFF] border-[#007FFF]" : "border-zinc-200"
                )}>
                  <div className={cn("absolute left-0 top-0 bottom-0 w-1 transition-all duration-300", item.isActive ? "bg-[#007FFF]" : "bg-zinc-200")} />
                  <div className="flex items-center justify-between p-4 pl-5">
                    <span className="font-medium text-sm text-zinc-900">{item.name}</span>
                    <div className="flex items-center gap-4 md:gap-6">
                      <div className="flex items-center gap-3">
                        <span className={cn("text-xs font-bold tracking-wider uppercase transition-colors", item.isActive ? "text-emerald-600" : "text-zinc-400")}>
                          {item.isActive ? "Active" : "Inactive"}
                        </span>
                        <ToggleSwitch checked={item.isActive} onChange={v => setInventoryItems(items => items.map((it, i) => i === index ? { ...it, isActive: v } : it))} color="emerald" />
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
                          className="h-8 w-8 flex items-center justify-center text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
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
                          <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Rental Commission (%)</label>
                          <input value={item.commission} onChange={e => setInventoryItems(items => items.map((it, i) => i === index ? { ...it, commission: e.target.value } : it))} className={inputCls} />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">GST / Tax Rate (%)</label>
                          <input value={item.gst} onChange={e => setInventoryItems(items => items.map((it, i) => i === index ? { ...it, gst: e.target.value } : it))} className={inputCls} />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Security Deposit (%)</label>
                          <input value={item.deposit} onChange={e => setInventoryItems(items => items.map((it, i) => i === index ? { ...it, deposit: e.target.value } : it))} className={inputCls} />
                        </div>
                      </div>
                      <div className="flex justify-end gap-3 items-center px-1">
                        <button className="h-8 px-3 text-zinc-500 hover:text-zinc-900 text-xs font-medium">Reset Default</button>
                        <button className="h-8 px-4 bg-[#007FFF] hover:bg-[#0066CC] text-white text-xs font-medium rounded-lg shadow-sm transition-colors">Save Configuration</button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </CardContent>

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
                    <div className="max-h-72 overflow-y-auto space-y-1 py-2">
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
                              <span className="flex items-center gap-1 text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">
                                <CheckCircle2 className="h-3 w-3" /> Added
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <div className="p-4 border-t border-zinc-100">
                    <button onClick={() => { setIsAddFormatOpen(false); setFormatSearch(''); }} className="w-full h-9 border border-zinc-200 text-sm text-zinc-700 hover:bg-zinc-50 rounded-lg transition-colors">Cancel</button>
                  </div>
                </div>
              </div>
            )}
          </Card>
        )}

        {/* ════════════════ HELP TAB ════════════════ */}
        {activeTab === 'help' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Priority Support */}
              <Card className="flex flex-col overflow-hidden">
                <div className="px-6 pt-6 pb-4 border-b border-zinc-100 bg-zinc-50/50">
                  <CardTitle>Priority Support</CardTitle>
                  <CardDescription>Direct line to our dedicated agency support team.</CardDescription>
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
                  <button className="w-full h-10 bg-[#007FFF] hover:bg-[#0066CC] text-white font-semibold rounded-lg shadow-sm transition-all hover:scale-[1.01] active:scale-[0.99]">
                    Submit Priority Request
                  </button>
                </div>
              </Card>

              {/* Knowledge Base */}
              <Card className="flex flex-col overflow-hidden">
                <div className="px-6 pt-6 pb-4 border-b border-zinc-100 bg-zinc-50/50">
                  <CardTitle>Knowledge Base</CardTitle>
                  <CardDescription>Quick answers to common questions.</CardDescription>
                </div>
                <div className="flex-1 px-6 py-5 space-y-4">
                  <div className="relative group">
                    <Search className="absolute left-3 top-2.5 h-4 w-4 text-zinc-400 group-focus-within:text-[#007FFF] transition-colors" />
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
                  <div className="pt-2 mt-auto">
                    <button className="w-full text-xs text-zinc-400 hover:text-zinc-900 h-8 hover:underline transition-all">View all 24 articles</button>
                  </div>
                </div>
              </Card>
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
                    <button className="text-zinc-600 hover:text-[#007FFF] hover:underline font-medium text-sm transition-colors">{link}</button>
                    {i < 3 && <div className="h-3 w-px bg-zinc-300 hidden sm:block" />}
                  </React.Fragment>
                ))}
              </div>
            </div>
          </div>
        )}

      </div>

      {/* OTP Modal */}
      {showOtpModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={() => setShowOtpModal(null)}>
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-[400px] p-6" onClick={e => e.stopPropagation()}>
            <h3 className="text-lg font-semibold text-zinc-900 mb-1">Verify {showOtpModal === 'email' ? 'Email' : 'Phone'}</h3>
            <p className="text-sm text-zinc-500 mb-4">Enter the 6-digit verification code sent to your {showOtpModal === 'email' ? 'email' : 'phone'}.</p>
            <input placeholder="000000" maxLength={6} className={cn(inputCls, 'text-center text-lg tracking-widest font-mono mb-4')} />
            <div className="flex gap-3">
              <button onClick={() => setShowOtpModal(null)} className="flex-1 h-9 border border-zinc-200 text-sm text-zinc-700 hover:bg-zinc-50 rounded-lg transition-colors">Cancel</button>
              <button onClick={() => setShowOtpModal(null)} className="flex-1 h-9 bg-[#007FFF] hover:bg-[#0066CC] text-white text-sm font-medium rounded-lg transition-colors">Verify</button>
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
            <button onClick={() => setShowPasswordSuccess(false)} className="w-full h-9 bg-[#007FFF] hover:bg-[#0066CC] text-white text-sm font-medium rounded-lg transition-colors">Done</button>
          </div>
        </div>
      )}
    </div>
  );
}