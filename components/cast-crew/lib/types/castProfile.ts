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

    // Physical Attributes (CAST ONLY)
    physical_attribute: {
        height: number;
        weight: number;
        body_type: string;
        complexion: string;
        eye_color: string;
        hair_color: string;
        hair_length: string;
        hair_type: string;
        has_costume_details: boolean;
        chest?: number;
        waist?: number;
        hips?: number;
        shoe_size?: number;
        clothing_size?: string;
        visible_tatoo: string;
        piercing: string;
    };

    // Media
    images: File[];

    gallery: any[];


    // Acting-specific experience
    experience_level: BaseProfileFormData["experience_level"] & {
        acting_level: Array<{ name: string; experience: string }>;
    };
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