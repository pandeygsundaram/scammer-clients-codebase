// components/cast-crew/lib/utils/mapBackendToForm.ts (NEW FILE)
"use client";

import type { ApiUserAccountResponse } from "../types/apiProfile";
import type { BaseProfileFormData } from "../types/baseProfile";
import type { CastProfileFormData } from "../types/castProfile";
import type { CrewProfileFormData } from "../types/crewProfile";
import { initializeEmptyFormData } from "../utils/formDataTransform.base";
import { initializeEmptyCrewFormData } from "../types/crewProfile";

// The BE returns software/equipment grouped by category
// ([{ id, name, code, <innerKey>: [{ id, expertise_level }] }]). Flatten to
// the flat [{ id, expertise_level }] the form uses; tolerate an already-flat
// array as a fallback.
function flattenGrouped(
  groups: any,
  innerKey: string,
): Array<{ id: string; expertise_level: string }> {
  if (!Array.isArray(groups)) return [];
  const items = groups.some((g: any) => Array.isArray(g?.[innerKey]))
    ? groups.flatMap((g: any) => (Array.isArray(g?.[innerKey]) ? g[innerKey] : []))
    : groups;
  return items
    .filter((it: any) => it?.id)
    .map((it: any) => ({
      id: String(it.id),
      expertise_level: it.expertise_level ?? "Basic",
    }));
}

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

  // Lookup fields (gender, state) come back from the backend either as a
  // bare id-string or as a nested `{ id, name }` object depending on the
  // endpoint version. Normalise to the id-string the SelectField expects
  // so prefill works either way. City is a free-text input, so we want
  // its display *name* instead of the id.
  const idOf = (v: any): string =>
    typeof v === "string" ? v : (v?.id ?? "");
  const nameOf = (v: any): string =>
    typeof v === "string" ? v : (v?.name ?? "");

  return {
    user: {
      full_name: user?.full_name ?? "",
      gender: idOf(user?.gender),
      dob: user?.dob ?? "",
      department: user?.department?.id ?? "",
      sub_department: user?.sub_department?.id ?? "",
      email: user?.email ?? "",
      mobile: user?.mobile ?? "",
      designation: user?.designation ?? "",
    },

    screen_name: api.screen_name ?? "",
    state: idOf(api.state),
    city: nameOf(api.city),
    image: api.image ?? "",
    pincode: api.pincode ?? "",
    about_user: api.about_user ?? "",
    whatsapp_number: api.whatsapp_number ?? "",
    // FE-only until BE wires the column.
    alternate_phone: (api as any).alternate_phone ?? "",
    location: api.location ?? "",
    address: api.address ?? "",
    willing_relocate: (api as any).willing_relocate ?? "",
    willing_travel: (api as any).willing_travel ?? "",
    availability: (api as any).availability ?? "",
    // FE-only until BE wires the columns.
    secondary_department: (api as any).secondary_department ?? "",
    secondary_role: (api as any).secondary_role ?? "",
    specializations: (api as any).specializations ?? "",
    projects_completed: (api as any).projects_completed ?? "",
    team_management: (api as any).team_management ?? "",
    budget_management: (api as any).budget_management ?? "",
    preferred_work_type: (api as any).preferred_work_type ?? "",
    software_tools: Array.isArray((api as any).software_tools)
      ? (api as any).software_tools
      : [],
    operating_systems: Array.isArray((api as any).operating_systems)
      ? (api as any).operating_systems
      : [],
    coding_languages: (api as any).coding_languages ?? "",
    own_professional_equipment: (api as any).own_professional_equipment ?? "",
    equipment_list: Array.isArray((api as any).equipment_list)
      ? (api as any).equipment_list
      : [],
    own_vehicle: (api as any).own_vehicle ?? "",
    film_institution: (api as any).film_institution ?? "",
    degree: (api as any).degree ?? "",
    graduation_year: (api as any).graduation_year ?? "",
    other_education: (api as any).other_education ?? "",
    other_memberships: (api as any).other_memberships ?? "",
    // File slots - BE may ship them as raw URL strings or `{url, name}`
    // objects. We normalise to the object shape so the FE has a
    // consistent contract; raw uploads (`File` instances) come in via
    // user interaction.
    resume_file: (api as any).resume_file
      ? typeof (api as any).resume_file === "string"
        ? { url: (api as any).resume_file }
        : (api as any).resume_file
      : null,
    certificate_files: Array.isArray((api as any).certificate_files)
      ? (api as any).certificate_files.map((f: any) =>
          typeof f === "string" ? { url: f } : f,
        )
      : [],
    id_proof_file: (api as any).id_proof_file
      ? typeof (api as any).id_proof_file === "string"
        ? { url: (api as any).id_proof_file }
        : (api as any).id_proof_file
      : null,
    workshop: (api as any).workshop ?? "",

    // Backend writes from `experience_level[...]` POST into TWO different
    // top-level keys depending on user type: `cast_experiences` for cast
    // and `experience` for crew. Same shape (experience_level / acting_level
    // / total_experience / key_skills), so we just probe both - whichever
    // is populated wins. Without this fallback, cast users see the section
    // re-hydrate as blank on the next page load even though the API saved.
    experience:
      api.experience ?? (api as any).cast_experiences ?? null,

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
      // Status is one of active/pending/expired. Lowercase so the Select
      // matches whether the API sends the raw key or the display label.
      status: (api.union?.status ?? "active").toString().toLowerCase(),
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
    // Wikipedia maps to the BE key `wiki_link` (GET + PATCH). Probe the
    // legacy `wikipedia` key too in case an older response shape appears.
    wikipedia: (api as any).wiki_link ?? (api as any).wikipedia ?? "",
    behance_dribbble: (api as any).behance_dribbble ?? "",
    vimeo_portfolio: (api as any).vimeo_portfolio ?? "",

    // Manager / Agent
    contact_person: api.contact_person ?? "",
    contact_person_designation: api.contact_person_designation ?? "",
    contact_person_email: api.contact_person_email ?? "",
    contact_person_phone: api.contact_person_phone ?? "",
    // New fields - `state` may come back as an id or an object; reuse the
    // same id/name helpers the rest of the map uses.
    contact_person_agency: (api as any).contact_person_agency ?? "",
    contact_person_state: idOf((api as any).contact_person_state),
    contact_person_city: nameOf((api as any).contact_person_city),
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
    // BE ships the structured `certification` object - the actual
    // text is at `certification.certification`. Fall back to the
    // legacy flat `certificates` string in case an older response
    // shape still appears in the wild.
    certification:
      (api as any).certification?.certification ??
      (api as any).certificates ??
      "",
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
      features: physical.features ?? "",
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

    // The BE returns software/equipment GROUPED by category
    // ([{ id, name, code, softwares|equipments: [{ id, expertise_level }] }]);
    // flatten to the flat [{ id, expertise_level }] the form uses. Falls back
    // to a flat array if the shape is ever un-grouped.
    software_experience: flattenGrouped(
      api.skills?.software_experience,
      "softwares",
    ),
    other_software: api.skills?.other_software ?? "",
    equipments: flattenGrouped(api.equipments?.equipments, "equipments"),
    other_equipments: api.equipments?.other_equipments ?? "",

    // Leveled lists for the Special Technical Skills & Talents card.
    certifications: Array.isArray((api.skills as any)?.certifications)
      ? (api.skills as any).certifications
      : [],
    other_technical_skills: Array.isArray(
      (api.skills as any)?.other_technical_skills,
    )
      ? (api.skills as any).other_technical_skills
      : [],
    certification: {
      certification: Array.isArray(certs?.certification)
        ? (certs.certification as string[])
        : [],
      license: certs?.license ?? "",
      passport: certs?.passport ?? "",
    },
  };
}
