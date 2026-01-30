"use client";

export interface BaseProfileFormData {
    // Basic Information
    user: {
        full_name: string;
        gender: string;
        dob: string;
        department: string;
        sub_department: string;
    };

    screen_name: string;

    // Location
    state: string;
    city: string;
    pincode: string;

    // About
    about_user: string;

    // Experience (shared structure)
    experience_level: {
        experience_level: string;
        total_experience: number;
    };

    // Qualifications / Education
    qualification: Array<{
        institute_type: string;
        college: string;
        year: string;
        qualification: string;
        workshop?: string;
    }>;

    // Other Skills
    other_skills: {
        special_skills: {
            [key: string]: Array<{ name: string; experience: string }>;
        };
        language_skill: Array<{ name: string; experience: string }>;
        other_skills: string;
    };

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
}
