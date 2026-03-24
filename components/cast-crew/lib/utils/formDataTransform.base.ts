"use client";

import type { BaseProfileFormData } from "../types/baseProfile";
import { CastProfileFormData } from "../types/castProfile";

export function transformBaseProfileToFormData(
  formData: BaseProfileFormData,
): FormData {
  const data = new FormData();

  // User
  if (formData.user?.full_name)
    data.append("user[full_name]", formData.user.full_name);

  if (formData.user?.gender) data.append("user[gender]", formData.user.gender);

  if (formData.user?.dob) data.append("user[dob]", formData.user.dob);

  if (formData.user?.department)
    data.append("user[department]", formData.user.department);

  if (formData.user?.sub_department)
    data.append("user[sub_department]", formData.user.sub_department);

  // Screen name
  if (formData.screen_name) data.append("screen_name", formData.screen_name);

  // Location
  if (formData.state) data.append("state", formData.state);
  if (formData.city) data.append("city", formData.city);
  if (formData.pincode) data.append("pincode", formData.pincode);

  // About
  if (formData.about_user) data.append("about_user", formData.about_user);

  // Images (only append if files exist)
  const newImages = formData.gallery?.filter((img) => img.raw instanceof File);
  newImages?.forEach((img, index) => {
    data.append(`images[${index}]`, img.raw);
  });

  // Qualification
  formData.qualification?.forEach((q, i) => {
    if (q.id) {
      data.append(`qualification[${i}][id]`, q.id);
    }

    if (!q.id) {
      if (q.institute_type)
        data.append(`qualification[${i}][institute_type]`, q.institute_type);

      if (q.college) data.append(`qualification[${i}][college]`, q.college);

      if (q.year) data.append(`qualification[${i}][year]`, q.year);

      if (q.qualification)
        data.append(`qualification[${i}][qualification]`, q.qualification);

      if (q.workshop) data.append(`qualification[${i}][workshop]`, q.workshop);
    }
  });

  // Other skills
  if (
    formData.other_skills?.special_skills &&
    Object.keys(formData.other_skills.special_skills).length > 0
  ) {
    data.append(
      "other_skills[special_skills]",
      JSON.stringify(formData.other_skills.special_skills),
    );
  }

  if (
    formData.other_skills?.language_skill &&
    formData.other_skills.language_skill.length > 0
  ) {
    data.append(
      "other_skills[language_skill]",
      JSON.stringify(formData.other_skills.language_skill),
    );
  }

  if (formData.other_skills?.other_skills)
    data.append(
      "other_skills[other_skills]",
      formData.other_skills.other_skills,
    );

  // Union
  Object.entries(formData.union_membership || {}).forEach(([key, value]) => {
    if (value) data.append(`union_membership[${key}]`, value as string);
  });

  // Social
  if (formData.instagram) data.append("instagram", formData.instagram);
  if (formData.facebook_page)
    data.append("facebook_page", formData.facebook_page);
  if (formData.twitter) data.append("twitter", formData.twitter);
  if (formData.imdb_profile) data.append("imdb_profile", formData.imdb_profile);
  if (formData.youtube_channel)
    data.append("youtube_channel", formData.youtube_channel);
  if (formData.linkedin_page)
    data.append("linkedin_page", formData.linkedin_page);
  if (formData.website) data.append("website", formData.website);
  if (formData.agency_showreel)
    data.append("agency_showreel", formData.agency_showreel);
  if (formData.other_link) data.append("other_link", formData.other_link);

  // Manager / Agent
  if (formData.contact_person)
    data.append("contact_person", formData.contact_person);
  if (formData.contact_person_designation)
    data.append("contact_person_designation", formData.contact_person_designation);
  if (formData.contact_person_email)
    data.append("contact_person_email", formData.contact_person_email);
  if (formData.contact_person_phone)
    data.append("contact_person_phone", formData.contact_person_phone);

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
    image: "",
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
      chest: "",
      waist: "",
      hips: "",
      shoe_size: "",
      clothing_size: "",
      visible_tatoo: "no",
      piercing: "none",
    },
    experience: null,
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
    user_type: "",
    youtube_channel: "",
    linkedin_page: "",
    website: "",
    gallery: [],
    agency_showreel: "",
    other_link: "",
    images: [],
    contact_person: "",
    contact_person_designation: "",
    contact_person_email: "",
    contact_person_phone: "",
  };
}
