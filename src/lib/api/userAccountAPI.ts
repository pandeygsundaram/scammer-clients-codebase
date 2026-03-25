/**
 * lib/api/userAccountAPI.ts
 *
 */

import { API_BASE_URL, getAuthToken } from './config';

// ─── Re-export canonical types from types/userAccount ────────────────────────
// Callers that import types from this file continue to work unchanged.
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

// Import locally so we can use them in function signatures
import type {
  UserAccountData,
  UserAccountResponse,
  UserAccountUpdatePayload,
} from '@/types/userAccount';

// ─── API-lib-only types (not shared with UI) ──────────────────────────────────

/** One row from GET /api/accounts/statistics-list/ */
export interface StatisticOption {
  id: string;   // UUID
  name: string; // display name, e.g. "Inventory Items"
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

/**
 * Legacy type alias — kept so `import type { UpdateUserAccountPayload }` (the
 * internal API name) continues to resolve when used inside this file.
 */
type UpdateUserAccountPayload = UserAccountUpdatePayload;

// ============================================
// INTERNAL HELPERS
// ============================================

async function extractError(res: Response): Promise<string> {
  const body = await res.json().catch(() => ({}));
  if (body.errors && typeof body.errors === 'object') {
    const msgs: string[] = [];
    for (const [field, val] of Object.entries(body.errors)) {
      msgs.push(`${field}: ${Array.isArray(val) ? (val as string[]).join(', ') : val}`);
    }
    if (msgs.length) return `Validation: ${msgs.join('; ')}`;
  }
  return body.message || 'Request failed';
}

/**
 * Shared FormData builder — used by updateProfile() and updateUserAccountWithImage().
 * Encodes all non-image fields with the correct Django bracket notation.
 * Pass imageFile to include the image in the same request.
 *
 * Field naming conventions (confirmed against backend serializer):
 *   flat scalars          →  key = value
 *   billing_details       →  billing_details[key] = value
 *   payment_gateway       →  payment_gateway[i][name], [i][payment_link]
 *   company_statistics    →  company_statistics[i][label]=UUID, [i][value]=text
 *   outline               →  outline[work_with_us] = JSON string
 *   user                  →  user[email], user[designation], etc.
 *   image                 →  handled separately; do NOT include in normal save
 */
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
    'contact_person_email', 'contact_person_phone',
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

  // ── 2. billing_details  →  billing_details[key] ─────────────────────────────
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
      // address, city, pincode, state, is_registered, is_digital_invoice
      // intentionally omitted — backend dev confirmed these should not be sent here.
    };

    for (const [key, val] of Object.entries(billingMap)) {
      if (val === undefined || val === null) continue;
      formData.append(`billing_details[${key}]`, String(val));
    }
  }

  // ── 3. payment_gateway  →  payment_gateway[i][name|payment_link] ────────────
  const paymentGateway = (payload as Record<string, unknown>).payment_gateway as Array<{ name?: string; payment_link?: string }> | undefined;
  if (paymentGateway) {
    paymentGateway.forEach((gw, i) => {
      formData.append(`payment_gateway[${i}][name]`,         gw.name         ?? '');
      formData.append(`payment_gateway[${i}][payment_link]`, gw.payment_link ?? '');
    });
  }

  // ── 4. company_statistics  →  [i][label]=UUID, [i][value]=text ──────────────
  // stat.id is the UUID from statistics-list; backend key is "label".
  const companyStatistics = (payload as Record<string, unknown>).company_statistics as Array<{ id: string; value: string }> | undefined;
  if (companyStatistics) {
    companyStatistics.forEach((stat, i) => {
      formData.append(`company_statistics[${i}][label]`, stat.id);
      formData.append(`company_statistics[${i}][value]`, stat.value);
    });
  }

  // ── 5. outline  →  JSON strings inside bracket keys ─────────────────────────
  const outline = (payload as Record<string, unknown>).outline as { work_with_us?: unknown; execution_process?: unknown } | undefined;
  if (outline) {
    if (outline.work_with_us) {
      formData.append('outline[work_with_us]', JSON.stringify(outline.work_with_us));
    }
    if (outline.execution_process) {
      formData.append('outline[execution_process]', JSON.stringify(outline.execution_process));
    }
  }

  // ── 6. user  →  user[email], user[designation], etc. ────────────────────────
  const user = (payload as Record<string, unknown>).user as { email?: string; designation?: string; mobile?: string; full_name?: string } | undefined;
  if (user) {
    if (user.email)       formData.append('user[email]',       user.email);
    if (user.designation) formData.append('user[designation]', user.designation);
    if (user.mobile)      formData.append('user[mobile]',      user.mobile);
    if (user.full_name)   formData.append('user[full_name]',   user.full_name);
  }

  // ── 7. user_type ─────────────────────────────────────────────────────────────
  const userType = (payload as Record<string, unknown>).user_type as string | undefined;
  if (userType) formData.append('user_type', userType);

  // ── 8. optional image file ───────────────────────────────────────────────────
  // image is intentionally NOT included by updateProfile() — use uploadImage() /
  // clearImage() for image ops. updateUserAccountWithImage() passes it here.
  if (imageFile) {
    formData.append('image', imageFile);
  }

  // ── DEBUG (dev only) ─────────────────────────────────────────────────────────
  if (process.env.NODE_ENV !== 'production') {
    const debugEntries: Record<string, string> = {};
    formData.forEach((value, key) => {
      debugEntries[key] = value instanceof Blob
        ? `[Blob type=${value.type} size=${value.size}]`
        : value;
    });
    console.log('─── buildProfileFormData ───');
    console.table(debugEntries);
    console.log('────────────────────────────');
  }

  return formData;
}

// ============================================
// API CLIENT OBJECT
// ============================================

export const userAccountAPI = {

  // ─── GET profile ──────────────────────────────────────────────────────────
  async getProfile(): Promise<UserAccountData> {
    const token = await getAuthToken();
    if (!token) throw new Error('Not authenticated. Please login first.');

    const response = await fetch(`${API_BASE_URL}/api/accounts/user-account/`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      cache: 'no-store',
    });

    if (!response.ok) throw new Error(await extractError(response));
    const result: UserAccountResponse = await response.json();
    return result.data;
  },

  // ─── GET statistics options (master-list) ─────────────────────────────────
  async fetchStatisticsList(): Promise<StatisticOption[]> {
    const token = await getAuthToken();
    if (!token) throw new Error('Not authenticated.');

    const response = await fetch(
      `${API_BASE_URL}/api/accounts/statistics-list/?paginate=False`,
      {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        cache: 'no-store',
      }
    );

    if (!response.ok) throw new Error(await extractError(response));
    const result = await response.json();
    return result.data.results as StatisticOption[];
  },

  // ─── PATCH profile (no image) ─────────────────────────────────────────────
  //
  // Always FormData — never JSON — so Django's getlist() works on nested fields.
  // image is intentionally excluded; use uploadImage() / clearImage() for image ops.
  async updateProfile(payload: UserAccountUpdatePayload): Promise<UserAccountData> {
    const token = await getAuthToken();
    if (!token) throw new Error('Not authenticated. Please login first.');

    const formData = buildProfileFormData(payload);

    const response = await fetch(`${API_BASE_URL}/api/accounts/user-account/`, {
      method: 'PATCH',
      headers: { 'Authorization': `Bearer ${token}` }, // NO Content-Type — browser sets boundary
      body: formData,
    });

    if (!response.ok) throw new Error(await extractError(response));
    const result: UserAccountResponse = await response.json();
    return result.data;
  },

  // ─── image-only upload ────────────────────────────────────────────────────
  // Only 'image' field in this request — nothing else.
  async uploadImage(file: File): Promise<string> {
    console.log('─── uploadImage ENTERED ───', { name: file.name, size: file.size, type: file.type });

    const token = await getAuthToken();
    if (!token) throw new Error('Not authenticated.');

    const formData = new FormData();
    formData.append('image', file);

    const response = await fetch(`${API_BASE_URL}/api/accounts/user-account/`, {
      method: 'PATCH',
      headers: { 'Authorization': `Bearer ${token}` },
      body: formData,
    });

    const raw = await response.text();
    console.log('─── uploadImage: status', response.status, '| raw body ───', raw);

    if (!response.ok) {
      let msg = 'Upload failed';
      try {
        const body = JSON.parse(raw);
        if (body.errors) {
          msg = Object.entries(body.errors)
            .map(([k, v]) => `${k}: ${Array.isArray(v) ? (v as string[]).join(', ') : v}`)
            .join('; ');
        } else if (body.message) {
          msg = body.message;
        }
      } catch { /* raw is not JSON */ }
      throw new Error(msg);
    }

    const result = JSON.parse(raw) as UserAccountResponse;
    console.log('─── uploadImage: returned image URL ───', result.data.image);
    return result.data.image ?? '';
  },

  // ─── clear image ─────────────────────────────────────────────────────────
  // Django's ImageField rejects all non-file values ("", "null", etc.) with 400.
  // Workaround: upload a 1×1 transparent PNG (valid image → accepted by serializer).
  // The returned URL is saved to sessionStorage as CLEARED_IMAGE_PLACEHOLDER_URL.
  // Every profile load checks against this URL and treats it as "no image".
  async clearImage(): Promise<{ cleared: boolean }> {
    console.log('─── clearImage ENTERED (1×1 placeholder strategy) ───');

    const token = await getAuthToken();
    if (!token) throw new Error('Not authenticated.');

    const b64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
    const binary = atob(b64);
    const bytes  = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    const placeholderFile = new File([bytes], 'placeholder.png', { type: 'image/png' });

    const formData = new FormData();
    formData.append('image', placeholderFile);

    const response = await fetch(`${API_BASE_URL}/api/accounts/user-account/`, {
      method: 'PATCH',
      headers: { 'Authorization': `Bearer ${token}` },
      body: formData,
    });

    const raw = await response.text();
    console.log('─── clearImage: status', response.status, '| raw body ───', raw);

    if (!response.ok) {
      console.warn('─── clearImage: upload failed ───', raw);
      return { cleared: false };
    }

    const result = JSON.parse(raw) as UserAccountResponse;
    const placeholderUrl = result.data.image;

    if (placeholderUrl) {
      sessionStorage.setItem('CLEARED_IMAGE_PLACEHOLDER_URL', placeholderUrl);
      console.log('─── clearImage: placeholder saved ───', placeholderUrl);
    }

    return { cleared: true };
  },

  // ─── helper: is this URL our 1×1 placeholder? ─────────────────────────────
  isPlaceholderImage(url: string | null): boolean {
    if (!url) return false;
    const saved = sessionStorage.getItem('CLEARED_IMAGE_PLACEHOLDER_URL');
    return saved !== null && url === saved;
  },

  // ─── utility helpers ──────────────────────────────────────────────────────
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

  // ─── Legacy method aliases ─────────────────────────────────────────────────
  // Callers using userAccountAPI.update(...) / .updateWithImage(...) / .updateImage(...)
  // continue to work without any changes at the call-site.
  get update() { return updateUserAccount; },
  get updateWithImage() { return updateUserAccountWithImage; },
  get updateImage() { return updateProfileImage; },
};

// ============================================
// NAMED EXPORTS — legacy aliases
// Kept so files importing by named export continue to compile unchanged.
// ============================================

/** GET profile — delegates to userAccountAPI.getProfile() */
export async function fetchUserAccount(): Promise<UserAccountData> {
  return userAccountAPI.getProfile();
}

/**
 * PATCH profile (no image) — delegates to userAccountAPI.updateProfile().
 * Old version sent application/json; this correctly sends FormData.
 */
export async function updateUserAccount(
  payload: UserAccountUpdatePayload
): Promise<UserAccountData> {
  return userAccountAPI.updateProfile(payload);
}

/**
 * PATCH profile + image in one request.
 * Old version naively stringified all fields; this uses buildProfileFormData.
 */
export async function updateUserAccountWithImage(
  payload: UserAccountUpdatePayload,
  imageFile: File
): Promise<UserAccountData> {
  const token = await getAuthToken();
  if (!token) throw new Error('Not authenticated. Please login first.');

  // Strip image from payload object — passed separately as imageFile
  const { image: _image, ...rest } = payload as Record<string, unknown>;
  const formData = buildProfileFormData(rest as UserAccountUpdatePayload, imageFile);

  const response = await fetch(`${API_BASE_URL}/api/accounts/user-account/`, {
    method: 'PATCH',
    headers: { 'Authorization': `Bearer ${token}` },
    body: formData,
  });

  if (!response.ok) throw new Error(await extractError(response));
  const result: UserAccountResponse = await response.json();
  return result.data;
}

/**
 * Image-only upload, returns the full updated UserAccountData.
 * Legacy named export — uploadImage() + getProfile() in sequence.
 */
export async function updateProfileImage(imageFile: File): Promise<UserAccountData> {
  await userAccountAPI.uploadImage(imageFile);
  return userAccountAPI.getProfile();
}