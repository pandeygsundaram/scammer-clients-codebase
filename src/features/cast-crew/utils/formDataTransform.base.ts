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

  if (formData.user?.email) data.append("user[email]", formData.user.email);

  if (formData.user?.mobile)
    data.append("user[mobile]", formData.user.mobile);

  if (formData.user?.designation)
    data.append("user[designation]", formData.user.designation);

  // Screen name
  if (formData.screen_name) data.append("screen_name", formData.screen_name);

  // Contact channels (Crew Basic Info). `alternate_phone` is FE-only
  // for now - BE will ignore it silently until the column is added.
  if (formData.whatsapp_number !== undefined)
    data.append("whatsapp_number", formData.whatsapp_number ?? "");
  if (formData.alternate_phone !== undefined)
    data.append("alternate_phone", formData.alternate_phone ?? "");

  // Location & Availability (Crew). Flat top-level strings - the three
  // enum-typed fields ship the option `id` directly per Swagger.
  if (formData.location !== undefined)
    data.append("location", formData.location ?? "");
  if (formData.address !== undefined)
    data.append("address", formData.address ?? "");
  if (formData.willing_relocate)
    data.append("willing_relocate", formData.willing_relocate);
  if (formData.willing_travel)
    data.append("willing_travel", formData.willing_travel);
  if (formData.availability)
    data.append("availability", formData.availability);

  // Department & Role extras (Crew). FE-only fields BE will pick up
  // once the columns are added - sent as flat top-level strings.
  if (formData.secondary_department !== undefined)
    data.append("secondary_department", formData.secondary_department ?? "");
  if (formData.secondary_role !== undefined)
    data.append("secondary_role", formData.secondary_role ?? "");
  if (formData.specializations !== undefined)
    data.append("specializations", formData.specializations ?? "");

  // Professional Experience extras (Crew). FE-only until BE adds the
  // columns. `projects_completed` is a count; the other three are enum
  // strings.
  if (formData.projects_completed !== undefined)
    data.append(
      "projects_completed",
      String(formData.projects_completed ?? ""),
    );
  if (formData.team_management)
    data.append("team_management", formData.team_management);
  if (formData.budget_management)
    data.append("budget_management", formData.budget_management);
  if (formData.preferred_work_type)
    data.append("preferred_work_type", formData.preferred_work_type);

  // Technical Skills & Software Proficiency (Crew). FE-only until BE
  // wires the columns. Arrays are JSON-stringified so BE can deserialise
  // them with json.loads - same pattern as acting_level.
  if (formData.software_tools)
    data.append("software_tools", JSON.stringify(formData.software_tools));
  if (formData.operating_systems)
    data.append(
      "operating_systems",
      JSON.stringify(formData.operating_systems),
    );
  if (formData.coding_languages !== undefined)
    data.append("coding_languages", formData.coding_languages ?? "");

  // Equipment & Gear Owned (Crew). FE-only until BE wires the columns.
  // `equipment_list` is JSON-stringified for the same `x-nullable: true`
  // Object pattern BE uses for `acting_level` / `software_tools`.
  if (formData.own_professional_equipment)
    data.append(
      "own_professional_equipment",
      formData.own_professional_equipment,
    );
  if (formData.equipment_list)
    data.append("equipment_list", JSON.stringify(formData.equipment_list));
  if (formData.own_vehicle) data.append("own_vehicle", formData.own_vehicle);

  // Education & Training (Crew). FE-only until BE wires the columns.
  if (formData.film_institution !== undefined)
    data.append("film_institution", formData.film_institution ?? "");
  if (formData.degree !== undefined)
    data.append("degree", formData.degree ?? "");
  if (formData.graduation_year !== undefined)
    data.append("graduation_year", formData.graduation_year ?? "");
  if (formData.other_education !== undefined)
    data.append("other_education", formData.other_education ?? "");

  // Union & Industry Memberships (Crew). FE-only until BE wires.
  if (formData.other_memberships !== undefined)
    data.append("other_memberships", formData.other_memberships ?? "");

  // Documents & Portfolio Samples (Crew). Only freshly-selected `File`
  // objects are sent on save - already-persisted entries (`{url}` shape)
  // are skipped so we don't re-upload the same blob every PATCH.
  if (formData.resume_file instanceof File) {
    data.append("resume_file", formData.resume_file);
  }
  if (Array.isArray(formData.certificate_files)) {
    formData.certificate_files.forEach((entry, idx) => {
      if (entry instanceof File) {
        data.append(`certificate_files[${idx}]`, entry);
      }
    });
  }
  if (formData.id_proof_file instanceof File) {
    data.append("id_proof_file", formData.id_proof_file);
  }

  // Location
  if (formData.state) data.append("state", formData.state);
  if (formData.city) data.append("city", formData.city);
  if (formData.pincode) data.append("pincode", formData.pincode);

  // About
  if (formData.about_user) data.append("about_user", formData.about_user);

  // Workshop is a flat top-level string. Certification is cast-only
  // and appended inside the cast transformer because Crew already has
  // its own structured certification model.
  if (formData.workshop !== undefined) {
    data.append("workshop", formData.workshop ?? "");
  }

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

  // Union & Industry Memberships. A field the user cleared arrives here as an
  // empty string in the diff; append it (not just truthy values) so the BE
  // actually clears it instead of retaining the previous value.
  Object.entries(formData.union_membership || {}).forEach(([key, value]) => {
    if (value !== undefined)
      data.append(`union_membership[${key}]`, (value as string) ?? "");
  });

  // Social Media & Online Presence. Same rule - a present-but-empty value must
  // be sent so cleared links persist as cleared.
  if (formData.instagram !== undefined)
    data.append("instagram", formData.instagram ?? "");
  if (formData.facebook_page !== undefined)
    data.append("facebook_page", formData.facebook_page ?? "");
  if (formData.twitter !== undefined)
    data.append("twitter", formData.twitter ?? "");
  if (formData.imdb_profile !== undefined)
    data.append("imdb_profile", formData.imdb_profile ?? "");
  if (formData.youtube_channel !== undefined)
    data.append("youtube_channel", formData.youtube_channel ?? "");
  if (formData.linkedin_page !== undefined)
    data.append("linkedin_page", formData.linkedin_page ?? "");
  if (formData.website !== undefined)
    data.append("website", formData.website ?? "");
  if (formData.agency_showreel !== undefined)
    data.append("agency_showreel", formData.agency_showreel ?? "");
  if (formData.other_link !== undefined)
    data.append("other_link", formData.other_link ?? "");
  // Wikipedia persists under the BE key `wiki_link`.
  if (formData.wikipedia !== undefined)
    data.append("wiki_link", formData.wikipedia ?? "");
  if (formData.behance_dribbble !== undefined)
    data.append("behance_dribbble", formData.behance_dribbble ?? "");
  if (formData.vimeo_portfolio !== undefined)
    data.append("vimeo_portfolio", formData.vimeo_portfolio ?? "");

  // Managers & Agents. Same rule so cleared contact fields persist as cleared.
  if (formData.contact_person !== undefined)
    data.append("contact_person", formData.contact_person ?? "");
  if (formData.contact_person_designation !== undefined)
    data.append(
      "contact_person_designation",
      formData.contact_person_designation ?? "",
    );
  if (formData.contact_person_email !== undefined)
    data.append("contact_person_email", formData.contact_person_email ?? "");
  if (formData.contact_person_phone !== undefined)
    data.append("contact_person_phone", formData.contact_person_phone ?? "");
  if (formData.contact_person_agency !== undefined)
    data.append("contact_person_agency", formData.contact_person_agency ?? "");
  if (formData.contact_person_state !== undefined)
    data.append("contact_person_state", formData.contact_person_state ?? "");
  if (formData.contact_person_city !== undefined)
    data.append("contact_person_city", formData.contact_person_city ?? "");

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
      email: "",
      mobile: "",
      designation: "",
    },
    image: "",
    screen_name: "",
    whatsapp_number: "",
    alternate_phone: "",
    location: "",
    address: "",
    willing_relocate: "",
    willing_travel: "",
    availability: "",
    secondary_department: "",
    secondary_role: "",
    specializations: "",
    projects_completed: "",
    team_management: "",
    budget_management: "",
    preferred_work_type: "",
    software_tools: [],
    operating_systems: [],
    coding_languages: "",
    own_professional_equipment: "",
    equipment_list: [],
    own_vehicle: "",
    film_institution: "",
    degree: "",
    graduation_year: "",
    other_education: "",
    other_memberships: "",
    resume_file: null,
    certificate_files: [],
    id_proof_file: null,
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
      features: "",
    },
    experience: null,
    workshop: "",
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
    wikipedia: "",
    behance_dribbble: "",
    vimeo_portfolio: "",
    images: [],
    contact_person: "",
    contact_person_designation: "",
    contact_person_email: "",
    contact_person_phone: "",
    contact_person_agency: "",
    contact_person_state: "",
    contact_person_city: "",
  };
}
