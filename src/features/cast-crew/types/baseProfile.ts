"use client";

import { ApiCastExperiences } from "./apiProfile";

export interface BaseProfileFormData {
  // Basic Information
  screen_name: string;
  user: {
    full_name: string;
    gender: string;
    dob: string;
    department: string;
    sub_department: string;
    // Email and mobile live on the nested `user` object per the Swagger
    // contract. Crew Basic Info captures these as required fields.
    email?: string;
    mobile?: string;
    // Free-text title like "Director of Photography". Lives on BE's
    // UserDetails as `designation`. Crew Department & Role section
    // captures this as the "Primary Role / Position" field.
    designation?: string;
  };

  // Contact channels (Crew Basic Info section). `whatsapp_number` is
  // already a top-level field on the API; `alternate_phone` is currently
  // FE-only — flag for BE to wire when the column lands.
  whatsapp_number?: string;
  alternate_phone?: string;

  // Location & Availability (Crew section). All five live at the top
  // level on /accounts/user-account/. The three enums match the
  // Swagger enums verbatim; `location` is a free-text "branch / city
  // name" string; `address` is the full address textarea.
  location?: string;
  address?: string;
  willing_relocate?: string;
  willing_travel?: string;
  availability?: string;

  // Department & Role (Crew section).
  // - `secondary_department` / `secondary_role` are FE-only until BE
  //   wires the columns. The transformer sends them as flat top-level
  //   keys so BE can pick them up the moment they're added.
  // - `specializations` is also FE-only — free-text "areas of expertise".
  secondary_department?: string;
  secondary_role?: string;
  specializations?: string;

  // Professional Experience (Crew section). All four are FE-only until
  // BE wires the columns — see docs/backend-api-gaps.md §9.x for the
  // expected enum shapes and types.
  projects_completed?: number | string;
  team_management?: string;
  budget_management?: string;
  preferred_work_type?: string;

  // Technical Skills & Software Proficiency (Crew section).
  // `software_tools` is a free-text chip list (independent of the
  // existing UUID-based `software_experience` array). The operating
  // systems are stored as a string subset of the three options.
  // All three are FE-only until BE wires the columns.
  software_tools?: string[];
  operating_systems?: string[];
  coding_languages?: string;

  // Equipment & Gear Owned (Crew section). `equipment_list` is the
  // free-text chip array (independent of the existing UUID-based
  // CrewProfileFormData.equipments). Both enums are FE-only until BE
  // wires the columns.
  own_professional_equipment?: string;
  equipment_list?: string[];
  own_vehicle?: string;

  // Education & Training (Crew section). Single flat entry per the
  // design — distinct from the cast-side `qualification[]` array.
  // `workshop` (already declared above) is reused for the "Workshops
  // & Specialized Training" textarea. All four below are FE-only until
  // BE wires the columns.
  film_institution?: string;
  degree?: string;
  graduation_year?: string;
  other_education?: string;

  // Union & Industry Memberships (Crew section) — `Other Professional
  // Memberships` textarea. FE-only until BE wires the column.
  other_memberships?: string;

  // Documents & Portfolio Samples (Crew section). All three file slots
  // below are FE-only until BE wires file-upload columns. Each holds
  // either a freshly-selected `File` (raw upload), an `{ url, name }`
  // object for an already-persisted server file, or `null` when empty.
  // Portfolio Samples reuses the existing top-level `gallery` array
  // (capped at 10 for crew per design).
  resume_file?: File | { url: string; name?: string } | null;
  certificate_files?: Array<File | { url: string; name?: string }>;
  id_proof_file?: File | { url: string; name?: string } | null;

  // Media
  images: File[];
  image: string;
  gallery: any[];

  // Location
  state: string;
  city: string;
  pincode: string;

  // About
  about_user: string;

  // Qualifications / Education
  qualification: Array<{
    id?: string;
    institute_type: string;
    college: string;
    year: string;
    qualification: string;
    workshop?: string;
  }>;

  // Other Skills
  other_skills: {
    special_skills: any;
    language_skill: Array<{ name: string; experience: string }>;
    other_skills: string;
  };

  experience: ApiCastExperiences | null;

  // Workshops & Additional Training — flat top-level string per the
  // Swagger contract. `certification` is intentionally NOT on the base
  // type: Cast stores it as a single free-text string (mirroring
  // `certification.certification`), while Crew already declares its
  // own structured `certification` object — keeping a base-level field
  // would conflict with the Crew shape. See CastProfileFormData.
  workshop?: string;

  // Union Membership
  union_membership: {
    primary_membership: string;
    membership_number: string;
    status: string;
    role: string;
    agent_details: string;
  };

  // Social Links
  instagram: string;
  facebook_page: string;
  twitter: string;
  imdb_profile: string;
  youtube_channel: string;
  linkedin_page: string;
  website: string;
  agency_showreel: string;
  other_link: string;
  // FE-only for now: rendered in "Social Media & Online Presence" but
  // intentionally NOT in the PATCH payload yet. BE will add `wikipedia`
  // persistence later — until then it hydrates from GET if present but is
  // never sent (see formDataTransform.base.ts — no append for this key).
  wikipedia?: string;
  // Behance / Dribbble portfolio URL (Swagger field; was missing from
  // this type). Used by the Crew "Portfolio & Online Presence" section
  // for the Behance Portfolio input.
  behance_dribbble?: string;
  // FE-only field used by Crew Portfolio & Online Presence for the
  // Vimeo Portfolio input. Swagger doesn't yet expose this — see
  // docs/backend-api-gaps.md.
  vimeo_portfolio?: string;

  // Manager/Agent Details
  contact_person: string;
  contact_person_designation: string;
  contact_person_email: string;
  contact_person_phone: string;
  // Added for the rebuilt Manager & Agent section. BE needs to persist
  // these three new keys (see docs/backend-api-gaps.md). `state` holds the
  // state id, `city` holds the city name (mirrors the Basic Info convention).
  contact_person_agency: string;
  contact_person_state: string;
  contact_person_city: string;
}
