import { RoleData } from "../../components/CreateAudition/CreateAudition";
import {
  FITTING_FEE_UUID,
  REHEARSAL_PAY_UUID,
} from "@/features/audition/constants/paymentUuids";

const JUNIOR_ARTIST_ROLE_CATEGORY_ID = "72bd52ae-5853-4337-ab5f-c65632a38106";

/**
 * Anchored, canonical UUID v1-v5 check. Use this everywhere - do not fork it.
 * Previously the file also carried a permissive "starts-with UUID prefix"
 * variant which accepted malformed UUIDs; both call sites now use this one.
 */
const isUuid = (val: string): boolean =>
  typeof val === "string" &&
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(val);

export function prepareAuditionFormData(
  role: RoleData,
  projectId: string,
): FormData {
  const formData = new FormData();
  formData.append("project_setup", projectId);
  let typeValue = role.roleType || (role.roleFor === "Crew" ? "crew_technician" : "cast_actor");
  if (typeValue === "Cast / Actor" || typeValue === "Cast") typeValue = "cast_actor";
  if (typeValue === "Crew / Technician" || typeValue === "Crew") typeValue = "crew_technician";
  formData.append("type", typeValue);
  formData.append("status", role.status || "draft");

  if (role.has_audition_timing !== undefined) {
    formData.append("has_audition_timing", role.has_audition_timing ? "true" : "false");
    if (role.audition_start_time) formData.append("audition_start_time", role.audition_start_time);
    if (role.audition_end_time) formData.append("audition_end_time", role.audition_end_time);
  }

  if (role.roleFor === "Crew") {
    // ===== CREW SPECIFIC FIELDS =====
    if (role.department !== undefined) formData.append("department", role.department || "");
    if (role.position !== undefined) formData.append("subdepartment", role.position || "");
    if (role.jobTitle !== undefined) formData.append("title", role.jobTitle || "");
    if (role.other_department !== undefined) formData.append("other_department", role.other_department || "");
    if (role.other_subdepartment !== undefined) formData.append("other_subdepartment", role.other_subdepartment || "");
    if (role.yearsExperience !== undefined) formData.append("experience_level", role.yearsExperience || "");
    if (role.numberOfOpenings !== undefined) formData.append("num_of_opening", role.numberOfOpenings !== null && role.numberOfOpenings !== undefined ? role.numberOfOpenings.toString() : "0");
    if (role.technicalRequirements !== undefined)
      formData.append("description", (role.technicalRequirements || "").slice(0, 800));

    // Software requirements - UUID array.
    // When empty we omit the key entirely rather than sending "". This is a
    // DRF PrimaryKeyRelatedField(many=True, required=False): a bare string is
    // rejected with `Expected a list of items but got type "str"` (422). On
    // create the serializer defaults the field to [], which is what we want.
    if (role.softwareTools !== undefined && role.softwareTools.length > 0) {
      role.softwareTools.forEach((tool, index) => {
        formData.append(`software_requirements[${index}]`, tool);
      });
    }
    if (role.otherSoftwares !== undefined) {
      formData.append("other_softwares", role.otherSoftwares.join(", "));
    }
    if (role.softwareGearRequirements !== undefined)
      formData.append("software_gear_requirements", role.softwareGearRequirements || "");

    // Equipment gear - UUID array from checklist (equipmentTools).
    // equipmentAccess is a FREE-TEXT textarea note, NOT UUIDs - do NOT send as equipment_gear.
    // Omitted when empty for the same reason as software_requirements above.
    if (role.equipmentTools !== undefined && role.equipmentTools.length > 0) {
      (role.equipmentTools as string[]).forEach((tool, index) => {
        formData.append(`equipment_gear[${index}]`, tool);
      });
    }
    // Equipment gear requirements - the free-text note field
    if (role.equipmentAccess !== undefined)
      formData.append("equipment_gear_requirements", role.equipmentAccess || "");
    // Other custom equipment proficiency tags (user-typed strings)
    if (role.otherEquipments !== undefined) {
      formData.append("other_equipments", role.otherEquipments.join(", "));
    }

    // Audition Details (Crew)
    if (role.auditionFormat) formData.append("audition_format", role.auditionFormat);
    if (role.auditionLocation !== undefined) formData.append("audition_address", role.auditionLocation || "");
    if (role.auditionCity) formData.append("city_audition", role.auditionCity);
    if (role.auditionState) formData.append("state_audition", role.auditionState);
    const pinValCrew = role.auditionPincode !== undefined ? role.auditionPincode : role.auditionPinCode;
    if (pinValCrew !== undefined) formData.append("audition_pin", pinValCrew || "");
    if (role.auditionMapLink !== undefined) formData.append("audition_location_map_link", role.auditionMapLink || "");
    if (role.auditionStartDate) formData.append("audition_start_date", role.auditionStartDate);
    if (role.auditionEndDate) formData.append("audition_end_date", role.auditionEndDate);
    if (role.callbackDate) formData.append("callback_date", role.callbackDate);

    // Production Details (Crew)
    if (role.shootingStartDate) formData.append("shooting_start_date", role.shootingStartDate);
    if (role.shootingEndDate) formData.append("shooting_end_date", role.shootingEndDate);
    if (role.totalShootDays !== undefined && role.totalShootDays !== null && role.totalShootDays !== 0) formData.append("total_days", role.totalShootDays.toString());
    if (role.workDaysPerWeek) formData.append("work_day_per_week", role.workDaysPerWeek.toString());
    if (role.estimatedWrapDay) formData.append("estimated_wrap_day", role.estimatedWrapDay);
    else if (role.estimatedWrapDate) formData.append("estimated_wrap_day", role.estimatedWrapDate);
    if (role.hasReportToLocation !== undefined) formData.append("has_report_to_location", role.hasReportToLocation ? "true" : "false");

    if (role.shootingLocation !== undefined) formData.append("shooting_address", (role.shootingLocation || "").slice(0, 400));
    else if (role.shootingAddress !== undefined) formData.append("shooting_address", (role.shootingAddress || "").slice(0, 400));

    if (role.shootingCountry) formData.append("shooting_country", role.shootingCountry);
    if (role.shootingCity) formData.append("city_shooting", role.shootingCity);
    if (role.shootingState) formData.append("state_shooting", role.shootingState);
    if (role.shootingPinCode !== undefined) formData.append("shooting_pin", role.shootingPinCode || "");
    if (role.shootingMapLink !== undefined) formData.append("shooting_location_map_link", role.shootingMapLink || "");

    if (role.travelRequired && role.travelRequired.length > 0) {
      role.travelRequired.forEach((travel, index) => {
        formData.append(`travel_option[${index}]`, travel);
      });
    }

    if (role.callSheetStartTime) formData.append("callsheet_start_time", role.callSheetStartTime);
    if (role.callSheetEndTime) formData.append("callsheet_end_time", role.callSheetEndTime);
    if (role.whatToPrepare !== undefined) formData.append("what_to_prepare", role.whatToPrepare || "");
    else if (role.preparationMaterial !== undefined) formData.append("what_to_prepare", role.preparationMaterial || "");

    // Experience Requirements (Crew)
    if (role.experienceLevel !== undefined)
      formData.append("experience_requirements[experience_level]", role.experienceLevel || "");
    if (role.trainingRequired !== undefined || role.trainingEducation !== undefined)
      formData.append("experience_requirements[training]", role.trainingRequired || role.trainingEducation || "");
    if (role.previousWorkType && role.previousWorkType.length > 0) {
      role.previousWorkType.forEach((type, index) => {
        formData.append(`experience_requirements[work_type][${index}]`, type);
      });
    }

    // Skills / Languages (Crew).
    // NOTE: the single-space " " sent to skill_requirements[custom_*] on
    // empty arrays is the current agreed "clear this list" sentinel with BE.
    // If BE ever accepts an explicit null / empty string, replace this magic
    // literal with a shared constant. Tracked in docs/nilesh-pr-followup.md #77.
    if (role.languageFluency !== undefined && role.languageFluency.length > 0) {
      role.languageFluency.forEach((lang, index) => {
        formData.append(`skill_requirements[language_skills][${index}]`, lang);
      });
    }
    if (role.customLanguages !== undefined) {
      if (role.customLanguages.length === 0) {
        formData.append("skill_requirements[custom_languages]", " ");
      } else {
        role.customLanguages.forEach((lang: string, index: number) => {
          formData.append(`skill_requirements[custom_languages][${index}]`, lang);
        });
      }
    }
    if (role.keySkills !== undefined) {
      role.keySkills.filter(isUuid).forEach((skill, index) => {
        formData.append(`skill_requirements[key_skills][${index}]`, skill);
      });
    }
    if (role.customKeySkills !== undefined) {
      if (role.customKeySkills.length === 0) {
        formData.append("skill_requirements[custom_key_skills]", " ");
      } else {
        role.customKeySkills.forEach((skill: string, index: number) => {
          formData.append(`skill_requirements[custom_key_skills][${index}]`, skill);
        });
      }
    }
    const otherTalentsVal = role.otherTalents || role.otherSpecialTalents;
    if (otherTalentsVal !== undefined) {
      formData.append("skill_requirements[other_talents]", otherTalentsVal || "");
    }

    // Payment Details
    appendPaymentData(formData, role, "crew_technician");

  } else {
    // ===== CAST SPECIFIC FIELDS =====
    if (role.role_category !== undefined) formData.append("role_category", role.role_category || "");
    // Custom name for the cast "Others" role category (crew counterpart of
    // other_department/other_subdepartment).
    if (role.other_role_category !== undefined)
      formData.append("other_role_category", role.other_role_category || "");
    const isJuniorArtist = role.role_category === JUNIOR_ARTIST_ROLE_CATEGORY_ID;

    if (!isJuniorArtist) {
      if (role.characterName !== undefined) formData.append("title", role.characterName || "");
    } else {
      formData.append("title", "Junior Artists");
    }

    if (role.gender !== undefined) formData.append("gender_role[0]", role.gender || "");
    if (role.ageRangeMin !== undefined)
      formData.append("age_from", role.ageRangeMin !== null && role.ageRangeMin !== undefined ? Math.min(100, Math.max(0, role.ageRangeMin)).toString() : "");
    if (role.ageRangeMax !== undefined)
      formData.append("age_to", role.ageRangeMax !== null && role.ageRangeMax !== undefined ? Math.min(100, Math.max(0, role.ageRangeMax)).toString() : "");

    if (role.characterDescription !== undefined)
      formData.append("description", (role.characterDescription || "").slice(0, 800));

    // Character Info
    if (role.characterArc !== undefined) formData.append("character_info[character_arc]", role.characterArc || "");
    if (role.sceneCount !== undefined) formData.append("character_info[scenes]", role.sceneCount || "");
    if (role.relationshipToProtagonist !== undefined)
      formData.append("character_info[main_char_relation]", role.relationshipToProtagonist || "");
    if (role.characterType !== undefined) formData.append("character_info[character_type]", role.characterType || "");
    if (role.dialogueType !== undefined) formData.append("character_info[dialogue_amount]", role.dialogueType || "");

    // Physical Attributes
    if (role.heightMin !== undefined && role.heightMin !== "" && role.heightMin !== null) {
      const floatVal = parseFloat(role.heightMin);
      if (!isNaN(floatVal)) {
        formData.append("physical_attributes[height_min]", floatVal.toString());
      }
    }
    if (role.heightMax !== undefined && role.heightMax !== "" && role.heightMax !== null) {
      const floatVal = parseFloat(role.heightMax);
      if (!isNaN(floatVal)) {
        formData.append("physical_attributes[height_max]", floatVal.toString());
      }
    }
    if (role.weightRequirement !== undefined)
      formData.append("physical_attributes[weight_build_note]", (role.weightRequirement || "").slice(0, 250));
    if (role.build !== undefined && role.build.length > 0) {
      role.build.forEach((item, index) => {
        formData.append(`physical_attributes[body_type][${index}]`, item);
      });
    }
    if (role.skinTone !== undefined && role.skinTone.length > 0) {
      role.skinTone.forEach((item, index) => {
        formData.append(`physical_attributes[skin_tone][${index}]`, item);
      });
    }
    // Ethnicity - normalise both object and string
    if (role.ethnicity !== undefined && role.ethnicity.length > 0) {
      role.ethnicity.forEach((item: any, index) => {
        const id = typeof item === "string" ? item : item?.id;
        if (id) formData.append(`physical_attributes[ethnicity][${index}]`, id);
      });
    }
    if (role.hairType !== undefined && role.hairType) formData.append("physical_attributes[hair_type]", role.hairType);
    if (role.facialHair !== undefined && role.facialHair) formData.append("physical_attributes[hair_facial]", role.facialHair);
    if (role.distinctiveFeatures !== undefined)
      formData.append("physical_attributes[distinctive_feature]", (role.distinctiveFeatures || "").slice(0, 250));

    // Skills
    if (role.languageFluency !== undefined && role.languageFluency.length > 0) {
      role.languageFluency.forEach((lang, index) => {
        formData.append(`skill_requirements[language_skills][${index}]`, lang);
      });
    }
    // Custom languages - send as indexed array per spec. Empty " " sentinel
    // matches the crew path above; see the note there.
    if (role.customLanguages !== undefined) {
      if (role.customLanguages.length === 0) {
        formData.append("skill_requirements[custom_languages]", " ");
      } else {
        role.customLanguages.forEach((lang: string, index: number) => {
          formData.append(`skill_requirements[custom_languages][${index}]`, lang);
        });
      }
    }
    if (role.actingSkills !== undefined && role.actingSkills.length > 0) {
      role.actingSkills.forEach((skill, index) => {
        formData.append(`skill_requirements[acting_skills][${index}]`, skill);
      });
    }
    if (role.customActingSkills !== undefined) {
      if (role.customActingSkills.length === 0) {
        formData.append("skill_requirements[custom_acting_skills]", " ");
      } else {
        role.customActingSkills.forEach((skill: string, index: number) => {
          formData.append(`skill_requirements[custom_acting_skills][${index}]`, skill);
        });
      }
    }
    if (role.physicalSkills !== undefined && role.physicalSkills.length > 0) {
      role.physicalSkills.forEach((skill, index) => {
        formData.append(`skill_requirements[physical_skills][${index}]`, skill);
      });
    }
    if (role.customPhysicalSkills !== undefined) {
      if (role.customPhysicalSkills.length === 0) {
        formData.append("skill_requirements[custom_physical_skills]", " ");
      } else {
        role.customPhysicalSkills.forEach((skill: string, index: number) => {
          formData.append(`skill_requirements[custom_physical_skills][${index}]`, skill);
        });
      }
    }
    if (role.musicalSkills !== undefined && role.musicalSkills.length > 0) {
      role.musicalSkills.forEach((skill, index) => {
        formData.append(`skill_requirements[musical_skills][${index}]`, skill);
      });
    }
    if (role.customMusicalSkills !== undefined) {
      if (role.customMusicalSkills.length === 0) {
        formData.append("skill_requirements[custom_musical_skills]", " ");
      } else {
        role.customMusicalSkills.forEach((skill: string, index: number) => {
          formData.append(`skill_requirements[custom_musical_skills][${index}]`, skill);
        });
      }
    }
    if (role.keySkills !== undefined && role.keySkills.length > 0) {
      role.keySkills.filter(isUuid).forEach((skill, index) => {
        formData.append(`skill_requirements[key_skills][${index}]`, skill);
      });
    }
    if (role.customKeySkills !== undefined) {
      if (role.customKeySkills.length === 0) {
        formData.append("skill_requirements[custom_key_skills]", " ");
      } else {
        role.customKeySkills.forEach((skill: string, index: number) => {
          formData.append(`skill_requirements[custom_key_skills][${index}]`, skill);
        });
      }
    }
    if (role.otherTalents !== undefined) formData.append("skill_requirements[other_talents]", role.otherTalents || "");

    // Junior Artist Groups
    if (isJuniorArtist) {
      role.juniorArtistGroups?.forEach((group: any, groupIndex: number) => {
        formData.append(`audition_group[${groupIndex}][number_of_people]`, group.numberOfPeople.toString());
        formData.append(`audition_group[${groupIndex}][gender]`, group.gender);
        formData.append(`audition_group[${groupIndex}][age_min]`, group.ageMin.toString());
        formData.append(`audition_group[${groupIndex}][age_max]`, group.ageMax.toString());
        group.build?.forEach((b: string, i: number) =>
          formData.append(`audition_group[${groupIndex}][body_type][${i}]`, b));
        group.skinTone?.forEach((tone: string, i: number) =>
          formData.append(`audition_group[${groupIndex}][skin_tone][${i}]`, tone));
        group.ethnicity?.forEach((eth: string, i: number) =>
          formData.append(`audition_group[${groupIndex}][ethnicity][${i}]`, eth));
        group.clothSets?.forEach((set: string, i: number) =>
          formData.append(`audition_group[${groupIndex}][cloth_set][${i}]`, set));
      });
    }

    if (isJuniorArtist && role.pickUp) {
      const p = role.pickUp;
      if (p.pickup_address !== undefined) formData.append("pick_up[pickup_address]", p.pickup_address || "");
      if (p.pick_up_city !== undefined) formData.append("pick_up[pick_up_city]", p.pick_up_city || "");
      if (p.pick_up_pincode !== undefined) formData.append("pick_up[pick_up_pincode]", p.pick_up_pincode || "");
      if (p.pick_up_state !== undefined) formData.append("pick_up[pick_up_state]", p.pick_up_state || "");
      if (p.pick_up_google_map_location !== undefined)
        formData.append("pick_up[pick_up_google_map_location]", p.pick_up_google_map_location || "");

      // Prevent "Time has wrong format" error by not sending empty strings
      if (p.pick_up_time) formData.append("pick_up[pick_up_time]", p.pick_up_time);

      if (p.drop_off_address !== undefined) formData.append("pick_up[drop_off_address]", p.drop_off_address || "");
      if (p.drop_off_city !== undefined) formData.append("pick_up[drop_off_city]", p.drop_off_city || "");
      if (p.drop_off_pincode !== undefined) formData.append("pick_up[drop_off_pincode]", p.drop_off_pincode || "");
      if (p.drop_off_state !== undefined) formData.append("pick_up[drop_off_state]", p.drop_off_state || "");
      if (p.drop_off_google_map_location !== undefined)
        formData.append("pick_up[drop_off_google_map_location]", p.drop_off_google_map_location || "");

      if (p.drop_off_time) formData.append("pick_up[drop_off_time]", p.drop_off_time);
    }

    // Experience Requirements
    if (role.experienceLevel !== undefined)
      formData.append("experience_requirements[experience_level]", role.experienceLevel || "");
    if (role.trainingRequired !== undefined || role.trainingEducation !== undefined)
      formData.append("experience_requirements[training]", role.trainingRequired || role.trainingEducation || "");
    if (role.previousWorkType && role.previousWorkType.length > 0) {
      role.previousWorkType.forEach((type, index) => {
        formData.append(`experience_requirements[work_type][${index}]`, type);
      });
    }

    // Content Requirements
    if (role.intimacyLevel !== undefined && role.intimacyLevel) formData.append("content_requirements[intimacy_level]", role.intimacyLevel);
    if (role.nudityLevel !== undefined && role.nudityLevel) formData.append("content_requirements[nudity_level]", role.nudityLevel);
    if (role.intimacyCoordinator !== undefined) formData.append("content_requirements[intimacy_coordination]", role.intimacyCoordinator ? "true" : "false");
    if (role.specialEffects !== undefined) formData.append("content_requirements[special_effect]", role.specialEffects ? "true" : "false");
    if (role.sensitiveContent !== undefined)
      formData.append("content_requirements[sensitive_content]", role.sensitiveContent || "");

    // Audition Details (Cast)
    if (role.auditionFormat) formData.append("audition_format", role.auditionFormat);
    if (role.auditionStartDate) formData.append("audition_start_date", role.auditionStartDate);
    if (role.auditionEndDate) formData.append("audition_end_date", role.auditionEndDate);
    if (role.callbackDate) formData.append("callback_date", role.callbackDate);
    if (role.auditionLocation !== undefined) formData.append("audition_address", role.auditionLocation || "");
    if (role.auditionCity) formData.append("city_audition", role.auditionCity);
    const pinValCast = role.auditionPincode !== undefined ? role.auditionPincode : role.auditionPinCode;
    if (pinValCast !== undefined) formData.append("audition_pin", pinValCast || "");
    if (role.auditionState) formData.append("state_audition", role.auditionState);
    if (role.auditionMapLink !== undefined) formData.append("audition_location_map_link", role.auditionMapLink || "");
    if (role.preparationMaterial !== undefined) formData.append("what_to_prepare", role.preparationMaterial || "");

    // Production Details (Cast)
    if (role.shootingStartDate) formData.append("shooting_start_date", role.shootingStartDate);
    if (role.shootingEndDate) formData.append("shooting_end_date", role.shootingEndDate);
    if (role.totalShootDays !== undefined && role.totalShootDays !== null && role.totalShootDays !== 0) formData.append("total_days", role.totalShootDays.toString());
    if (role.workDaysPerWeek) formData.append("work_day_per_week", role.workDaysPerWeek.toString());
    if (role.estimatedWrapDate) formData.append("estimated_wrap_day", role.estimatedWrapDate);
    else if (role.estimatedWrapDay) formData.append("estimated_wrap_day", role.estimatedWrapDay);
    if (role.hasReportToLocation !== undefined) formData.append("has_report_to_location", role.hasReportToLocation ? "true" : "false");

    if (role.shootingLocation !== undefined) formData.append("shooting_address", (role.shootingLocation || "").slice(0, 400));
    else if (role.shootingAddress !== undefined) formData.append("shooting_address", (role.shootingAddress || "").slice(0, 400));

    if (role.shootingCountry) formData.append("shooting_country", role.shootingCountry);
    if (role.shootingCity) formData.append("city_shooting", role.shootingCity);
    if (role.shootingState) formData.append("state_shooting", role.shootingState);
    if (role.shootingPinCode !== undefined) formData.append("shooting_pin", role.shootingPinCode || "");
    if (role.shootingMapLink !== undefined) formData.append("shooting_location_map_link", role.shootingMapLink || "");

    if (role.travelRequired && role.travelRequired.length > 0) {
      role.travelRequired.forEach((travel, index) => {
        formData.append(`travel_option[${index}]`, travel);
      });
    }

    if (role.callSheetStartTime) formData.append("callsheet_start_time", role.callSheetStartTime);
    if (role.callSheetEndTime) formData.append("callsheet_end_time", role.callSheetEndTime);
    if (role.auditionSlides && role.auditionSlides instanceof File) {
      formData.append("script", role.auditionSlides);
    }

    // Payment Details
    appendPaymentData(formData, role, "cast_actor");
  }

  // Union & Legal (Common to both Cast and Crew)
  if (role.unionAffiliation !== undefined) formData.append("union_affiliation", role.unionAffiliation || "");
  if (role.unionJurisdiction !== undefined) formData.append("union_jurisdiction", role.unionJurisdiction || "");
  const unionWaiverVal = role.unionWaiver !== undefined ? role.unionWaiver : role.openToNonUnion;
  if (unionWaiverVal !== undefined) formData.append("open_to_non_union_member", unionWaiverVal ? "true" : "false");

  return formData;
}

export function formatApiErrors(errs: any): string {
  if (!errs) return "";
  if (typeof errs === "string") return errs;
  if (Array.isArray(errs)) {
    return errs.map(val => formatApiErrors(val)).filter(Boolean).join(" ");
  }
  if (typeof errs === "object") {
    return Object.entries(errs)
      .map(([key, val]) => {
        const isNumericKey = /^\d+$/.test(key);
        const formattedVal = formatApiErrors(val);
        if (!formattedVal) return "";
        return isNumericKey ? formattedVal : `${key}: ${formattedVal}`;
      })
      .filter(Boolean)
      .join(" - ");
  }
  return String(errs);
}

/**
 * Hand-curated label -> UUID lookup for BE payment options.
 *
 * KNOWN DEBT (docs/NileshPR.md #20): the correct fix is to resolve UUIDs from
 * the API options that the dropdown already loaded and delete this map. Until
 * that plumbing exists this map is the fallback. To limit the blast radius:
 *
 *   - `appendResolvedUuid` below only appends when the value is already a
 *     UUID or maps cleanly here; unmapped labels are dropped with a warn
 *     rather than silently posted as raw text (previous behaviour).
 *   - Duplicated entries (e.g. "Monthly"/"monthly") intentionally cover BE
 *     casing variants until the API-resolution refactor lands.
 *
 * Any label that ships to BE MUST live here or be a real UUID; otherwise the
 * field will simply not save.
 */
const PAYMENT_UUID_MAP: Record<string, string> = {
  "Same Day/Cash": "daa814aa-2e9a-4a52-8263-4e3419a11d78",
  "Same Day (Cash)": "8a990c74-bb55-42fa-a552-c7a4835574c4",
  "Bi-Weekly": "3e48cc8e-eaa9-45e5-8629-847aecdb8a63",
  "Upon Completion": "5b83aab7-db09-45ae-80b9-4af69c126856",
  "Net 15 Days": "46109873-460a-4bed-8572-48310007b3ab",
  "Net 30 Days": "832872da-4063-4d77-bb21-8561307c8ffc",
  "Net 45 Days": "9f72f0f9-9c73-4d50-b141-513afda8bed6",
  "Net 60 Days": "c8a479d8-0d95-46f8-8baf-fcee5e1dc961",
  "Fitting Fee (for costume fittings)": FITTING_FEE_UUID,
  "Rehearsal Pay (separate from shoot days)": REHEARSAL_PAY_UUID,
  "Night Shoot Premium": "0009bec7-0d3a-453f-910f-76daf37a5a41",
  "Travel Expenses Covered": "eb888c3f-a352-4a3b-ac00-a06b20b3f058",
  "100% Advance": "f6b7740f-2680-4bd5-9098-ae08a414df4c",
  "50% Advance, 50% on Wrap": "3a6273ea-b648-4809-8266-642a90af3cba",
  "Weekly Invoice (Long Format)": "9213dcce-8d6f-4186-aeed-6ea1f77ac530",
  "Daily Settlement (Spot Cash)": "783d7d7e-b37b-481a-a23f-d78dfa82e4c8",
  "45-60 Days Credit": "2df1e3f3-27e4-4002-bd90-4e530c2407a2",
  "90 Days Credit": "2318dc56-4776-4663-b963-a9119cd713da",
  "Standard (No OT Charge)": "4276746a-48d0-4baa-82a3-50ff4b708b09",
  "Pro-rata (Hourly Rate)": "73a14f3e-9904-4ca9-8c34-3e3c43e204a1",
  "Double Pay After 12 Hrs": "c5600b2c-e5f6-4a40-a4b7-284ee85ac19b",
  "Fixed OT Rate/Hour": "1d783081-324e-4025-8cc7-fe3a2f9aac4e",
  "Negotiable": "d0491ed1-bf21-49a4-9e6c-d43d97f65684",
  "Other": "88ada3ba-6f51-43ff-94db-0a21989ca482",
  "1.5x rate": "33562c3d-12c8-4411-bab3-ad2bd3416e3c",
  "1.5x": "33562c3d-12c8-4411-bab3-ad2bd3416e3c",
  "GST Invoice (18% Extra)": "ac47c73d-8c1f-4f72-a0a3-550f2adba525",
  "Unregistered (PAN Only)": "0dbe4b3f-8eff-4077-8920-7171ff83946f",
  "Composition Scheme": "03adda9c-c04d-47ef-bec2-3e770c9925ec",
  "10% Advance": "52683ca5-a2b0-4f37-b247-fbc633885167",
  "monthly": "90b8b448-fd75-480d-8514-32448960c0d7",
  "Monthly": "0013d172-97d5-42d3-b81e-938d8ec27af2",
  "After Shoot Schedule Completion": "7fab84ee-7717-45ac-9459-c4053ab08430",
  "After Dubbing Completion": "56be9591-ee26-422d-9ceb-33b3e27f04fe",
  "Same Day After Completion(Cash/Online)": "09ec44f2-59c0-4ea6-9147-111914793ddd",
  "After Dubbing Completion(Cash/Online)": "279cbdbc-abbd-4247-988d-28391910e7ad",
  "Within 7 days after Completion": "84c87582-96d0-40ce-b644-ace89dfd3690",
  "Within 15 days after Completion": "17c1a9c4-b4cb-4920-8a93-2ef2fbec69b0",
  "Within 30 days after Completion": "32157dcf-2487-46d5-a89d-ea3b5981be73",
  "After Shooting Schedule Completion": "a73386d0-23d2-468a-a5b1-db73464c967c",
  "Paid": "1bb6f8a9-2592-4b85-a5f1-5dc1cca6bcbb",
  "Non Monetary": "41c238fe-e0d8-43c3-9988-de2c865aa75c",
  "Non-Monetary": "41c238fe-e0d8-43c3-9988-de2c865aa75c",
  "Internship / Unpaid": "71d546c4-53fe-46cc-8c19-c9c649442b2a",
  "Internship": "71d546c4-53fe-46cc-8c19-c9c649442b2a",
  "Complete Movie": "1f70f483-8087-47a0-a88a-9c18e4ad17cd",
  "One Time Payment": "1c6403fd-d925-4819-a5ce-72c670f9a41f",
  "No Advance": "9e89e6e5-8223-48ca-907f-4b4f823cb08d",
  "25% Advance": "ebd787b2-1919-4330-8bab-cee9ebf7420c",
  "50% Advance": "6ef4253f-539d-4ea6-bb75-459ffdc95fbb",
  "Full Payment Upfront": "592292ac-8031-4fd3-86c4-ddc4bdb26d6a",
  "Weekly": "8dc5ffe9-568f-44ab-b5c2-c7cef0e1c044",
  "Per Call Sheet": "7f2b375b-ee7e-46a5-bb00-b3bd133a6a87",
  "Within 15 days": "e1258541-09c4-4c12-9b0c-bd9d1badac43",
  "Within 30 days": "ba4c7b63-2b3c-4f30-9aa8-65daa04ee8f0",
  "Within 45 days": "e35ca34c-919c-44f5-89fe-ff399f0db520",
  "Location Dependent": "3aedf75d-92d3-4abe-83f2-c67a0fe11d43",
  "Meals Allowances": "6a743f38-9b05-4cac-8876-b64dcc5cf74d",
  "Meal Allowance": "6a743f38-9b05-4cac-8876-b64dcc5cf74d",
  "Own Arrangement": "53b435d3-2f39-464e-9369-8bc967137d6e",
  "Hotel Arranged": "685a4c9f-0c8e-4e3b-8948-977c79782b83",
  "Not Applicable": "0b33d69a-3f34-4a87-af81-69a9fc303098",
  "Standard Hourly Rate": "8f4cb81f-ead0-4ba0-ab6f-f4cafc13babe",
  "Standard Hourly": "8f4cb81f-ead0-4ba0-ab6f-f4cafc13babe",
  "Double Hourly Rate": "c96fba6c-8725-41f4-831b-4d08515cb9d9",
  "Double Rate": "a6deed31-a1f6-4869-b08d-523e2b9422d6",
  "Per Hour": "e43ce7ef-2992-4773-a97d-8c4233e19ce2",
};

export function appendPaymentData(
  formData: FormData,
  role: RoleData,
  roleType: "cast_actor" | "crew_technician",
): void {
  /**
   * Append a payment field to the form ONLY when the value resolves to a
   * real UUID. This prevents the previous "quietly POST the display label
   * as if it were a UUID" bug when an option isn't in PAYMENT_UUID_MAP.
   */
  const appendResolvedUuid = (key: string, value: unknown): void => {
    if (value === undefined || value === null || value === "") return;
    const cleanValue =
      typeof value === "string" ? value.trim() : String(value);
    if (!cleanValue) return;

    if (isUuid(cleanValue)) {
      formData.append(key, cleanValue);
      return;
    }

    const mapped = PAYMENT_UUID_MAP[cleanValue];
    if (mapped) {
      formData.append(key, mapped);
      return;
    }

    // Anything else is a display label the map hasn't captured yet. Refuse
    // to POST it as a UUID (that silently corrupted the field before) and
    // surface it during dev so PAYMENT_UUID_MAP can be filled in.
    if (typeof console !== "undefined" && console.warn) {
      console.warn(
        `[audition.appendResolvedUuid] Skipped ${key}: value "${cleanValue}" is not a UUID and not in PAYMENT_UUID_MAP`,
      );
    }
  };

  // Compensation Type & Structure
  if (isUuid(String(role.compensationType || ""))) appendResolvedUuid("payment[payment_type]", role.compensationType);
  if (role.ratePer !== undefined && role.ratePer !== null) appendResolvedUuid("payment[payment_basis]", role.ratePer);
  if (role.rateAmount !== undefined) formData.append("payment[total_amount]", role.rateAmount || "");
  if (role.paymentStructure !== undefined) {
    let mappedStructure = role.paymentStructure;
    if (mappedStructure === "Full Payment" || mappedStructure === "full_after") mappedStructure = "full_payment";
    if (mappedStructure === "Split Payment" || mappedStructure === "split") mappedStructure = "split_payment";
    formData.append("payment[payment_structure]", mappedStructure || "");
  }

  // Split Payment
  if (role.advancePayment !== undefined) appendResolvedUuid("payment[advance_payment]", role.advancePayment);
  if (role.paymentSchedule !== undefined) {
    appendResolvedUuid("payment[balance_payment]", role.paymentSchedule);
    if (role.paymentSchedule === "Other" && role.paymentScheduleOther)
      formData.append("payment[payment_schedule_custom]", role.paymentScheduleOther);
    else if (role.paymentSchedule !== "Other")
      formData.append("payment[payment_schedule_custom]", "");
  }

  // Full Payment
  if (role.fullPaymentSchedule !== undefined) {
    appendResolvedUuid("payment[full_payment_schedule]", role.fullPaymentSchedule);
    if (role.fullPaymentSchedule === "Other" && role.fullPaymentScheduleOther)
      formData.append("payment[full_payment_schedule_custom]", role.fullPaymentScheduleOther);
    else if (role.fullPaymentSchedule !== "Other")
      formData.append("payment[full_payment_schedule_custom]", "");
  }

  // Rates (Common to Cast and Crew)
  if (role.overtimeRate !== undefined) {
    appendResolvedUuid("payment[over_time_rate]", role.overtimeRate);
    if (role.overtimeRate === "Other" && role.overtimeRateOther)
      formData.append("payment[over_time_rate_custom]", role.overtimeRateOther);
    else if (role.overtimeRate !== "Other")
      formData.append("payment[over_time_rate_custom]", "");
  }
  if (role.holidayRate !== undefined) {
    appendResolvedUuid("payment[holiday_rate]", role.holidayRate);
    if (role.holidayRate === "Other" && role.holidayRateOther)
      formData.append("payment[holiday_rate_custom]", role.holidayRateOther);
    else if (role.holidayRate !== "Other")
      formData.append("payment[holiday_rate_custom]", "");
  }

  // Self Tape Specs (Common to Cast and Crew)
  if (role.selfTapeSpecs) {
    const s = role.selfTapeSpecs;
    if (typeof s.videoFormat === "boolean" || s.videoFormat !== undefined)
      formData.append("audition_video", s.videoFormat ? "true" : "false");
    if (s.maxLength !== undefined) formData.append("max_length", s.maxLength || "");
    if (typeof s.slateRequired === "boolean" || s.slateRequired !== undefined)
      formData.append("slate_required", s.slateRequired ? "true" : "false");
    if (s.backgroundType !== undefined) formData.append("background_type", s.backgroundType || "");
    if (s.uploadPlatform !== undefined) formData.append("upload_platform", s.uploadPlatform || "");
  }

  // Portfolio / Work Sample Submission (audition_format = portfolio_only).
  // `work_sample_types` is a comma-separated code list on the BE - same
  // convention as other_softwares - so it survives the multipart post.
  // "Max Reel / Demo Duration" reuses `max_length` (appended above from
  // selfTapeSpecs), keeping a single source for that column.
  if (role.workSampleTypes !== undefined) {
    formData.append("work_sample_types", (role.workSampleTypes || []).join(","));
  }
  if (role.showreelInstructions !== undefined) {
    formData.append("showreel_instructions", role.showreelInstructions || "");
  }
  if (role.submissionNotes !== undefined) {
    formData.append("submission_notes", role.submissionNotes || "");
  }

  // Per Diem / Travel Allowance
  if (role.perDiem !== undefined) {
    appendResolvedUuid("payment[travel_allowances]", role.perDiem);
    if (role.perDiemAmount !== undefined)
      formData.append("payment[travel_allowances_amount]", role.perDiemAmount || "");
  }

  // Final Payment Made In
  if (role.payment_made_in !== undefined) {
    appendResolvedUuid("payment[payment_made_in]", role.payment_made_in);
    if (role.payment_made_in === "Other" && role.payment_made_in_custom) {
      formData.append("payment[payment_made_in_custom]", role.payment_made_in_custom);
    } else if (role.payment_made_in !== "Other") {
      formData.append("payment[payment_made_in_custom]", "");
    }
  }

  // Custom Benefits.
  // NOTE: both payment[custom_benefits] and payment[custom_additional_compensations]
  // receive the same JSON. One is legacy; BE team needs to confirm the
  // canonical key so the other can be dropped. Tracked in
  // docs/nilesh-pr-followup.md #78.
  if (role.customBenefits !== undefined) {
    const customJSON = role.customBenefits && role.customBenefits.length > 0 ? JSON.stringify(role.customBenefits) : "[]";
    formData.append("payment[custom_benefits]", customJSON);
    formData.append("payment[custom_additional_compensations]", customJSON);
  }

  // Additional Compensation (Relations using UUIDs). UUIDs imported from
  // src/features/audition/constants/paymentUuids so BE re-seeds only touch
  // one file.
  const addCompUuids: string[] = [];
  if (role.fittingFee) addCompUuids.push(FITTING_FEE_UUID);
  if (role.rehearsalPay) addCompUuids.push(REHEARSAL_PAY_UUID);
  if (addCompUuids.length > 0) {
    addCompUuids.forEach((uuid, idx) => {
      formData.append(`payment[additional_compensation][${idx}]`, uuid);
    });
  }

  if (role.deferredPayment !== undefined) formData.append("payment[deferred_payment]", role.deferredPayment ? "true" : "false");
  if (role.profitParticipation !== undefined) formData.append("payment[profit_participation]", role.profitParticipation ? "true" : "false");

  // Payment Terms
  if (role.rateNegotiable !== undefined) formData.append("payment[rate_negotiable]", role.rateNegotiable ? "true" : "false");
  if (role.tdsApplicable !== undefined) formData.append("payment[tds_applicable]", role.tdsApplicable ? "true" : "false");
  if (role.gstBillRequired !== undefined) formData.append("payment[gst_bill_required]", role.gstBillRequired === "yes" || role.gstBillRequired === true ? "true" : "false");
  if (role.paymentNotes !== undefined) formData.append("payment[payment_description]", role.paymentNotes || "");

  // Essential Benefits
  if (role.meals !== undefined) appendResolvedUuid("payment[food_on_set]", role.meals);
  if (role.transportation !== undefined) appendResolvedUuid("payment[transport]", role.transportation);
  if (role.accommodation !== undefined) appendResolvedUuid("payment[accommodation]", role.accommodation);
  // Guard both flags: only send when the caller actually set them. The
  // previous code unconditionally coerced undefined -> "false" and would
  // overwrite existing BE values on partial drafts.
  if (role.travelExpenses !== undefined)
    formData.append("payment[out_station_travel_covered]", role.travelExpenses ? "true" : "false");
  if (role.insuranceProvided !== undefined)
    formData.append("payment[insurance_provided]", role.insuranceProvided ? "true" : "false");

  // Internship Details
  if (role.employmentClassification !== undefined) {
    let catVal = role.employmentClassification;
    if (catVal === "Institutional") catVal = "institutional";
    if (catVal === "Fresher") catVal = "new_comer";
    formData.append("payment[internship_category]", catVal || "");
  }
  if (role.internshipDuration !== undefined)
    formData.append("payment[internship_duration]", role.internshipDuration || "");

  if (role.learningObjectives !== undefined) formData.append("payment[learning_objective]", role.learningObjectives || "");
  if (role.supervision !== undefined) formData.append("payment[mentorship]", role.supervision || "");
  if (role.certificateProvided !== undefined) formData.append("payment[certificate_provided]", role.certificateProvided ? "true" : "false");
  if (role.collegeCredit !== undefined) formData.append("payment[college_credit_available]", role.collegeCredit ? "true" : "false");
}


export function mapRawToPipelineApplication(api: any) {
  return {
    id: api.id,
    status: api.application_status,

    applicantName:
      api.user_details?.screen_name || api.user_details?.user?.full_name || "",

    applicantPhoto: api.user_details?.image || "",

    applicantEmail: api.user_details?.user?.email ?? "",
    applicantPhone: api.user_details?.user?.mobile ?? "",

    roleName:
      api.user_details?.user?.sub_department?.name ||
      api.user_details?.user?.department?.name ||
      "",

    // Populate from the audition payload rather than hardcoding "-". Callers
    // that want a placeholder should render it themselves so downstream code
    // can distinguish missing from present.
    projectTitle:
      api.audition_project?.project_setup?.movie?.title ??
      api.audition_project?.project_setup?.project_name ??
      "",

    location: api.user_details?.location || api.user_details?.city || "",

    ageMin: api.user_details?.playing_age_min,
    ageMax: api.user_details?.playing_age_max,

    gender: api.user_details?.user?.gender ?? "",

    experience:
      api.user_details?.cast_experiences?.total_experience || "",

    coverLetter: api.note || "",

    portfolioLink: null,
    videoLink: null,

    resume: api.application_file?.[0]?.file_url || null,

    appliedDate:
      api.application_history?.[0]?.created_at || api.user_details?.created_at,

    lastUpdated:
      api.application_history?.[api.application_history.length - 1]
        ?.created_at || api.user_details?.created_at,

    // Read from the API when present; empty string means "not initiated" to
    // the view layer, which is free to render "Not Initiated" itself.
    agreementStatus: api.agreement?.status ?? "",
  };
}
