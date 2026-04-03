// lib/api/services/accountService.ts
import apiClient from '@/lib/api-client';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface StatisticOption { id: string; name: string; }
export interface StatisticItem   { id: string; name: string; value: string; }
export interface OutlineReason   { title: string; description: string; subtitle?: string; }
export interface OutlinePhase    { name: string; description: string; }
export interface PaymentGateway  { id?: string; name: string; payment_link: string; }

export interface UserListItem { id: string; email: string | null; full_name: string | null; }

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

export interface BillingDetails {
  billing_name: string;
  registered_company: string;
  gst_number: string;       is_gst_verified: boolean;
  pan_number: string;       is_pan_verified: boolean;
  tan_number: string;       is_tan_verified: boolean;
  tds_type: string;         business_type: string;
  bank_name: string;        account_number: string; ifsc_code: string;
  account_type: string;     bank_branch: string;
  address: string;          pincode: string; city: string; state: string;
  upi_id: string;           qr_code: string | null;
  is_registered: boolean;   is_digital_invoice: boolean;
  billing_email?: string;   invoice_format?: string;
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
  billing_details?: Partial<BillingDetails> | null;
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
  billing_details: BillingDetails & {
    id: string;
    account_holder_name: string | null;
    is_preferred_bank_transfer: boolean;
    is_preferred_upi: boolean;
    is_preferred_cheque: boolean;
    is_preferred_cash: boolean;
    billing_email?: string;
    invoice_format?: string;
    crew_taxation?: string | null;
  };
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
export interface SubscriptionData {
  is_active: boolean;
  status?: string;
  reason?: string;
  trial_expired?: boolean;
  trial_days_left?: number;
  plan?: SubscriptionPlan;
  price?: SubscriptionPrice;
  features: string[][];
  plan_limit: { inventory_limit?: number; user_limit?: number };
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
}
export interface TransactionDetails {
  count: number;
  total_count: number;
  results: TransactionItem[];
}

// ─── API functions ────────────────────────────────────────────────────────────

/** GET /api/accounts/user-account/ */
export async function getUserAccount(): Promise<UserAccountData> {
  const res = await apiClient.get('/api/accounts/user-account/') as any;
  const json = res.data || res;
  if (!json.status) throw new Error(json.message ?? 'Failed to get user account');
  return json.data as UserAccountData;
}

/** PATCH /api/accounts/user-account/ (FormData) */
export async function patchUserAccount(fd: FormData): Promise<UserAccountData> {
  const res = await apiClient.patch('/api/accounts/user-account/', fd) as any;
  const json = res.data || res;
  if (!json.status) throw new Error(json.message ?? 'Failed to update user account');
  return json.data as UserAccountData;
}

/** GET /api/accounts/statistics-list/?paginate=False */
export async function getStatisticsList(): Promise<StatisticOption[]> {
  const res = await apiClient.get('/api/accounts/statistics-list/', {
    params: { paginate: 'False' }
  }) as any;
  const json = res.data || res;
  return (json.data?.results ?? []) as StatisticOption[];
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

export async function getUserList(): Promise<UserListItem[]> {
  const res = await apiClient.get('/api/accounts/user-list/') as any;
  const json = res.data || res;
  return ((json.data ?? []) as UserListItem[]).filter(u => u.full_name || u.email);
}

// ── Payment Details ───────────────────────────────────────────────────────────

/** PATCH /api/accounts/payment-details/ (FormData) */
export async function patchPaymentDetails(fd: FormData): Promise<FullAccountData> {
  const res = await apiClient.patch('/api/accounts/payment-details/', fd) as any;
  const json = res.data || res;
  if (!json.status) throw new Error(json.message ?? 'Failed to update payment details');
  return json.data as FullAccountData;
}

/** GET /api/accounts/payment-details/ */
export async function getPaymentDetails(): Promise<FullAccountData> {
  const res = await apiClient.get('/api/accounts/payment-details/') as any;
  const json = res.data || res;
  if (!json.status) throw new Error(json.message ?? 'Failed to get payment details');
  return json.data as FullAccountData;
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
  const json = res.data || res;
  if (!json.status) throw new Error(json.message ?? 'Failed to get subscription details');
  return json.data as SubscriptionDetails;
}

/** GET /api/accounts/transaction-details/ */
export async function getTransactionDetails(): Promise<TransactionDetails> {
  const res = await apiClient.get('/api/accounts/transaction-details/') as any;
  const json = res.data || res;
  if (!json.status) throw new Error(json.message ?? 'Failed to get transaction details');
  const d = json.data;
  return { count: d.count, total_count: d.total_count, results: d.results ?? [] } as TransactionDetails;
}

// ─── FormData builder ────────────────────────────────────────────────────────

export function buildUserAccountFormData(
  flatFields: Record<string, string | null>,
  billingDetails: Partial<BillingDetails>,
  companyStatistics: StatisticItem[],
  outline: { work_with_us: OutlineReason[]; execution_process: OutlinePhase[] },
  imageFile?: File | null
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
    bank_branch:        billingDetails.bank_branch,
    upi_id:             billingDetails.upi_id,
    is_registered:      billingDetails.is_registered,
    is_digital_invoice: billingDetails.is_digital_invoice,
  };
  for (const [key, val] of Object.entries(billingMap)) {
    if (val === undefined || val === null) continue;
    fd.append(`billing_details[${key}]`, String(val));
  }

  companyStatistics.forEach((stat, i) => {
    if (!stat.id) return;
    fd.append(`company_statistics[${i}][label]`, stat.id);
    fd.append(`company_statistics[${i}][value]`, stat.value);
  });

  if (outline.work_with_us.length)
    fd.append('outline[work_with_us]', JSON.stringify(outline.work_with_us));
  if (outline.execution_process.length)
    fd.append('outline[execution_process]', JSON.stringify(outline.execution_process));

  if (imageFile) fd.append('image', imageFile);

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
