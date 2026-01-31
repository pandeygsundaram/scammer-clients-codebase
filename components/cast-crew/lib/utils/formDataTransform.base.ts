// utils/formDataTransform.base.ts
"use client";

import type { BaseProfileFormData } from "../types/baseProfile";
import { CastProfileFormData } from "../types/castProfile";

export function transformBaseProfileToFormData(
    formData: BaseProfileFormData,
    userType: "cast" | "crew"
): FormData {
    const data = new FormData();


    // User
    data.append("user_type", userType);
    data.append("user[full_name]", formData.user.full_name);
    data.append("user[gender]", formData.user.gender);
    data.append("user[dob]", formData.user.dob);
    data.append("user[department]", formData.user.department);
    data.append("user[sub_department]", formData.user.sub_department);

    data.append("screen_name", formData.screen_name);

    // Location
    data.append("state", formData.state);
    data.append("city", formData.city);
    data.append("pincode", formData.pincode);

    // About
    data.append("about_user", formData.about_user);

    // Qualification
    formData.qualification.forEach((q, i) => {
        data.append(`qualification[${i}][institute_type]`, q.institute_type);
        data.append(`qualification[${i}][college]`, q.college);
        data.append(`qualification[${i}][year]`, q.year);
        data.append(`qualification[${i}][qualification]`, q.qualification);
        if (q.workshop) {
            data.append(`qualification[${i}][workshop]`, q.workshop);
        }
    });

    // Other skills
    data.append(
        "other_skills[special_skills]",
        JSON.stringify(formData.other_skills.special_skills)
    );
    data.append(
        "other_skills[language_skill]",
        JSON.stringify(formData.other_skills.language_skill)
    );
    data.append(
        "other_skills[other_skills]",
        formData.other_skills.other_skills
    );

    // Union
    Object.entries(formData.union_membership).forEach(([key, value]) => {
        data.append(`union_membership[${key}]`, value);
    });

    // Social
    data.append("instagram", formData.instagram);
    data.append("facebook_page", formData.facebook_page);
    data.append("twitter", formData.twitter);
    data.append("imdb_profile", formData.imdb_profile);
    data.append("youtube_channel", formData.youtube_channel);
    data.append("linkedin_page", formData.linkedin_page);
    data.append("website", formData.website);
    data.append("agency_showreel", formData.agency_showreel);
    data.append("other_link", formData.other_link);

    return data;
}


// Initialize empty form data

export function initializeEmptyFormData(): CastProfileFormData {
    return {
        user: {
            full_name: "",
            gender: "",
            dob: "",
            department: "",
            sub_department: "",
        },
        screen_name: "",
        playing_age_min: 0,
        playing_age_max: 0,
        ethnicity: "",
        state: "",
        city: "",
        pincode: "",
        about_user: "",
        physical_attribute: {
            height: 0,
            weight: 0,
            body_type: "",
            complexion: "",
            eye_color: "",
            hair_color: "",
            hair_length: "",
            hair_type: "",
            has_costume_details: false,
            visible_tatoo: "no",
            piercing: "none",
        },
        experience_level: {
            experience_level: "",
            total_experience: 0,
            acting_level: [],
        },
        qualification: [],
        other_skills: {
            special_skills: {},
            language_skill: [],
            other_skills: "",
        },
        union_membership: {
            primary_membership: "",
            membership_number: "",
            status: "active",
            role: "",
            agent_details: "",
        },
        instagram: "",
        facebook_page: "",
        twitter: "",
        imdb_profile: "",
        youtube_channel: "",
        linkedin_page: "",
        website: "",
        agency_showreel: "",
        other_link: "",
        images: [],
    };
}