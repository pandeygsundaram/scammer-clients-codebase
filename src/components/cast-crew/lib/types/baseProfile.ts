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
  };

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

  // Manager/Agent Details
  contact_person: string;
  contact_person_designation: string;
  contact_person_email: string;
  contact_person_phone: string;
}
