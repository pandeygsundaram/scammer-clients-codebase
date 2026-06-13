// ============================================================================
// File: types/castProfile.ts (NEW FILE)
// ============================================================================
"use client";

import type { BaseProfileFormData } from "./baseProfile";

export interface CastProfileFormData extends BaseProfileFormData {
  playing_age_min: number;
  image: string;
  playing_age_max: number;
  ethnicity: string;
  user_type: string;

  // Certifications & Awards — stored as a single free-text string and
  // sent as the nested key `certification[certification]=<text>` (mirrors
  // the BE's structured `certification.certification` field). Sibling
  // `certification.license` / `certification.passport` enums are owned
  // by a future section and intentionally not modelled here.
  certification?: string;

  // Physical Attributes (CAST ONLY)
  physical_attribute: {
    height: any;
    weight: any;
    body_type: string;
    complexion: string;
    eye_color: string;
    hair_color: string;
    hair_length: string;
    hair_type: string;
    has_costume_details: boolean;
    chest: any;
    waist: any;
    hips: any;
    shoe_size: any;
    clothing_size: any;
    visible_tatoo: string;
    piercing: string;
    features?: string;
  };

  // Media
  // images: File[];

  // gallery: any[];

  // Acting-specific experience
  // cast_experiences: any;
  // cast_experience_level: BaseProfileFormData["experience_level"] & {
  //   acting_level: Array<{ name: string; experience: string }>;
  // };
}

export interface SkillItem {
  name: string;
  level: string;
}

export interface LanguageItem {
  name: string;
  level: string;
}

export interface DanceItem {
  name: string;
  level: string;
}

export interface EducationItem {
  institute_type: string;
  college: string;
  year: string;
  qualification: string;
}

export interface SocialLinks {
  instagram: string;
  facebook: string;
  twitter: string;
  imdb: string;
  youtube: string;
  linkedin: string;
  website: string;
  showreel: string;
  otherLinks: string;
}
