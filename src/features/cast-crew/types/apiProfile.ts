// components/cast-crew/lib/types/apiProfile.ts (NEW FILE)
"use client";

export interface ApiUserAccountResponse {
  id: string;
  user_type: "cast" | "crew";
  screen_name: string;
  whatsapp_number: string | null;
  playing_age_min: number | null;
  playing_age_max: number | null;
  ethnicity: string | null | any;
  registered_name: string | null;
  brand_name: string | null;
  established_year: string | null;
  about_company: string | null;
  image: string;
  location: string | null;
  city: string | null;
  address: string | null;
  pincode: string | null;
  state: string | null;
  about_user: string | null;
  contact_person: string | null;
  contact_person_designation: string | null;
  contact_person_email: string | null;
  contact_person_phone: string | null;
  // Manager & Agent — now persisted by BE (GET + PATCH). `state` ships as a
  // UUID, `city` as a free-text string, `agency` as free-text.
  contact_person_agency: string | null;
  contact_person_state: string | null;
  contact_person_city: string | null;
  website: string;
  linkedin_page: string;
  instagram: string;
  facebook_page: string;
  twitter: string;
  youtube_channel: string;
  behance_dribbble: string | null;
  agency_showreel: string;
  other_link: string;
  wiki_link: string | null;
  profile_completion_percentage: number;
  workshop: string | null;
  willing_relocate: string | null;
  willing_travel: string | null;
  availability: string | null;
  billing_details: ApiBillingDetails | null;
  user: ApiUser;
  payment_gateway: unknown[];
  company_statistics: unknown[];
  profile_out_line: string | null;
  physical_attribute: ApiPhysicalAttribute | null;
  experience: ApiCastExperiences | null;
  union: ApiUnion | null;
  qualification: unknown[];
  skills: ApiSkills | null;
  gallery: any[];
  equipments: ApiEquipments | null;
  certificates: ApiCertificates | null;
  documents: ApiDocument[];
  // Cast-only (may be null for crew)
}
export interface ApiBillingDetails {
  id: string;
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
  account_holder_name: string | null;
  bank_name: string;
  account_number: string;
  ifsc_code: string;
  address: string;
  city: string;
  pincode: string;
  state: string;
  is_registered: boolean;
  is_digital_invoice: boolean;
  upi_id: string;
  qr_code: string | null;
}
export interface ApiUser {
  id: string;
  email: string | null;
  designation: string | null;
  mobile: string;
  full_name: string;
  department: { id: string; name: string } | null;
  sub_department: { id: string; name: string } | null;
  gender: string;
  dob: string | null;
}
export interface ApiPhysicalAttribute {
  [key: string]: any;
}
export interface ApiCastExperiences {
  id?: string;
  experience_level: string;
  acting_level: {
    name: string;
    experience: string;
  }[];
  total_experience: number;
  key_skills: string | null;
}
export interface ApiUnion {
  id: string;
  primary_membership: string;
  membership_number: string;
  status: string;
  role: string;
  agent_details: string;
}
export interface ApiSkills {
  id: string;
  special_skills: Record<string, unknown>;
  other_skills: string;
  language_skill: Array<{ name: string; experience: string }>;
  software_tools: unknown;
  software_experience: Array<{ id: string; name: string }>;
  other_software: string | null;
}
export interface ApiEquipments {
  id: string;
  equipments: Array<{ id: string; name: string }>;
  other_equipments: string | null;
}
export interface ApiCertificates {
  id: string;
  certification: unknown[];
  license: string;
  passport: string;
}
export interface ApiDocument {
  id: string;
  name: string;
  file: string;
}
