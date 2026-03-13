'use client';

import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  Camera, Trash2, Check, Loader2, Mail, Phone, Plus, Search,
  Shield, Bell, CreditCard, Users, FileText, HelpCircle, User,
  ExternalLink, Download, AlertTriangle, CheckCircle2, Smartphone,
  Layers, Globe, Edit2, Lock, Save, Building2, FileBadge,
  ChevronDown, ChevronRight, X, MoreHorizontal
} from 'lucide-react';

// ─── API ──────────────────────────────────────────────────────────────────────
const BASE_URL =
  process.env.NEXT_PUBLIC_DJANGO_BASE_URL ??
  'https://django-backend-to6oqnny4a-el.a.run.app';
const ENDPOINT = `${BASE_URL}/api/accounts/user-account/`;

function getAuthToken(): string {
  if (typeof window === 'undefined') return '';
  return localStorage.getItem('cineartery_auth_token') ?? '';
}

function authHeaders(): HeadersInit {
  return { Authorization: `Bearer ${getAuthToken()}` };
}

/**
 * GET — always JSON.
 * PATCH — ALWAYS FormData (never application/json).
 *
 * Why: The Django backend calls request.data.getlist() internally for
 * certain fields (outline, company_statistics, billing_details).
 * getlist() is a QueryDict method that only exists when the request is
 * multipart/form-data.  Sending application/json makes request.data a
 * plain dict, which has no getlist() → 500 "'dict' object has no attribute 'getlist'".
 *
 * Rule: nested objects are JSON-stringified and appended as strings.
 * Scalar fields are appended as strings (null → skipped).
 */
async function apiFetch<T>(method: 'GET' | 'PATCH', body?: FormData): Promise<T> {
  const res = await fetch(ENDPOINT, {
    method,
    headers: {
      ...authHeaders(),
      // ⚠️ Do NOT set Content-Type when body is FormData —
      // the browser sets it (including the multipart boundary) automatically.
    },
    cache: 'no-store',
    body,
  });
  const json = await res.json();
  if (!res.ok || !json.status) throw new Error(json.message ?? `HTTP ${res.status}`);
  return json.data as T;
}

/**
 * Build a FormData with the bracket-notation field names Django DRF expects.
 *
 * WHY bracket notation:
 *   The backend uses nested serializers (not CharField) for billing_details,
 *   company_statistics, and outline. DRF's multipart parser reconstructs nested
 *   objects from bracket-notation keys like `billing_details[gst_number]`.
 *   Sending JSON.stringify'd strings causes:
 *     "Invalid data. Expected a dictionary, but got str."
 *
 * Field encoding rules:
 *   flat scalars        →  key = String(value)
 *   billing_details     →  billing_details[subkey] = value   (one key per field)
 *   company_statistics  →  company_statistics[i][label] = UUID
 *                          company_statistics[i][value] = text
 *   outline             →  outline[work_with_us]       = JSON string of array
 *                          outline[execution_process]  = JSON string of array
 *   image               →  image = File (only when imageFile is passed)
 */
function buildFormData(
  flatFields: Record<string, string | null>,
  billingDetails: BillingDetails,
  companyStatistics: StatisticItem[],
  outline: { work_with_us: OutlineReason[]; execution_process: OutlinePhase[] },
  imageFile?: File | null
): FormData {
  const fd = new FormData();

  // ── 1. flat scalar fields ────────────────────────────────────────────────────
  for (const [key, value] of Object.entries(flatFields)) {
    if (value !== null && value !== undefined && value !== '') {
      fd.append(key, value);
    }
  }

  // ── 2. billing_details  →  billing_details[key] ──────────────────────────────
  const billingMap: Record<string, unknown> = {
    registered_company:  billingDetails.registered_company,
    gst_number:          billingDetails.gst_number,
    pan_number:          billingDetails.pan_number,
    tan_number:          billingDetails.tan_number,
    tds_type:            billingDetails.tds_type,
    business_type:       billingDetails.business_type,
    bank_name:           billingDetails.bank_name,
    account_number:      billingDetails.account_number,
    ifsc_code:           billingDetails.ifsc_code,
    account_type:        billingDetails.account_type,
    bank_branch:         billingDetails.bank_branch,
    upi_id:              billingDetails.upi_id,
    is_registered:       billingDetails.is_registered,
    is_digital_invoice:  billingDetails.is_digital_invoice,
  };
  for (const [key, val] of Object.entries(billingMap)) {
    if (val === undefined || val === null) continue;
    fd.append(`billing_details[${key}]`, String(val));
  }

  // ── 3. company_statistics  →  [i][label]=UUID, [i][value]=text ───────────────
  // stat.id = UUID from statistics-list. Backend key is "label"; "value" is the display text.
  companyStatistics.forEach((stat, i) => {
    if (!stat.id) return; // skip rows where user hasn't selected a metric yet
    fd.append(`company_statistics[${i}][label]`, stat.id); // UUID required by backend
    fd.append(`company_statistics[${i}][value]`, stat.value);
  });

  // ── 4. outline  →  JSON-stringified arrays inside bracket keys ───────────────
  // The outline sub-fields (work_with_us, execution_process) are arrays, and DRF
  // reads them via outline[work_with_us] as a JSON string — confirmed by backend.
  if (outline.work_with_us.length) {
    fd.append('outline[work_with_us]', JSON.stringify(outline.work_with_us));
  }
  if (outline.execution_process.length) {
    fd.append('outline[execution_process]', JSON.stringify(outline.execution_process));
  }

  // ── 5. image ──────────────────────────────────────────────────────────────────
  if (imageFile) {
    fd.append('image', imageFile);
  }

  return fd;
}

// ─── Types ────────────────────────────────────────────────────────────────────
// id = UUID from statistics-list (sent as company_statistics[i][label] to backend)
// name = display label from statistics-list (shown in <select>)
// value = the user-entered metric text (e.g. '500+')
interface StatisticOption { id: string; name: string; }
interface StatisticItem { id: string; name: string; value: string; }
interface OutlineReason { title: string; description: string; subtitle?: string; }
interface OutlinePhase { name: string; description: string; }

// Payment Gateway
interface PaymentGateway { id?: string; name: string; payment_link: string; }
interface PaginatedGateways {
  links: { next: string; previous: string };
  page: { previous: number | null; next: number | null };
  count: number; total_count: number;
  results: PaymentGateway[];
}

// Team Management
interface UserListItem { id: string; email: string | null; full_name: string | null; }
interface TeamMemberEntry {
  id: string;
  user: UserListItem | null;
  designation: string | null;
  access_type: string | null;
  access_type_value: string | null;
}
interface Team {
  id: string;
  movie: string | null;
  name: string;
  name_value: string;
  movie_team: TeamMemberEntry[];
}

// API helpers for new endpoints
const GW_ENDPOINT = `${BASE_URL}/api/accounts/payment-gateway/`;
const TEAM_ENDPOINT = `${BASE_URL}/api/accounts/team-management/`;
const USER_LIST_ENDPOINT = `${BASE_URL}/api/accounts/user-list/`;

async function gwFetch<T>(method: string, url: string, body?: object): Promise<T> {
  const res = await fetch(url, {
    method,
    headers: { ...authHeaders(), 'Content-Type': 'application/json' },
    cache: 'no-store',
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json();
  if (!res.ok || json.status === false) throw new Error(json.message ?? `HTTP ${res.status}`);
  return json.data as T;
}

interface BillingDetails {
  billing_name: string;
  registered_company: string;
  gst_number: string; is_gst_verified: boolean;
  pan_number: string; is_pan_verified: boolean;
  tan_number: string; is_tan_verified: boolean;
  tds_type: string; business_type: string;
  bank_name: string; account_number: string; ifsc_code: string;
  account_type: string; bank_branch: string;
  address: string; pincode: string; city: string; state: string;
  upi_id: string; qr_code: string | null;
  is_registered: boolean; is_digital_invoice: boolean;
}

interface UserAccountData {
  user_type?: string;
  screen_name?: string | null;
  registered_name?: string | null;
  brand_name?: string | null;
  established_year?: string | null;
  about_company?: string | null;
  about_user?: string | null;
  image?: string | null;
  location?: string | null;
  city?: string | null;
  address?: string | null;
  pincode?: string | null;
  state?: string | null;
  whatsapp_number?: string | null;
  willing_relocate?: string | null;
  willing_travel?: string | null;
  availability?: string | null;
  contact_person?: string | null;
  contact_person_designation?: string | null;
  contact_person_email?: string | null;
  contact_person_phone?: string | null;
  website?: string | null;
  linkedin_page?: string | null;
  instagram?: string | null;
  facebook_page?: string | null;
  twitter?: string | null;
  youtube_channel?: string | null;
  behance_dribbble?: string | null;
  agency_showreel?: string | null;
  other_link?: string | null;
  profile_completion_percentage?: number;
  payment_gateway?: PaymentGateway[];
  company_statistics?: StatisticItem[];
  outline?: {
    id?: string;
    work_with_us?: any;
    execution_process?: any;
  } | null;
  billing_details?: Partial<BillingDetails> | null;
  user?: {
    email?: string;
    mobile?: string;
    full_name?: string;
    designation?: string;
    gender?: string;
    dob?: string;
  } | null;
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
  { id: 'help', label: 'Help & Support' },
];

// Statistic options are fetched from /api/accounts/statistics-list/ — see statisticOptions state

const INVENTORY_FORMATS = [
  'Newspaper', 'Magazine', 'Web Portal', 'Radio', 'TV', 'OTT Streaming',
  'Paid Advertising', 'Public Presence & SEO', 'Social Media',
  'Movie Piracy Control', 'Hoardings', 'Transit Media', 'Flex & Poster', 'Cinema Hall',
];

const DEFAULT_BILLING: BillingDetails = {
  billing_name: '',
  registered_company: '',
  gst_number: '', is_gst_verified: false,
  pan_number: '', is_pan_verified: false,
  tan_number: '', is_tan_verified: false,
  tds_type: '', business_type: '',
  bank_name: '', account_number: '', ifsc_code: '',
  account_type: '', bank_branch: '',
  address: '', pincode: '', city: '', state: '',
  upi_id: '', qr_code: null,
  is_registered: false, is_digital_invoice: false,
};

// ─── Helpers ──────────────────────────────────────────────────────────────────
function cn(...classes: (string | boolean | undefined | null)[]) {
  return classes.filter(Boolean).join(' ');
}

function n(v: string | null | undefined): string { return v ?? ''; }

function parseOutlineField(field: any): any[] {
  if (!field) return [];
  if (Array.isArray(field)) return field;
  if (typeof field === 'string') {
    try { return JSON.parse(field); } catch { return []; }
  }
  if (typeof field === 'object') {
    const keys = Object.keys(field);
    if (keys.length === 0) return [];
    const isArrayLike = keys.every(k => !isNaN(Number(k)));
    if (isArrayLike) return Object.values(field);
    return [field];
  }
  return [];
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
    <button onClick={() => onChange(!checked)} className={cn('relative w-10 h-5 rounded-full transition-colors shrink-0', bg)}>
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
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [pendingImageFile, setPendingImageFile] = useState<File | null>(null);

  // ── Profile form state ──
  const [formData, setFormData] = useState({
    registered_name: '',
    brand_name: '',
    established_year: '',
    about_company: '',
    image: null as string | null,
    location: '', city: '', address: '',
    pincode: '', state: '',
    screen_name: '',
    whatsapp_number: '',
    about_user: '',
    availability: '',
    willing_relocate: '',
    willing_travel: '',
    contact_person: '', contact_person_designation: '',
    contact_person_email: '', contact_person_phone: '',
    website: '', linkedin_page: '', instagram: '', facebook_page: '',
    twitter: '', youtube_channel: '', behance_dribbble: '', agency_showreel: '', other_link: '',
  });

  const [userInfo, setUserInfo] = useState({ email: '', mobile: '', full_name: '', designation: '' });
  const [completionPct, setCompletionPct] = useState(0);

  const [sameAsRegistered, setSameAsRegistered] = useState(false);
  const [billing, setBilling] = useState<BillingDetails>(DEFAULT_BILLING);
  const [gateways, setGateways] = useState<PaymentGateway[]>([]);
  const [gwLoading, setGwLoading] = useState(false);
  const [gwPage, setGwPage] = useState(1);
  const [gwTotalCount, setGwTotalCount] = useState(0);
  const GW_PAGE_SIZE = 10;

  const [teams, setTeams] = useState<Team[]>([]);
  const [teamLoading, setTeamLoading] = useState(false);
  const [userList, setUserList] = useState<UserListItem[]>([]);
  const [userListLoading, setUserListLoading] = useState(false);
  const [isCreateTeamOpen, setIsCreateTeamOpen] = useState(false);
  const [isAddTeamMemberOpen, setIsAddTeamMemberOpen] = useState<string | null>(null);
  const [newTeamForm, setNewTeamForm] = useState({ name: '', designation: '', access_type: 'can_edit', userId: '' });
  const [userSearch, setUserSearch] = useState('');

  const filteredUsers = useMemo(() =>
    userList.filter(u => {
      const q = userSearch.toLowerCase();
      return !q || (u.full_name ?? '').toLowerCase().includes(q) || (u.email ?? '').toLowerCase().includes(q) || u.id.includes(q);
    }),
    [userList, userSearch]
  );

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
  const [statistics, setStatistics] = useState<StatisticItem[]>([]);
  const [statisticOptions, setStatisticOptions] = useState<StatisticOption[]>([]);

  const [notifChannels, setNotifChannels] = useState({ email: true, whatsapp: true, inapp: true });
  const [notifAlerts, setNotifAlerts] = useState<Record<NotificationKey, boolean>>({
    payment: true, renewals: true, gst: true, newDevice: true, roleChanges: true,
    campaignStatus: true, creativeApprovals: true, accessRequests: true, weeklyReports: false,
  });

  const [showOtpModal, setShowOtpModal] = useState<string | null>(null);
  const [showPasswordSuccess, setShowPasswordSuccess] = useState(false);
  const [passwords, setPasswords] = useState({ current: '', new: '', confirm: '' });

  // ── Load data from API ──
  const loadData = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      // GET uses JSON — that's fine, only PATCH needs FormData
      const res = await fetch(ENDPOINT, {
        method: 'GET',
        headers: { ...authHeaders(), 'Content-Type': 'application/json' },
        cache: 'no-store',
      });
      const json = await res.json();
      if (!res.ok || !json.status) throw new Error(json.message ?? `HTTP ${res.status}`);
      const data: UserAccountData = json.data;

      setFormData({
        registered_name: n(data.registered_name),
        brand_name: n(data.brand_name),
        established_year: n(data.established_year),
        about_company: n(data.about_company),
        image: data.image ?? null,
        location: n(data.location),
        city: n(data.city),
        address: n(data.address),
        pincode: n(data.pincode),
        state: n(data.state),
        screen_name: n(data.screen_name),
        whatsapp_number: n(data.whatsapp_number),
        about_user: n(data.about_user),
        availability: n(data.availability),
        willing_relocate: n(data.willing_relocate),
        willing_travel: n(data.willing_travel),
        contact_person: n(data.contact_person),
        contact_person_designation: n(data.contact_person_designation),
        contact_person_email: n(data.contact_person_email),
        contact_person_phone: n(data.contact_person_phone),
        website: n(data.website),
        linkedin_page: n(data.linkedin_page),
        instagram: n(data.instagram),
        facebook_page: n(data.facebook_page),
        twitter: n(data.twitter),
        youtube_channel: n(data.youtube_channel),
        behance_dribbble: n(data.behance_dribbble),
        agency_showreel: n(data.agency_showreel),
        other_link: n(data.other_link),
      });

      if (data.user) {
        setUserInfo({
          email: n(data.user.email),
          mobile: n(data.user.mobile),
          full_name: n(data.user.full_name),
          designation: n(data.user.designation),
        });
      }

      setCompletionPct(data.profile_completion_percentage ?? 0);

      if (data.payment_gateway?.length) setGateways(data.payment_gateway);

      // Fetch the statistics master-list (UUID → name) so the dropdown shows real names
      // and saving sends valid UUIDs as company_statistics[i][label].
      try {
        const statsRes = await fetch(
          `${BASE_URL}/api/accounts/statistics-list/?paginate=False`,
          { headers: authHeaders(), cache: 'no-store' }
        );
        const statsJson = await statsRes.json();
        const opts: StatisticOption[] = (statsJson.data?.results ?? []).map(
          (r: { id: string; name: string }) => ({ id: r.id, name: r.name })
        );
        setStatisticOptions(opts);

        // Map the profile's company_statistics onto the fetched options.
        // Backend returns each stat with id=UUID and value=text.
        if (data.company_statistics?.length) {
          setStatistics(
            data.company_statistics
              .map((s: { id?: string; label?: string; value: string }) => {
                const uuid = s.id ?? s.label ?? '';
                const match = opts.find(o => o.id === uuid);
                return { id: uuid, name: match?.name ?? uuid, value: s.value };
              })
              .filter((s: { id: string }) => s.id)
          );
        }
      } catch {
        // Stats list failure is non-fatal — saving will just omit company_statistics
      }

      if (data.billing_details) {
        const bd = data.billing_details;
        setBilling({
          billing_name: n(bd.billing_name),
          registered_company: n(bd.registered_company),
          gst_number: n(bd.gst_number), is_gst_verified: bd.is_gst_verified ?? false,
          pan_number: n(bd.pan_number), is_pan_verified: bd.is_pan_verified ?? false,
          tan_number: n(bd.tan_number), is_tan_verified: bd.is_tan_verified ?? false,
          tds_type: n(bd.tds_type), business_type: n(bd.business_type),
          bank_name: n(bd.bank_name), account_number: n(bd.account_number),
          ifsc_code: n(bd.ifsc_code), account_type: n(bd.account_type),
          bank_branch: n(bd.bank_branch), address: n(bd.address),
          pincode: n(bd.pincode), city: n(bd.city), state: n(bd.state),
          upi_id: n(bd.upi_id), qr_code: bd.qr_code ?? null,
          is_registered: bd.is_registered ?? false,
          is_digital_invoice: bd.is_digital_invoice ?? false,
        });
      }

      if (data.outline) {
        const ww = parseOutlineField(data.outline.work_with_us);
        if (ww.length) setReasons(ww);
        const ep = parseOutlineField(data.outline.execution_process);
        if (ep.length) setPhases(ep);
      }

    } catch (err: any) {
      setLoadError(err.message ?? 'Failed to load profile');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { void loadData(); }, [loadData]);

  // ── Payment Gateway API ──
  const loadGateways = useCallback(async (page = 1) => {
    setGwLoading(true);
    try {
      const res = await fetch(`${GW_ENDPOINT}?page=${page}`, { headers: authHeaders(), cache: 'no-store' });
      const json = await res.json();
      if (json.status !== false && json.data?.results) {
        setGateways(json.data.results);
        setGwTotalCount(json.data.total_count ?? 0);
        setGwPage(page);
      }
    } catch { /* silently ignore */ } finally { setGwLoading(false); }
  }, []);

  useEffect(() => { void loadGateways(1); }, [loadGateways]);

  const addGateway = async () => {
    try {
      await gwFetch<PaymentGateway>('POST', GW_ENDPOINT, { name: 'razorpay', payment_link: '' });
      void loadGateways(gwPage);
    } catch (err: any) { alert(`Failed to add gateway: ${err.message}`); }
  };

  const updateGateway = async (gw: PaymentGateway) => {
    if (!gw.id) return;
    try {
      await gwFetch<PaymentGateway>('PATCH', `${GW_ENDPOINT}${gw.id}/`, { name: gw.name, payment_link: gw.payment_link });
    } catch (err: any) { alert(`Save failed: ${err.message}`); }
  };

  const deleteGateway = async (id: string) => {
    try {
      await fetch(`${GW_ENDPOINT}${id}/`, { method: 'DELETE', headers: authHeaders() });
      void loadGateways(gwPage);
    } catch (err: any) { alert(`Delete failed: ${err.message}`); }
  };

  // ── Team Management API ──
  const loadTeams = useCallback(async () => {
    setTeamLoading(true);
    try {
      const res = await fetch(TEAM_ENDPOINT, { headers: authHeaders(), cache: 'no-store' });
      const json = await res.json();
      if (json.data) setTeams(json.data);
    } catch { /* silently ignore */ } finally { setTeamLoading(false); }
  }, []);

  const loadUserList = useCallback(async () => {
    setUserListLoading(true);
    try {
      const res = await fetch(USER_LIST_ENDPOINT, { headers: authHeaders(), cache: 'no-store' });
      const json = await res.json();
      if (json.data) setUserList(json.data.filter((u: UserListItem) => u.full_name || u.email));
    } catch { /* silently ignore */ } finally { setUserListLoading(false); }
  }, []);

  useEffect(() => { void loadTeams(); }, [loadTeams]);

  const handleCreateTeam = async () => {
    if (!newTeamForm.name.trim() || !newTeamForm.userId) { alert('Team name and at least one member are required.'); return; }
    try {
      await gwFetch<Team>('POST', TEAM_ENDPOINT, {
        name: newTeamForm.name.toLowerCase().replace(/\s+/g, '_'),
        members: [{ user: newTeamForm.userId, designation: newTeamForm.designation, access_type: newTeamForm.access_type }],
      });
      setNewTeamForm({ name: '', designation: '', access_type: 'can_edit', userId: '' });
      setUserSearch('');
      setIsCreateTeamOpen(false);
      void loadTeams();
    } catch (err: any) { alert(`Failed to create team: ${err.message}`); }
  };

  const handleAddTeamMember = async (teamId: string) => {
    if (!newTeamForm.userId) { alert('Please select a user.'); return; }
    try {
      await gwFetch<Team>('POST', `${TEAM_ENDPOINT}${teamId}/add-member/`, {
        members: [{ user: newTeamForm.userId, designation: newTeamForm.designation, access_type: newTeamForm.access_type }],
      });
      setNewTeamForm({ name: '', designation: '', access_type: 'can_edit', userId: '' });
      setUserSearch('');
      setIsAddTeamMemberOpen(null);
      void loadTeams();
    } catch (err: any) { alert(`Failed to add member: ${err.message}`); }
  };

  const handleDeleteTeamMember = async (memberId: string) => {
    try {
      await fetch(`${BASE_URL}/api/accounts/team-member/${memberId}/`, { method: 'DELETE', headers: authHeaders() });
      void loadTeams();
    } catch (err: any) { alert(`Failed to delete member: ${err.message}`); }
  };

  // ── SAVE ─────────────────────────────────────────────────────────────────────
  //
  // Always multipart/form-data — NEVER application/json.
  // Nested fields use bracket notation (billing_details[key], etc.).
  // See buildFormData() above for the full encoding rules.
  //
  const handleSave = async () => {
    setIsSaving(true);
    try {
      const s = (v: string): string | null => v.trim() || null;

      const flatFields: Record<string, string | null> = {
        registered_name:            s(formData.registered_name),
        brand_name:                 s(formData.brand_name),
        established_year:           s(formData.established_year),
        about_company:              s(formData.about_company),
        location:                   s(formData.location),
        city:                       s(formData.city),
        address:                    s(formData.address),
        pincode:                    s(formData.pincode),
        state:                      s(formData.state),
        screen_name:                s(formData.screen_name),
        whatsapp_number:            s(formData.whatsapp_number),
        about_user:                 s(formData.about_user),
        availability:               s(formData.availability),
        willing_relocate:           s(formData.willing_relocate),
        willing_travel:             s(formData.willing_travel),
        contact_person:             s(formData.contact_person),
        contact_person_designation: s(formData.contact_person_designation),
        contact_person_email:       s(formData.contact_person_email),
        contact_person_phone:       s(formData.contact_person_phone),
        website:                    s(formData.website),
        linkedin_page:              s(formData.linkedin_page),
        instagram:                  s(formData.instagram),
        facebook_page:              s(formData.facebook_page),
        twitter:                    s(formData.twitter),
        youtube_channel:            s(formData.youtube_channel),
        behance_dribbble:           s(formData.behance_dribbble),
        agency_showreel:            s(formData.agency_showreel),
        other_link:                 s(formData.other_link),
      };

      const fd = buildFormData(
        flatFields,
        billing,
        statistics,
        { work_with_us: reasons, execution_process: phases },
        pendingImageFile
      );

      const updated = await apiFetch<UserAccountData>('PATCH', fd);

      if (updated.image) {
        setFormData(prev => ({ ...prev, image: updated.image ?? prev.image }));
      }
      if (pendingImageFile) setPendingImageFile(null);

      if (onComplete) onComplete();
    } catch (err: any) {
      alert(`Save failed: ${err.message}`);
    } finally {
      setIsSaving(false);
    }
  };

  const set = (field: string, value: string) => setFormData(prev => ({ ...prev, [field]: value }));
  const setBillingField = (field: keyof BillingDetails, value: any) =>
    setBilling(prev => ({ ...prev, [field]: value ?? (typeof prev[field] === 'boolean' ? false : '') }));

  const bioLength = formData.about_company?.length || 0;

  const localCompletionPct = useMemo(() => {
    const fields = [
      formData.registered_name, formData.brand_name, formData.established_year,
      formData.about_company, formData.image, formData.location, formData.city,
      formData.address, formData.pincode, formData.state, formData.contact_person,
      formData.contact_person_designation, formData.contact_person_email,
      formData.contact_person_phone, formData.website,
    ];
    return Math.round((fields.filter(f => f && String(f).trim() !== '').length / fields.length) * 100);
  }, [formData]);

  const completionPercentage = completionPct || localCompletionPct;

  useEffect(() => {
    if (sameAsRegistered) setFormData(prev => ({ ...prev, brand_name: prev.registered_name }));
  }, [sameAsRegistered, formData.registered_name]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { alert('Max 2MB'); return; }
    setPendingImageFile(file);
    const url = URL.createObjectURL(file);
    setFormData(prev => ({ ...prev, image: url }));
  };

  // ── Loading / Error states ──
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-[#007FFF]" />
          <p className="text-sm text-zinc-500">Loading profile…</p>
        </div>
      </div>
    );
  }
  if (loadError) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="flex flex-col items-center gap-3 text-center">
          <AlertTriangle className="h-8 w-8 text-red-500" />
          <p className="text-sm text-zinc-700 font-medium">Failed to load profile</p>
          <p className="text-xs text-zinc-400">{loadError}</p>
          <button onClick={loadData} className="h-9 px-5 bg-[#007FFF] text-white rounded-lg text-sm font-medium">Retry</button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-24">

      {/* ── Header ── */}
      <div className="flex flex-col gap-2 bg-white border border-zinc-200 shadow-sm rounded-xl p-6 mb-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-3xl font-bold tracking-tight text-zinc-900">Agency Settings</h1>
            <p className="text-zinc-500">Manage your agency profile, security preferences, and operational configurations.</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => void loadData()}
              className="h-9 px-4 rounded-lg border border-zinc-200 text-zinc-700 text-sm font-medium hover:bg-zinc-50 transition-colors shadow-sm"
            >Cancel</button>
            <button
              onClick={() => void handleSave()}
              disabled={isSaving}
              className="h-9 px-5 bg-[#007FFF] hover:bg-[#0066CC] text-white rounded-lg text-sm font-medium shadow-sm disabled:opacity-50 flex items-center gap-2 transition-colors"
            >
              {isSaving ? <><Loader2 className="w-4 h-4 animate-spin" /> Saving…</> : 'Save Changes'}
            </button>
          </div>
        </div>
      </div>

      {/* ── Tab Bar ── */}
      <div className="relative">
        <div className="flex overflow-x-auto bg-white gap-0">
          {TABS.map(t => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={cn(
                'whitespace-nowrap px-6 py-3 text-sm font-medium transition-colors border-b-2 rounded-none focus:outline-none',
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

        {/* ════════════════ PROFILE TAB ════════════════ */}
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
                          <label className="block text-sm font-medium text-zinc-700">Brand / Company Name <span className="text-red-500">*</span></label>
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
                      <textarea value={formData.about_company} onChange={e => set('about_company', e.target.value)} placeholder="Describe your agency…" rows={3}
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

              {/* ── Contact Info Card ── */}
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
                    {(userInfo.email || userInfo.mobile) && (
                      <div className="pt-4 border-t border-zinc-100">
                        <p className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-3">Account Credentials (read-only)</p>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {userInfo.email && (
                            <Field label="Registered Email">
                              <input value={userInfo.email} readOnly className={cn(inputCls, 'bg-zinc-100 text-zinc-500 cursor-not-allowed')} />
                            </Field>
                          )}
                          {userInfo.mobile && (
                            <Field label="Registered Mobile">
                              <input value={userInfo.mobile} readOnly className={cn(inputCls, 'bg-zinc-100 text-zinc-500 cursor-not-allowed')} />
                            </Field>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* ── Billing Details Card ── */}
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
                          {!billing.is_gst_verified && billing.gst_number && <PendingBadge />}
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
                          {billing.is_pan_verified ? <VerifiedBadge verified /> : <PendingBadge />}
                        </div>
                        <div className="relative">
                          <CreditCard className="absolute left-3 top-2.5 h-4 w-4 text-zinc-400" />
                          <input value={billing.pan_number} onChange={e => setBillingField('pan_number', e.target.value)} className={cn(inputCls, 'pl-9 pr-24')} />
                          {!billing.is_pan_verified && (
                            <button className="absolute right-1 top-1 bottom-1 px-3 text-xs font-semibold text-emerald-600 hover:text-emerald-700">Verify Now</button>
                          )}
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
                          <option value="">Select…</option>
                          <option value="yes">Yes – Standard TDS</option>
                          <option value="no">No</option>
                        </select>
                      </Field>
                      <Field label="Business Type">
                        <select value={billing.business_type} onChange={e => setBillingField('business_type', e.target.value)} className={selectCls}>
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
                    <Field label="Bank Name"><input value={billing.bank_name} onChange={e => setBillingField('bank_name', e.target.value)} className={inputCls} /></Field>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Field label="Account Number"><input value={billing.account_number} onChange={e => setBillingField('account_number', e.target.value)} className={inputCls} /></Field>
                      <Field label="IFSC Code"><input value={billing.ifsc_code} onChange={e => setBillingField('ifsc_code', e.target.value)} className={inputCls} /></Field>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Field label="Account Type">
                        <select value={billing.account_type} onChange={e => setBillingField('account_type', e.target.value)} className={selectCls}>
                          <option value="">Select…</option>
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
                      <p className="text-xs text-zinc-500 mb-4">Configure UPI, QR code, and Payment Gateways</p>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <Field label="UPI ID">
                          <input value={billing.upi_id} onChange={e => setBillingField('upi_id', e.target.value)} placeholder="business@hdfcbank" className={inputCls} />
                        </Field>
                      </div>
                      <div className="flex items-center justify-between mb-3">
                        <label className="block text-sm font-medium text-zinc-700">Payment Gateways</label>
                        <button onClick={addGateway} disabled={gwLoading}
                          className="text-xs font-medium text-indigo-600 hover:text-indigo-700 flex items-center gap-1 disabled:opacity-50">
                          <Plus className="h-3.5 w-3.5" /> Add Gateway
                        </button>
                      </div>
                      {gwLoading && <div className="flex items-center gap-2 text-xs text-zinc-400 py-2"><Loader2 className="h-3.5 w-3.5 animate-spin" /> Loading…</div>}
                      <div className="space-y-2">
                        {gateways.map((gw) => (
                          <div key={gw.id || gw.name} className="p-3 bg-zinc-50/50 rounded-xl border border-zinc-200 hover:border-zinc-300 transition-colors">
                            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
                              <div className="md:col-span-4">
                                <label className="block text-xs text-zinc-500 mb-1">Provider</label>
                                <select value={gw.name} onChange={e => {
                                  const updated = { ...gw, name: e.target.value };
                                  setGateways(prev => prev.map(g => g.id === gw.id ? updated : g));
                                  void updateGateway(updated);
                                }} className={selectCls}>
                                  <option value="razorpay">Razorpay</option>
                                  <option value="payu">PayU</option>
                                  <option value="paypal">Paypal</option>
                                  <option value="gpay">GPay</option>
                                  <option value="stripe">Stripe</option>
                                  <option value="other">Other / Custom Link</option>
                                </select>
                              </div>
                              <div className="md:col-span-7">
                                <label className="block text-xs text-zinc-500 mb-1">Payment Link / ID</label>
                                <div className="relative">
                                  <ExternalLink className="absolute left-3 top-2.5 h-4 w-4 text-zinc-400" />
                                  <input value={gw.payment_link} onChange={e => {
                                    setGateways(prev => prev.map(g => g.id === gw.id ? { ...g, payment_link: e.target.value } : g));
                                  }} onBlur={() => void updateGateway(gw)} className={cn(inputCls, 'pl-9')} />
                                </div>
                              </div>
                              <div className="md:col-span-1 flex justify-end">
                                <button onClick={() => gw.id && void deleteGateway(gw.id)} className="h-8 w-8 flex items-center justify-center text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded-lg">
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                      {gwTotalCount > GW_PAGE_SIZE && (
                        <div className="flex items-center justify-between mt-3 text-xs text-zinc-500">
                          <span>Showing {gateways.length} of {gwTotalCount}</span>
                          <div className="flex gap-2">
                            <button disabled={gwPage <= 1} onClick={() => void loadGateways(gwPage - 1)} className="px-3 py-1 rounded border border-zinc-200 hover:bg-zinc-50 disabled:opacity-40">Prev</button>
                            <button disabled={gwPage * GW_PAGE_SIZE >= gwTotalCount} onClick={() => void loadGateways(gwPage + 1)} className="px-3 py-1 rounded border border-zinc-200 hover:bg-zinc-50 disabled:opacity-40">Next</button>
                          </div>
                        </div>
                      )}
                      <div className="pt-5 mt-2 border-t border-zinc-100">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <BadgeToggle title="Registered Entity" desc='Display "REGISTERED ENTITY" badge' checked={billing.is_registered} onToggle={v => setBillingField('is_registered', v)} />
                          <BadgeToggle title="Digital Invoice Ready" desc='Display "DIGITAL INVOICE READY" badge' checked={billing.is_digital_invoice} onToggle={v => setBillingField('is_digital_invoice', v)} />
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* ── Sidebar ── */}
            <div className="lg:col-span-1">
              <div className="sticky top-6 space-y-6">
                <Card>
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
                    <div className="text-center space-y-1.5 mb-5">
                      <h3 className="text-2xl font-bold text-zinc-900 tracking-tight">{formData.brand_name || formData.registered_name || 'Your Agency'}</h3>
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
                        <span className="text-xs font-semibold tracking-wide uppercase">Verified Agency</span>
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
                        <span className="text-lg font-bold text-zinc-900">{formData.established_year ? `${new Date().getFullYear() - parseInt(formData.established_year)}y` : '—'}</span>
                        <span className="text-xs text-zinc-400 uppercase font-medium">Experience</span>
                      </div>
                    </div>
                    <button className="w-full h-10 border border-zinc-200 hover:bg-zinc-50 text-zinc-700 rounded-lg text-sm font-medium transition-colors">View Public Storefront</button>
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
                          <textarea value={reason.description} onChange={e => { const r = [...reasons]; r[idx].description = e.target.value; setReasons(r); }} rows={2}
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
                  <label className="block text-sm font-medium text-zinc-700">Other Links</label>
                  <input value={formData.other_link} onChange={e => set('other_link', e.target.value)} placeholder="Add other relevant URLs…" className={inputCls} />
                </div>
              </CardContent>
            </Card>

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
                          <select
                          value={stat.id}
                          onChange={e => {
                            const chosen = statisticOptions.find(o => o.id === e.target.value);
                            const s = [...statistics];
                            s[idx] = { ...s[idx], id: e.target.value, name: chosen?.name ?? '' };
                            setStatistics(s);
                          }}
                          className={selectCls}
                        >
                          <option value="">Select metric…</option>
                          {statisticOptions.map(o => <option key={o.id} value={o.id}>{o.name}</option>)}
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
                  <button onClick={() => setStatistics([...statistics, { id: '', name: '', value: '' }])}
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
            <Card>
              <div className="flex flex-row items-center justify-between px-6 py-5 border-b border-zinc-100">
                <div className="space-y-1">
                  <CardTitle>Teams</CardTitle>
                  <CardDescription>Create and manage teams with different access levels.</CardDescription>
                </div>
                <button
                  onClick={() => { void loadUserList(); setIsCreateTeamOpen(true); }}
                  className="h-9 px-4 bg-[#007FFF] hover:bg-[#0066CC] text-white rounded-lg text-sm font-medium flex items-center gap-2 shadow-sm transition-colors">
                  <Plus className="h-4 w-4" /> Create Team
                </button>
              </div>
              <CardContent className="pt-5">
                {teamLoading && (
                  <div className="flex items-center gap-2 text-zinc-400 text-sm py-4">
                    <Loader2 className="h-4 w-4 animate-spin" /> Loading teams…
                  </div>
                )}
                {!teamLoading && teams.length === 0 && (
                  <div className="text-center py-10 text-zinc-400">
                    <Users className="h-8 w-8 mx-auto mb-2 opacity-40" />
                    <p className="text-sm">No teams yet. Create your first team.</p>
                  </div>
                )}
                <div className="space-y-6">
                  {teams.map(team => (
                    <div key={team.id} className="rounded-xl border border-zinc-200 overflow-hidden">
                      <div className="flex items-center justify-between px-5 py-3 bg-zinc-50/80 border-b border-zinc-200">
                        <div>
                          <p className="font-semibold text-sm text-zinc-900">{team.name_value}</p>
                          <p className="text-xs text-zinc-500 mt-0.5">{team.movie_team.length} member{team.movie_team.length !== 1 ? 's' : ''}</p>
                        </div>
                        <button
                          onClick={() => { void loadUserList(); setNewTeamForm({ name: '', designation: '', access_type: 'can_edit', userId: '' }); setIsAddTeamMemberOpen(team.id); }}
                          className="h-8 px-3 text-xs font-medium border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 rounded-lg flex items-center gap-1.5 shadow-sm">
                          <Plus className="h-3.5 w-3.5" /> Add Member
                        </button>
                      </div>
                      {team.movie_team.filter(m => m.user).length === 0 ? (
                        <div className="px-5 py-4 text-xs text-zinc-400">No members in this team yet.</div>
                      ) : (
                        <div className="divide-y divide-zinc-100">
                          {team.movie_team.filter(m => m.user).map(member => {
                            const name = member.user?.full_name || member.user?.email || member.user?.id?.slice(0, 8) || 'Unknown';
                            const initials = name.slice(0, 2).toUpperCase();
                            return (
                              <div key={member.id} className="flex items-center justify-between px-5 py-3 hover:bg-zinc-50 transition-colors">
                                <div className="flex items-center gap-3">
                                  <div className="h-8 w-8 rounded-full bg-blue-50 text-[#007FFF] border border-blue-100 flex items-center justify-center text-xs font-bold shrink-0">{initials}</div>
                                  <div>
                                    <p className="text-sm font-medium text-zinc-900">{name}</p>
                                    <p className="text-xs text-zinc-500">{member.user?.email || 'No email'}</p>
                                  </div>
                                </div>
                                <div className="flex items-center gap-3">
                                  {member.designation && <span className="text-xs text-zinc-500 bg-zinc-100 px-2 py-0.5 rounded-full">{member.designation}</span>}
                                  {member.access_type_value && <span className="text-xs font-medium text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-100">{member.access_type_value}</span>}
                                  <button onClick={() => void handleDeleteTeamMember(member.id)} className="h-7 w-7 flex items-center justify-center text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded-lg">
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {isCreateTeamOpen && (
              <SimpleModal title="Create New Team" desc="Set up a team with a name and initial member." onClose={() => setIsCreateTeamOpen(false)}>
                <div className="space-y-4 py-4">
                  <Field label="Team Name" required>
                    <input value={newTeamForm.name} onChange={e => setNewTeamForm(f => ({ ...f, name: e.target.value }))} placeholder="e.g. Schedule Team" className={inputCls} />
                  </Field>
                  <Field label="Select Member" required>
                    <div className="relative mb-2">
                      <Search className="absolute left-3 top-2.5 h-4 w-4 text-zinc-400" />
                      <input value={userSearch} onChange={e => setUserSearch(e.target.value)} placeholder="Search by name or email…" className={cn(inputCls, 'pl-9')} />
                    </div>
                    {userListLoading && <div className="text-xs text-zinc-400 flex items-center gap-1.5 py-2"><Loader2 className="h-3.5 w-3.5 animate-spin" /> Loading users…</div>}
                    <div className="max-h-40 overflow-y-auto rounded-lg border border-zinc-200 divide-y divide-zinc-100">
                      {filteredUsers.slice(0, 20).map(u => (
                        <button key={u.id} onClick={() => setNewTeamForm(f => ({ ...f, userId: u.id }))}
                          className={cn('w-full text-left px-3 py-2 text-sm hover:bg-zinc-50 transition-colors flex items-center gap-2', newTeamForm.userId === u.id ? 'bg-blue-50 text-[#007FFF]' : 'text-zinc-800')}>
                          <div className="h-6 w-6 rounded-full bg-zinc-100 flex items-center justify-center text-xs font-bold shrink-0">{(u.full_name || u.email || '?').slice(0, 1).toUpperCase()}</div>
                          <span>{u.full_name || u.email || u.id.slice(0, 12)}</span>
                          {newTeamForm.userId === u.id && <Check className="h-3.5 w-3.5 ml-auto" />}
                        </button>
                      ))}
                      {filteredUsers.length === 0 && !userListLoading && <p className="text-xs text-zinc-400 p-3">No users found.</p>}
                    </div>
                  </Field>
                  <div className="grid grid-cols-2 gap-4">
                    <Field label="Designation"><input value={newTeamForm.designation} onChange={e => setNewTeamForm(f => ({ ...f, designation: e.target.value }))} placeholder="e.g. Developer" className={inputCls} /></Field>
                    <Field label="Access Type">
                      <select value={newTeamForm.access_type} onChange={e => setNewTeamForm(f => ({ ...f, access_type: e.target.value }))} className={selectCls}>
                        <option value="can_edit">Can Edit</option>
                        <option value="can_view">Can View</option>
                        <option value="admin">Admin</option>
                      </select>
                    </Field>
                  </div>
                </div>
                <div className="flex gap-3 justify-end pt-2">
                  <button onClick={() => setIsCreateTeamOpen(false)} className="h-9 px-4 rounded-lg border border-zinc-200 text-sm text-zinc-700 hover:bg-zinc-50">Cancel</button>
                  <button onClick={() => void handleCreateTeam()} className="h-9 px-5 bg-[#007FFF] hover:bg-[#0066CC] text-white rounded-lg text-sm font-medium">Create Team</button>
                </div>
              </SimpleModal>
            )}

            {isAddTeamMemberOpen && (
              <SimpleModal title="Add Team Member" desc="Add a member to this team." onClose={() => setIsAddTeamMemberOpen(null)}>
                <div className="space-y-4 py-4">
                  <Field label="Select Member" required>
                    <div className="relative mb-2">
                      <Search className="absolute left-3 top-2.5 h-4 w-4 text-zinc-400" />
                      <input value={userSearch} onChange={e => setUserSearch(e.target.value)} placeholder="Search by name or email…" className={cn(inputCls, 'pl-9')} />
                    </div>
                    {userListLoading && <div className="text-xs text-zinc-400 flex items-center gap-1.5 py-2"><Loader2 className="h-3.5 w-3.5 animate-spin" /> Loading users…</div>}
                    <div className="max-h-40 overflow-y-auto rounded-lg border border-zinc-200 divide-y divide-zinc-100">
                      {filteredUsers.slice(0, 20).map(u => (
                        <button key={u.id} onClick={() => setNewTeamForm(f => ({ ...f, userId: u.id }))}
                          className={cn('w-full text-left px-3 py-2 text-sm hover:bg-zinc-50 transition-colors flex items-center gap-2', newTeamForm.userId === u.id ? 'bg-blue-50 text-[#007FFF]' : 'text-zinc-800')}>
                          <div className="h-6 w-6 rounded-full bg-zinc-100 flex items-center justify-center text-xs font-bold shrink-0">{(u.full_name || u.email || '?').slice(0, 1).toUpperCase()}</div>
                          <span>{u.full_name || u.email || u.id.slice(0, 12)}</span>
                          {newTeamForm.userId === u.id && <Check className="h-3.5 w-3.5 ml-auto" />}
                        </button>
                      ))}
                      {filteredUsers.length === 0 && !userListLoading && <p className="text-xs text-zinc-400 p-3">No users found.</p>}
                    </div>
                  </Field>
                  <div className="grid grid-cols-2 gap-4">
                    <Field label="Designation"><input value={newTeamForm.designation} onChange={e => setNewTeamForm(f => ({ ...f, designation: e.target.value }))} placeholder="e.g. Developer" className={inputCls} /></Field>
                    <Field label="Access Type">
                      <select value={newTeamForm.access_type} onChange={e => setNewTeamForm(f => ({ ...f, access_type: e.target.value }))} className={selectCls}>
                        <option value="can_edit">Can Edit</option>
                        <option value="can_view">Can View</option>
                        <option value="admin">Admin</option>
                      </select>
                    </Field>
                  </div>
                </div>
                <div className="flex gap-3 justify-end pt-2">
                  <button onClick={() => setIsAddTeamMemberOpen(null)} className="h-9 px-4 rounded-lg border border-zinc-200 text-sm text-zinc-700 hover:bg-zinc-50">Cancel</button>
                  <button onClick={() => void handleAddTeamMember(isAddTeamMemberOpen)} className="h-9 px-5 bg-[#007FFF] hover:bg-[#0066CC] text-white rounded-lg text-sm font-medium">Add Member</button>
                </div>
              </SimpleModal>
            )}
          </div>
        )}

        {/* ════════════════ SECURITY TAB ════════════════ */}
        {activeTab === 'security' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
            <div className="lg:col-span-2 space-y-6">
              <Card>
                <div className="flex flex-row items-center justify-between px-6 py-5 border-b border-zinc-100">
                  <div className="space-y-1"><CardTitle>Contact Verification</CardTitle><CardDescription>Manage your verified email and phone number.</CardDescription></div>
                </div>
                <CardContent className="pt-5 space-y-6">
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-zinc-700">Email Address</label>
                    <div className="flex gap-3">
                      <input defaultValue={userInfo.email} className={cn(inputCls, 'flex-1')} />
                      <button onClick={() => setShowOtpModal('email')} className="h-9 px-4 bg-[#007FFF] hover:bg-[#0066CC] text-white text-sm font-medium rounded-lg shadow-sm transition-colors shrink-0">Send OTP</button>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="block text-sm font-medium text-zinc-700">Phone Number</label>
                      <span className="flex items-center gap-1 text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full ring-1 ring-emerald-100"><CheckCircle2 className="h-3 w-3" /> Verified</span>
                    </div>
                    <div className="flex gap-3">
                      <input defaultValue={userInfo.mobile} className={cn(inputCls, 'flex-1')} />
                      <button className="h-9 px-4 border border-zinc-200 text-sm font-medium text-zinc-700 hover:bg-zinc-50 rounded-lg shrink-0">Change</button>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-zinc-700">WhatsApp Number</label>
                    <div className="flex gap-3">
                      <input value={formData.whatsapp_number} onChange={e => set('whatsapp_number', e.target.value)} placeholder="+91 XXXXX XXXXX" className={cn(inputCls, 'flex-1')} />
                      <button className="h-9 px-4 bg-[#25D366] hover:bg-[#128C7E] text-white text-sm font-medium rounded-lg shrink-0 transition-colors shadow-sm">Verify Now</button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <div className="flex flex-row items-center justify-between px-6 py-5 border-b border-zinc-100">
                  <div className="space-y-1"><CardTitle>Change Password</CardTitle><CardDescription>Update your account password.</CardDescription></div>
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
            </div>
          </div>
        )}

        {/* ════════════════ NOTIFICATIONS TAB ════════════════ */}
        {activeTab === 'notifications' && (
          <Card>
            <div className="flex flex-row items-center justify-between px-6 py-5 border-b border-zinc-100">
              <div className="space-y-1"><CardTitle>Notifications</CardTitle><CardDescription>Manage delivery channels and granular alert preferences.</CardDescription></div>
            </div>
            <CardContent className="pt-6 space-y-8">
              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-zinc-900">Delivery Channels</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {[
                    { key: 'email' as const, icon: Mail, label: 'Email', sub: `Sent to ${userInfo.email || 'your email'}.` },
                    { key: 'whatsapp' as const, icon: Smartphone, label: 'WhatsApp & SMS', sub: `Sent to ${userInfo.mobile || 'your mobile'}.` },
                    { key: 'inapp' as const, icon: Bell, label: 'In-App', sub: 'Dashboard notifications.' },
                  ].map(({ key, icon: Icon, label, sub }) => (
                    <div key={key} className="rounded-xl border border-zinc-200 p-4 space-y-3 bg-white hover:border-zinc-300 transition-colors shadow-sm">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="p-2 bg-[#007FFF]/10 text-[#007FFF] rounded-full border border-[#007FFF]/20"><Icon className="h-4 w-4" /></div>
                          <span className="font-semibold text-sm text-zinc-900">{label}</span>
                        </div>
                        <ToggleSwitch checked={notifChannels[key]} onChange={v => setNotifChannels(c => ({ ...c, [key]: v }))} />
                      </div>
                      <p className="text-xs text-zinc-500">{sub}</p>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* ════════════════ HELP TAB ════════════════ */}
        {activeTab === 'help' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="flex flex-col overflow-hidden">
                <div className="px-6 pt-6 pb-4 border-b border-zinc-100 bg-zinc-50/50">
                  <CardTitle>Priority Support</CardTitle>
                  <CardDescription>Direct line to our dedicated agency support team.</CardDescription>
                </div>
                <div className="flex-1 px-3 py-4 space-y-1">
                  {[
                    { icon: Phone, label: '+1 (888) 555-0123', sub: 'Dedicated Agency Line' },
                    { icon: Mail, label: 'priority@overview.media', sub: 'Guaranteed 1h response' },
                  ].map(({ icon: Icon, label, sub }) => (
                    <div key={label} className="group flex items-center gap-4 p-3 rounded-lg hover:bg-zinc-50 transition-all border border-transparent hover:border-zinc-200 cursor-pointer">
                      <div className="h-10 w-10 rounded-full bg-blue-50 border border-blue-100 flex items-center justify-center shrink-0"><Icon className="h-5 w-5 text-[#007FFF]" /></div>
                      <div>
                        <p className="font-semibold text-base text-zinc-900">{label}</p>
                        <p className="text-zinc-500 text-xs mt-0.5">{sub}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="px-5 pb-5 pt-2">
                  <button className="w-full h-10 bg-[#007FFF] hover:bg-[#0066CC] text-white font-semibold rounded-lg shadow-sm transition-all">Submit Priority Request</button>
                </div>
              </Card>
              <Card>
                <div className="px-6 pt-6 pb-4 border-b border-zinc-100 bg-zinc-50/50">
                  <CardTitle>Knowledge Base</CardTitle>
                  <CardDescription>Quick answers to common questions.</CardDescription>
                </div>
                <CardContent className="pt-5 space-y-4">
                  <div className="relative">
                    <Search className="absolute left-3 top-2.5 h-4 w-4 text-zinc-400" />
                    <input placeholder="Search help articles..." className={cn(inputCls, 'pl-9 bg-zinc-50')} />
                  </div>
                  <div className="space-y-2 pt-1">
                    {['Integration Guide: Google Ad Manager', 'Inventory Commission & Payouts', 'Tax Reports & Financial Auditing', 'Multi-user Roles & Permissions'].map((article, i) => (
                      <button key={i} className="w-full text-left p-3 rounded-lg border border-zinc-100 hover:border-[#007FFF]/30 hover:bg-blue-50/30 transition-all flex items-center justify-between group bg-white shadow-sm">
                        <span className="text-sm font-medium text-zinc-700 group-hover:text-[#007FFF] transition-colors">{article}</span>
                        <ExternalLink className="h-3.5 w-3.5 text-zinc-300 group-hover:text-[#007FFF] transition-colors" />
                      </button>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </div>

      {/* OTP Modal */}
      {showOtpModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={() => setShowOtpModal(null)}>
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-[400px] p-6" onClick={e => e.stopPropagation()}>
            <h3 className="text-lg font-semibold text-zinc-900 mb-1">Verify {showOtpModal === 'email' ? 'Email' : 'Phone'}</h3>
            <p className="text-sm text-zinc-500 mb-4">Enter the 6-digit code sent to your {showOtpModal === 'email' ? 'email' : 'phone'}.</p>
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