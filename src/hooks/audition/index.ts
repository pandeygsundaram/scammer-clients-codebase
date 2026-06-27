"use client";

import { useEffect, useCallback, useRef } from "react";

import { useRouter, useSearchParams } from "next/navigation";
import { apiClient } from "@/lib/api/client";
import { RoleData } from "@/features/audition/components/CreateAudition/CreateAudition";



export function useIntersection(callback: () => void) {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!ref.current) return;

    const observer = new IntersectionObserver(
      ([entry]) => entry.isIntersecting && callback(),
      { threshold: 0.7 },
    );

    observer.observe(ref.current);

    return () => observer.disconnect();
  }, [callback]);

  return ref;
}

export const useAuditionTab = () => {
  const searchParams = useSearchParams();
  const router = useRouter();

  const setAuditionTab = useCallback(
    (tab: string) => {
      const params = new URLSearchParams(searchParams.toString());
      params.set("tab", tab);
      router.push(`?${params.toString()}`);
    },
    [router, searchParams],
  );

  return { setAuditionTab };
};

export const useRoleTab = () => {
  const searchParams = useSearchParams();
  const router = useRouter();

  const setRoleTab = useCallback(
    (tab: string) => {
      const params = new URLSearchParams(searchParams.toString());
      if (tab === "basic") {
        params.delete("details");
      } else {
        params.set("details", tab);
      }
      const query = params.toString();
      router.push(query ? `?${query}` : window.location.pathname);
    },
    [router, searchParams],
  );

  return { setRoleTab };
};

export async function handleForm(
  payload: any,
  selectedTalent: string,
  project: any,
) {
  const formData = new FormData();

  formData.append("receiver", selectedTalent);
  formData.append("role_category", payload.role_category);
  formData.append("project_type", project.project_type.id);
  formData.append("payment_basis", payload.payment_basis);

  formData.append("category", payload.category);
  formData.append("title", payload.title);
  formData.append("subject", payload.subject);
  formData.append("description", payload.description);
  formData.append("message", payload.message);
  formData.append("character_arc", payload.character_arc);
  formData.append("main_char_relation", payload.main_char_relation);
  formData.append("character_type", payload.character_type);
  formData.append("dialogue_amount", payload.dialogue_amount);
  formData.append("has_character_info", "true");

  formData.append("has_audition_data", "true");
  formData.append("audition_format", payload.audition_format);
  formData.append("submission_deadline", payload.submission_deadline);
  formData.append("audition_script", payload.audition_script);

  formData.append("total_amount", payload.total_amount);
  formData.append("address", "Address 1");
  formData.append("city", payload.city);
  formData.append("state", payload.state);
  formData.append("pincode", payload.pincode);
  formData.append("map_location", payload.map_location);

  formData.append("shoot_date_from", payload.shoot_date_from);
  formData.append("shoot_date_to", payload.shoot_date_to);
  formData.append("responded_by", payload.responded_by);

  const res: any = await apiClient.uploadFile(
    "/audition-projects/send-offer/",
    formData,
  );

  return res;
}

export type AuditionListItem = {
  id: string;
  type: string;
  title: string;
  experience_level: string;
  num_of_opening: number;
  description: string | null;
  project_setup: {
    id: string;
    project_name: string;
    movie: {
      id: string;
      title: string;
    };
    created_at?: string; // optional (not present in detail API)
  };
  payment: {
    id: string;
    payment_basis: {
      id: string;
      name: string;
      code: string;
      description: string | null;
    };
    total_amount: string;
    rate_negotiable: boolean;
    payment_description: string | null;
  };
  audition_end_date: string | null;
  no_of_application?: number;
  shortlisted?: number;
  created_at?: string;
};

export function normalizeAuditionDetailToListItem(
  detail: any,
): AuditionListItem {
  return {
    id: detail.id,

    // normalize type (API gives enum like cast_actor)
    type:
      detail.type === "cast_actor"
        ? "Cast / Actor"
        : detail.type === "crew_technician"
          ? "Crew / Technician"
          : detail.type || "",

    title: detail.title,

    // normalize experience_level (API gives enum)
    experience_level: detail.experience_requirements?.experience_level?.name || detail.experience_level || "",

    num_of_opening: detail.num_of_opening,
    description: detail.description ?? null,

    project_setup: {
      id: detail.project_setup?.id,
      project_name: detail.project_setup?.project_name,
      movie: {
        id: detail.project_setup?.movie?.id,
        title: detail.project_setup?.movie?.title,
      },
      // detail API doesn’t provide created_at – keep old value if exists
    },

    payment: {
      id: detail.payment?.id,
      payment_basis: {
        id: detail.payment?.payment_basis?.id,
        name: detail.payment?.payment_basis?.name,
        code: detail.payment?.payment_basis?.code,
        description: detail.payment?.payment_basis?.description ?? null,
      },
      total_amount: detail.payment?.total_amount,
      rate_negotiable: detail.payment?.rate_negotiable ?? false,
      payment_description: detail.payment?.payment_description ?? null,
    },

    audition_end_date: detail.audition_end_date ?? null,

    // These fields exist only in list API, not detail API → preserve previous values
    no_of_application: undefined,
    shortlisted: undefined,
    created_at: undefined,
  };
}
export function normalizeAuditionResponse(apiData: any): RoleData {
  return {
    id: apiData.id,
    roleFor: (apiData.type === "cast_actor" || apiData.type === "Cast / Actor") ? "Cast" : "Crew",
    roleType: (apiData.type === "cast_actor" || apiData.type === "Cast / Actor") ? "cast_actor" : "crew_technician",

    characterName: apiData.title ?? "",
    jobTitle: apiData.title ?? "",
    role_category: apiData.role_category?.id ?? apiData.role_category ?? null,
    experienceLevel: apiData.experience_requirements?.experience_level?.id ?? "",
    yearsExperience: (apiData.type === "crew_technician" || apiData.type === "Crew / Technician")
      ? (apiData.experience_level ?? "")
      : "",
    numberOfOpenings: apiData.num_of_opening ?? 0,
    characterDescription: apiData.description ?? "",
    technicalRequirements: apiData.description ?? "",

    department: apiData.department?.id ?? apiData.department ?? null,
    departmentName: apiData.department?.name ?? (typeof apiData.department === "string" ? apiData.department : ""),
    position: apiData.subdepartment?.id ?? apiData.subdepartment ?? apiData.position ?? "",
    positionName: apiData.subdepartment?.name ?? (typeof apiData.subdepartment === "string" ? apiData.subdepartment : apiData.position ?? ""),
    other_department: apiData.other_department ?? "",
    other_subdepartment: apiData.other_subdepartment ?? "",
    subdepartment: apiData.subdepartment?.id ?? apiData.subdepartment ?? null,
    internship_category: apiData.payment?.internship_category ?? "",

    // Software & Equipment fields
    softwareTools: Array.isArray(apiData.software_requirements)
      ? apiData.software_requirements.map((s: any) => s.id ?? s)
      : [],
    otherSoftwares: (() => {
      const raw = apiData.other_softwares;
      if (!raw) return [];
      if (Array.isArray(raw)) return raw.map((s: any) => String(s).trim()).filter(Boolean);
      if (typeof raw === "string") return raw.split(",").map((s: string) => s.trim()).filter(Boolean);
      return [];
    })(),
    softwareGearRequirements: apiData.software_gear_requirements ?? "",

    equipmentTools: Array.isArray(apiData.equipment_gear)
      ? apiData.equipment_gear.map((e: any) => e.id ?? e)
      : [],
    otherEquipments: (() => {
      const raw = apiData.other_equipments;
      if (!raw) return [];
      if (Array.isArray(raw)) return raw.map((s: any) => String(s).trim()).filter(Boolean);
      if (typeof raw === "string") return raw.split(",").map((s: string) => s.trim()).filter(Boolean);
      return [];
    })(),
    equipmentAccess: apiData.equipment_gear_requirements ?? "",

    gender: Array.isArray(apiData.gender_role) && apiData.gender_role.length > 0
      ? apiData.gender_role[0].id
      : "",
    gender_name: Array.isArray(apiData.gender_role) && apiData.gender_role.length > 0
      ? apiData.gender_role[0].name
      : "",
    ageRangeMin: apiData.age_from ?? 0,
    ageRangeMax: apiData.age_to ?? 0,

    characterType: apiData.character?.character_type ?? "",
    sceneCount: apiData.character?.scenes ?? "",
    dialogueType: apiData.character?.dialogue_amount ?? "",
    characterArc: apiData.character?.character_arc ?? "",
    relationshipToProtagonist: apiData.character?.main_char_relation ?? "",

    auditionFormat: (() => {
      const formatMap: Record<string, string> = {
        "In-Person Audition": "in_person",
        "Virtual / Online (Zoom, etc.)": "virtual",
        "Self Tape Submission": "self_tape",
        "Hybrid (In-Person + Self-Tape)": "hybrid",
        "Interview Only": "interview_only",
        "Portfolio Review Only": "portfolio_only",
      };
      return formatMap[apiData.audition_format] || apiData.audition_format || "";
    })(),
    auditionLocation: apiData.audition_address ?? "",
    auditionCity: apiData.city_audition?.id ?? apiData.city_audition ?? apiData.audition_city?.id ?? apiData.audition_city ?? "",
    auditionState: apiData.state_audition?.id ?? apiData.state_audition ?? apiData.audition_state?.id ?? apiData.audition_state ?? "",
    auditionPinCode: apiData.audition_pin ?? "",
    auditionPincode: apiData.audition_pin ?? "",
    has_audition_timing: apiData.has_audition_timing ?? false,

    audition_start_time: apiData.audition_start_time ?? "",
    audition_end_time: apiData.audition_end_time ?? "",

    auditionStartDate: apiData.audition_start_date ?? "",
    auditionEndDate: apiData.audition_end_date ?? "",
    callbackDate: apiData.callback_date ?? "",

    auditionMapLink: apiData.audition_location_map_link ?? apiData.audition_map_link ?? "",
    shootingMapLink: apiData.shooting_map_link ?? apiData.shooting_location_map_link ?? "",
    shootingPinCode: apiData.shooting_pin ?? "",
    callSheetStartTime: apiData.callsheet_start_time ?? apiData.call_sheet_start_time ?? "",
    callSheetEndTime: apiData.callsheet_end_time ?? apiData.call_sheet_end_time ?? "",

    shootingLocation: apiData.shooting_address ?? apiData.location_info ?? "",
    shootingAddress: apiData.shooting_address ?? apiData.location_info ?? "",
    shootingCity: apiData.city_shooting?.id ?? apiData.city_shooting ?? apiData.shooting_city ?? "",
    shootingState: apiData.state_shooting?.id ?? apiData.state_shooting ?? apiData.shooting_state ?? "",
    shootingCountry: apiData.shooting_country ?? "",
    travelRequired: apiData.travel_option ?? [],
    shootingStartDate: apiData.shooting_start_date ?? "",
    shootingEndDate: apiData.shooting_end_date ?? "",
    totalShootDays: apiData.total_days ?? 0,
    workDaysPerWeek: apiData.work_day_per_week ?? "",
    estimatedWrapDate: apiData.estimated_wrap_day ?? "",
    hasReportToLocation: apiData.has_report_to_location ?? false,

    unionAffiliation: (apiData.union_affiliation ?? "").trim(),
    unionJurisdiction: (apiData.union_jurisdiction ?? "").trim(),
    unionWaiver: apiData.open_to_non_union_member ?? false,
    openToNonUnion: apiData.open_to_non_union_member ?? false,

    preparationMaterial: apiData.what_to_prepare ?? "",
    whatToPrepare: apiData.what_to_prepare ?? "",
    auditionSlides: apiData.script ?? null,

    heightMin: apiData.physical_requirements?.height_min ?? "",
    heightMax: apiData.physical_requirements?.height_max ?? "",
    weightRequirement: apiData.physical_requirements?.weight_build_note ?? "",
    build:
      apiData.physical_requirements?.body_type?.map((b: any) => b.id) ?? [],
    skinTone:
      apiData.physical_requirements?.skin_tone?.map((s: any) => s.id) ?? [],
    ethnicity:
      apiData.physical_requirements?.ethnicity?.map((a: any) => a.id) ?? [],
    hairType: apiData.physical_requirements?.hair_type?.id ?? "",
    facialHair: apiData.physical_requirements?.hair_facial?.id ?? "",
    distinctiveFeatures:
      apiData.physical_requirements?.distinctive_feature ?? "",

    languageFluency:
      apiData.skill_requirements?.language_skills?.filter((l: any) => !l.is_custom).map((l: any) => l.id) ?? [],
    customLanguages: (() => {
      const raw = apiData.skill_requirements?.custom_languages;
      const fromSkills = apiData.skill_requirements?.language_skills?.filter((l: any) => l.is_custom).map((l: any) => String(l.name || l.id).trim()).filter(Boolean) ?? [];
      let list: string[] = [];
      if (raw) {
        if (Array.isArray(raw)) list = raw.map((s: any) => String(s).trim()).filter(Boolean);
        else if (typeof raw === "string") list = raw.split(",").map((s: string) => s.trim()).filter(Boolean);
      }
      return Array.from(new Set([...list, ...fromSkills]));
    })(),
    actingSkills:
      apiData.skill_requirements?.acting_skills?.filter((s: any) => !s.is_custom).map((s: any) => s.id) ?? [],
    customActingSkills: (() => {
      const raw = apiData.skill_requirements?.custom_acting_skills;
      const fromSkills = apiData.skill_requirements?.acting_skills?.filter((s: any) => s.is_custom).map((s: any) => String(s.name || s.id).trim()).filter(Boolean) ?? [];
      let list: string[] = [];
      if (raw) {
        if (Array.isArray(raw)) list = raw.map((s: any) => String(s).trim()).filter(Boolean);
        else if (typeof raw === "string") list = raw.split(",").map((s: string) => s.trim()).filter(Boolean);
      }
      return Array.from(new Set([...list, ...fromSkills]));
    })(),
    physicalSkills:
      apiData.skill_requirements?.physical_skills?.filter((s: any) => !s.is_custom).map((s: any) => s.id) ?? [],
    customPhysicalSkills: (() => {
      const raw = apiData.skill_requirements?.custom_physical_skills;
      const fromSkills = apiData.skill_requirements?.physical_skills?.filter((s: any) => s.is_custom).map((s: any) => String(s.name || s.id).trim()).filter(Boolean) ?? [];
      let list: string[] = [];
      if (raw) {
        if (Array.isArray(raw)) list = raw.map((s: any) => String(s).trim()).filter(Boolean);
        else if (typeof raw === "string") list = raw.split(",").map((s: string) => s.trim()).filter(Boolean);
      }
      return Array.from(new Set([...list, ...fromSkills]));
    })(),
    musicalSkills:
      apiData.skill_requirements?.musical_skills?.filter((s: any) => !s.is_custom).map((s: any) => s.id) ?? [],
    customMusicalSkills: (() => {
      const raw = apiData.skill_requirements?.custom_musical_skills;
      const fromSkills = apiData.skill_requirements?.musical_skills?.filter((s: any) => s.is_custom).map((s: any) => String(s.name || s.id).trim()).filter(Boolean) ?? [];
      let list: string[] = [];
      if (raw) {
        if (Array.isArray(raw)) list = raw.map((s: any) => String(s).trim()).filter(Boolean);
        else if (typeof raw === "string") list = raw.split(",").map((s: string) => s.trim()).filter(Boolean);
      }
      return Array.from(new Set([...list, ...fromSkills]));
    })(),
    otherTalents: apiData.skill_requirements?.other_talents ?? "",
    otherSpecialTalents: apiData.skill_requirements?.other_talents ?? "",
    keySkills:
      apiData.skill_requirements?.key_skills?.filter((s: any) => !s.is_custom).map((s: any) => s.id) ?? [],
    customKeySkills: (() => {
      const raw = apiData.skill_requirements?.custom_key_skills;
      const fromSkills = apiData.skill_requirements?.key_skills?.filter((s: any) => s.is_custom).map((s: any) => String(s.name || s.id).trim()).filter(Boolean) ?? [];
      let list: string[] = [];
      if (raw) {
        if (Array.isArray(raw)) list = raw.map((s: any) => String(s).trim()).filter(Boolean);
        else if (typeof raw === "string") list = raw.split(",").map((s: string) => s.trim()).filter(Boolean);
      }
      return Array.from(new Set([...list, ...fromSkills]));
    })(),

    intimacyLevel: apiData.content_requirements?.intimacy_level?.id ?? "",
    nudityLevel: apiData.content_requirements?.nudity_level?.id ?? "",
    intimacyCoordinator:
      apiData.content_requirements?.intimacy_coordination ?? false,
    specialEffects: apiData.content_requirements?.special_effect ?? false,
    sensitiveContent: apiData.content_requirements?.sensitive_content ?? "",
    previousWorkType:
      apiData.experience_requirements?.work_type?.map((w: any) => w.id) ?? [],

    trainingRequired: apiData.experience_requirements?.training ?? "",
    trainingEducation: apiData.experience_requirements?.training ?? "",

    paymentStructure:
      apiData.payment?.payment_structure === "full_payment"
        ? "full_after"
        : apiData.payment?.payment_structure === "split_payment"
          ? "split"
          : apiData.payment?.payment_structure ?? "",
    paymentBasis: apiData.payment?.payment_basis?.id ?? apiData.payment?.payment_basis?.name ?? null,
    ratePer: apiData.payment?.payment_basis?.id ?? apiData.payment?.payment_basis?.name ?? null,
    compensationType: apiData.payment?.payment_type?.id ?? apiData.payment?.payment_type?.name ?? "Paid",
    rateAmount: apiData.payment?.total_amount ?? "",
    rateNegotiable: apiData.payment?.rate_negotiable ?? false,
    advancePayment: apiData.payment?.advance_payment?.id ?? apiData.payment?.advance_payment?.name ?? "",
    balancePayment: apiData.payment?.balance_payment?.id ?? apiData.payment?.balance_payment?.name ?? "",
    paymentSchedule: apiData.payment?.balance_payment?.id ?? apiData.payment?.balance_payment?.name ?? "",
    fullPaymentSchedule: apiData.payment?.full_payment_schedule?.id ?? apiData.payment?.full_payment_schedule?.name ?? "",
    overtimeRate: apiData.payment?.over_time_rate?.id ?? apiData.payment?.over_time_rate?.name ?? "",
    holidayRate: apiData.payment?.holiday_rate?.id ?? apiData.payment?.holiday_rate?.name ?? "",
    custom_additional_compensations:
      apiData.payment?.custom_additional_compensations ?? [],
    customBenefits: (() => {
      const raw = apiData.payment?.custom_benefits ?? apiData.payment?.custom_additional_compensations;
      if (!raw) return [];
      if (typeof raw === "string") {
        try {
          return JSON.parse(raw);
        } catch {
          return [];
        }
      }
      if (Array.isArray(raw)) return raw;
      if (typeof raw === "object") return Object.values(raw);
      return [];
    })(),
    gstBillRequired: apiData.payment?.gst_bill_required ? "yes" : "no",
    tdsApplicable: apiData.payment?.tds_applicable ?? false,
    paymentNotes: apiData.payment?.payment_description ?? "",
    travelExpenses: apiData.payment?.out_station_travel_covered ?? false,
    perDiem: apiData.payment?.travel_allowances?.id ?? apiData.payment?.travel_allowances?.name ?? apiData.payment?.daily_allowances ?? null,
    perDiemAmount: apiData.payment?.travel_allowances_amount ?? apiData.payment?.daily_allowances ?? "",
    accommodation: apiData.payment?.accommodation?.id ?? apiData.payment?.accommodation?.name ?? "",
    meals: apiData.payment?.food_on_set?.id ?? apiData.payment?.food_on_set?.name ?? "",
    transportation: apiData.payment?.transport?.id ?? apiData.payment?.transport?.name ?? "",
    insuranceProvided: apiData.payment?.insurance_provided ?? false,
    certificateProvided: apiData.payment?.certificate_provided ?? false,
    collegeCredit: apiData.payment?.college_credit_available ?? false,

    fittingFee: Array.isArray(apiData.payment?.additional_compensation) &&
      apiData.payment.additional_compensation.some((item: any) =>
        item.id === "959c5224-ea2e-4e63-ac65-46e3081c830b" ||
        item.code === "fitting_fee"
      ) || apiData.payment?.fitting_fee === true || apiData.payment?.fitting_fee === "true",
    rehearsalPay: Array.isArray(apiData.payment?.additional_compensation) &&
      apiData.payment.additional_compensation.some((item: any) =>
        item.id === "561c6e35-a590-4887-9c1d-64bfe89cf17a" ||
        item.code === "rehearsal_day"
      ) || apiData.payment?.rehearsal_pay === true || apiData.payment?.rehearsal_pay === "true",
    deferredPayment: apiData.payment?.deferred_payment ?? false,
    profitParticipation: apiData.payment?.profit_participation ?? false,

    pickUp: {
      pickup_address: apiData.pickup_dropdown?.pickup_address ?? "",
      pick_up_city: apiData.pickup_dropdown?.pick_up_city ?? "",
      pick_up_state: apiData.pickup_dropdown?.pick_up_state ?? "",
      pick_up_pincode: apiData.pickup_dropdown?.pick_up_pincode ?? "",
      pick_up_google_map_location:
        apiData.pickup_dropdown?.pick_up_google_map_location ?? "",
      pick_up_time: apiData.pickup_dropdown?.pick_up_time ?? "",

      drop_off_address: apiData.pickup_dropdown?.drop_off_address ?? "",
      drop_off_city: apiData.pickup_dropdown?.drop_off_city ?? "",
      drop_off_state: apiData.pickup_dropdown?.drop_off_state ?? "",
      drop_off_pincode: apiData.pickup_dropdown?.drop_off_pincode ?? "",
      drop_off_google_map_location:
        apiData.pickup_dropdown?.drop_off_google_map_location ?? "",
      drop_off_time: apiData.pickup_dropdown?.drop_off_time ?? "",
    },


    payment_made_in: (() => {
      const pm = apiData.payment?.payment_made_in;
      if (!pm) return "";
      if (typeof pm === "object") return pm.id ?? pm.name ?? "";
      return pm;
    })(),
    payment_made_in_custom: apiData.payment?.payment_made_in_custom ?? "",
    advance_payment_custom: apiData.payment?.advance_payment_custom ?? "",
    payment_schedule_custom: apiData.payment?.payment_schedule_custom ?? "",
    paymentScheduleOther: apiData.payment?.payment_schedule_custom ?? "",
    fullPaymentScheduleOther: apiData.payment?.full_payment_schedule_custom ?? "",
    holiday_rate_custom: apiData.payment?.holiday_rate_custom ?? "",
    holidayRateOther: apiData.payment?.holiday_rate_custom ?? "",
    over_time_rate_custom: apiData.payment?.over_time_rate_custom ?? "",
    overtimeRateOther: apiData.payment?.over_time_rate_custom ?? "",
    employmentClassification: (() => {
      const cat = apiData.payment?.internship_category;
      if (cat === "institutional") return "Institutional";
      if (cat === "new_comer") return "Fresher";
      return cat ?? "";
    })(),
    internshipDuration: apiData.payment?.internship_duration ?? "",
    learningObjectives: apiData.payment?.learning_objective ?? "",
    supervision: apiData.payment?.mentorship ?? "",
    selfTapeSpecs: {
      videoFormat: apiData.audition_video ?? false,
      maxLength: apiData.max_length ?? "",
      slateRequired: apiData.slate_required ?? false,
      backgroundType: apiData.background_type ?? "",
      uploadPlatform: apiData.upload_platform ?? "",
    },
  } as any;
}

