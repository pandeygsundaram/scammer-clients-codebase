/**
 * lib/api/userAccountAPI.ts
 *
 */

import apiClient from '../api-client';

// ─── Re-export canonical types from types/userAccount ────────────────────────
export type {
  UserAccountData,
  UserAccountResponse,
  UserAccountUpdatePayload,
  UserAccountUser,
  PaymentGateway,
  CompanyStatistic,
  PersonalInfoFields,
  CompanyInfoFields,
  LocationFields,
  ContactFields,
  SocialLinksFields,
  Qualification,
  GalleryItem,
  Document,
} from '@/types/userAccount';

import type {
  UserAccountData,
  UserAccountResponse,
  UserAccountUpdatePayload,
} from '@/types/userAccount';

/** One row from GET /api/accounts/statistics-list/ */
export interface StatisticOption {
  id: string;
  name: string;
}

export interface OutlineReason {
  id?: string;
  title: string;
  description: string;
}

export interface OutlinePhase {
  id?: string;
  name: string;
  description: string;
}

export interface ProfileOutLine {
  reasons: OutlineReason[];
  phases: OutlinePhase[];
}

export interface BillingDetails {
  registered_company: string;
  gst_number: string;
  is_gst_verified: boolean;
  pan_number: string;
  is_pan_verified: boolean;
  tan_number: string;
  is_tan_verified: boolean;
  tds_type: string;
  business_type: string;
  bank_name: string;
  account_number: string;
  ifsc_code: string;
  account_type: string;
  bank_branch: string;
  address: string;
  pincode: string;
  city: string;
  state: string;
  upi_id: string;
  payment_qr_code: string | null;
  is_registered: boolean;
  is_digital_invoice: boolean;
}

export interface TeamMember {
  id?: string;
  name: string;
  role: string;
  experience: string;
  image: string | null;
}

export interface SettingsTeamMember {
  id?: string;
  name: string;
  email: string;
  role: string;
  status: string;
  initials: string;
  image?: string;
}

type UpdateUserAccountPayload = UserAccountUpdatePayload;

// ============================================
// INTERNAL HELPERS
// ============================================

function buildProfileFormData(
  payload: UpdateUserAccountPayload,
  imageFile?: File | null
): FormData {
  const formData = new FormData();

  // ── 1. flat profile primitives ──────────────────────────────────────────────
  const FLAT_KEYS = [
    'registered_name', 'brand_name', 'established_year', 'about_company',
    'location', 'city', 'address', 'pincode', 'state',
    'screen_name', 'whatsapp_number', 'about_user',
    'availability', 'willing_relocate', 'willing_travel',
    'contact_person', 'contact_person_designation',
    'contact_person_email', 'contact_person_phone', 'response_time',
    'website', 'linkedin_page', 'instagram', 'facebook_page',
    'twitter', 'youtube_channel', 'behance_dribbble',
    'agency_showreel', 'other_link',
  ] as const;

  for (const key of FLAT_KEYS) {
    const val = (payload as Record<string, unknown>)[key];
    if (val !== undefined && val !== null) {
      formData.append(key, String(val));
    }
  }

  // ── 2. billing_details ──────────────────────────────────────────────────────
  if ((payload as Record<string, unknown>).billing_details) {
    const b = (payload as Record<string, unknown>).billing_details as Record<string, unknown>;
    const billingMap: Record<string, unknown> = {
      registered_company: b.registered_company,
      gst_number:         b.gst_number,
      is_gst_verified:    b.is_gst_verified,
      pan_number:         b.pan_number,
      is_pan_verified:    b.is_pan_verified,
      tan_number:         b.tan_number,
      is_tan_verified:    b.is_tan_verified,
      tds_type:           b.tds_type,
      business_type:      b.business_type,
      bank_name:          b.bank_name,
      account_number:     b.account_number,
      ifsc_code:          b.ifsc_code,
      account_type:       b.account_type,
      bank_branch:        b.bank_branch,
      upi_id:             b.upi_id,
    };

    for (const [key, val] of Object.entries(billingMap)) {
      if (val === undefined || val === null) continue;
      formData.append(`billing_details[${key}]`, String(val));
    }
  }

  // ── 3. payment_gateway ──────────────────────────────────────────────────────
  const paymentGateway = (payload as Record<string, unknown>).payment_gateway as Array<{ name?: string; payment_link?: string }>;
  if (paymentGateway) {
    paymentGateway.forEach((gw, i) => {
      formData.append(`payment_gateway[${i}][name]`,         gw.name         ?? '');
      formData.append(`payment_gateway[${i}][payment_link]`, gw.payment_link ?? '');
    });
  }

  // ── 4. company_statistics ───────────────────────────────────────────────────
  const companyStatistics = (payload as Record<string, unknown>).company_statistics as Array<{ id: string; value: string }>;
  if (companyStatistics) {
    companyStatistics.forEach((stat, i) => {
      formData.append(`company_statistics[${i}][label]`, stat.id);
      formData.append(`company_statistics[${i}][value]`, stat.value);
    });
  }

  // ── 5. outline ──────────────────────────────────────────────────────────────
  const outline = (payload as Record<string, unknown>).outline as { work_with_us?: unknown; execution_process?: unknown };
  if (outline) {
    if (outline.work_with_us) {
      formData.append('outline[work_with_us]', JSON.stringify(outline.work_with_us));
    }
    if (outline.execution_process) {
      formData.append('outline[execution_process]', JSON.stringify(outline.execution_process));
    }
  }

  // ── 6. user ─────────────────────────────────────────────────────────────────
  const user = (payload as Record<string, unknown>).user as { email?: string; designation?: string; mobile?: string; full_name?: string };
  if (user) {
    if (user.email)       formData.append('user[email]',       user.email);
    if (user.designation) formData.append('user[designation]', user.designation);
    if (user.mobile)      formData.append('user[mobile]',      user.mobile);
    if (user.full_name)   formData.append('user[full_name]',   user.full_name);
  }

  // ── 7. user_type ─────────────────────────────────────────────────────────────
  const userType = (payload as Record<string, unknown>).user_type as string;
  if (userType) formData.append('user_type', userType);

  // ── 8. optional image file ───────────────────────────────────────────────────
  if (imageFile) {
    formData.append('image', imageFile);
  }

  return formData;
}

// ============================================
// API CLIENT OBJECT
// ============================================

export const userAccountAPI = {

  async getProfile(): Promise<UserAccountData> {
    const res = await apiClient.get('/api/accounts/user-account/') as any;
    return res.data || res;
  },

  async fetchStatisticsList(): Promise<StatisticOption[]> {
    const res = await apiClient.get('/api/accounts/statistics-list/', {
      params: { paginate: false }
    }) as any;
    const data = res.data || res;
    return data.results as StatisticOption[];
  },

  async updateProfile(payload: UserAccountUpdatePayload): Promise<UserAccountData> {
    const formData = buildProfileFormData(payload);
    const res = await apiClient.patch('/api/accounts/user-account/', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }) as any;
    return res.data || res;
  },

  async uploadImage(file: File): Promise<string> {
    const formData = new FormData();
    formData.append('image', file);

    const res = await apiClient.patch('/api/accounts/user-account/', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }) as any;
    const data = res.data || res;
    return data.image ?? '';
  },

  async clearImage(): Promise<{ cleared: boolean }> {
    const b64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
    const binary = atob(b64);
    const bytes  = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    const placeholderFile = new File([bytes], 'placeholder.png', { type: 'image/png' });

    const formData = new FormData();
    formData.append('image', placeholderFile);

    try {
      const res = await apiClient.patch('/api/accounts/user-account/', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      }) as any;
      const data = res.data || res;
      const placeholderUrl = data.image;

      if (placeholderUrl && typeof window !== 'undefined') {
        sessionStorage.setItem('CLEARED_IMAGE_PLACEHOLDER_URL', placeholderUrl);
      }
      return { cleared: true };
    } catch (error) {
      console.warn('─── clearImage failed ───', error);
      return { cleared: false };
    }
  },

  isPlaceholderImage(url: string | null): boolean {
    if (!url || typeof window === 'undefined') return false;
    const saved = sessionStorage.getItem('CLEARED_IMAGE_PLACEHOLDER_URL');
    return saved !== null && url === saved;
  },

  isProfileComplete(profile: UserAccountData): boolean {
    const required = [
      profile.registered_name, profile.brand_name, profile.city,
      profile.address, profile.pincode, profile.state,
      profile.contact_person_email, profile.contact_person_phone,
    ];
    return required.every(f => f && String(f).trim() !== '');
  },

  calculateCompletionPercentage(profile: UserAccountData): number {
    const fields = [
      profile.registered_name, profile.brand_name, profile.established_year,
      profile.about_company, profile.image, profile.location, profile.city,
      profile.address, profile.pincode, profile.state, profile.contact_person,
      profile.contact_person_designation, profile.contact_person_email,
      profile.contact_person_phone, profile.website,
    ];
    const filled = fields.filter(f => f && String(f).trim() !== '').length;
    return Math.round((filled / fields.length) * 100);
  },

  get update() { return updateUserAccount; },
  get updateWithImage() { return updateUserAccountWithImage; },
  get updateImage() { return updateProfileImage; },
};

// ============================================
// NAMED EXPORTS — legacy aliases
// ============================================

export async function fetchUserAccount(): Promise<UserAccountData> {
  return userAccountAPI.getProfile();
}

export async function updateUserAccount(
  payload: UserAccountUpdatePayload
): Promise<UserAccountData> {
  return userAccountAPI.updateProfile(payload);
}

export async function updateUserAccountWithImage(
  payload: UserAccountUpdatePayload,
  imageFile: File
): Promise<UserAccountData> {
  const { image: _image, ...rest } = payload as Record<string, any>;
  const formData = buildProfileFormData(rest as UserAccountUpdatePayload, imageFile);

  const res = await apiClient.patch('/api/accounts/user-account/', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }) as any;
  return res.data || res;
}

export async function updateProfileImage(imageFile: File): Promise<UserAccountData> {
  await userAccountAPI.uploadImage(imageFile);
  return userAccountAPI.getProfile();
}
