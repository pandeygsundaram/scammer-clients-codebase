// components/cast-crew/lib/utils/mapBackendToForm.ts (NEW FILE)
"use client";

import type { ApiUserAccountResponse } from "../types/apiProfile";
import type { BaseProfileFormData } from "../types/baseProfile";
import type { CastProfileFormData } from "../types/castProfile";
import type { CrewProfileFormData } from "../types/crewProfile";
import { initializeEmptyFormData } from "../utils/formDataTransform.base";
import { initializeEmptyCrewFormData } from "../types/crewProfile";

// function mapBaseFromBackend(
//   api: ApiUserAccountResponse,
// ): Partial<BaseProfileFormData> {
//   const user = api.user;
//   return {
//     user: {
//       full_name: user?.full_name ?? "",
//       gender: typeof user?.gender === "string" ? user.gender : "",
//       dob: user?.dob ?? "",
//       department: user?.department?.id ?? "",
//       sub_department: user?.sub_department?.id ?? "",
//     },
//     screen_name: api.screen_name ?? "",
//     state: api.state ?? "",
//     city: api.city ?? "",
//     image: api.image,
//     pincode: api.pincode ?? "",
//     about_user: api.about_user ?? "",

// qualification: Array.isArray(api.qualification)
//   ? (api.qualification as any)
//   : [],
//     other_skills: {
//       special_skills: api.skills?.special_skills ?? {},
//       language_skill: api.skills?.language_skill ?? [],
//       other_skills: api.skills?.other_skills ?? "",
//     },
//     union_membership: {
//       primary_membership: api.union?.primary_membership ?? "",
//       membership_number: api.union?.membership_number ?? "",
//       status: api.union?.status ?? "active",
//       role: api.union?.role ?? "",
//       agent_details: api.union?.agent_details ?? "",
//     },
//     instagram: api.instagram ?? "",
//     facebook_page: api.facebook_page ?? "",
//     twitter: api.twitter ?? "",
//     imdb_profile: "", // not in your API; leave empty or add if backend adds it
//     youtube_channel: api.youtube_channel ?? "",
//     linkedin_page: api.linkedin_page ?? "",
//     website: api.website ?? "",
//     agency_showreel: api.agency_showreel ?? "",
//     other_link: api.other_link ?? "",
//   };
// }

// ================= BASE MAPPER =================
export function mapBaseFromBackend(
  api: ApiUserAccountResponse,
): Partial<BaseProfileFormData> {
  const user = api.user;

  return {
    user: {
      full_name: user?.full_name ?? "",
      gender: typeof user?.gender === "string" ? user.gender : "",
      dob: user?.dob ?? "",
      department: user?.department?.id ?? "",
      sub_department: user?.sub_department?.id ?? "",
    },

    screen_name: api.screen_name ?? "",
    state: api.state ?? "",
    city: api.city ?? "",
    image: api.image ?? "",
    pincode: api.pincode ?? "",
    about_user: api.about_user ?? "",

    experience: api.experience ?? null,

    // Gallery
    gallery: api.gallery ?? [],

    qualification: Array.isArray(api.qualification)
      ? (api.qualification as any)
      : [],

    other_skills: {
      special_skills: api.skills?.special_skills ?? {},
      language_skill: api.skills?.language_skill ?? [],
      other_skills: api.skills?.other_skills ?? "",
    },

    union_membership: {
      primary_membership: api.union?.primary_membership ?? "",
      membership_number: api.union?.membership_number ?? "",
      status: api.union?.status ?? "active",
      role: api.union?.role ?? "",
      agent_details: api.union?.agent_details ?? "",
    },

    instagram: api.instagram ?? "",
    facebook_page: api.facebook_page ?? "",
    twitter: api.twitter ?? "",
    imdb_profile: "", // not available in API yet
    youtube_channel: api.youtube_channel ?? "",
    linkedin_page: api.linkedin_page ?? "",
    website: api.website ?? "",
    agency_showreel: api.agency_showreel ?? "",
    other_link: api.other_link ?? "",

    // Manager / Agent
    contact_person: api.contact_person ?? "",
    contact_person_designation: api.contact_person_designation ?? "",
    contact_person_email: api.contact_person_email ?? "",
    contact_person_phone: api.contact_person_phone ?? "",
  };
}

// export function mapBackendToCastForm(
//   api: ApiUserAccountResponse,
// ): CastProfileFormData {
//   const base = mapBaseFromBackend(api);
//   const empty = initializeEmptyFormData();
//   const physical = api.physical_attribute ?? {};
//   return {
//     ...empty,
//     ...base,
//     playing_age_min: api.playing_age_min ?? 0,
//     playing_age_max: api.playing_age_max ?? 0,
//     ethnicity: api.ethnicity?.id ?? "",
//     physical_attribute: {
//       height: (physical.height as number) ?? 0,
//       weight: (physical.weight as number) ?? 0,
//       body_type: (physical.body_type?.id as string) ?? "",
//       complexion: (physical.complexion?.id as string) ?? "",
//       eye_color: (physical.eye_color?.id as string) ?? "",
//       hair_color: (physical.hair_color?.id as string) ?? "",
//       hair_length: (physical.hair_length?.id as string) ?? "",
//       hair_type: (physical.hair_type?.id as string) ?? "",
//       has_costume_details: Boolean(physical.has_costume_details),
//       visible_tatoo: (physical.visible_tatoo as string) ?? "no",
//       piercing: (physical.piercing as string) ?? "none",

//       // ✅ Newly added missing fields
//       chest: physical.chest ?? 0,
//       waist: physical.waist ?? 0,
//       hips: physical.hips ?? 0,
//       shoe_size: physical.shoe_size ?? 0,
//       clothing_size: (physical.clothing_size as string) ?? "",
//     },

//     cast_experiences: api.cast_experiences,
//     gallery: api.gallery,
//   };
// }

export function mapBackendToCastForm(
  api: ApiUserAccountResponse,
): CastProfileFormData {
  const base = mapBaseFromBackend(api);
  const empty = initializeEmptyFormData();
  const physical = api.physical_attribute ?? {};

  return {
    ...empty,
    ...base,

    playing_age_min: api.playing_age_min ?? 0,
    playing_age_max: api.playing_age_max ?? 0,
    ethnicity: api.ethnicity?.id ?? "",
    physical_attribute: {
      height: physical.height ?? "",
      weight: physical.weight ?? "",
      body_type: physical.body_type?.id ?? "",
      complexion: physical.complexion?.id ?? "",
      eye_color: physical.eye_color?.id ?? "",
      hair_color: physical.hair_color?.id ?? "",
      hair_length: physical.hair_length?.id ?? "",
      hair_type: physical.hair_type?.id ?? "",
      has_costume_details: Boolean(physical.has_costume_details),
      visible_tatoo: physical.visible_tatoo ?? "no",
      piercing: physical.piercing ?? "none",

      chest: physical.chest ?? "",
      waist: physical.waist ?? "",
      hips: physical.hips ?? "",
      shoe_size: physical.shoe_size ?? "",
      clothing_size: physical.clothing_size ?? "",
    },
  };
}

export function mapBackendToCrewForm(
  api: ApiUserAccountResponse,
): CrewProfileFormData {
  const base = mapBaseFromBackend(api);
  const empty = initializeEmptyCrewFormData();
  const certs = api.certificates;
  return {
    ...empty,
    ...base,

    software_experience: (api.skills?.software_experience ?? []).map(
      (s) => s.id,
    ),
    equipments: (api.equipments?.equipments ?? []).map((e) => e.id),
    certification: {
      certification: Array.isArray(certs?.certification)
        ? (certs.certification as string[])
        : [],
      // passport: certs?.passport ?? "",
      license: certs?.license ?? "",
    },
  };
}
