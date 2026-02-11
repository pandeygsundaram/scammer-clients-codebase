// lib/api/userAccountAPI.ts

import { API_BASE_URL, getAuthToken } from './config';

// ============================================
// TYPES
// ============================================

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

export interface PaymentGateway {
  id?: string;
  name: string;
  payment_link: string;
}

// What the user picks in the UI.
// id   = UUID from statistics-list  →  sent as company_statistics[i][label]
// value = the display number/text   →  sent as company_statistics[i][value]
export interface CompanyStatistic {
  id: string;      // UUID — always present after user picks from the fetched list
  value: string;
}

// One row from GET /api/accounts/statistics-list/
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

export interface UserAccountData {
  user_type: string;
  id: string;
  registered_name: string;
  brand_name: string;
  established_year: string;
  about_company: string;
  image: string | null;
  location: string;
  city: string;
  address: string;
  pincode: string;
  state: string;
  contact_person: string;
  contact_person_designation: string;
  contact_person_email: string;
  contact_person_phone: string;
  website: string;
  linkedin_page: string;
  instagram: string;
  facebook_page: string;
  twitter: string;
  youtube_channel: string;
  behance_dribbble: string;
  agency_showreel: string;
  other_link: string;
  profile_completion_percentage: number | null;
  billing_details: BillingDetails | null;
  payment_gateway: PaymentGateway[];
  company_statistics: CompanyStatistic[];
  profile_out_line: ProfileOutLine | null;
  user: {
    id: string;
    email: string | null;
    designation: string | null;
    mobile: string;
    full_name: string | null;
  };
}

export interface UserAccountResponse {
  status_code: number;
  status: boolean;
  message: string;
  data: UserAccountData;
}

export interface UpdateUserAccountPayload {
  registered_name?: string;
  brand_name?: string;
  established_year?: string;
  about_company?: string;
  image?: File | string | null;
  location?: string;
  city?: string;
  address?: string;
  pincode?: string;
  state?: string;
  contact_person?: string;
  contact_person_designation?: string;
  contact_person_email?: string;
  contact_person_phone?: string;
  website?: string;
  linkedin_page?: string;
  instagram?: string;
  facebook_page?: string;
  twitter?: string;
  youtube_channel?: string;
  behance_dribbble?: string;
  agency_showreel?: string;
  other_link?: string;
  billing_details?: Partial<BillingDetails>;
  payment_gateway?: PaymentGateway[];
  company_statistics?: CompanyStatistic[];
  outline?: { work_with_us: OutlineReason[]; execution_process: OutlineReason[] };
  user?: {
    email?: string;
    designation?: string;
    mobile?: string;
    full_name?: string;
  };
  user_type?: string;
}

// ============================================
// HELPERS
// ============================================

async function extractError(res: Response): Promise<string> {
  const body = await res.json().catch(() => ({}));
  if (body.errors && typeof body.errors === 'object') {
    const msgs: string[] = [];
    for (const [field, val] of Object.entries(body.errors)) {
      msgs.push(`${field}: ${Array.isArray(val) ? val.join(', ') : val}`);
    }
    if (msgs.length) return `Validation: ${msgs.join('; ')}`;
  }
  return body.message || 'Request failed';
}

// ============================================
// API CLIENT
// ============================================

export const userAccountAPI = {

  // ─── GET profile ──────────────────────────────────────────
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

  // ─── GET statistics options (the 22 master-list rows) ─────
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
    // result.data.results is the array of { id, name }
    return result.data.results as StatisticOption[];
  },

  // ─── PATCH ────────────────────────────────────────────────
  async updateProfile(payload: UpdateUserAccountPayload): Promise<UserAccountData> {
    const token = await getAuthToken();
    if (!token) throw new Error('Not authenticated. Please login first.');

    const formData = new FormData();

    // ── 1. flat profile primitives ──────────────────────────
    const FLAT_KEYS = [
      'registered_name','brand_name','established_year','about_company',
      'location','city','address','pincode','state',
      'contact_person','contact_person_designation',
      'contact_person_email','contact_person_phone',
      'website','linkedin_page','instagram','facebook_page',
      'twitter','youtube_channel','behance_dribbble',
      'agency_showreel','other_link',
    ] as const;

    for (const key of FLAT_KEYS) {
      const val = payload[key];
      if (val !== undefined && val !== null) {
        formData.append(key, String(val));
      }
    }

    // ── 2. image — NOT sent here.
    // Upload → uploadImage()  (multipart, image = File)
    // Clear  → clearImage()   (multipart, image-clear = true)
    // The main Save must never touch the image field.

    // ── 3. billing_details  →  billing_details[key] ────────
    if (payload.billing_details) {
      const b = payload.billing_details;
      const billingMap: Record<string, any> = {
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
        // are NOT sent — backend dev's payload has them commented out.
      };

      for (const [key, val] of Object.entries(billingMap)) {
        if (val === undefined || val === null) continue;
        formData.append(`billing_details[${key}]`, String(val));
      }
    }

    // ── 4. payment_gateway  →  payment_gateway[i][name] / [payment_link] ──
    if (payload.payment_gateway) {
      payload.payment_gateway.forEach((gw, i) => {
        formData.append(`payment_gateway[${i}][name]`,         gw.name ?? '');
        formData.append(`payment_gateway[${i}][payment_link]`, gw.payment_link ?? '');
      });
    }

    // ── 5. company_statistics  →  [i][label]=UUID, [i][value]=text ──
    // stat.id is the UUID from statistics-list; backend key is "label".
    if (payload.company_statistics) {
      payload.company_statistics.forEach((stat, i) => {
        formData.append(`company_statistics[${i}][label]`, stat.id);
        formData.append(`company_statistics[${i}][value]`, stat.value);
      });
    }

    // ── 6. outline  →  JSON strings ─────────────────────────
    if (payload.outline) {
      if (payload.outline.work_with_us) {
        formData.append('outline[work_with_us]', JSON.stringify(payload.outline.work_with_us));
      }
      if (payload.outline.execution_process) {
        formData.append('outline[execution_process]', JSON.stringify(payload.outline.execution_process));
      }
    }

    // ── 7. user  →  user[email], user[designation], user[mobile], user[full_name] ──
    if (payload.user) {
      const u = payload.user;
      if (u.email)       formData.append('user[email]',       u.email);
      if (u.designation) formData.append('user[designation]', u.designation);
      if (u.mobile)      formData.append('user[mobile]',      u.mobile);
      if (u.full_name)   formData.append('user[full_name]',   u.full_name);
    }

    // ── 8. user_type ──────────────────────────────────────
    if (payload.user_type) {
      formData.append('user_type', payload.user_type);
    }

    // ── DEBUG ─────────────────────────────────────────────
    const debugEntries: Record<string, string> = {};
    formData.forEach((value, key) => {
      debugEntries[key] = value instanceof Blob
        ? `[Blob type=${value.type} size=${value.size}]`
        : value;
    });
    console.log('─── updateProfile FormData payload ───');
    console.table(debugEntries);
    console.log('─────────────────────────────────────');
    // ── END DEBUG ──

    const response = await fetch(`${API_BASE_URL}/api/accounts/user-account/`, {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      body: formData,
    });

    if (!response.ok) throw new Error(await extractError(response));

    const result: UserAccountResponse = await response.json();
    return result.data;
  },

  // ─── image-only upload ────────────────────────────────────
  // Key = image   (serializer field name — confirmed by response shape)
  // Only field in this request — nothing else.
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
      // parse the error from the raw text we already consumed
      let msg = 'Upload failed';
      try {
        const body = JSON.parse(raw);
        if (body.errors) msg = Object.entries(body.errors).map(([k,v]) => k + ': ' + (Array.isArray(v)?v.join(', '):v)).join('; ');
        else if (body.message) msg = body.message;
      } catch {}
      throw new Error(msg);
    }

    const result = JSON.parse(raw) as UserAccountResponse;
    console.log('─── uploadImage: returned image URL ───', result.data.image);
    return result.data.image || '';
  },

  // ─── clear image ─────────────────────────────────────────
  // The backend's ImageField validator rejects every non-file value
  // ("", "null", "None") with 400. There is no way to null the field
  // through this endpoint.
  //
  // Workaround: upload a 1×1 transparent PNG. It's a valid image so the
  // serializer accepts it. We save the returned URL to sessionStorage as
  // CLEARED_IMAGE_PLACEHOLDER_URL. On every profile load the UI checks
  // against that URL and treats it as "no image".
  //
  // Once the backend dev ships a proper clear endpoint we swap this out.
  async clearImage(): Promise<{ cleared: boolean }> {
    console.log('─── clearImage ENTERED (1×1 placeholder strategy) ───');

    const token = await getAuthToken();
    if (!token) throw new Error('Not authenticated.');

    // 1×1 transparent PNG — base64 decoded to raw bytes
    const b64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
    const binary = atob(b64);
    const bytes  = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    const placeholderFile = new File([bytes], 'placeholder.png', { type: 'image/png' });

    const formData = new FormData();
    formData.append('image', placeholderFile);

    console.log('─── clearImage: uploading 1×1 placeholder ───', placeholderFile.size, 'bytes');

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
      // persist so the UI can recognise this URL on refresh / re-load
      sessionStorage.setItem('CLEARED_IMAGE_PLACEHOLDER_URL', placeholderUrl);
      console.log('─── clearImage: placeholder saved ───', placeholderUrl);
    }

    return { cleared: true };
  },

  // ─── helper: is this URL our placeholder? ─────────────────
  isPlaceholderImage(url: string | null): boolean {
    if (!url) return false;
    const saved = sessionStorage.getItem('CLEARED_IMAGE_PLACEHOLDER_URL');
    return saved !== null && url === saved;
  },

  // ─── utility helpers ──────────────────────────────────────
  isProfileComplete(profile: UserAccountData): boolean {
    const required = [
      profile.registered_name, profile.brand_name, profile.city,
      profile.address, profile.pincode, profile.state,
      profile.contact_person_email, profile.contact_person_phone,
    ];
    return required.every(f => f && f.trim() !== '');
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
};