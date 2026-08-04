/**
 * types/userAccount.ts
 *
 * Canonical types shared across the entire app.
 * userAccountAPI.ts imports from here — do NOT duplicate these in the API file.
 */

export interface UserAccountUser {
  id: string;
  email: string | null;
  designation: string | null;
  mobile: string | null;
  full_name: string | null;
  department: string | null;
  sub_department: string | null;
  gender: string | null;
  dob: string | null; // ISO date string e.g. "1990-01-15"
}

export interface PaymentGateway {
  id: string;
  name: string;
  payment_link?: string;
  [key: string]: unknown;
}

export interface CompanyStatistic {
  id: string;
  label?: string;
  value: string;
  [key: string]: unknown;
}

export interface Qualification {
  id: string;
  degree: string;
  institution: string;
  year: string | number;
  [key: string]: unknown;
}

export interface GalleryItem {
  id: string;
  url: string;
  caption?: string;
  [key: string]: unknown;
}

export interface Document {
  id: string;
  name: string;
  url: string;
  [key: string]: unknown;
}

// ─── Main account data shape (matches API response.data) ─────────────────────

export interface UserAccountData {
  id: string;
  user_type: string | null;

  // Personal / talent fields
  screen_name: string | null;
  whatsapp_number: string | null;
  playing_age_min: number | null;
  playing_age_max: number | null;
  ethnicity: string | null;
  about_user: string | null;
  profile_out_line: string | null;
  physical_attribute: string | null;
  cast_experiences: string | null;
  union: string | null;
  skills: string | null;
  availability: string | null;
  willing_relocate: boolean | null;
  willing_travel: boolean | null;
  workshop: string | null;

  // Company / agency fields
  registered_name: string | null;
  brand_name: string | null;
  established_year: number | string | null;
  about_company: string | null;

  // Profile image
  image: string | null;

  // Location (location stores the Map Link URL)
  location: string | null;
  city: string | null;
  address: string | null;
  pincode: string | null;
  state: string | null;

  // Contact person
  contact_person: string | null;
  contact_person_designation: string | null;
  contact_person_email: string | null;
  contact_person_phone: string | null;
  response_time: string | null;

  // Online presence
  website: string | null;
  linkedin_page: string | null;
  instagram: string | null;
  facebook_page: string | null;
  twitter: string | null;
  youtube_channel: string | null;
  behance_dribbble: string | null;
  agency_showreel: string | null;
  other_link: string | null;

  // Misc
  billing_details: string | Record<string, unknown> | null;
  profile_completion_percentage: number;

  // Nested objects
  user: UserAccountUser;
  payment_gateway: PaymentGateway[];
  company_statistics: CompanyStatistic[];
  qualification: Qualification[];
  gallery: GalleryItem[];
  documents: Document[];

  // Free-form JSON fields
  equipments: unknown | null;
  certificates: unknown | null;
}

// ─── API wrapper shape ────────────────────────────────────────────────────────

export interface UserAccountResponse {
  status_code: number;
  status: boolean;
  message: string;
  data: UserAccountData;
}

// ─── Update payload ───────────────────────────────────────────────────────────
// Uses `string | null | undefined` throughout:
//   undefined  = field not included in this PATCH (backend ignores it)
//   null       = explicitly clear the field
//   string     = new value
//
// The API layer (buildProfileFormData) skips null/undefined so they're
// not sent unless the field appears. This removes the TS2345 errors that
// occurred when `string | null` was not assignable to `string | undefined`.

export interface UserAccountUpdatePayload {
  registered_name?: string | null;
  brand_name?: string | null;
  established_year?: string | null;
  about_company?: string | null;
  image?: File | string | null;
  location?: string | null;
  city?: string | null;
  address?: string | null;
  pincode?: string | null;
  state?: string | null;
  response_time?: string | null;
  screen_name?: string | null;
  whatsapp_number?: string | null;
  about_user?: string | null;
  availability?: string | null;
  willing_relocate?: boolean | null;
  willing_travel?: boolean | null;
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
  billing_details?: Record<string, unknown>;
  payment_gateway?: Array<{ id?: string; name: string; payment_link?: string }>;
  company_statistics?: Array<{ id: string; value: string }>;
  outline?: {
    work_with_us?: unknown[];
    execution_process?: unknown[];
  };
  user?: {
    email?: string;
    designation?: string;
    mobile?: string;
    full_name?: string;
  };
  user_type?: string;
}

// ─── Form section sub-types (used by individual section components) ───────────

export interface PersonalInfoFields {
  screen_name: string;
  whatsapp_number: string;
  about_user: string;
  availability: string;
  willing_relocate: boolean | null;
  willing_travel: boolean | null;
}

export interface CompanyInfoFields {
  registered_name: string;
  brand_name: string;
  established_year: string;
  about_company: string;
}

export interface LocationFields {
  address: string;
  city: string;
  state: string;
  pincode: string;
  location: string;
}

export interface ContactFields {
  contact_person: string;
  contact_person_designation: string;
  contact_person_email: string;
  contact_person_phone: string;
  response_time: string;
}

export interface SocialLinksFields {
  website: string;
  linkedin_page: string;
  instagram: string;
  facebook_page: string;
  twitter: string;
  youtube_channel: string;
  behance_dribbble: string;
  agency_showreel: string;
  other_link: string;
}
