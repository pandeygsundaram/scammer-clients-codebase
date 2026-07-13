"use client";

import type { BaseProfileFormData } from "./baseProfile";

// Each software / equipment selection now carries a per-item proficiency
// level (the BE persists these as JSON `[{ id, expertise_level }]`).
export interface ProficiencyItem {
  id: string;
  expertise_level: string;
}

export interface CrewProfileFormData extends BaseProfileFormData {
  // Technical / Software Skills (IDs from /audition-projects/software-requirements/)
  software_experience: ProficiencyItem[];
  // Free-text software the talent typed that isn't in the master list.
  other_software: string;
  user_type: string;
  image: string;

  // Equipment Owned / Operated (IDs from /audition-projects/equipment-list/)
  equipments: ProficiencyItem[];
  // Free-text equipment the talent typed that isn't in the master list.
  other_equipments: string;

  // Leveled skill lists for the "Special Technical Skills & Talents" card.
  // Each item is { name, experience } where experience holds the level.
  // (Key Skills & Competencies stays on experience.acting_level.)
  certifications: Array<{ name: string; experience: string }>;
  other_technical_skills: Array<{ name: string; experience: string }>;

  // Certifications & Licenses
  certification: {
    certification: string[]; // e.g. ["Drone Pilot License"]
    license: string; // yes_valid | yes_heavy_vehicle | no
    passport: string; // yes_valid | yes_expired | no
  };
}

// utils/formDataInitializers.ts
export function initializeEmptyCrewFormData(): CrewProfileFormData {
  return {
    // Basic Information
    user: {
      full_name: "",
      gender: "",
      dob: "",
      department: "",
      sub_department: "",
    },

    screen_name: "",
    image: "",
    images: [],

    // Location
    state: "",
    city: "",
    pincode: "",

    // About
    about_user: "",

    // Experience
    experience: null,

    // Education / Qualification
    qualification: [],

    // Other Skills
    other_skills: {
      special_skills: {},
      language_skill: [],
      other_skills: "",
    },

    // User
    user_type: "",

    // Technical / Software Skills (IDs)
    software_experience: [],
    other_software: "",

    // Equipment Owned / Operated (IDs)
    equipments: [],
    other_equipments: "",

    // Leveled skill lists (Special Technical Skills & Talents card)
    certifications: [],
    other_technical_skills: [],

    // Certifications & Licenses
    certification: {
      certification: [],
      license: "",
      passport: "",
    },

    // Union Membership
    union_membership: {
      primary_membership: "",
      membership_number: "",
      status: "active",
      role: "",
      agent_details: "",
    },

    // Social Links
    instagram: "",
    facebook_page: "",
    twitter: "",
    imdb_profile: "",
    youtube_channel: "",
    linkedin_page: "",
    website: "",
    agency_showreel: "",
    other_link: "",
    behance_dribbble: "",
    vimeo_portfolio: "",

    // Media
    gallery: [],

    // Manager / Agent
    contact_person: "",
    contact_person_designation: "",
    contact_person_email: "",
    contact_person_phone: "",
  };
}
