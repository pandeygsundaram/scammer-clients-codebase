// lib/api/services/accountService.ts
import apiClient from '@/lib/api-client';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface StatisticOption { id: string; name: string; }
export interface StatisticItem   { id: string; name: string; value: string; }
export interface OutlineReason   { title: string; description: string; subtitle?: string; }
export interface OutlinePhase    { title: string; description: string; subtitle?: string; }
export interface PaymentGateway  { id?: string; name: string; payment_link?: string; details?: string; }

export interface UserListItem { 
  id: string; 
  email: string | null; 
  full_name: string | null; 
  name: string | null;
  image: string | null;
  designation?: string | null;
  sub_department?: string | null;
}

export interface UserListPage {
  results: UserListItem[];
  count: number;
  next: string | null;
  previous: string | null;
}

export interface Department {
  id: string;
  name: string;
  is_active: boolean;
  order: number;
}

export interface TeamMemberEntry {
  id: string;
  user: UserListItem | null;
  designation: string | null;
  access_type: string | null;
  access_type_value: string | null;
}

export interface Team {
  id: string;
  movie: string | null;
  name: string;
  name_value: string;
  movie_team: TeamMemberEntry[];
}

// Subscription billing details (used in BillingTab for subscription address)
export interface BillingDetails {
  id?: string;
  billing_name: string;
  account_holder_name: string | null;
  registered_company: string | null;
  bank_branch: string | null;
  gst_number: string;
  is_gst_verified: boolean;
  tds_type: string | null;
  bank_name: string | null;
  account_number: string | null;
  ifsc_code: string | null;
  address: string;
  city: string;
  pincode: string;
  state: string;
  billing_email: string;
}

// Business billing details (used in ProfileTab for comprehensive business info)
export interface BusinessBillingDetails {
  id: string;  // Always present from backend
  registered_company: string | null;
  billing_name: string | null;
  gst_number: string;
  is_gst_verified: boolean;
  pan_number: string;
  is_pan_verified: boolean;
  tan_number: string;
  is_tan_verified: boolean;
  tds_type: string;
  business_type: string;
  account_type: string;
  account_holder_name: string | null;
  bank_branch: string;
  bank_name: string;
  account_number: string;
  ifsc_code: string;
  address: string;
  city: string;
  pincode: string;
  state: string;
  is_registered: boolean;
  billing_email: string | null;
  is_preferred_bank_transfer: boolean;
  is_preferred_upi: boolean;
  is_preferred_cheque: boolean;
  is_preferred_cash: boolean;
  is_digital_invoice: boolean;
  upi_id: string;
  qr_code: string | null;
  invoice_format?: string;
}

export interface UserAccountData {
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
  response_time?: string | null;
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
  outline?: { id?: string; work_with_us?: unknown; execution_process?: unknown } | null;
  billing_details?: Partial<BillingDetails> | null;  // Subscription billing (BillingTab)
  business_billing_details?: Partial<BusinessBillingDetails> | null;  // Business billing (ProfileTab)
  user?: {
    email?: string; mobile?: string; full_name?: string;
    designation?: string; gender?: string; dob?: string;
  } | null;
}

export interface BillRate {
  id?: string;
  billing_type: 'per_project' | 'per_day' | 'per_month';
  total_project_fee?: string | null;
  duration_days?: number | null;
  daily_allowance?: string | null;
  has_daily_allowance?: boolean;
  daily_rate?: string | null;
  monthly_retainer?: string | null;
  monthly_daily_allowance?: string | null;
  open_to_negotation?: boolean;
  rate_is_negotiable?: boolean;
  retainer_is_negotiable?: boolean;
}

export interface PaymentMasterOption {
  id: string;
  name: string;
  code: string;
  description: string | null;
  requires_custom_input: boolean;
  icon_name: string | null;
}

export interface PaymentDetailsData {
  bill_rates: BillRate[];
  logistics: string[];
  open_to_unpaid_internship: boolean;
  preferred_currency: string;
  cancellation_terms: string;
  additional_note?: string;
  payment_cycle: PaymentMasterOption | null;
  crew_ot_policy: PaymentMasterOption | null;
  crew_taxation: PaymentMasterOption | null;
  visibility?: string;
}

export interface FullAccountData {
  id: string;
  payment_details: PaymentDetailsData;
  billing_details: BillingDetails;  // Subscription billing (used in BillingTab)
  business_billing_details?: BusinessBillingDetails;  // Business billing (used in ProfileTab)
}

export interface SubscriptionPlan {
  id: string;
  name: string;
  description: string;
}
export interface SubscriptionPrice {
  id: string;
  amount: number;
}
// The API sends a display-ready `name` for both limits and features
// (e.g. "Apply for Auditions upto 50", "Profile Update"). key/code/value are
// kept optional for older payloads.
export type SubscriptionIncludedItem =
  | { type: 'limit'; key?: string; value?: number | string; name?: string }
  | { type: 'feature'; code?: string; name?: string };

export interface SubscriptionData {
  is_active: boolean;
  status?: string;
  reason?: string;
  trial_expired?: boolean;
  trial_days_left?: number;
  plan?: SubscriptionPlan;
  price?: SubscriptionPrice;
  features: string[][];
  /** Feature codes on the current plan, e.g. "workspace_access". */
  feature_codes?: string[];
  included?: SubscriptionIncludedItem[];
  /** Human labels for each limit, for display. */
  plan_limit: { inventory_limit?: number; user_limit?: number } & Record<string, unknown>;
  /** Numeric caps keyed the same way; null means uncapped. */
  plan_limit_values?: Record<string, number | null>;
}
export interface SubscriptionDetails {
  subscription: SubscriptionData;
  active_movie_plans: unknown[];
}

export interface TransactionItem {
  id: string;
  amount: number;
  currency: string;
  status: string;
  created_at: string;
  payment_type: string;
  /** Optional context note (e.g. payment method setup / validation charge). */
  note?: string | null;
  /** True for the card-setup (Rs 2) charge: gets expandable lifecycle + actions. */
  is_setup?: boolean;
}
export interface TransactionDetails {
  count: number;
  total_count: number;
  results: TransactionItem[];
}

// ─── API functions ────────────────────────────────────────────────────────────

/** GET /api/accounts/user-account/ */
export async function getUserAccount(): Promise<UserAccountData> {
  // apiClient already unwraps response.data via interceptor
  const json = await apiClient.get('/api/accounts/user-account/') as any;
  
  if (!json.status) throw new Error(json.message ?? 'Failed to get user accounts');
  return json.data as UserAccountData;
}

/** PATCH /api/accounts/user-account/ (FormData or JSON) */
export async function patchUserAccount(fd: FormData): Promise<UserAccountData> {
  // Check if FormData contains any files
  let hasFiles = false;
  const fileKeys: string[] = [];
  for (const [key, value] of fd.entries()) {
    if (value instanceof File) {
      hasFiles = true;
      fileKeys.push(key);
    }
  }
  if (hasFiles) {
    if (fd.get("company_statistics") === "[]") {
      fd.delete("company_statistics");
    }
  }

  let json: any;

  if (hasFiles) {
    // Send as FormData (multipart) if there are files
    json = await apiClient.patch('/api/accounts/user-account/', fd, {
      headers: {
        'Content-Type': undefined, // Let browser set multipart/form-data with boundary
      },
    }) as any;
  } else {
    // Convert FormData to JSON if no files
    const jsonData: Record<string, any> = {};
    
    for (const [key, value] of fd.entries()) {
      // Handle nested keys like "company_statistics[0][label]"
      if (key.includes('[')) {
        // Match patterns like: company_statistics[0][label]
        const arrayMatch = key.match(/^([^\[]+)\[(\d+)\]\[([^\]]+)\]$/);
        if (arrayMatch) {
          const [, arrayKey, index, field] = arrayMatch;
          if (!jsonData[arrayKey]) jsonData[arrayKey] = [];
          if (!jsonData[arrayKey][parseInt(index)]) jsonData[arrayKey][parseInt(index)] = {};
          jsonData[arrayKey][parseInt(index)][field] = value;
        } else {
          // Handle single-level nesting like "billing_details[gst_number]"
          const singleMatch = key.match(/^([^\[]+)\[([^\]]+)\]$/);
          if (singleMatch) {
            const [, parentKey, childKey] = singleMatch;
            if (!jsonData[parentKey]) jsonData[parentKey] = {};
            jsonData[parentKey][childKey] = value;
          } else {
            jsonData[key] = value;
          }
        }
      } else {
        // Try to parse JSON strings
        if (typeof value === 'string' && (value.startsWith('[') || value.startsWith('{'))) {
          try {
            jsonData[key] = JSON.parse(value);
          } catch {
            jsonData[key] = value;
          }
        } else {
          jsonData[key] = value;
        }
      }
    }
    
    try {
      json = await apiClient.patch('/api/accounts/user-account/', jsonData) as any;
    } catch (err: any) {
      throw err;
    }
  }
  // Backend returns status_code instead of status in some cases
  const isSuccess = json.status === true || json.status_code === 200 || (json.data && !json.status);
  
  if (!isSuccess && json.status === false) {
    throw new Error(json.message ?? 'Failed to update user account');
  }
  
  // Return the data object if it exists, otherwise return the entire response
  return (json.data || json) as UserAccountData;
}

/** DELETE /api/accounts/qr-code/delete/?billing_id={id} */
export async function deleteQrCode(billingId: string): Promise<void> {
  await apiClient.delete(`/api/accounts/qr-code/delete/?billing_id=${billingId}`);
}

/** GET /api/accounts/statistics-list/?paginate=False */
export async function getStatisticsList(): Promise<StatisticOption[]> {
  try {
    const res = await apiClient.get('/api/accounts/statistics-list/', {
      params: { paginate: 'False' }
    }) as any;
    
    // apiClient interceptor already unwraps response.data
    // So res should be: { status_code, status, message, data: { results: [...] } }
    const results = res?.data?.results || [];
    return results as StatisticOption[];
  } catch (err) {
    return [];
  }
}

// ── Payment Gateways ──────────────────────────────────────────────────────────

export async function getPaymentGateways(page = 1): Promise<{ results: PaymentGateway[]; total_count: number }> {
  const res = await apiClient.get('/api/accounts/payment-gateway/', {
    params: { page }
  }) as any;
  const json = res.data || res;
  return { results: json.data?.results ?? [], total_count: json.data?.total_count ?? 0 };
}

export async function createPaymentGateway(name: string, payment_link: string): Promise<PaymentGateway> {
  const res = await apiClient.post('/api/accounts/payment-gateway/', { name, payment_link }) as any;
  const json = res.data || res;
  if (json.status === false) throw new Error(json.message ?? 'Failed to create payment gateway');
  return json.data as PaymentGateway;
}

export async function updatePaymentGateway(id: string, name: string, payment_link: string): Promise<PaymentGateway> {
  const res = await apiClient.patch(`/api/accounts/payment-gateway/${id}/`, { name, payment_link }) as any;
  const json = res.data || res;
  if (json.status === false) throw new Error(json.message ?? 'Failed to update payment gateway');
  return json.data as PaymentGateway;
}

export async function deletePaymentGateway(id: string): Promise<void> {
  await apiClient.delete(`/api/accounts/payment-gateway/${id}/`);
}

// ── Teams ─────────────────────────────────────────────────────────────────────

export async function getTeams(): Promise<Team[]> {
  const res = await apiClient.get('/api/accounts/team-management/') as any;
  const json = res.data || res;
  return (json.data ?? []) as Team[];
}

export async function createTeam(name: string, members: object[]): Promise<Team> {
  const res = await apiClient.post('/api/accounts/team-management/', { name, members }) as any;
  const json = res.data || res;
  if (json.status === false) throw new Error(json.message ?? 'Failed to create team');
  return json.data as Team;
}

export async function addTeamMember(teamId: string, members: object[]): Promise<Team> {
  const res = await apiClient.post(`/api/accounts/team-management/${teamId}/add-member/`, { members }) as any;
  const json = res.data || res;
  if (json.status === false) throw new Error(json.message ?? 'Failed to add team member');
  return json.data as Team;
}

export async function deleteTeamMember(memberId: string): Promise<void> {
  await apiClient.delete(`/api/accounts/team-member/${memberId}/`);
}

/** GET /api/accounts/user-list/v2/ — paginated, page-only (no limit param) */
export async function getUserListV2(params?: {
  search?: string;
  page?: number;
  ordering?: string;
  department?: string;
  subdepartment?: string;
}): Promise<UserListPage> {
  const json = await apiClient.get('/api/accounts/user-list/v2/', { params }) as any;
  // apiClient unwraps response.data once.
  // Actual shape: { links: { next: "", previous: "..." }, page: { previous: 1, next: null }, count: N, total_count: M, results: [...] }
  const raw = (json.results !== undefined || json.page !== undefined) ? json : (json.data ?? json);

  const results = (raw.results ?? []) as UserListItem[];

  // page.next is null when no more pages, a number when there is one — this is the authoritative signal
  // links.next is "" (empty string) even on last page so DO NOT use it as a boolean
  const hasNext = raw.page?.next !== null && raw.page?.next !== undefined;

  const currentPage = params?.page ?? 1;

  return {
    results,
    count: raw.total_count ?? raw.count ?? 0,
    next: hasNext ? String(raw.page.next) : null,
    previous: raw.page?.previous != null ? String(raw.page.previous) : null,
  };
}

/** GET /api/department-list/ — fetches all pages and returns merged list */
export async function getDepartmentList(): Promise<Department[]> {
  const all: Department[] = [];
  let page = 1;
  while (true) {
    const json = await apiClient.get('/api/department-list/', { params: { page } }) as any;
    const data = json.data ?? json;
    const results: Department[] = (data.results ?? []).filter((d: any) => d.is_active);
    all.push(...results);
    // Stop when no next page
    if (data.page?.next == null) break;
    page++;
  }
  return all;
}

// ── Team Management V2 (External Experts) ────────────────────────────────────

export interface TeamMemberV2 {
  id: string;
  user: string | { id: string; full_name: string | null; email: string | null } | null;
  email: string | null;
  designation: string | null;   // Job title / role label (from backend, shown in cards & subtitles)
  role: string | null;           // Editable role for internal members (PATCH key: 'role')
  access_type: 'can_edit' | 'can_view' | null;
  permission: 'editor' | 'viewer' | null;
  user_type: 'members' | 'experts';
  name: string | null;
  experience: string | null;
  is_active: boolean;
  is_internal_user: boolean;
  image: string | null;
}

export async function getTeamMembersV2(): Promise<{ members: TeamMemberV2[]; experts: TeamMemberV2[] }>;
export async function getTeamMembersV2(userType: 'members' | 'experts'): Promise<TeamMemberV2[]>;
export async function getTeamMembersV2(userType?: 'members' | 'experts'): Promise<TeamMemberV2[] | { members: TeamMemberV2[]; experts: TeamMemberV2[] }> {
  const params = userType ? { user_type: userType } : {};
  // apiClient interceptor already unwraps response.data
  // So res is already the response body: { status_code, message, data: { experts: [...], members: [...] } }
  const json = await apiClient.get('/api/accounts/team-management-v2/', { params }) as any;
  // Backend returns { status_code: 200, message: "...", data: { experts: [...], members: [...] } }
  if (json.data) {
    // If filtering by experts
    if (userType === 'experts' && json.data.experts) {
      return json.data.experts as TeamMemberV2[];
    }
    
    // If filtering by members
    if (userType === 'members' && json.data.members) {
      return json.data.members as TeamMemberV2[];
    }
    
    // If no filter specified, return the object with both arrays as backend sends it
    if (!userType) {
      const experts = (json.data.experts || []) as TeamMemberV2[];
      const members = (json.data.members || []) as TeamMemberV2[];
      return { members, experts };
    }
    
    // Fallback: if data is directly an array
    if (Array.isArray(json.data)) {
      return json.data as TeamMemberV2[];
    }
  }
  return { members: [], experts: [] };
}

export async function createTeamMemberV2(data: FormData): Promise<TeamMemberV2> {
  // apiClient interceptor already unwraps response.data
  const json = await apiClient.post('/api/accounts/team-management-v2/', data, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }) as any;
  if (json.status === false) throw new Error(json.message ?? 'Failed to add team member');
  
  // Backend might return the created member in different structures
  // Try: json.data.experts[0], json.data, or json directly
  if (json.data?.experts?.[0]) {
    return json.data.experts[0] as TeamMemberV2;
  }
  if (json.data?.members?.[0]) {
    return json.data.members[0] as TeamMemberV2;
  }
  if (json.data) {
    return json.data as TeamMemberV2;
  }
  return json as TeamMemberV2;
}

export async function updateTeamMemberV2(id: string, data: FormData): Promise<TeamMemberV2> {
  // apiClient interceptor already unwraps response.data
  const json = await apiClient.patch(`/api/accounts/team-management-v2/${id}/`, data, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }) as any;
  if (json.status === false) throw new Error(json.message ?? 'Failed to update team member');
  
  // Backend might return the updated member in different structures
  if (json.data?.experts?.[0]) {
    return json.data.experts[0] as TeamMemberV2;
  }
  if (json.data?.members?.[0]) {
    return json.data.members[0] as TeamMemberV2;
  }
  if (json.data) {
    return json.data as TeamMemberV2;
  }
  return json as TeamMemberV2;
}

export async function deleteTeamMemberV2(id: string): Promise<void> {
  await apiClient.delete(`/api/accounts/team-management-v2/${id}/`);
}

// ── Payment Details ───────────────────────────────────────────────────────────

/** PATCH /api/accounts/user-account/ (FormData) - Update billing details */
export async function patchPaymentDetails(fd: FormData): Promise<FullAccountData> {
  // billing_details never has files, so always convert to JSON
  const jsonData: Record<string, any> = {};
  
  for (const [key, value] of fd.entries()) {
    // Handle nested keys like "billing_details[gst_number]"
    if (key.includes('[')) {
      const singleMatch = key.match(/^([^\[]+)\[([^\]]+)\]$/);
      if (singleMatch) {
        const [, parentKey, childKey] = singleMatch;
        if (!jsonData[parentKey]) jsonData[parentKey] = {};
        jsonData[parentKey][childKey] = value;
      } else {
        jsonData[key] = value;
      }
    } else {
      jsonData[key] = value;
    }
  }
  
  if (jsonData.billing_details) {
  }
  let json: any;
  try {
    json = await apiClient.patch('/api/accounts/user-account/', jsonData) as any;
  } catch (err: any) {
    throw err;
  }
  if (json.data?.billing_details) {
  }
  // Backend returns status_code instead of status in some cases
  const isSuccess = json.status === true || json.status_code === 200 || (json.data && !json.status);
  
  if (!isSuccess && json.status === false) {
    throw new Error(json.message ?? 'Failed to update payment details');
  }
  
  // IMPORTANT: Return the FULL response (with data object), not just json.data
  // This is needed for TanStack Query cache to update correctly
  return json.data as FullAccountData;
}

/**
 * Build FormData for ONLY billing_details (separate from business_billing_details)
 * Used by BillingTab to update billing information without touching business_billing_details
 * 
 * NOTE: billing_details is for subscription billing address ONLY
 *       business_billing_details (in ProfileTab) is for GST/PAN/Bank/UPI/QR
 */
export function buildBillingDetailsFormData(params: {
  billingName: string;
  gstNumber: string;
  billingEmail: string;
  address: string;
  city: string;
  pincode: string;
  state: string;
  accountHolderName?: string;
  // Hidden fields that need to be preserved
  isGstVerified?: boolean;
  tdsType?: string;
  bankName?: string;
  accountNumber?: string;
  ifscCode?: string;
}): FormData {
  const fd = new FormData();
  // Build billing map exactly like business_billing_details in ProfileTab
  const billingMap: Record<string, unknown> = {
    billing_name: params.billingName,
    account_holder_name: params.accountHolderName ?? '',  // coerce undefined → '' so FormData never sees "undefined"
    gst_number: params.gstNumber,
    billing_email: params.billingEmail,
    address: params.address,
    city: params.city,
    pincode: params.pincode,
    state: params.state,
    is_gst_verified: params.isGstVerified,
    tds_type: params.tdsType,
    bank_name: params.bankName,
    account_number: params.accountNumber,
    ifsc_code: params.ifscCode,
  };
  // Critical fields that should always be sent (even if empty) to allow clearing/updating
  const alwaysSendFields = ['billing_email', 'billing_name', 'account_holder_name', 'address', 'city', 'state', 'pincode', 'gst_number'];
  
  // Append values: always send critical fields, skip empty non-critical fields
  for (const [key, val] of Object.entries(billingMap)) {
    if (val === undefined || val === null) continue;
    
    // For strings: send if non-empty OR if it's a critical field (to allow clearing)
    if (typeof val === 'string') {
      const isEmpty = val.trim() === '';
      const isCritical = alwaysSendFields.includes(key);
      
      // Always send critical fields (even if empty) to support clearing
      // Skip non-critical empty fields to avoid overwriting with blanks
      if (isEmpty && !isCritical) {
        continue;
      }
      
      fd.append(`billing_details[${key}]`, val);
      continue;
    }
    
    // Convert booleans to '1' or skip them
    if (typeof val === 'boolean') {
      if (val) {
        fd.append(`billing_details[${key}]`, '1');
      }
      continue;
    }
  }
  
  // Debug: Log all FormData entries
  for (const [key, value] of fd.entries()) {
  }
  return fd;
}

/** GET /api/accounts/user-account/ - Get billing details */
export async function getPaymentDetails(): Promise<FullAccountData> {
  const res = await apiClient.get('/api/accounts/user-account/') as any;
  const json = res.data || res;
  // Backend returns status_code instead of status in some cases
  const isSuccess = json.status === true || json.status_code === 200 || (json.data && !json.status);
  
  if (!isSuccess && json.status === false) {
    throw new Error(json.message ?? 'Failed to get payment details');
  }
  
  // Return the data object if it exists, otherwise return the entire response
  return (json.data || json) as FullAccountData;
}

/** GET /api/audition-projects/payment-master/?paginate=False&category=... */
export async function getPaymentMasterOptions(
  category: 'crew_taxation' | 'crew_payment_cycle' | 'crew_ot_policy'
): Promise<PaymentMasterOption[]> {
  const res = await apiClient.get('/api/audition-projects/payment-master/', {
    params: { paginate: 'False', category }
  }) as any;
  const json = res.data || res;
  return (json.data?.results ?? []) as PaymentMasterOption[];
}

/** GET /api/accounts/subscription-details/ */
export async function getSubscriptionDetails(): Promise<SubscriptionDetails> {
  const res = await apiClient.get('/api/accounts/subscription-details/') as any;
  const json = res;
  if (!json.status) throw new Error(json.message ?? 'Failed to get subscription details');
  return json.data as SubscriptionDetails;
}

/** GET /api/accounts/transaction-details/?page=&limit= (paginated) */
export async function getTransactionDetails(
  page = 1,
  limit = 10,
): Promise<TransactionDetails> {
  const res = await apiClient.get(
    `/api/accounts/transaction-details/?page=${page}&limit=${limit}`,
  ) as any;
  const json = res;
  if (!json.status) throw new Error(json.message ?? 'Failed to get transaction details');
  const d = json.data;
  return { count: d.count, total_count: d.total_count, results: d.results ?? [] } as TransactionDetails;
}

/**
 * Download the tax-invoice PDF for a billing transaction.
 * GET /api/transaction-invoice/<id>/ -> application/pdf (blob).
 * The response interceptor unwraps to `response.data`, so we get the Blob
 * directly and build the filename client-side.
 */
export async function downloadTransactionInvoice(transactionId: string): Promise<void> {
  let blob: Blob;
  try {
    blob = (await apiClient.get(`/api/transaction-invoice/${transactionId}/`, {
      responseType: 'blob',
    })) as unknown as Blob;
  } catch {
    throw new Error('Could not download the invoice. Please try again.');
  }

  // A JSON error can arrive with a blob responseType; surface its message.
  if (blob.type && blob.type.includes('application/json')) {
    const text = await blob.text();
    let message = 'Invoice is not available for this transaction.';
    try { message = JSON.parse(text).message ?? message; } catch { /* keep default */ }
    throw new Error(message);
  }

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `invoice-${transactionId.slice(0, 8)}.pdf`;
  a.click();
  URL.revokeObjectURL(url);
}

// ─── FormData builder ────────────────────────────────────────────────────────

export function buildUserAccountFormData(
  flatFields: Record<string, string | null>,
  billingDetails: Partial<BusinessBillingDetails>,
  companyStatistics: StatisticItem[],
  paymentGateways: Array<{ name: string; label: string; placeholder: string; details: string }>,
  outline: { 
    work_with_us?: OutlineReason[]; 
    execution_process?: OutlinePhase[];
    fleet_inventory?: OutlinePhase[];
  },
  imageFile?: File | null,
  qrCodeFile?: File | null
): FormData {
  const fd = new FormData();

  for (const [key, value] of Object.entries(flatFields)) {
    if (key === 'image' || key === 'images') continue;
    if (value !== null && value !== undefined && value !== '') fd.append(key, value);
  }

  const billingMap: Record<string, unknown> = {
    registered_company: billingDetails.registered_company,
    gst_number:         billingDetails.gst_number,
    pan_number:         billingDetails.pan_number,
    tan_number:         billingDetails.tan_number,
    tds_type:           billingDetails.tds_type,
    business_type:      billingDetails.business_type,
    bank_name:          billingDetails.bank_name,
    account_number:     billingDetails.account_number,
    ifsc_code:          billingDetails.ifsc_code,
    account_type:       billingDetails.account_type,
    account_holder_name: billingDetails.account_holder_name,
    bank_branch:        billingDetails.bank_branch,
    address:            billingDetails.address,
    city:               billingDetails.city,
    pincode:            billingDetails.pincode,
    state:              billingDetails.state,
    upi_id:             billingDetails.upi_id,
    is_registered:      billingDetails.is_registered,
    is_digital_invoice: billingDetails.is_digital_invoice,
  };
  for (const [key, val] of Object.entries(billingMap)) {
    if (val === undefined || val === null) continue;
    // Skip empty strings to avoid clearing values on backend
    if (typeof val === 'string' && val.trim() === '') continue;
    fd.append(`business_billing_details[${key}]`, String(val));
  }

  // Append QR code image if provided (nested under business_billing_details)
  if (qrCodeFile) {
    // Append the file with explicit filename (matching Postman format)
    fd.append('business_billing_details[qr_code]', qrCodeFile, qrCodeFile.name);
  } else {
  }

  // Filter out empty statistics and append with correct indices
  // Only include statistics with valid IDs and values
  const validStatistics = companyStatistics.filter(stat => 
    stat.id && 
    stat.id.trim() !== '' && 
    stat.value && 
    stat.value.trim() !== ''
  );
  if (validStatistics.length > 0) {
    validStatistics.forEach((stat, i) => {
      fd.append(`company_statistics[${i}][label]`, stat.id);
      fd.append(`company_statistics[${i}][value]`, stat.value.trim());
    });
  } else {
    // Explicitly send empty array so backend clears the field
    fd.append('company_statistics', JSON.stringify([]));
  }

  // Append payment gateways with array format: payment_gateway[0][name], payment_gateway[0][details]
  // Filter out empty gateways and only include those with filled details
  const filledGateways = paymentGateways.filter(gateway => 
    gateway.details && gateway.details.trim() !== ''
  );
  filledGateways.forEach((gateway, i) => {
    fd.append(`payment_gateway[${i}][name]`, gateway.name);
    fd.append(`payment_gateway[${i}][details]`, gateway.details.trim());
  });

  // Always send outline fields — send [] when empty so backend clears them
  const nonEmptyReasons = (outline.work_with_us ?? []).filter(
    (r) => r.title?.trim() || r.description?.trim() || r.subtitle?.trim()
  );
  fd.append('outline[work_with_us]', JSON.stringify(nonEmptyReasons));
  
  const nonEmptyExecutionProcess = (outline.execution_process ?? []).filter(
    (r) => r.title?.trim() || r.description?.trim()
  );
  // Only send execution_process if the key was explicitly passed (not undefined)
  if (outline.execution_process !== undefined) {
    fd.append('outline[execution_process]', JSON.stringify(nonEmptyExecutionProcess));
  }
  
  const nonEmptyFleetInventory = (outline.fleet_inventory ?? []).filter(
    (r) => r.title?.trim() || r.description?.trim()
  );
  // Only send fleet_inventory if the key was explicitly passed (not undefined)
  if (outline.fleet_inventory !== undefined) {
    fd.append('outline[fleet_inventory]', JSON.stringify(nonEmptyFleetInventory));
  }

  if (imageFile) {
    fd.append('image', imageFile);
  }

  // Debug: Log all FormData entries including files
  let fileCount = 0;
  for (const [key, value] of fd.entries()) {
    if (value instanceof File) {
      fileCount++;
    } else if (key.startsWith('company_statistics') || key.startsWith('business_billing_details')) {
    }
  }
  return fd;
}

export function buildPaymentDetailsFormData(params: {
  billRates: BillRate[];
  logistics: string[];
  openToUnpaidInternship: boolean;
  preferredCurrency: string;
  cancellationTerms: string;
  additionalNote: string;
  paymentCycleId: string;
  crewOtPolicyId: string;
  crewTaxationId: string;
  billingDetails: {
    gstNumber: string;         isGstVerified: boolean;
    panNumber: string;         isPanVerified: boolean;
    tanNumber: string;         isTanVerified: boolean;
    tdsType: string;           businessType: string;
    bankName: string;          accountNumber: string; ifscCode: string;
    address: string;           city: string; pincode: string; state: string;
    isRegistered: boolean;     isDigitalInvoice: boolean;
    billingEmail: string;      invoiceFormat: string; billingName: string;
  };
  isPreferredBankTransfer: boolean;
}): FormData {
  const fd = new FormData();

  params.billRates.forEach((rate, i) => {
    fd.append(`payment_details[bill_rates][${i}][billing_type]`, rate.billing_type);
    if (rate.total_project_fee) fd.append(`payment_details[bill_rates][${i}][total_project_fee]`, rate.total_project_fee);
    if (rate.duration_days != null) fd.append(`payment_details[bill_rates][${i}][duration_days]`, String(rate.duration_days));
    if (rate.has_daily_allowance) fd.append(`payment_details[bill_rates][${i}][has_daily_allowance]`, '1');
    if (rate.daily_allowance) fd.append(`payment_details[bill_rates][${i}][daily_allowance]`, rate.daily_allowance);
    if (rate.daily_rate) fd.append(`payment_details[bill_rates][${i}][daily_rate]`, rate.daily_rate);
    if (rate.monthly_retainer) fd.append(`payment_details[bill_rates][${i}][monthly_retainer]`, rate.monthly_retainer);
    if (rate.rate_is_negotiable) fd.append(`payment_details[bill_rates][${i}][rate_is_negotiable]`, '1');
    if (rate.retainer_is_negotiable) fd.append(`payment_details[bill_rates][${i}][retainer_is_negotiable]`, '1');
    if (rate.open_to_negotation) fd.append(`payment_details[bill_rates][${i}][open_to_negotation]`, '1');
  });

  params.logistics.forEach((l, i) => fd.append(`payment_details[logistics][${i}]`, l));

  if (params.openToUnpaidInternship) fd.append('payment_details[open_to_unpaid_internship]', '1');
  fd.append('payment_details[preferred_currency]', params.preferredCurrency);
  if (params.cancellationTerms) fd.append('payment_details[cancellation_terms]', params.cancellationTerms);
  if (params.additionalNote) fd.append('payment_details[additional_note]', params.additionalNote);
  if (params.paymentCycleId) fd.append('payment_details[payment_cycle]', params.paymentCycleId);
  if (params.crewOtPolicyId) fd.append('payment_details[crew_ot_policy]', params.crewOtPolicyId);
  if (params.crewTaxationId) fd.append('billing_details[crew_taxation]', params.crewTaxationId);

  const bd = params.billingDetails;
  fd.append('billing_details[gst_number]',        bd.gstNumber);
  if (bd.isGstVerified)  fd.append('billing_details[is_gst_verified]',  '1');
  fd.append('billing_details[pan_number]',        bd.panNumber);
  if (bd.isPanVerified)  fd.append('billing_details[is_pan_verified]',  '1');
  fd.append('billing_details[tan_number]',        bd.tanNumber);
  if (bd.isTanVerified)  fd.append('billing_details[is_tan_verified]',  '1');
  fd.append('billing_details[tds_type]',          bd.tdsType);
  fd.append('billing_details[business_type]',     bd.businessType);
  fd.append('billing_details[bank_name]',         bd.bankName);
  fd.append('billing_details[account_number]',    bd.accountNumber);
  fd.append('billing_details[ifsc_code]',         bd.ifscCode);
  fd.append('billing_details[address]',           bd.address);
  fd.append('billing_details[city]',              bd.city);
  fd.append('billing_details[pincode]',           bd.pincode);
  fd.append('billing_details[state]',             bd.state);
  if (bd.isRegistered)      fd.append('billing_details[is_registered]',      '1');
  if (bd.isDigitalInvoice)  fd.append('billing_details[is_digital_invoice]',  '1');
  fd.append('billing_details[billing_email]',   bd.billingEmail ?? '');
  fd.append('billing_details[invoice_format]',  bd.invoiceFormat ?? '');
  fd.append('billing_details[billing_name]',    bd.billingName ?? '');

  if (params.isPreferredBankTransfer) fd.append('is_preferred_bank_transfer', '1');

  return fd;
}
