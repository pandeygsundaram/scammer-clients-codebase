"use client";

import type { BaseProfileFormData } from "./baseProfile";

export interface CrewProfileFormData extends BaseProfileFormData {
    // Technical / Software Skills (IDs)
    software_experience: string[];
    user_type: string;
    image: string;

    // Equipment Owned / Operated (IDs)
    equipments: string[];

    // Documents: backend expects each item as { name, file }
    documents: Array<{ name: string; file: File | string }>;

    // Certifications & Licenses
    certification: {
        certification: string[]; // e.g. ["Drone Pilot License"]
        passport: string;        // yes_valid | expired | no
        license: string;         // yes_valid | heavy | no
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

        // Location
        state: "",
        city: "",
        pincode: "",

        // About
        about_user: "",

        // Experience
        experience_level: {
            experience_level: "",
            total_experience: 0,
        },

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

        // Equipment Owned / Operated (IDs)
        equipments: [],

        // Certifications & Licenses
        certification: {
            certification: [],
            passport: "",
            license: "",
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

        // Media
        documents: [],
    };
}
